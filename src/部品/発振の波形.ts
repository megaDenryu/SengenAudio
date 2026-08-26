/**
 * 発振器が生む波の形を表す値オブジェクト。
 * ブラウザの音声機器が要求する波形の名前は、この型だけが知っている。
 */
export class 発振の波形 {
  private static readonly _正弦 = new 発振の波形("sine");
  private static readonly _矩形 = new 発振の波形("square");
  private static readonly _三角 = new 発振の波形("triangle");
  private static readonly _鋸 = new 発振の波形("sawtooth");

  private constructor(private readonly _ブラウザの波形名: OscillatorType) {}

  static 正弦(): 発振の波形 {
    return 発振の波形._正弦;
  }

  static 矩形(): 発振の波形 {
    return 発振の波形._矩形;
  }

  static 三角(): 発振の波形 {
    return 発振の波形._三角;
  }

  static 鋸(): 発振の波形 {
    return 発振の波形._鋸;
  }

  /**
   * ブラウザの発振ノードへ渡す波形の名前を取り出す。生の名前が出てよい唯一の口である。
   */
  ブラウザの発振ノードの波形名(): OscillatorType {
    return this._ブラウザの波形名;
  }
}
