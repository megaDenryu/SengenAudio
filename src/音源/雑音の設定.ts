import type { 周波数ヘルツ } from "../値/周波数ヘルツ.ts";
import type { 秒 } from "../値/秒.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import type { 音声部品 } from "../核/音声部品.ts";
import type { 濾波の種類 } from "../部品/濾波の種類.ts";

export interface 雑音帯域濾波設定 {
  readonly 種類: 濾波の種類;
  readonly 中心の周波数: 周波数ヘルツ;
  readonly 鋭さ: number;
}

export interface 雑音の音源構築引数 {
  readonly 作業場: I音声の作業場;
  readonly 種: number;
  readonly 帯域の濾波: 雑音帯域濾波設定;
  readonly 減衰の秒数: 秒;
}

export interface 雑音発音引数 {
  readonly 開始時刻: 秒;
  readonly 長さ: 秒;
  readonly 出力先: 音声部品;
}
