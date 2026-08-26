import { 秒 } from "../値/秒.ts";

/**
 * 緩衝(AudioBuffer)を生成する際の引数型。
 */
export interface 緩衝生成引数 {
  readonly チャンネル数: number;
  readonly 長さ: number;
  readonly 標本率: number;
}

/**
 * 音声の作業場が外部へ公開する最小の規約インターフェース。
 * 生の AudioContext を直接公開せず、ノード生成と時計の参照口を提供する。
 */
export interface I音声の作業場 {
  現在時刻(): 秒;
  標本率(): number;
  利得ノードを作る(): GainNode;
  遅延ノードを作る(最大の遅延: 秒): DelayNode;
  畳み込みノードを作る(): ConvolverNode;
  双二次濾波ノードを作る(): BiquadFilterNode;
  動的圧縮ノードを作る(): DynamicsCompressorNode;
  緩衝を作る(引数: 緩衝生成引数): AudioBuffer;
  緩衝の再生ノードを作る(): AudioBufferSourceNode;
  発振ノードを作る(): OscillatorNode;
  出力先ノード(): AudioDestinationNode;
}
