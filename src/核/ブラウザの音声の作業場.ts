import { 秒 } from "../値/秒.ts";
import type { I音声の作業場, 緩衝生成引数 } from "./音声の作業場.ts";

export type 作業場の状態 = "停止中" | "動作中" | "閉鎖済み";

/**
 * ブラウザの AudioContext を内包する作業場実装。
 * 生の AudioContext を隠蔽し、安全なノード生成と状態管理を提供する。
 */
export class ブラウザの音声の作業場 implements I音声の作業場 {
  private constructor(private readonly _文脈: AudioContext) {}

  static async 作成する(): Promise<ブラウザの音声の作業場> {
    const 文脈 = new AudioContext();
    return new ブラウザの音声の作業場(文脈);
  }

  現在時刻(): 秒 {
    return 秒.生成する(this._文脈.currentTime);
  }

  標本率(): number {
    return this._文脈.sampleRate;
  }

  利得ノードを作る(): GainNode {
    return this._文脈.createGain();
  }

  遅延ノードを作る(最大の遅延: 秒): DelayNode {
    return this._文脈.createDelay(最大の遅延.数値());
  }

  畳み込みノードを作る(): ConvolverNode {
    return this._文脈.createConvolver();
  }

  双二次濾波ノードを作る(): BiquadFilterNode {
    return this._文脈.createBiquadFilter();
  }

  動的圧縮ノードを作る(): DynamicsCompressorNode {
    return this._文脈.createDynamicsCompressor();
  }

  緩衝を作る(引数: 緩衝生成引数): AudioBuffer {
    return this._文脈.createBuffer(
      引数.チャンネル数,
      引数.長さ,
      引数.標本率,
    );
  }

  緩衝の再生ノードを作る(): AudioBufferSourceNode {
    return this._文脈.createBufferSource();
  }

  発振ノードを作る(): OscillatorNode {
    return this._文脈.createOscillator();
  }

  出力先ノード(): AudioDestinationNode {
    return this._文脈.destination;
  }

  async 再開する(): Promise<void> {
    await this._文脈.resume();
  }

  状態(): 作業場の状態 {
    switch (this._文脈.state) {
      case "running":
        return "動作中";
      case "closed":
        return "閉鎖済み";
      case "suspended":
      default:
        return "停止中";
    }
  }
}
