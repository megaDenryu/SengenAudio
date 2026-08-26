/**
 * 音声の周波数を表す値オブジェクト(ヘルツ単位)。
 * 0より大きい有限な数値のみを受け付ける。
 */
export class 周波数ヘルツ {
  private constructor(private readonly _値: number) {}

  static 生成する(値: number): 周波数ヘルツ {
    if (!Number.isFinite(値) || 値 <= 0) {
      throw new Error(`周波数ヘルツは0より大きい有限な数値でなければなりません: ${値}`);
    }
    return new 周波数ヘルツ(値);
  }

  数値(): number {
    return this._値;
  }
}
