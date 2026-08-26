/**
 * 音高の差を表す値オブジェクト(半音単位)。
 * 正負を含む整数のみを受け付ける。
 */
export class 半音 {
  private constructor(private readonly _値: number) {}

  static 生成する(値: number): 半音 {
    if (!Number.isInteger(値)) {
      throw new Error(`半音は整数でなければなりません: ${値}`);
    }
    return new 半音(値);
  }

  static ゼロ(): 半音 {
    return new 半音(0);
  }

  足す(他: 半音): 半音 {
    return 半音.生成する(this._値 + 他._値);
  }

  差を求める(他: 半音): 半音 {
    return 半音.生成する(this._値 - 他._値);
  }

  数値(): number {
    return this._値;
  }
}
