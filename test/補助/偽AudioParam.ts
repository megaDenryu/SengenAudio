/**
 * テスト用の偽 AudioParam 実装。
 */
export class 偽AudioParam implements AudioParam {
  value: number = 0;
  automationRate: AutomationRate = "k-rate";
  readonly defaultValue: number = 0;
  readonly maxValue: number = 3.4028235e38;
  readonly minValue: number = -3.4028235e38;

  setValueAtTime(value: number, _startTime: number): AudioParam {
    this.value = value;
    return this;
  }

  linearRampToValueAtTime(value: number, _endTime: number): AudioParam {
    this.value = value;
    return this;
  }

  exponentialRampToValueAtTime(value: number, _endTime: number): AudioParam {
    this.value = value;
    return this;
  }

  setTargetAtTime(
    target: number,
    _startTime: number,
    _timeConstant: number,
  ): AudioParam {
    this.value = target;
    return this;
  }

  setValueCurveAtTime(
    _values: number[] | Float32Array,
    _startTime: number,
    _duration: number,
  ): AudioParam {
    return this;
  }

  cancelScheduledValues(_cancelTime: number): AudioParam {
    return this;
  }

  cancelAndHoldAtTime(_cancelTime: number): AudioParam {
    return this;
  }
}
