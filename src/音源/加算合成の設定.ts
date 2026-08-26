import type { 周波数ヘルツ } from "../値/周波数ヘルツ.ts";
import type { 秒 } from "../値/秒.ts";
import type { 音量の比 } from "../値/音量の比.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import type { 音声部品 } from "../核/音声部品.ts";

/**
 * 1つの倍音成分の周波数比・利得・減衰設定。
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
