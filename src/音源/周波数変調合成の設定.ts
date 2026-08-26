import type { 周波数ヘルツ } from "../値/周波数ヘルツ.ts";
import type { 秒 } from "../値/秒.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import type { 音声部品 } from "../核/音声部品.ts";

export interface 周波数変調合成の音源構築引数 {
  readonly 作業場: I音声の作業場;
  readonly 変調波の周波数比: number;
  readonly 変調の深さ: number;
  readonly 深さの減衰の秒数: 秒;
}

export interface 周波数変調発音引数 {
  readonly 開始時刻: 秒;
  readonly 周波数: 周波数ヘルツ;
  readonly 長さ: 秒;
  readonly 出力先: 音声部品;
}
