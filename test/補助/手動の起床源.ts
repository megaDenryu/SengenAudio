import type {
  I見張りの起床源,
  起床コマンド,
  起床開始引数,
} from "../../src/演奏/見張りの起床源.ts";

/**
 * テストで手動で起床イベントを発行するための I見張りの起床源 実装。
 */
export class 手動の起床源 implements I見張りの起床源 {
  private _起床コマンド: 起床コマンド | null = null;
  private _周期のミリ秒: number = 0;
  private _起こした回数: number = 0;
  private _停止した回数: number = 0;

  起こし始める(引数: 起床開始引数): void {
    this._起床コマンド = 引数.起こす;
    this._周期のミリ秒 = 引数.周期のミリ秒;
  }

  起こすのをやめる(): void {
    this._起床コマンド = null;
    this._停止した回数++;
  }

  手動で起こす(): void {
    if (this._起床コマンド !== null) {
      this._起こした回数++;
      this._起床コマンド.起きる();
    }
  }

  get 起床登録中か(): boolean {
    return this._起床コマンド !== null;
  }

  get 周期のミリ秒(): number {
    return this._周期のミリ秒;
  }

  get 起こした回数(): number {
    return this._起こした回数;
  }

  get 停止した回数(): number {
    return this._停止した回数;
  }
}
