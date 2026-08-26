import type { 周波数ヘルツ } from "../値/周波数ヘルツ.ts";
import type { 秒 } from "../値/秒.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import type { 音声部品 } from "../核/音声部品.ts";

export type 減算合成波形 = "正弦" | "矩形" | "三角" | "鋸";

export interface 減算濾波包絡設定 {
  readonly 始まりの遮断周波数: 周波数ヘルツ;
  readonly 終わりの遮断周波数: 周波数ヘルツ;
}

export interface 減算音量包絡設定 {
  readonly 立ち上がりの秒数: 秒;
  readonly 保持の秒数: 秒;
  readonly 減衰の秒数: 秒;
}

export interface 減算合成の音源構築引数 {
  readonly 作業場: I音声の作業場;
  readonly 波形: 減算合成波形;
  readonly 濾波の包絡: 減算濾波包絡設定;
  readonly 音量の包絡: 減算音量包絡設定;
}

export interface 減算発音引数 {
  readonly 開始時刻: 秒;
  readonly 周波数: 周波数ヘルツ;
  readonly 長さ: 秒;
  readonly 出力先: 音声部品;
}

export function 波形をWebAudio形式へ変換する(波形: 減算合成波形): OscillatorType {
  switch (波形) {
    case "正弦":
      return "sine";
    case "矩形":
      return "square";
    case "三角":
      return "triangle";
    case "鋸":
      return "sawtooth";
  }
}
