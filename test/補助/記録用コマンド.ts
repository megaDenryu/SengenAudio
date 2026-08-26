import type { 秒 } from "../../src/値/秒.ts";
import type { 演奏コマンド } from "../../src/演奏/演奏コマンド.ts";
import type { 予約補充コマンド } from "../../src/演奏/予約補充コマンド.ts";

export class 記録用演奏コマンド implements 演奏コマンド {
  readonly 実行された時刻一覧: number[] = [];

  演奏する(開始時刻: 秒): void {
    this.実行された時刻一覧.push(開始時刻.数値());
  }
}

export class 記録用予約補充コマンド implements 予約補充コマンド {
  補充された回数: number = 0;

  補充する(): void {
    this.補充された回数++;
  }
}
