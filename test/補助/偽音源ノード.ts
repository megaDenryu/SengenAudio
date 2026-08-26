import { 偽AudioNode } from "./偽AudioNode.ts";
import { 偽AudioParam } from "./偽AudioParam.ts";

export class 偽AudioBuffer implements AudioBuffer {
  readonly numberOfChannels: number;
  readonly length: number;
  readonly sampleRate: number;
  readonly duration: number;
  private readonly _データ: Float32Array<ArrayBuffer>[];

  constructor(numberOfChannels: number, length: number, sampleRate: number) {
    this.numberOfChannels = numberOfChannels;
    this.length = length;
    this.sampleRate = sampleRate;
    this.duration = length / sampleRate;
    this._データ = [];
    for (let i = 0; i < numberOfChannels; i++) {
      const バッファ = new ArrayBuffer(length * 4);
      this._データ.push(new Float32Array(バッファ));
    }
  }

  getChannelData(channel: number): Float32Array<ArrayBuffer> {
    const チャンネルデータ = this._データ[channel];
    if (チャンネルデータ === undefined) {
      throw new Error(`不正なチャンネル番号です: ${channel}`);
    }
    return チャンネルデータ;
  }

  copyFromChannel(
    destination: Float32Array,
    channelNumber: number,
    bufferOffset?: number,
  ): void {
    const チャンネル = this.getChannelData(channelNumber);
    const 開始 = bufferOffset ?? 0;
    destination.set(チャンネル.subarray(開始, 開始 + destination.length));
  }

  copyToChannel(
    source: Float32Array,
    channelNumber: number,
    bufferOffset?: number,
  ): void {
    const チャンネル = this.getChannelData(channelNumber);
    const 開始 = bufferOffset ?? 0;
    チャンネル.set(source, 開始);
  }
}

export class 偽AudioDestinationNode
  extends 偽AudioNode
  implements AudioDestinationNode
{
  maxChannelCount: number = 2;
}

export class 偽AudioBufferSourceNode
  extends 偽AudioNode
  implements AudioBufferSourceNode
{
  buffer: AudioBuffer | null = null;
  readonly playbackRate: AudioParam = new 偽AudioParam();
  readonly detune: AudioParam = new 偽AudioParam();
  loop: boolean = false;
  loopStart: number = 0;
  loopEnd: number = 0;
  onended: ((this: AudioScheduledSourceNode, ev: Event) => unknown) | null = null;
  start(_when?: number, _offset?: number, _duration?: number): void {}
  stop(_when?: number): void {}
}

export class 偽OscillatorNode
  extends 偽AudioNode
  implements OscillatorNode
{
  type: OscillatorType = "sine";
  readonly frequency: AudioParam = new 偽AudioParam();
  readonly detune: AudioParam = new 偽AudioParam();
  onended: ((this: AudioScheduledSourceNode, ev: Event) => unknown) | null = null;
  start(_when?: number): void {}
  stop(_when?: number): void {}
  setPeriodicWave(_periodicWave: PeriodicWave): void {}
}
