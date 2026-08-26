import type { 起床コマンド } from "./見張りの起床源.ts";

export interface 起床実行対象 {
  _見張りを実行する(): void;
}

export class 予定表起床実行コマンド implements 起床コマンド {
  constructor(private readonly _対象: 起床実行対象) {}

  起きる(): void {
    this._対象._見張りを実行する();
  }
}
