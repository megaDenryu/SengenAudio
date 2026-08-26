import type { 周波数ヘルツ } from "../値/周波数ヘルツ.ts";
import type { 秒 } from "../値/秒.ts";
import type { 音量の比 } from "../値/音量の比.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import type { 音声部品 } from "../核/音声部品.ts";
import { 発振の波形 } from "../部品/発振の波形.ts";
import { 音源の基底, 指数の傾斜の下限の利得 } from "./音源の基底.ts";

/**
 * 1つの倍音成分の周波数比・利得・減衰の設定。
 */
export interface 倍音設定 {
  readonly 比: number;
  readonly 利得: 音量の比;
  readonly 減衰の秒数: 秒;
}

export interface 加算合成の音源構築引数 {
  readonly 作業場: I音声の作業場;
  readonly 倍音一覧: readonly 倍音設定[];
}

export interface 加算合成発音引数 {
  readonly 開始時刻: 秒;
  readonly 周波数: 周波数ヘルツ;
  readonly 長さ: 秒;
  readonly 出力先: 音声部品;
}

/**
 * 倍音の重ね合わせによって豊かな音響を生成する音源。
 */
export class 加算合成の音源 extends 音源の基底 {
  private readonly _倍音一覧: readonly 倍音設定[];

  constructor(引数: 加算合成の音源構築引数) {
    super(引数.作業場);
    if (引数.倍音一覧.length === 0) {
      throw new Error("倍音一覧は1つ以上の要素が必要です");
    }
    this._倍音一覧 = 引数.倍音一覧;
  }

  鳴らす(引数: 加算合成発音引数): void {
    const 発音台帳 = this.発音を始める(引数.出力先);

    const 開始秒 = 引数.開始時刻.数値();
    let 最も遅い停止秒 = 開始秒;
    let 最も遅く鳴り終わる発振: OscillatorNode | null = null;

    for (const 倍音 of this._倍音一覧) {
      const 発振 = this.作業場.発振ノードを作る();
      const 利得 = this.作業場.利得ノードを作る();
      発音台帳.ノードを登録する(発振);
      発音台帳.ノードを登録する(利得);

      発振.type = 発振の波形.正弦().ブラウザの発振ノードの波形名();
      発振.frequency.setValueAtTime(引数.周波数.数値() * 倍音.比, 開始秒);

      const 停止秒 = 開始秒 + 引数.長さ.数値() + 倍音.減衰の秒数.数値();
      if (最も遅く鳴り終わる発振 === null || 停止秒 > 最も遅い停止秒) {
        最も遅い停止秒 = 停止秒;
        最も遅く鳴り終わる発振 = 発振;
      }

      利得.gain.setValueAtTime(倍音.利得.数値(), 開始秒);
      利得.gain.exponentialRampToValueAtTime(指数の傾斜の下限の利得.数値(), 停止秒);

      発振.connect(利得);
      利得.connect(引数.出力先.入力ノード);

      発振.start(開始秒);
      発振.stop(停止秒);
    }

    if (最も遅く鳴り終わる発振 === null) {
      throw new Error("倍音一覧が空でないのに発振ノードが1つも作られませんでした");
    }
    最も遅く鳴り終わる発振.onended = () => this.発音を終える(発音台帳);
  }
}
