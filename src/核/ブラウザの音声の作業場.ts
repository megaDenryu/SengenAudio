import { 秒 } from "../値/秒.ts";
import type { I音声の作業場, 緩衝生成引数 } from "./音声の作業場.ts";

export type 作業場の状態 = "停止中" | "動作中" | "閉鎖済み" | "中断中";

/**
 * ブラウザの AudioContext を内包する作業場実装。
 * 生の AudioContext を隠蔽し、安全なノード生成と状態管理を提供する。
 */
export class ブラウザの音声の作業場 implements I音声の作業場 {
  private _破棄済み: boolean = false;

  private constructor(private readonly _音声処理の場: AudioContext) {}

  static 作成する(音声処理の場: AudioContext = new AudioContext()): ブラウザの音声の作業場 {
    return new ブラウザの音声の作業場(音声処理の場);
  }

  現在時刻(): 秒 {
    return 秒.生成する(this._音声処理の場.currentTime);
  }

  標本率(): number {
    return this._音声処理の場.sampleRate;
  }

  利得ノードを作る(): GainNode {
    return this._音声処理の場.createGain();
  }

  遅延ノードを作る(最大の遅延: 秒): DelayNode {
    return this._音声処理の場.createDelay(最大の遅延.数値());
  }

  畳み込みノードを作る(): ConvolverNode {
    return this._音声処理の場.createConvolver();
  }

  双二次濾波ノードを作る(): BiquadFilterNode {
    return this._音声処理の場.createBiquadFilter();
  }

  動的圧縮ノードを作る(): DynamicsCompressorNode {
    return this._音声処理の場.createDynamicsCompressor();
  }

  緩衝を作る(引数: 緩衝生成引数): AudioBuffer {
    return this._音声処理の場.createBuffer(
      引数.チャンネル数,
      引数.長さ,
      引数.標本率,
    );
  }

  緩衝の再生ノードを作る(): AudioBufferSourceNode {
    return this._音声処理の場.createBufferSource();
  }

  発振ノードを作る(): OscillatorNode {
    return this._音声処理の場.createOscillator();
  }

  出力先ノード(): AudioDestinationNode {
    return this._音声処理の場.destination;
  }

  async 再開する(): Promise<void> {
    await this._音声処理の場.resume();
  }

  async 破棄する(): Promise<void> {
    if (this._破棄済み) {
      throw new Error("ブラウザの音声の作業場は既に破棄されています。二重破棄はできません");
    }
    this._破棄済み = true;
    await this._音声処理の場.close();
  }

  状態(): 作業場の状態 {
    switch (this._音声処理の場.state) {
      case "running":
        return "動作中";
      case "closed":
        return "閉鎖済み";
      case "suspended":
        return "停止中";
      case "interrupted":
        return "中断中";
    }
    throw new Error(`未知の作業場の状態です: ${this._音声処理の場.state}`);
  }
}
