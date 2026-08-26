/**
 * 音量の比率(ゲイン)を表す値オブジェクト。
 * 0以上1以下の有限な数値のみを受け付ける。
 */
export class 音量の比 {
  private constructor(private readonly _値: number) {}

  static 生成する(値: number): 音量の比 {
    if (!Number.isFinite(値) || 値 < 0 || 値 > 1) {
      throw new Error(`音量の比は0以上1以下の有限な数値でなければなりません: ${値}`);
    }
    return new 音量の比(値);
  }

  static 無音(): 音量の比 {
    return new 音量の比(0);
  }

  static 最大(): 音量の比 {
    return new 音量の比(1);
  }

  掛け算する(他: 音量の比): 音量の比 {
    return 音量の比.生成する(this._値 * 他._値);
  }

  数値(): number {
    return this._値;
  }
}
