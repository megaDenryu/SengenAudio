import type { ミリ秒 } from "../値/ミリ秒.ts";
import type { 秒 } from "../値/秒.ts";
import { 配線ポート, type 配線可能 } from "../核/配線ポート.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import type { 演奏の予約 } from "./演奏コマンド.ts";
import type { I見張りの起床源, 起床コマンド } from "./見張りの起床源.ts";

/**
 * 演奏予定表の予約が尽きかけたときに、予約の補充を求められる側の規約インターフェース。
 */
export interface 予約補充コマンド {
  補充する(): void;
}

export interface 演奏予定表構築引数 {
  readonly 作業場: I音声の作業場;
  readonly 起床源: I見張りの起床源;
  readonly 先読みの幅: 秒;
  readonly 見張りの周期: ミリ秒;
  readonly 予約補充のしきい値: number;
}

/**
 * 音声の時計に基づいて先読みし、予約された時刻の演奏コマンドを発行する予定表。
 * 起床源に自分自身を起床コマンドとして渡すため、見張りの1周は起床コマンドの規約として公開されている。
 */
export class 演奏予定表 implements 起床コマンド, 配線可能<予約補充コマンド> {
  readonly on予約の補充が要る: 配線ポート<予約補充コマンド>;
  private readonly _作業場: I音声の作業場;
  private readonly _起床源: I見張りの起床源;
  private readonly _先読みの幅: 秒;
  private readonly _見張りの周期: ミリ秒;
  private readonly _予約補充のしきい値: number;
  private readonly _予約一覧: 演奏の予約[] = [];
  private _動作中: boolean = false;

  constructor(引数: 演奏予定表構築引数) {
    if (引数.予約補充のしきい値 < 0) {
      throw new Error(`予約補充のしきい値は0以上でなければなりません: ${引数.予約補充のしきい値}`);
    }
    this._作業場 = 引数.作業場;
    this._起床源 = 引数.起床源;
    this._先読みの幅 = 引数.先読みの幅;
    this._見張りの周期 = 引数.見張りの周期;
    this._予約補充のしきい値 = 引数.予約補充のしきい値;
    this.on予約の補充が要る = new 配線ポート<予約補充コマンド>("演奏予定表.on予約の補充が要る");
  }

  配線する(補充: 予約補充コマンド): this {
    this.on予約の補充が要る.配線する(補充);
    return this;
  }

  予約する(予約: 演奏の予約): void {
    const 現在時刻 = this._作業場.現在時刻();
    if (予約.開始時刻.より前か(現在時刻)) {
      throw new Error(
        `既に過ぎた時刻の予約は受け付けられません: 予約時刻 ${予約.開始時刻}, 現在時刻 ${現在時刻}`,
      );
    }
    let 挿入位置 = this._予約一覧.length;
    for (let 添字 = 0; 添字 < this._予約一覧.length; 添字++) {
      if (予約.開始時刻.より前か(this._予約一覧[添字].開始時刻)) {
        挿入位置 = 添字;
        break;
      }
    }
    this._予約一覧.splice(挿入位置, 0, 予約);
  }

  始める(): void {
    if (this._動作中) {
      throw new Error("演奏予定表は既に始まっています。二重の開始はできません");
    }
    this._動作中 = true;
    this._起床源.起こし始める({
      周期: this._見張りの周期,
      起こす: this,
    });
    this.起きる();
  }

  やめる(): void {
    if (!this._動作中) {
      throw new Error("演奏予定表はまだ始まっていません。始まっていない予定表をやめることはできません");
    }
    this._動作中 = false;
    this._起床源.起こすのをやめる();
    this._予約一覧.length = 0;
  }

  /**
   * 起床源に起こされて見張りを1周する。先読みの幅の内側に来た予約を順に演奏し、残りがしきい値を割ったら補充を求める。
   */
  起きる(): void {
    if (!this._動作中) {
      return;
    }
    const 限界時刻 = this._作業場.現在時刻().足す(this._先読みの幅);
    while (this._予約一覧.length > 0) {
      const 最初の予約 = this._予約一覧[0];
      if (!最初の予約.開始時刻.以前か(限界時刻)) {
        break;
      }
      this._予約一覧.shift();
      最初の予約.コマンド.演奏する(最初の予約.開始時刻);
    }
    if (this.on予約の補充が要る.配線済みか && this._予約一覧.length <= this._予約補充のしきい値) {
      this.on予約の補充が要る.先.補充する();
    }
  }

  get 動作中か(): boolean {
    return this._動作中;
  }

  get 予約件数(): number {
    return this._予約一覧.length;
  }
}
