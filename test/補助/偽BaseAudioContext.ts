import { 偽AudioParam } from "./偽AudioParam.ts";

class 偽AudioWorklet implements AudioWorklet {
  async addModule(_moduleURL: string | URL, _options?: WorkletOptions): Promise<void> {}
}

class 偽AudioListener implements AudioListener {
  readonly forwardX: AudioParam = new 偽AudioParam();
  readonly forwardY: AudioParam = new 偽AudioParam();
  readonly forwardZ: AudioParam = new 偽AudioParam();
  readonly positionX: AudioParam = new 偽AudioParam();
  readonly positionY: AudioParam = new 偽AudioParam();
  readonly positionZ: AudioParam = new 偽AudioParam();
  readonly upX: AudioParam = new 偽AudioParam();
  readonly upY: AudioParam = new 偽AudioParam();
  readonly upZ: AudioParam = new 偽AudioParam();
  setOrientation(_x: number, _y: number, _z: number, _xUp: number, _yUp: number, _zUp: number): void {}
  setPosition(_x: number, _y: number, _z: number): void {}
}

export class 偽BaseAudioContext extends EventTarget implements BaseAudioContext {
  readonly audioWorklet: AudioWorklet = new 偽AudioWorklet();
  readonly currentTime: number = 0;
  destination: AudioDestinationNode;
  readonly listener: AudioListener = new 偽AudioListener();
  readonly sampleRate: number = 44100;
  readonly state: AudioContextState = "running";
  onstatechange: ((this: BaseAudioContext, ev: Event) => unknown) | null = null;

  constructor() {
    super();
  }

  createAnalyser(): AnalyserNode {
    throw new Error("未実装");
  }
  createBiquadFilter(): BiquadFilterNode {
    throw new Error("未実装");
  }
  createBuffer(): AudioBuffer {
    throw new Error("未実装");
  }
  createBufferSource(): AudioBufferSourceNode {
    throw new Error("未実装");
  }
  createChannelMerger(): ChannelMergerNode {
    throw new Error("未実装");
  }
  createChannelSplitter(): ChannelSplitterNode {
    throw new Error("未実装");
  }
  createConstantSource(): ConstantSourceNode {
    throw new Error("未実装");
  }
  createConvolver(): ConvolverNode {
    throw new Error("未実装");
  }
  createDelay(): DelayNode {
    throw new Error("未実装");
  }
  createDynamicsCompressor(): DynamicsCompressorNode {
    throw new Error("未実装");
  }
  createGain(): GainNode {
    throw new Error("未実装");
  }
  createIIRFilter(): IIRFilterNode {
    throw new Error("未実装");
  }
  createOscillator(): OscillatorNode {
    throw new Error("未実装");
  }
  createPanner(): PannerNode {
    throw new Error("未実装");
  }
  createPeriodicWave(): PeriodicWave {
    throw new Error("未実装");
  }
  createScriptProcessor(): ScriptProcessorNode {
    throw new Error("未実装");
  }
  createStereoPanner(): StereoPannerNode {
    throw new Error("未実装");
  }
  createWaveShaper(): WaveShaperNode {
    throw new Error("未実装");
  }
  decodeAudioData(): Promise<AudioBuffer> {
    throw new Error("未実装");
  }
  resume(): Promise<void> {
    return Promise.resolve();
  }
}
