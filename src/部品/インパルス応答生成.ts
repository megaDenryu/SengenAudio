import { 秒 } from "../値/秒.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import { 決定論的疑似乱数 } from "./疑似乱数.ts";

export interface インパルス応答生成引数 {
  readonly 作業場: I音声の作業場;
  readonly 長さ: 秒;
  readonly 減衰の指数: number;
  readonly 種: number;
}

/**
 * 決定論的疑似乱数と指数減衰カーブに基づき、残響用のインパルス応答緩衝(AudioBuffer)を生成する。
 */
export function インパルス応答緩衝を生成する(
  引数: インパルス応答生成引数,
): AudioBuffer {
  const 標本率 = 引数.作業場.標本率();
  const 全標本数 = Math.max(1, Math.floor(標本率 * 引数.長さ.数値()));
  const 緩衝 = 引数.作業場.緩衝を作る({
    チャンネル数: 2,
    長さ: 全標本数,
    標本率,
  });

  const 左乱数 = 決定論的疑似乱数.種から生成する(引数.種);
  const 右乱数 = 決定論的疑似乱数.種から生成する(引数.種 + 1);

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
