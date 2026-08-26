/**
 * 配線する() を持つ部品であることを表明する規約インターフェース。
 * 宣言的配置ツリーの中で「配置しながら配線する」メソッドチェーンを可能にするため、戻り値は this とする。
 */
export interface 配線可能<T> {
  配線する(配線: T): this;
}

/**
 * 部品の構築と配線の分離を支える配線保持セル。
 *
 * コンストラクタでコールバックを注入する方式は初期化順の歪みを生むため、
 * 部品は構造だけを構築し、配置時に配線オブジェクトを1回だけ渡す方式を採る。
 */
export class 配線ポート<T> {
  private _配線: T | null = null;

  constructor(private readonly _所有者名: string) {}

  配線する(配線: T): void {
    if (this._配線 !== null) {
      throw new Error(`${this._所有者名} は配線済みです。配線する() は1回だけ呼べます`);
    }
    this._配線 = 配線;
  }

  /**
   * 配線先を取得する。未配線の場合は例外を投げる。
   */
  get 先(): T {
    if (this._配線 === null) {
      throw new Error(
        `${this._所有者名} が未配線のまま操作されました。配線する() を呼んでください`,
      );
    }
    return this._配線;
  }

  get 配線済みか(): boolean {
    return this._配線 !== null;
  }
}
