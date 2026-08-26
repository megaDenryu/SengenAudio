import { 秒 } from "./秒.ts";

/**
 * 画面のタイマーが扱う時間の長さを表す値オブジェクト(ミリ秒単位)。
 * 0より大きい有限な数値のみを受け付ける。周期として使うため、0や負は意味を持たない。
 * 秒との相互の変換は、綴りを1箇所へ閉じるためどちらの向きもこの型が持つ。
 */
export class ミリ秒 {
  private constructor(private readonly _値: number) {}

  static 生成する(値: number): ミリ秒 {
    if (!Number.isFinite(値) || 値 <= 0) {
      throw new Error(`ミリ秒は0より大きい有限な数値でなければなりません: ${値}`);
    }
    return new ミリ秒(値);
  }

  static 秒から生成する(時間: 秒): ミリ秒 {
    return ミリ秒.生成する(時間.数値() * 1000);
  }

  秒へ変換する(): 秒 {
    return 秒.生成する(this._値 / 1000);
  }

  数値(): number {
    return this._値;
  }

  toString(): string {
    return `${this._値}ミリ秒`;
  }
}
