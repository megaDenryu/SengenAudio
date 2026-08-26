import { 秒 } from "../値/秒.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import { 音声部品 } from "../核/音声部品.ts";
import { インパルス応答緩衝を生成する } from "./インパルス応答生成.ts";

export interface 残響構築引数 {
  readonly 作業場: I音声の作業場;
  readonly 長さ: 秒;
  readonly 減衰の指数: number;
  readonly 種?: number;
}

/**
 * 畳み込みノードとインパルス応答緩衝を用いて残響効果を付加する部品。
 */
export class 残響 extends 音声部品 {
  private readonly _畳み込みノード: ConvolverNode;
  private readonly _応答緩衝: AudioBuffer;

  constructor(引数: 残響構築引数) {
    const 畳み込みノード = 引数.作業場.畳み込みノードを作る();
    const 種 = 引数.種 ?? 42;
    const 応答緩衝 = インパルス応答緩衝を生成する({
      作業場: 引数.作業場,
      長さ: 引数.長さ,
      減衰の指数: 引数.減衰の指数,
      種,
    });
    畳み込みノード.buffer = 応答緩衝;

    super({
      入力ノード: 畳み込みノード,
      出力ノード: 畳み込みノード,
    });

    this._畳み込みノード = 畳み込みノード;
    this._応答緩衝 = 応答緩衝;
  }

  get 応答緩衝(): AudioBuffer {
    this._破棄済みを検査する();
    return this._応答緩衝;
  }
}

export function 残響を作る(引数: 残響構築引数): 残響 {
  return new 残響(引数);
}
