/**
 * 起床源から起床通知を受けて仕事を行う規約インターフェース。
 */
export interface 起床コマンド {
  起きる(): void;
}

export interface 起床開始引数 {
  readonly 周期のミリ秒: number;
  readonly 起こす: 起床コマンド;
}

/**
 * 一定周期で予定表を見張るために起こす起床源の規約インターフェース。
 */
export interface I見張りの起床源 {
  起こし始める(引数: 起床開始引数): void;
  起こすのをやめる(): void;
}

/**
 * setInterval を用いて定期的に起床コマンドを呼ぶ標準の起床源。
 */
export class タイマーの起床源 implements I見張りの起床源 {
  private _タイマー識別子: ReturnType<typeof setInterval> | null = null;

  起こし始める(引数: 起床開始引数): void {
    if (引数.周期のミリ秒 <= 0) {
      throw new Error(`周期のミリ秒は0より大きくなければなりません: ${引数.周期のミリ秒}`);
    }
    if (this._タイマー識別子 !== null) {
      this.起こすのをやめる();
    }
    this._タイマー識別子 = setInterval(() => {
      引数.起こす.起きる();
    }, 引数.周期のミリ秒);
  }

  起こすのをやめる(): void {
    if (this._タイマー識別子 !== null) {
      clearInterval(this._タイマー識別子);
      this._タイマー識別子 = null;
    }
  }
}
