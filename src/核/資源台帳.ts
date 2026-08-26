/**
 * 破棄可能な資源が実装すべきインターフェース。
 */
export interface 破棄可能資源 {
  破棄する(): void;
}

/**
 * AudioNodeの切断処理を破棄可能資源として包む内部クラス。
 */
class ノード切断資源 implements 破棄可能資源 {
  constructor(private readonly _ノード: AudioNode) {}

  破棄する(): void {
    try {
      this._ノード.disconnect();
    } catch {
      // 既に切断されている場合の環境差異を安全に吸収する
    }
  }
}

/**
 * 部品が所有する音声ノードおよび破棄可能資源を一元管理し、一括破棄と二重破棄の防止を保証する台帳。
 */
export class 資源台帳 {
  private readonly _登録資源一覧: Set<破棄可能資源> = new Set();
  private _破棄済み: boolean = false;

  /**
   * 破棄可能資源を台帳に登録する。
   */
  登録する<T extends 破棄可能資源>(資源: T): T {
    if (this._破棄済み) {
      throw new Error("資源台帳は既に破棄されています。破棄済みの台帳に資源を登録することはできません");
    }
    this._登録資源一覧.add(資源);
    return 資源;
  }

  /**
   * 音声ノードを切断対象として台帳に登録する。
   */
  ノードを登録する<T extends AudioNode>(ノード: T): T {
    if (this._破棄済み) {
      throw new Error("資源台帳は既に破棄されています。破棄済みの台帳にノードを登録することはできません");
    }
    this._登録資源一覧.add(new ノード切断資源(ノード));
    return ノード;
  }

  /**
   * 登録を台帳から解除する。
   */
  解除する(資源: 破棄可能資源): void {
    if (this._破棄済み) {
      throw new Error("資源台帳は既に破棄されています。破棄済みの台帳の登録を解除することはできません");
    }
    this._登録資源一覧.delete(資源);
  }

  /**
   * 登録されたすべての資源を破棄する。二重破棄は例外を投げる。
   */
  すべて破棄する(): void {
    if (this._破棄済み) {
      throw new Error("資源台帳は既に破棄されています。二重破棄はできません");
    }
    this._破棄済み = true;
    for (const 資源 of this._登録資源一覧) {
      資源.破棄する();
    }
    this._登録資源一覧.clear();
  }

  get 破棄済みか(): boolean {
    return this._破棄済み;
  }

  get 登録資源数(): number {
    return this._登録資源一覧.size;
  }
}
