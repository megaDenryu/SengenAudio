import { 配線ポート } from "../核/配線ポート.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import type { 演奏の予約 } from "./演奏コマンド.ts";
import type { 演奏予定表構築引数 } from "./演奏予定表構築引数.ts";
import type { I見張りの起床源, 起床コマンド } from "./見張りの起床源.ts";
import { 予定表起床実行コマンド } from "./予定表起床実行コマンド.ts";
import type { 予約補充コマンド } from "./予約補充コマンド.ts";

/**
 * 音声の時計に基づいて先読みし、予約された時刻の演奏コマンドを発行する予定表。
 */
export class 演奏予定表 {
  readonly on予約の補充が要る: 配線ポート<予約補充コマンド>;
  private readonly _作業場: I音声の作業場;
  private readonly _起床源: I見張りの起床源;
  private readonly _先読みの幅秒: number;
  private readonly _見張りの周期のミリ秒: number;
  private readonly _予約補充のしきい値: number;
  private readonly _予約一覧: 演奏の予約[] = [];
  private readonly _起床コマンド: 起床コマンド;
  private _動作中: boolean = false;

  constructor(引数: 演奏予定表構築引数) {
    if (引数.予約補充のしきい値 < 0) {
      throw new Error(`予約補充のしきい値は0以上でなければなりません: ${引数.予約補充のしきい値}`);
    }
    this._作業場 = 引数.作業場;
    this._起床源 = 引数.起床源;
    this._先読みの幅秒 = 引数.先読みの幅.数値();
    this._見張りの周期のミリ秒 = 引数.見張りの周期のミリ秒;
    this._予約補充のしきい値 = 引数.予約補充のしきい値;
    this.on予約の補充が要る = new 配線ポート<予約補充コマンド>("演奏予定表.on予約の補充が要る");
    this._起床コマンド = new 予定表起床実行コマンド(this);
  }

  予約する(予約: 演奏の予約): void {
    const 現在時刻 = this._作業場.現在時刻();
    if (予約.開始時刻.数値() < 現在時刻.数値()) {
      throw new Error(
        `既に過ぎた時刻の予約は受け付けられません: 予約時刻 ${予約.開始時刻.数値()}秒, 現在時刻 ${現在時刻.数値()}秒`,
      );
    }
    let 挿入位置 = this._予約一覧.length;
    for (let i = 0; i < this._予約一覧.length; i++) {
      if (予約.開始時刻.数値() < this._予約一覧[i].開始時刻.数値()) {
        挿入位置 = i;
        break;
      }
    }
    this._予約一覧.splice(挿入位置, 0, 予約);
  }

  始める(): void {
    if (this._動作中) return;
    this._動作中 = true;
    this._起床源.起こし始める({
      周期のミリ秒: this._見張りの周期のミリ秒,
      起こす: this._起床コマンド,
    });
    this._見張りを実行する();
  }

  やめる(): void {
    if (!this._動作中) return;
    this._動作中 = false;
    this._起床源.起こすのをやめる();
    this._予約一覧.length = 0;
  }

  get 動作中か(): boolean {
    return this._動作中;
  }

  get 予約件数(): number {
    return this._予約一覧.length;
  }

  _見張りを実行する(): void {
    if (!this._動作中) return;
    const 限界時刻 = this._作業場.現在時刻().数値() + this._先読みの幅秒;

    while (this._予約一覧.length > 0) {
      const 最初の予約 = this._予約一覧[0];
      if (最初の予約.開始時刻.数値() <= 限界時刻) {
        this._予約一覧.shift();
        最初の予約.コマンド.演奏する(最初の予約.開始時刻);
      } else {
        break;
      }
    }

    if (
      this.on予約の補充が要る.配線済みか &&
      this._予約一覧.length <= this._予約補充のしきい値
    ) {
      this.on予約の補充が要る.先.補充する();
    }
  }
}
