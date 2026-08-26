import type { 秒 } from "../値/秒.ts";

/**
 * 指定した時刻に1つの演奏を実行することを表す規約インターフェース。
 */
export interface 演奏コマンド {
  演奏する(開始時刻: 秒): void;
}

/**
 * 演奏コマンドとその開始時刻のペアを表す予約データ。
 */
export interface 演奏の予約 {
  readonly 開始時刻: 秒;
  readonly コマンド: 演奏コマンド;
}
