import type { 周波数ヘルツ } from "../値/周波数ヘルツ.ts";
import type { 秒 } from "../値/秒.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import type { 音声部品 } from "../核/音声部品.ts";
import { 決定論的疑似乱数 } from "../部品/疑似乱数.ts";

export interface 撥弦胴濾波設定 {
  readonly 開始遮断周波数: 周波数ヘルツ;
  readonly 終了遮断周波数: 周波数ヘルツ;
}

export interface 撥弦合成の音源構築引数 {
  readonly 作業場: I音声の作業場;
  readonly 減衰の強さ: number;
  readonly 胴の濾波: 撥弦胴濾波設定;
  readonly 種?: number;
}

export interface 撥弦発音引数 {
  readonly 開始時刻: 秒;
  readonly 周波数: 周波数ヘルツ;
  readonly 長さ: 秒;
  readonly 出力先: 音声部品;
}

export function 弦の応答標本列を計算する(引数: {
  readonly 標本列: Float32Array;
  readonly 標本率: number;
  readonly 周波数: number;
  readonly 長さ: number;
  readonly 減衰の強さ: number;
  readonly 種: number;
  readonly 周期の標本数: number;
  readonly 総標本数: number;
}): void {
  const 乱数 = 決定論的疑似乱数.種から生成する(引数.種);
  for (let i = 0; i < 引数.周期の標本数; i++) {
    引数.標本列[i] = 乱数.次の音響標本を生成する() * Math.exp((-5 * i) / 引数.周期の標本数);
  }
  const 周回数 = Math.max(1, (引数.長さ * 引数.標本率) / 引数.周期の標本数);
  const 減衰 = Math.pow(引数.減衰の強さ, 1 / 周回数);
  for (let i = 引数.周期の標本数; i < 引数.総標本数; i++) {
    const 前 = i - 引数.周期の標本数 - 1 >= 0 ? 引数.標本列[i - 引数.周期の標本数 - 1] : 0;
    引数.標本列[i] = 減衰 * (引数.標本列[i - 引数.周期の標本数] + 前) * 0.5;
  }
}
