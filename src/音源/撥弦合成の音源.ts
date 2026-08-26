import { 資源台帳 } from "../核/資源台帳.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import {
  type 撥弦胴濾波設定,
  type 撥弦合成の音源構築引数,
  type 撥弦発音引数,
  弦の応答標本列を計算する,
} from "./撥弦合成の設定.ts";

/**
 * Karplus-Strong アルゴリズムにより整数の標本数で弦の応答を事前計算する撥弦音源。
 */
export class 撥弦合成の音源 {
  private readonly _作業場: I音声の作業場;
  private readonly _減衰の強さ: number;
  private readonly _胴の濾波: 撥弦胴濾波設定;
  private readonly _種: number;
  private readonly _進行中の発音一覧: Set<資源台帳> = new Set();
  private _破棄済み: boolean = false;

  constructor(引数: 撥弦合成の音源構築引数) {
    if (引数.減衰の強さ <= 0 || 引数.減衰の強さ > 1) {
      throw new Error(`減衰の強さは0より大きく1以下でなければなりません: ${引数.減衰の強さ}`);
    }
    this._作業場 = 引数.作業場;
    this._減衰の強さ = 引数.減衰の強さ;
    this._胴の濾波 = 引数.胴の濾波;
    this._種 = 引数.種 ?? 12345;
  }

  鳴らす(引数: 撥弦発音引数): void {
    if (this._破棄済み) throw new Error("破棄済みの音源では鳴らせません");
    if (引数.出力先.破棄済みか) throw new Error("破棄済みの音声部品へは出力できません");

    const 標本率 = this._作業場.標本率();
    const 周波数 = 引数.周波数.数値();
    const 長さ = 引数.長さ.数値();
    const 周期の標本数 = Math.max(2, Math.round(標本率 / 周波数));
    const 総標本数 = Math.floor((長さ + 0.6) * 標本率) + 周期の標本数 + 1;
    const 緩衝 = this._作業場.緩衝を作る({ チャンネル数: 1, 長さ: 総標本数, 標本率 });

    弦の応答標本列を計算する({
      標本列: 緩衝.getChannelData(0),
      標本率,
      周波数,
      長さ,
      減衰の強さ: this._減衰の強さ,
      種: this._種,
      周期の標本数,
      総標本数,
    });

    const 発音台帳 = new 資源台帳();
    this._進行中の発音一覧.add(発音台帳);

    const 再生ノード = this._作業場.緩衝の再生ノードを作る();
    再生ノード.buffer = 緩衝;
    const 濾波 = this._作業場.双二次濾波ノードを作る();
    const 利得 = this._作業場.利得ノードを作る();
    発音台帳.ノードを登録する(再生ノード);
    発音台帳.ノードを登録する(濾波);
    発音台帳.ノードを登録する(利得);

    const 開始秒 = 引数.開始時刻.数値();
    濾波.type = "lowpass";
    濾波.frequency.setValueAtTime(this._胴の濾波.開始遮断周波数.数値(), 開始秒);
    濾波.frequency.exponentialRampToValueAtTime(this._胴の濾波.終了遮断周波数.数値(), 開始秒 + 長さ + 0.4);
    利得.gain.setValueAtTime(1.0, 開始秒);
    利得.gain.setValueAtTime(1.0, 開始秒 + 長さ * 0.8);
    利得.gain.exponentialRampToValueAtTime(0.001, 開始秒 + 長さ + 0.6);

    再生ノード.connect(濾波);
    濾波.connect(利得);
    利得.connect(引数.出力先.入力ノード);

    再生ノード.onended = () => this._発音を終了する(発音台帳);
    再生ノード.start(開始秒);
  }

  private _発音を終了する(発音台帳: 資源台帳): void {
    if (!発音台帳.破棄済みか) 発音台帳.すべて破棄する();
    this._進行中の発音一覧.delete(発音台帳);
  }

  破棄する(): void {
    if (this._破棄済み) {
      throw new Error("撥弦合成の音源は既に破棄されています。二重破棄はできません");
    }
    this._破棄済み = true;
    for (const 台帳 of this._進行中の発音一覧) {
      if (!台帳.破棄済みか) 台帳.すべて破棄する();
    }
    this._進行中の発音一覧.clear();
  }

  get 破棄済みか(): boolean {
    return this._破棄済み;
  }
}
