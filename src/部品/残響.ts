import type { 秒 } from "../値/秒.ts";
import type { 乱数の種 } from "../値/乱数の種.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import { 音声部品 } from "../核/音声部品.ts";
import { 決定論的疑似乱数 } from "./疑似乱数.ts";

export interface 残響構築引数 {
  readonly 作業場: I音声の作業場;
  readonly 長さ: 秒;
  readonly 減衰の指数: number;
  readonly 種: 乱数の種;
}

/**
 * 畳み込みノードと残響の応答緩衝を用いて残響効果を付加する部品。
 * 応答の緩衝を作る工程は構築の一部であり、外から作業場を持参して呼ぶ口を開けないため私有の静的メソッドに閉じている。
 */
export class 残響 extends 音声部品 {
  private readonly _応答緩衝: AudioBuffer;

  constructor(引数: 残響構築引数) {
    const 畳み込みノード = 引数.作業場.畳み込みノードを作る();
    const 応答緩衝 = 残響.応答の緩衝を作る(引数);
    畳み込みノード.buffer = 応答緩衝;

    super({
      入力ノード: 畳み込みノード,
      出力ノード: 畳み込みノード,
    });

    this._応答緩衝 = 応答緩衝;
  }

  /**
   * 決定論的疑似乱数と指数の減衰の曲線から、左右で揃わない残響の応答を作る。
   */
  private static 応答の緩衝を作る(引数: 残響構築引数): AudioBuffer {
    const 標本率 = 引数.作業場.標本率();
    const 全標本数 = Math.max(1, Math.floor(標本率 * 引数.長さ.数値()));
    const 緩衝 = 引数.作業場.緩衝を作る({
      チャンネル数: 2,
      長さ: 全標本数,
      標本率,
    });

    const 左乱数 = 決定論的疑似乱数.種から生成する(引数.種);
    const 右乱数 = 決定論的疑似乱数.種から生成する(引数.種.隣の種());
    const 左標本列 = 緩衝.getChannelData(0);
    const 右標本列 = 緩衝.getChannelData(1);

    for (let 添字 = 0; 添字 < 全標本数; 添字++) {
      const 時間比率 = 添字 / 全標本数;
      const 減衰 = Math.exp(-引数.減衰の指数 * 時間比率);
      左標本列[添字] = 左乱数.次の音響標本を生成する() * 減衰;
      右標本列[添字] = 右乱数.次の音響標本を生成する() * 減衰;
    }

    return 緩衝;
  }

  get 応答緩衝(): AudioBuffer {
    this.破棄済みを検査する();
    return this._応答緩衝;
  }
}

export function 残響を作る(引数: 残響構築引数): 残響 {
  return new 残響(引数);
}
