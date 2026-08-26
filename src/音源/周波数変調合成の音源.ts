import { 資源台帳 } from "../核/資源台帳.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import type {
  周波数変調合成の音源構築引数,
  周波数変調発音引数,
} from "./周波数変調合成の設定.ts";

/**
 * 搬送波を発振させ、変調波によって周波数変調をかけるFM音源。
 */
export class 周波数変調合成の音源 {
  private readonly _作業場: I音声の作業場;
  private readonly _変調波の周波数比: number;
  private readonly _変調の深さ: number;
  private readonly _深さの減衰の秒数: number;
  private readonly _進行中の発音一覧: Set<資源台帳> = new Set();
  private _破棄済み: boolean = false;

  constructor(引数: 周波数変調合成の音源構築引数) {
    if (引数.変調波の周波数比 <= 0) {
      throw new Error(`変調波の周波数比は0より大きくなければなりません: ${引数.変調波の周波数比}`);
    }
    if (引数.変調の深さ < 0) {
      throw new Error(`変調の深さは0以上でなければなりません: ${引数.変調の深さ}`);
    }
    this._作業場 = 引数.作業場;
    this._変調波の周波数比 = 引数.変調波の周波数比;
    this._変調の深さ = 引数.変調の深さ;
    this._深さの減衰の秒数 = 引数.深さの減衰の秒数.数値();
  }

  鳴らす(引数: 周波数変調発音引数): void {
    if (this._破棄済み) {
      throw new Error("破棄済みの音源では鳴らせません");
    }
    if (引数.出力先.破棄済みか) {
      throw new Error("破棄済みの音声部品へは出力できません");
    }
    const 発音台帳 = new 資源台帳();
    this._進行中の発音一覧.add(発音台帳);

    const 搬送波 = this._作業場.発振ノードを作る();
    const 変調波 = this._作業場.発振ノードを作る();
    const 変調利得 = this._作業場.利得ノードを作る();
    const 主利得 = this._作業場.利得ノードを作る();
    発音台帳.ノードを登録する(搬送波);
    発音台帳.ノードを登録する(変調波);
    発音台帳.ノードを登録する(変調利得);
    発音台帳.ノードを登録する(主利得);

    const 開始秒 = 引数.開始時刻.数値();
    const 周波数 = 引数.周波数.数値();
    const 停止秒 = 開始秒 + 引数.長さ.数値();

    搬送波.type = "sine";
    搬送波.frequency.setValueAtTime(周波数, 開始秒);
    変調波.type = "sine";
    変調波.frequency.setValueAtTime(周波数 * this._変調波の周波数比, 開始秒);

    const 最大深さ = 周波数 * this._変調の深さ;
    変調利得.gain.setValueAtTime(Math.max(0.0001, 最大深さ), 開始秒);
    変調利得.gain.exponentialRampToValueAtTime(0.0001, 開始秒 + this._深さの減衰の秒数);

    変調波.connect(変調利得);
    変調利得.connect(搬送波.frequency);
    主利得.gain.setValueAtTime(1.0, 開始秒);
    主利得.gain.exponentialRampToValueAtTime(0.0001, 停止秒);
    搬送波.connect(主利得);
    主利得.connect(引数.出力先.入力ノード);

    搬送波.onended = () => this._発音を終了する(発音台帳);
    搬送波.start(開始秒);
    変調波.start(開始秒);
    搬送波.stop(停止秒);
    変調波.stop(停止秒);
  }

  private _発音を終了する(発音台帳: 資源台帳): void {
    if (!発音台帳.破棄済みか) 発音台帳.すべて破棄する();
    this._進行中の発音一覧.delete(発音台帳);
  }

  破棄する(): void {
    if (this._破棄済み) {
      throw new Error("周波数変調合成の音源は既に破棄されています。二重破棄はできません");
    }
    this._破棄済み = true;
    for (const 台帳 of this._進行中の発音一覧) {
      if (!台帳.破棄済みか) 台帳.すべて破棄する();
    }
    this._進行中の発音一覧.clear();
  }

  get 破棄済みか(): boolean {
    return this._破棄済み;
  }
}
