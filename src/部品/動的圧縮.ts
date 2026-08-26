import { デシベル } from "../値/デシベル.ts";
import { 秒 } from "../値/秒.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import { 音声部品 } from "../核/音声部品.ts";

export interface 動的圧縮構築引数 {
  readonly 作業場: I音声の作業場;
  readonly 圧縮を始める音量?: デシベル;
  readonly 圧縮の折れ曲がりの幅?: デシベル;
  readonly 圧縮比?: number;
  readonly 立ち上がり秒?: 秒;
  readonly 戻り秒?: 秒;
}

/**
 * 音量の強弱の幅を狭めて音圧を均一化するコンプレッサー部品。
 */
export class 動的圧縮 extends 音声部品 {
  private readonly _圧縮ノード: DynamicsCompressorNode;

  constructor(引数: 動的圧縮構築引数) {
    const 圧縮ノード = 引数.作業場.動的圧縮ノードを作る();

    if (引数.圧縮を始める音量 !== undefined) {
      圧縮ノード.threshold.value = 引数.圧縮を始める音量.数値();
    }
    if (引数.圧縮の折れ曲がりの幅 !== undefined) {
      圧縮ノード.knee.value = 引数.圧縮の折れ曲がりの幅.数値();
    }
    if (引数.圧縮比 !== undefined) {
      圧縮ノード.ratio.value = 引数.圧縮比;
    }
    if (引数.立ち上がり秒 !== undefined) {
      圧縮ノード.attack.value = 引数.立ち上がり秒.数値();
    }
    if (引数.戻り秒 !== undefined) {
      圧縮ノード.release.value = 引数.戻り秒.数値();
    }

    super({
      入力ノード: 圧縮ノード,
      出力ノード: 圧縮ノード,
    });

    this._圧縮ノード = 圧縮ノード;
  }

  圧縮を始める音量を設定する(音量: デシベル): this {
    this.破棄済みを検査する();
    this._圧縮ノード.threshold.value = 音量.数値();
    return this;
  }

  圧縮の折れ曲がりの幅を設定する(幅: デシベル): this {
    this.破棄済みを検査する();
    this._圧縮ノード.knee.value = 幅.数値();
    return this;
  }

  圧縮比を設定する(比: number): this {
    this.破棄済みを検査する();
    this._圧縮ノード.ratio.value = 比;
    return this;
  }

  立ち上がり秒を設定する(時間: 秒): this {
    this.破棄済みを検査する();
    this._圧縮ノード.attack.value = 時間.数値();
    return this;
  }

  戻り秒を設定する(時間: 秒): this {
    this.破棄済みを検査する();
    this._圧縮ノード.release.value = 時間.数値();
    return this;
  }
}

export function 動的圧縮を作る(引数: 動的圧縮構築引数): 動的圧縮 {
  return new 動的圧縮(引数);
}
