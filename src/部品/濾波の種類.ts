/**
 * 双二次濾波器がどの帯域を通すかを表す値オブジェクト。
 * ブラウザの音声機器が要求する種別の名前は、この型だけが知っている。
 */
export class 濾波の種類 {
  private static readonly _低音通過 = new 濾波の種類("lowpass");
  private static readonly _高音通過 = new 濾波の種類("highpass");
  private static readonly _帯域通過 = new 濾波の種類("bandpass");

  private constructor(private readonly _ブラウザの種別名: BiquadFilterType) {}

  static 低音通過(): 濾波の種類 {
    return 濾波の種類._低音通過;
  }

  static 高音通過(): 濾波の種類 {
    return 濾波の種類._高音通過;
  }

  static 帯域通過(): 濾波の種類 {
    return 濾波の種類._帯域通過;
  }

  /**
   * ブラウザの濾波ノードへ渡す種別の名前を取り出す。生の名前が出てよい唯一の口である。
   */
  ブラウザの濾波ノードの種別名(): BiquadFilterType {
    return this._ブラウザの種別名;
  }
}
