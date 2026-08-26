import type { 周波数ヘルツ } from "../値/周波数ヘルツ.ts";
import type { 秒 } from "../値/秒.ts";
import type { 乱数の種 } from "../値/乱数の種.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import type { 音声部品 } from "../核/音声部品.ts";
import { 決定論的疑似乱数 } from "../部品/疑似乱数.ts";
import type { 濾波の種類 } from "../部品/濾波の種類.ts";
import { 音源の基底, 指数の傾斜の下限の利得 } from "./音源の基底.ts";

export interface 雑音帯域濾波設定 {
  readonly 種類: 濾波の種類;
  readonly 中心の周波数: 周波数ヘルツ;
  readonly 鋭さ: number;
}

export interface 雑音の音源構築引数 {
  readonly 作業場: I音声の作業場;
  readonly 種: 乱数の種;
  readonly 帯域の濾波: 雑音帯域濾波設定;
  readonly 減衰の秒数: 秒;
}

export interface 雑音発音引数 {
  readonly 開始時刻: 秒;
  readonly 長さ: 秒;
  readonly 出力先: 音声部品;
}

/**
 * 決定論的疑似乱数から生成した白色雑音に帯域濾波と減衰を施す音源。
 */
export class 雑音の音源 extends 音源の基底 {
  private readonly _種: 乱数の種;
  private readonly _帯域の濾波: 雑音帯域濾波設定;
  private readonly _減衰の秒数: 秒;

  constructor(引数: 雑音の音源構築引数) {
    super(引数.作業場);
    if (引数.帯域の濾波.鋭さ <= 0) {
      throw new Error(`鋭さは0より大きくなければなりません: ${引数.帯域の濾波.鋭さ}`);
    }
    this._種 = 引数.種;
    this._帯域の濾波 = 引数.帯域の濾波;
    this._減衰の秒数 = 引数.減衰の秒数;
  }

  鳴らす(引数: 雑音発音引数): void {
    const 発音台帳 = this.発音を始める(引数.出力先);

    const 標本率 = this.作業場.標本率();
    const 総秒数 = 引数.長さ.足す(this._減衰の秒数).数値();
    const 総標本数 = Math.max(1, Math.floor(総秒数 * 標本率));
    const 緩衝 = this.作業場.緩衝を作る({ チャンネル数: 1, 長さ: 総標本数, 標本率 });
    const 標本列 = 緩衝.getChannelData(0);
    const 乱数 = 決定論的疑似乱数.種から生成する(this._種);

    for (let 添字 = 0; 添字 < 総標本数; 添字++) {
      標本列[添字] = 乱数.次の音響標本を生成する();
    }

    const 再生ノード = this.作業場.緩衝の再生ノードを作る();
    再生ノード.buffer = 緩衝;
    const 濾波 = this.作業場.双二次濾波ノードを作る();
    const 利得 = this.作業場.利得ノードを作る();
    発音台帳.ノードを登録する(再生ノード);
    発音台帳.ノードを登録する(濾波);
    発音台帳.ノードを登録する(利得);

    const 開始秒 = 引数.開始時刻.数値();
    const 停止秒 = 開始秒 + 総秒数;

    濾波.type = this._帯域の濾波.種類.ブラウザの濾波ノードの種別名();
    濾波.frequency.setValueAtTime(this._帯域の濾波.中心の周波数.数値(), 開始秒);
    濾波.Q.value = this._帯域の濾波.鋭さ;

    利得.gain.setValueAtTime(1.0, 開始秒);
    利得.gain.exponentialRampToValueAtTime(指数の傾斜の下限の利得.数値(), 停止秒);

    再生ノード.connect(濾波);
    濾波.connect(利得);
    利得.connect(引数.出力先.入力ノード);

    再生ノード.onended = () => this.発音を終える(発音台帳);
    再生ノード.start(開始秒);
  }
}
