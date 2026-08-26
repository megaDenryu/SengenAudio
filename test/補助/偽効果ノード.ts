import { 偽AudioNode } from "./偽AudioNode.ts";
import { 偽AudioParam } from "./偽AudioParam.ts";

export class 偽GainNode extends 偽AudioNode implements GainNode {
  readonly gain: AudioParam = new 偽AudioParam();
}

export class 偽DelayNode extends 偽AudioNode implements DelayNode {
  readonly delayTime: AudioParam = new 偽AudioParam();
}

export class 偽ConvolverNode extends 偽AudioNode implements ConvolverNode {
  buffer: AudioBuffer | null = null;
  normalize: boolean = true;
}

export class 偽BiquadFilterNode
  extends 偽AudioNode
  implements BiquadFilterNode
{
  type: BiquadFilterType = "lowpass";
  readonly frequency: AudioParam = new 偽AudioParam();
  readonly detune: AudioParam = new 偽AudioParam();
  readonly Q: AudioParam = new 偽AudioParam();
  readonly gain: AudioParam = new 偽AudioParam();

  getFrequencyResponse(
    _frequencyHz: Float32Array,
    _magResponse: Float32Array,
    _phaseResponse: Float32Array,
  ): void {}
}

export class 偽DynamicsCompressorNode
  extends 偽AudioNode
  implements DynamicsCompressorNode
{
  readonly threshold: AudioParam = new 偽AudioParam();
  readonly knee: AudioParam = new 偽AudioParam();
  readonly ratio: AudioParam = new 偽AudioParam();
  readonly reduction: number = 0;
  readonly attack: AudioParam = new 偽AudioParam();
  readonly release: AudioParam = new 偽AudioParam();
}
