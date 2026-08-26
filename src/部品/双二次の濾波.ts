import { 周波数ヘルツ } from "../値/周波数ヘルツ.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import { 音声部品 } from "../核/音声部品.ts";
import { 濾波の種類をWebAudio形式へ変換する, type 濾波の種類 } from "./濾波の種類.ts";

export interface 双二次の濾波構築引数 {
  readonly 作業場: I音声の作業場;
  readonly 種類: 濾波の種類;
  readonly 遮断周波数: 周波数ヘルツ;
  readonly 品質係数?: number;
}

/**
 * 低音通過・高音通過・帯域通過などの周波数フィルタリングを行う部品。
 */
export class 双二次の濾波 extends 音声部品 {
  private readonly _濾波ノード: BiquadFilterNode;

  constructor(引数: 双二次の濾波構築引数) {
    const 濾波ノード = 引数.作業場.双二次濾波ノードを作る();
    濾波ノード.type = 濾波の種類をWebAudio形式へ変換する(引数.種類);
    濾波ノード.frequency.value = 引数.遮断周波数.数値();
    if (引数.品質係数 !== undefined) {
      濾波ノード.Q.value = 引数.品質係数;
    }

    super({
      入力ノード: 濾波ノード,
      出力ノード: 濾波ノード,
    });

    this._濾波ノード = 濾波ノード;
  }

  遮断周波数を設定する(周波数: 周波数ヘルツ): this {
    this._破棄済みを検査する();
    this._濾波ノード.frequency.value = 周波数.数値();
    return this;
  }

  品質係数を設定する(品質係数: number): this {
    this._破棄済みを検査する();
    this._濾波ノード.Q.value = 品質係数;
    return this;
  }
}

export function 双二次の濾波を作る(
  引数: 双二次の濾波構築引数,
): 双二次の濾波 {
  return new 双二次の濾波(引数);
}
