/**
 * 決定論的疑似乱数の状態の初期値を表す値オブジェクト。
 * 0でない整数のみを受け付ける。Xorshiftの状態が0になると同じ値を返し続けて乱数にならないためである。
 */
export class 乱数の種 {
  private constructor(private readonly _値: number) {}

  static 生成する(値: number): 乱数の種 {
    if (!Number.isInteger(値)) {
      throw new Error(`乱数の種は整数でなければなりません: ${値}`);
    }
    if ((値 >>> 0) === 0) {
      throw new Error(`乱数の種は32ビットの状態へ写したときに0にならない整数でなければなりません: ${値}`);
    }
    return new 乱数の種(値);
  }

  /**
   * 1つ隣の種を返す。左右のチャンネルのように、揃っては困る2つの乱数列を作るために使う。
   * 0は種になれないため、隣が0になる種の隣は1とする。
   */
  隣の種(): 乱数の種 {
    const 隣 = this._値 + 1;
    return 乱数の種.生成する((隣 >>> 0) === 0 ? 1 : 隣);
  }

  数値(): number {
    return this._値;
  }
}
