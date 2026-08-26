import { 資源台帳 } from "../核/資源台帳.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import {
  type 減算合成波形,
  type 減算濾波包絡設定,
  type 減算音量包絡設定,
  type 減算合成の音源構築引数,
  type 減算発音引数,
  波形をWebAudio形式へ変換する,
} from "./減算合成の設定.ts";

/**
 * 発振ノードから波形を生成し、濾波器で帯域を削って音色を作る減算音源。
 */
export class 減算合成の音源 {
  private readonly _作業場: I音声の作業場;
  private readonly _波形: 減算合成波形;
  private readonly _濾波の包絡: 減算濾波包絡設定;
  private readonly _音量の包絡: 減算音量包絡設定;
  private readonly _進行中の発音一覧: Set<資源台帳> = new Set();
  private _破棄済み: boolean = false;

  constructor(引数: 減算合成の音源構築引数) {
    this._作業場 = 引数.作業場;
    this._波形 = 引数.波形;
    this._濾波の包絡 = 引数.濾波の包絡;
    this._音量の包絡 = 引数.音量の包絡;
  }

  鳴らす(引数: 減算発音引数): void {
    if (this._破棄済み) {
      throw new Error("破棄済みの音源では鳴らせません");
    }
    if (引数.出力先.破棄済みか) {
      throw new Error("破棄済みの音声部品へは出力できません");
    }

    const 発音台帳 = new 資源台帳();
    this._進行中の発音一覧.add(発音台帳);

    const 発振 = this._作業場.発振ノードを作る();
    const 濾波 = this._作業場.双二次濾波ノードを作る();
    const 利得 = this._作業場.利得ノードを作る();
    発音台帳.ノードを登録する(発振);
    発音台帳.ノードを登録する(濾波);
    発音台帳.ノードを登録する(利得);

    const t0 = 引数.開始時刻.数値();
    const t1 = t0 + this._音量の包絡.立ち上がりの秒数.数値();
    const t2 = Math.max(t1 + this._音量の包絡.保持の秒数.数値(), t0 + 引数.長さ.数値());
    const t3 = t2 + this._音量の包絡.減衰の秒数.数値();

    発振.type = 波形をWebAudio形式へ変換する(this._波形);
    発振.frequency.setValueAtTime(引数.周波数.数値(), t0);
    濾波.type = "lowpass";
    濾波.frequency.setValueAtTime(this._濾波の包絡.始まりの遮断周波数.数値(), t0);
    濾波.frequency.exponentialRampToValueAtTime(
      this._濾波の包絡.終わりの遮断周波数.数値(),
      t3,
    );

    利得.gain.setValueAtTime(0.0001, t0);
    利得.gain.linearRampToValueAtTime(1.0, t1);
    利得.gain.setValueAtTime(1.0, t2);
    利得.gain.exponentialRampToValueAtTime(0.0001, t3);

    発振.connect(濾波);
    濾波.connect(利得);
    利得.connect(引数.出力先.入力ノード);

    発振.onended = () => this._発音を終了する(発音台帳);
    発振.start(t0);
    発振.stop(t3);
  }

  private _発音を終了する(発音台帳: 資源台帳): void {
    if (!発音台帳.破棄済みか) {
      発音台帳.すべて破棄する();
    }
    this._進行中の発音一覧.delete(発音台帳);
  }

  破棄する(): void {
    if (this._破棄済み) {
      throw new Error("減算合成の音源は既に破棄されています。二重破棄はできません");
    }
    this._破棄済み = true;
    for (const 台帳 of this._進行中の発音一覧) {
      if (!台帳.破棄済みか) {
        台帳.すべて破棄する();
      }
    }
    this._進行中の発音一覧.clear();
  }

  get 破棄済みか(): boolean {
    return this._破棄済み;
  }
}
