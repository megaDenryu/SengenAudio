/**
 * 音の強さの比を対数で表す値オブジェクト(デシベル単位)。
 * 減衰を負の値で表すため、範囲の検査は有限であることだけを課す。
 */
export class デシベル {
  private constructor(private readonly _値: number) {}

  static 生成する(値: number): デシベル {
    if (!Number.isFinite(値)) {
      throw new Error(`デシベルは有限な数値でなければなりません: ${値}`);
    }
    return new デシベル(値);
  }

  数値(): number {
    return this._値;
  }

  toString(): string {
    return `${this._値}デシベル`;
  }
}
