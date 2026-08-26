import { 音量の比 } from "../値/音量の比.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import { 音声部品 } from "../核/音声部品.ts";

export interface 全体の音量構築引数 {
  readonly 作業場: I音声の作業場;
  readonly 初期音量?: 音量の比;
}

/**
 * 信号全体の音量(利得)を調整する部品。
 */
export class 全体の音量 extends 音声部品 {
  private readonly _利得ノード: GainNode;
  private _現在の音量: 音量の比;

  constructor(引数: 全体の音量構築引数) {
    const 利得ノード = 引数.作業場.利得ノードを作る();
    const 初期音量 = 引数.初期音量 ?? 音量の比.最大();
    利得ノード.gain.value = 初期音量.数値();

    super({
      入力ノード: 利得ノード,
      出力ノード: 利得ノード,
    });

    this._利得ノード = 利得ノード;
    this._現在の音量 = 初期音量;
  }

  音量を設定する(比: 音量の比): this {
    this._破棄済みを検査する();
    this._利得ノード.gain.value = 比.数値();
    this._現在の音量 = 比;
    return this;
  }

  get 現在の音量(): 音量の比 {
    this._破棄済みを検査する();
    return this._現在の音量;
  }
}

export function 全体の音量を作る(
  引数: 全体の音量構築引数,
): 全体の音量 {
  return new 全体の音量(引数);
}
