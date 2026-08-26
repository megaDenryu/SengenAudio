import { 秒 } from "../値/秒.ts";
import { 音量の比 } from "../値/音量の比.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import { 音声部品 } from "../核/音声部品.ts";

export interface 遅延構築引数 {
  readonly 作業場: I音声の作業場;
  readonly 遅延の長さ: 秒;
  readonly 帰還の比: 音量の比;
  readonly 最大の遅延?: 秒;
}

/**
 * 信号に遅延(エコー/ディレイ)とフィードバック減衰を付加する部品。
 */
export class 遅延 extends 音声部品 {
  private readonly _遅延ノード: DelayNode;
  private readonly _帰還ノード: GainNode;

  constructor(引数: 遅延構築引数) {
    const 最大の遅延 = 引数.最大の遅延 ?? 秒.生成する(Math.max(5, 引数.遅延の長さ.数値() * 2));
    const 入力ノード = 引数.作業場.利得ノードを作る();
    const 出力ノード = 引数.作業場.利得ノードを作る();
    const 遅延ノード = 引数.作業場.遅延ノードを作る(最大の遅延);
    const 帰還ノード = 引数.作業場.利得ノードを作る();

    遅延ノード.delayTime.value = 引数.遅延の長さ.数値();
    帰還ノード.gain.value = 引数.帰還の比.数値();

    // 内部接続
    入力ノード.connect(出力ノード);
    入力ノード.connect(遅延ノード);
    遅延ノード.connect(出力ノード);
    遅延ノード.connect(帰還ノード);
    帰還ノード.connect(遅延ノード);

    super({
      入力ノード,
      出力ノード,
    });

    this._遅延ノード = 遅延ノード;
    this._帰還ノード = 帰還ノード;

    this.資源台帳.ノードを登録する(遅延ノード);
    this.資源台帳.ノードを登録する(帰還ノード);
  }

  遅延の長さを設定する(長さ: 秒): this {
    this._破棄済みを検査する();
    this._遅延ノード.delayTime.value = 長さ.数値();
    return this;
  }

  帰還の比を設定する(比: 音量の比): this {
    this._破棄済みを検査する();
    this._帰還ノード.gain.value = 比.数値();
    return this;
  }
}

export function 遅延を作る(引数: 遅延構築引数): 遅延 {
  return new 遅延(引数);
}
