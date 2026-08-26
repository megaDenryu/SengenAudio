import type { I音声の作業場 } from "../核/音声の作業場.ts";
import { 音声部品 } from "../核/音声部品.ts";

export interface 音声の出力先構築引数 {
  readonly 作業場: I音声の作業場;
}

/**
 * 音声出力デバイス(スピーカー・ヘッドホン等)を表す部品。
 * 信号ルーティングの最下流(木の根)となる。
 */
export class 音声の出力先 extends 音声部品 {
  constructor(引数: 音声の出力先構築引数) {
    const 出力先ノード = 引数.作業場.出力先ノード();
    super({
      入力ノード: 出力先ノード,
      出力ノード: 出力先ノード,
    });
  }
}

export function 音声の出力先を作る(
  引数: 音声の出力先構築引数,
): 音声の出力先 {
  return new 音声の出力先(引数);
}
