import { 秒 } from "../../src/値/秒.ts";
import type {
  I音声の作業場,
  緩衝生成引数,
} from "../../src/核/音声の作業場.ts";
import {
  偽GainNode,
  偽DelayNode,
  偽ConvolverNode,
  偽BiquadFilterNode,
  偽DynamicsCompressorNode,
} from "./偽効果ノード.ts";
import {
  偽AudioBuffer,
  偽AudioDestinationNode,
  偽AudioBufferSourceNode,
  偽OscillatorNode,
} from "./偽音源ノード.ts";

/**
 * Node.js のテスト環境で動作する I音声の作業場 のモック実装。
 * 音声出力は行わず、接続の記録と時刻の進行のみを扱う。
 */
export class 偽音声の作業場 implements I音声の作業場 {
  readonly 作った発振ノード一覧: 偽OscillatorNode[] = [];
  readonly 作った動的圧縮ノード一覧: 偽DynamicsCompressorNode[] = [];
  private _現在時刻秒: number = 0;
  private readonly _標本率: number;
  private readonly _出力先: 偽AudioDestinationNode;

  constructor(標本率: number = 44100) {
    this._標本率 = 標本率;
    this._出力先 = new 偽AudioDestinationNode();
  }

  現在時刻(): 秒 {
    return 秒.生成する(this._現在時刻秒);
  }

  時刻を進める(進める秒数: 秒): void {
    this._現在時刻秒 += 進める秒数.数値();
  }

  標本率(): number {
    return this._標本率;
  }

  利得ノードを作る(): GainNode {
    return new 偽GainNode();
  }

  遅延ノードを作る(_最大の遅延: 秒): DelayNode {
    return new 偽DelayNode();
  }

  畳み込みノードを作る(): ConvolverNode {
    return new 偽ConvolverNode();
  }

  双二次濾波ノードを作る(): BiquadFilterNode {
    return new 偽BiquadFilterNode();
  }

  動的圧縮ノードを作る(): DynamicsCompressorNode {
    const ノード = new 偽DynamicsCompressorNode();
    this.作った動的圧縮ノード一覧.push(ノード);
    return ノード;
  }

  緩衝を作る(引数: 緩衝生成引数): AudioBuffer {
    return new 偽AudioBuffer(引数.チャンネル数, 引数.長さ, 引数.標本率);
  }

  緩衝の再生ノードを作る(): AudioBufferSourceNode {
    return new 偽AudioBufferSourceNode();
  }

  発振ノードを作る(): OscillatorNode {
    const ノード = new 偽OscillatorNode();
    this.作った発振ノード一覧.push(ノード);
    return ノード;
  }

  出力先ノード(): AudioDestinationNode {
    return this._出力先;
  }
}
