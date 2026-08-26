/**
 * 音声の時計の時刻および時間間隔を表す値オブジェクト。
 * 0以上の有限な数値のみを受け付ける。
 * 比較のうち 以前か と 以後か は同じ時刻を含み、より前か は含まない。
 */
export class 秒 {
  private constructor(private readonly _値: number) {}

  static 生成する(値: number): 秒 {
    if (!Number.isFinite(値) || 値 < 0) {
      throw new Error(`秒は0以上の有限な数値でなければなりません: ${値}`);
    }
    return new 秒(値);
  }

  static ゼロ(): 秒 {
    return new 秒(0);
  }

  足す(他: 秒): 秒 {
    return 秒.生成する(this._値 + 他._値);
  }

  差を求める(他: 秒): 秒 {
    const 差 = this._値 - 他._値;
    if (差 < 0) {
      throw new Error(
        `秒の差が0未満になります: ${this._値} - ${他._値} = ${差}`,
      );
    }
    return 秒.生成する(差);
  }

  以前か(他: 秒): boolean {
    return this._値 <= 他._値;
  }

  以後か(他: 秒): boolean {
    return this._値 >= 他._値;
  }

  より前か(他: 秒): boolean {
    return this._値 < 他._値;
  }

  数値(): number {
    return this._値;
  }

  toString(): string {
    return `${this._値}秒`;
  }
}
