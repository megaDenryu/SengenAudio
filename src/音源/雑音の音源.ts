import { 資源台帳 } from "../核/資源台帳.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import { 決定論的疑似乱数 } from "../部品/疑似乱数.ts";
import { 濾波の種類をWebAudio形式へ変換する } from "../部品/濾波の種類.ts";
import type {
  雑音帯域濾波設定,
  雑音の音源構築引数,
  雑音発音引数,
} from "./雑音の設定.ts";

/**
 * 決定論的疑似乱数から生成した白色雑音に帯域濾波と減衰を施す音源。
 */
export class 雑音の音源 {
  private readonly _作業場: I音声の作業場;
  private readonly _種: number;
  private readonly _帯域の濾波: 雑音帯域濾波設定;
  private readonly _減衰の秒数: number;
  private readonly _進行中の発音一覧: Set<資源台帳> = new Set();
  private _破棄済み: boolean = false;

  constructor(引数: 雑音の音源構築引数) {
    if (引数.帯域の濾波.鋭さ <= 0) {
      throw new Error(`鋭さは0より大きくなければなりません: ${引数.帯域の濾波.鋭さ}`);
    }
    this._作業場 = 引数.作業場;
    this._種 = 引数.種;
    this._帯域の濾波 = 引数.帯域の濾波;
    this._減衰の秒数 = 引数.減衰の秒数.数値();
  }

  鳴らす(引数: 雑音発音引数): void {
    if (this._破棄済み) {
      throw new Error("破棄済みの音源では鳴らせません");
    }
    if (引数.出力先.破棄済みか) {
      throw new Error("破棄済みの音声部品へは出力できません");
    }

    const 標本率 = this._作業場.標本率();
    const 総秒数 = 引数.長さ.数値() + this._減衰の秒数;
    const 総標本数 = Math.max(1, Math.floor(総秒数 * 標本率));
    const 緩衝 = this._作業場.緩衝を作る({ チャンネル数: 1, 長さ: 総標本数, 標本率 });
    const 標本列 = 緩衝.getChannelData(0);
    const 乱数 = 決定論的疑似乱数.種から生成する(this._種);

    for (let i = 0; i < 総標本数; i++) {
      標本列[i] = 乱数.次の音響標本を生成する();
    }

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
    const 停止秒 = 開始秒 + 総秒数;

    濾波.type = 濾波の種類をWebAudio形式へ変換する(this._帯域の濾波.種類);
    濾波.frequency.setValueAtTime(this._帯域の濾波.中心の周波数.数値(), 開始秒);
    濾波.Q.value = this._帯域の濾波.鋭さ;

    利得.gain.setValueAtTime(1.0, 開始秒);
    利得.gain.exponentialRampToValueAtTime(0.0001, 停止秒);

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
      throw new Error("雑音の音源は既に破棄されています。二重破棄はできません");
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
