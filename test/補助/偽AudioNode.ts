import { 偽BaseAudioContext } from "./偽BaseAudioContext.ts";

/**
 * テスト用の偽 AudioNode 基底クラス。
 * ノード間の接続・切断の記録を保持する。
 */
export class 偽AudioNode extends EventTarget implements AudioNode {
  readonly context: BaseAudioContext = new 偽BaseAudioContext();
  readonly numberOfInputs: number = 1;
  readonly numberOfOutputs: number = 1;
  channelCount: number = 2;
  channelCountMode: ChannelCountMode = "max";
  channelInterpretation: ChannelInterpretation = "speakers";

  readonly 接続先一覧: AudioNode[] = [];
  切断回数: number = 0;

  connect(destinationNode: AudioNode, _output?: number, _input?: number): AudioNode;
  connect(destinationParam: AudioParam, _output?: number): void;
  connect(
    destination: AudioNode | AudioParam,
    _output?: number,
    _input?: number,
  ): AudioNode | void {
    if ("connect" in destination) {
      this.接続先一覧.push(destination);
      return destination;
    }
  }

  disconnect(): void;
  disconnect(output: number): void;
  disconnect(destinationNode: AudioNode): void;
  disconnect(destinationNode: AudioNode, output: number): void;
  disconnect(destinationNode: AudioNode, output: number, input: number): void;
  disconnect(destinationParam: AudioParam): void;
  disconnect(destinationParam: AudioParam, output: number): void;
  disconnect(_destination?: AudioNode | AudioParam | number): void {
    this.切断回数++;
    this.接続先一覧.length = 0;
  }
}
