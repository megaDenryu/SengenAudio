import type { 周波数ヘルツ } from "../値/周波数ヘルツ.ts";
import { 秒 } from "../値/秒.ts";
import { 音量の比 } from "../値/音量の比.ts";
import { 乱数の種 } from "../値/乱数の種.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import type { 音声部品 } from "../核/音声部品.ts";
import { 決定論的疑似乱数 } from "../部品/疑似乱数.ts";
import { 濾波の種類 } from "../部品/濾波の種類.ts";
import { 音源の基底 } from "./音源の基底.ts";

const 余韻の秒数: 秒 = 秒.生成する(0.6);
const 胴の濾波が閉じきるまでの秒数: 秒 = 秒.生成する(0.4);
const 余韻の終わりの利得: 音量の比 = 音量の比.生成する(0.001);
const 撥いた直後の励起が減る速さの指数: number = 5;
const 保持が終わる長さの割合: number = 0.8;

export interface 撥弦胴濾波設定 {
  readonly 開始遮断周波数: 周波数ヘルツ;
  readonly 終了遮断周波数: 周波数ヘルツ;
}

export interface 撥弦合成の音源構築引数 {
  readonly 作業場: I音声の作業場;
  readonly 減衰の強さ: number;
  readonly 胴の濾波: 撥弦胴濾波設定;
  readonly 種?: 乱数の種;
}

export interface 撥弦発音引数 {
  readonly 開始時刻: 秒;
  readonly 周波数: 周波数ヘルツ;
  readonly 長さ: 秒;
  readonly 出力先: 音声部品;
}

/**
 * Karplus-Strong アルゴリズムにより整数の標本数で弦の応答を事前計算する撥弦音源。
 */
export class 撥弦合成の音源 extends 音源の基底 {
  private readonly _減衰の強さ: number;
  private readonly _胴の濾波: 撥弦胴濾波設定;
  private readonly _種: 乱数の種;

  constructor(引数: 撥弦合成の音源構築引数) {
    super(引数.作業場);
    if (引数.減衰の強さ <= 0 || 引数.減衰の強さ > 1) {
      throw new Error(`減衰の強さは0より大きく1以下でなければなりません: ${引数.減衰の強さ}`);
    }
    this._減衰の強さ = 引数.減衰の強さ;
    this._胴の濾波 = 引数.胴の濾波;
    this._種 = 引数.種 ?? 乱数の種.生成する(12345);
  }

  鳴らす(引数: 撥弦発音引数): void {
    const 発音台帳 = this.発音を始める(引数.出力先);

    const 標本率 = this.作業場.標本率();
    const 長さ = 引数.長さ.数値();
    const 周期の標本数 = Math.max(2, Math.round(標本率 / 引数.周波数.数値()));
    const 総標本数 = Math.floor((長さ + 余韻の秒数.数値()) * 標本率) + 周期の標本数 + 1;
    const 緩衝 = this.作業場.緩衝を作る({ チャンネル数: 1, 長さ: 総標本数, 標本率 });
    this._弦の応答を標本列へ書く(緩衝.getChannelData(0), 標本率, 引数.長さ, 周期の標本数);

    const 再生ノード = this.作業場.緩衝の再生ノードを作る();
    再生ノード.buffer = 緩衝;
    const 濾波 = this.作業場.双二次濾波ノードを作る();
    const 利得 = this.作業場.利得ノードを作る();
    発音台帳.ノードを登録する(再生ノード);
    発音台帳.ノードを登録する(濾波);
    発音台帳.ノードを登録する(利得);

    const 開始秒 = 引数.開始時刻.数値();
    const 余韻の終わりの秒 = 開始秒 + 長さ + 余韻の秒数.数値();
    濾波.type = 濾波の種類.低音通過().ブラウザの濾波ノードの種別名();
    濾波.frequency.setValueAtTime(this._胴の濾波.開始遮断周波数.数値(), 開始秒);
    濾波.frequency.exponentialRampToValueAtTime(
      this._胴の濾波.終了遮断周波数.数値(),
      開始秒 + 長さ + 胴の濾波が閉じきるまでの秒数.数値(),
    );
    利得.gain.setValueAtTime(1.0, 開始秒);
    利得.gain.setValueAtTime(1.0, 開始秒 + 長さ * 保持が終わる長さの割合);
    利得.gain.exponentialRampToValueAtTime(余韻の終わりの利得.数値(), 余韻の終わりの秒);

    再生ノード.connect(濾波);
    濾波.connect(利得);
    利得.connect(引数.出力先.入力ノード);

    再生ノード.onended = () => this.発音を終える(発音台帳);
    再生ノード.start(開始秒);
  }

  /**
   * 撥いた直後の雑音を1周期ぶん置き、それを平均しながら周回させて弦の減衰を作る。
   */
  private _弦の応答を標本列へ書く(
    標本列: Float32Array,
    標本率: number,
    長さ: 秒,
    周期の標本数: number,
  ): void {
    const 乱数 = 決定論的疑似乱数.種から生成する(this._種);
    for (let 添字 = 0; 添字 < 周期の標本数; 添字++) {
      const 励起の減り = Math.exp((-撥いた直後の励起が減る速さの指数 * 添字) / 周期の標本数);
      標本列[添字] = 乱数.次の音響標本を生成する() * 励起の減り;
    }
    const 周回数 = Math.max(1, (長さ.数値() * 標本率) / 周期の標本数);
    const 減衰 = Math.pow(this._減衰の強さ, 1 / 周回数);
    for (let 添字 = 周期の標本数; 添字 < 標本列.length; 添字++) {
      const 一周前 = 添字 - 周期の標本数;
      const さらに1つ前 = 一周前 - 1 >= 0 ? 標本列[一周前 - 1] : 0;
      標本列[添字] = 減衰 * (標本列[一周前] + さらに1つ前) * 0.5;
    }
  }
}
