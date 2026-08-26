import { 資源台帳 } from "../核/資源台帳.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import type {
  倍音設定,
  加算合成の音源構築引数,
  加算合成発音引数,
} from "./加算合成の設定.ts";

/**
 * 倍音の重ね合わせによって豊かな音響を生成する音源。
 */
export class 加算合成の音源 {
  private readonly _作業場: I音声の作業場;
  private readonly _倍音一覧: readonly 倍音設定[];
  private readonly _進行中の発音一覧: Set<資源台帳> = new Set();
  private _破棄済み: boolean = false;

  constructor(引数: 加算合成の音源構築引数) {
    if (引数.倍音一覧.length === 0) {
      throw new Error("倍音一覧は1つ以上の要素が必要です");
    }
    this._作業場 = 引数.作業場;
    this._倍音一覧 = 引数.倍音一覧;
  }

  鳴らす(引数: 加算合成発音引数): void {
    if (this._破棄済み) {
      throw new Error("破棄済みの音源では鳴らせません");
    }
    if (引数.出力先.破棄済みか) {
      throw new Error("破棄済みの音声部品へは出力できません");
    }

    const 発音台帳 = new 資源台帳();
    this._進行中の発音一覧.add(発音台帳);

    const 開始秒 = 引数.開始時刻.数値();
    let 最大停止秒 = 開始秒;
    const 発振一覧: OscillatorNode[] = [];

    for (const 倍音 of this._倍音一覧) {
      const 発振 = this._作業場.発振ノードを作る();
      const 利得 = this._作業場.利得ノードを作る();
      発音台帳.ノードを登録する(発振);
      発音台帳.ノードを登録する(利得);

      発振.type = "sine";
      発振.frequency.setValueAtTime(引数.周波数.数値() * 倍音.比, 開始秒);

      const 停止秒 = 開始秒 + 引数.長さ.数値() + 倍音.減衰の秒数.数値();
      if (停止秒 > 最大停止秒) {
        最大停止秒 = 停止秒;
      }

      利得.gain.setValueAtTime(倍音.利得.数値(), 開始秒);
      利得.gain.exponentialRampToValueAtTime(0.0001, 停止秒);

      発振.connect(利得);
      利得.connect(引数.出力先.入力ノード);

      発振.start(開始秒);
      発振.stop(停止秒);
      発振一覧.push(発振);
    }

    const 主発振 = 発振一覧[0];
    主発振.onended = () => this._発音を終了する(発音台帳);
  }

  private _発音を終了する(発音台帳: 資源台帳): void {
    if (!発音台帳.破棄済みか) {
      発音台帳.すべて破棄する();
    }
    this._進行中の発音一覧.delete(発音台帳);
  }

  破棄する(): void {
    if (this._破棄済み) {
      throw new Error("加算合成の音源は既に破棄されています。二重破棄はできません");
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
