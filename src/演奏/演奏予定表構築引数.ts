import type { 秒 } from "../値/秒.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import type { I見張りの起床源 } from "./見張りの起床源.ts";

export interface 演奏予定表構築引数 {
  readonly 作業場: I音声の作業場;
  readonly 起床源: I見張りの起床源;
  readonly 先読みの幅: 秒;
  readonly 見張りの周期のミリ秒: number;
  readonly 予約補充のしきい値: number;
}
