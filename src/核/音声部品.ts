import { 資源台帳 } from "./資源台帳.ts";

export interface 音声部品構築引数 {
  readonly 入力ノード: AudioNode;
  readonly 出力ノード: AudioNode;
}

/**
 * すべての宣言的音声部品の基底クラス。
 * 信号の接続(子の出力を親の入力へ接続)と、資源台帳によるノード破棄の連鎖を受け持つ。
 */
export class 音声部品 {
  readonly 資源台帳: 資源台帳;
  private readonly _入力ノード: AudioNode;
  private readonly _出力ノード: AudioNode;
  private readonly _子部品一覧: 音声部品[] = [];
  private _親部品: 音声部品 | null = null;
  private _破棄済み: boolean = false;

  constructor(引数: 音声部品構築引数) {
    this._入力ノード = 引数.入力ノード;
    this._出力ノード = 引数.出力ノード;
    this.資源台帳 = new 資源台帳();
    this.資源台帳.ノードを登録する(this._入力ノード);
    if (this._入力ノード !== this._出力ノード) {
      this.資源台帳.ノードを登録する(this._出力ノード);
    }
  }

  get 入力ノード(): AudioNode {
    this._破棄済みを検査する();
    return this._入力ノード;
  }

  get 出力ノード(): AudioNode {
    this._破棄済みを検査する();
    return this._出力ノード;
  }

  childs(子部品一覧: readonly 音声部品[] | Iterable<音声部品>): this {
    this._破棄済みを検査する();
    for (const 子 of 子部品一覧) {
      子._破棄済みを検査する();
      子.出力ノード.connect(this._入力ノード);
      子._親部品 = this;
      this._子部品一覧.push(子);
    }
    return this;
  }

  child(子部品: 音声部品): this {
    return this.childs([子部品]);
  }

  破棄する(): void {
    if (this._破棄済み) {
      throw new Error("この音声部品は既に破棄されています。二重破棄はできません");
    }
    this._破棄済み = true;
    while (this._子部品一覧.length > 0) {
      const 子 = this._子部品一覧.pop();
      if (子 !== undefined && !子.破棄済みか) {
        子.破棄する();
      }
    }
    try {
      this._出力ノード.disconnect();
    } catch {
      // 既に切断されている場合は安全に無視
    }
    this.資源台帳.すべて破棄する();
    if (this._親部品 !== null) {
      const 自分の位置 = this._親部品._子部品一覧.indexOf(this);
      if (自分の位置 >= 0) {
        this._親部品._子部品一覧.splice(自分の位置, 1);
      }
    }
    this._親部品 = null;
  }

  get 破棄済みか(): boolean {
    return this._破棄済み;
  }

  get 子部品一覧(): readonly 音声部品[] {
    return this._子部品一覧;
  }

  get 親部品(): 音声部品 | null {
    return this._親部品;
  }

  protected _破棄済みを検査する(): void {
    if (this._破棄済み) {
      throw new Error("破棄済みの音声部品は操作できません");
    }
  }
}
