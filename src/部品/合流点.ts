import { 音量の比 } from "../値/音量の比.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import { 音声部品 } from "../核/音声部品.ts";

export interface 合流点構築引数 {
  readonly 作業場: I音声の作業場;
  readonly 初期音量?: 音量の比;
}

interface 送り先情報 {
  readonly 送り先部品: 音声部品;
  readonly 送り利得ノード: GainNode;
}

/**
 * 複数の音源や部品からの信号を束ねる合流点部品。
 * 主経路への出力に加え、センド効果等のための別経路への分岐(送り先)を持つことができる。
 */
export class 合流点 extends 音声部品 {
  private readonly _作業場: I音声の作業場;
  private readonly _主利得ノード: GainNode;
  private readonly _送り先一覧: 送り先情報[] = [];

  constructor(引数: 合流点構築引数) {
    const 主利得ノード = 引数.作業場.利得ノードを作る();
    const 初期音量 = 引数.初期音量 ?? 音量の比.最大();
    主利得ノード.gain.value = 初期音量.数値();

    super({
      入力ノード: 主利得ノード,
      出力ノード: 主利得ノード,
    });

    this._作業場 = 引数.作業場;
    this._主利得ノード = 主利得ノード;
  }

  /**
   * 主経路とは別に、指定した音声部品へ信号を分岐して送る。
   */
  送り先を足す(送り先: 音声部品, 量: 音量の比): this {
    this._破棄済みを検査する();
    if (送り先.破棄済みか) {
      throw new Error("破棄済みの音声部品を送り先に指定することはできません");
    }

    const 送り利得ノード = this._作業場.利得ノードを作る();
    送り利得ノード.gain.value = 量.数値();

    this.入力ノード.connect(送り利得ノード);
    送り利得ノード.connect(送り先.入力ノード);

    this.資源台帳.ノードを登録する(送り利得ノード);
    this._送り先一覧.push({ 送り先部品: 送り先, 送り利得ノード });

    return this;
  }

  音量を設定する(比: 音量の比): this {
    this._破棄済みを検査する();
    this._主利得ノード.gain.value = 比.数値();
    return this;
  }

  get 送り先数(): number {
    this._破棄済みを検査する();
    return this._送り先一覧.length;
  }
}

export function 合流点を作る(引数: 合流点構築引数): 合流点 {
  return new 合流点(引数);
}
