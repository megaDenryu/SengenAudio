import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { 配線ポート, type 配線可能 } from "../../src/核/配線ポート.ts";

interface テスト用配線 {
  readonly 鳴らす: () => void;
}

class テスト用部品 implements 配線可能<テスト用配線> {
  readonly ポート: 配線ポート<テスト用配線> = new 配線ポート("テスト用部品");

  配線する(配線: テスト用配線): this {
    this.ポート.配線する(配線);
    return this;
  }

  実行する(): void {
    this.ポート.先.鳴らす();
  }
}

describe("配線ポート", () => {
  it("配線後に配線先へアクセスできる", () => {
    let 呼び出し確認 = false;
    const 部品 = new テスト用部品();
    assert.strictEqual(部品.ポート.配線済みか, false);

    部品.配線する({
      鳴らす: () => {
        呼び出し確認 = true;
      },
    });

    assert.strictEqual(部品.ポート.配線済みか, true);
    部品.実行する();
    assert.strictEqual(呼び出し確認, true);
  });

  it("未配線のまま操作すると例外を投げる", () => {
    const 部品 = new テスト用部品();
    assert.throws(
      () => 部品.実行する(),
      /テスト用部品 が未配線のまま操作されました/,
    );
  });

  it("二重配線を行うと例外を投げる", () => {
    const 部品 = new テスト用部品();
    部品.配線する({ 鳴らす: () => {} });
    assert.throws(
      () => 部品.配線する({ 鳴らす: () => {} }),
      /テスト用部品 は配線済みです/,
    );
  });
});
