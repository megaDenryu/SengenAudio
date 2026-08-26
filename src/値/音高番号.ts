import { 周波数ヘルツ } from "./周波数ヘルツ.ts";
import { 半音 } from "./半音.ts";

/**
 * MIDI規格に準拠した音高番号を表す値オブジェクト。
 * 0以上127以下の整数のみを受け付ける。
 */
export class 音高番号 {
  private constructor(private readonly _値: number) {}

  static 生成する(値: number): 音高番号 {
    if (!Number.isInteger(値) || 値 < 0 || 値 > 127) {
      throw new Error(`音高番号は0以上127以下の整数でなければなりません: ${値}`);
    }
    return new 音高番号(値);
  }

  /**
   * 標準ピッチ(A4 = 69番 = 440Hz)を基準として周波数へ変換する。
   * 計算式: 440 × 2^((番号 − 69) ÷ 12)
   */
  周波数へ変換する(): 周波数ヘルツ {
    const 周波数数値 = 440 * Math.pow(2, (this._値 - 69) / 12);
    return 周波数ヘルツ.生成する(周波数数値);
  }

  半音を足す(差: 半音): 音高番号 {
    return 音高番号.生成する(this._値 + 差.数値());
  }

  数値(): number {
    return this._値;
  }
}
