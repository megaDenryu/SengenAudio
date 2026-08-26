import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { 音声部品 } from "../../src/核/音声部品.ts";
import { 偽AudioNode } from "../補助/偽AudioNode.ts";

function テスト用部品を作る(): { 部品: 音声部品; 入力: 偽AudioNode; 出力: 偽AudioNode } {
  const 入力 = new 偽AudioNode();
  const 出力 = new 偽AudioNode();
  const 部品 = new 音声部品({ 入力ノード: 入力, 出力ノード: 出力 });
  return { 部品, 入力, 出力 };
}

describe("音声部品", () => {
  it("childs により子の出力が親の入力へ接続される", () => {
    const 親 = テスト用部品を作る();
    const 子1 = テスト用部品を作る();
    const 子2 = テスト用部品を作る();

    親.部品.childs([子1.部品, 子2.部品]);

    assert.strictEqual(親.部品.子部品一覧.length, 2);
    assert.strictEqual(子1.部品.親部品, 親.部品);
    assert.strictEqual(子2.部品.親部品, 親.部品);

    // 子の出力が親の入力へ繋がっていることを確認
    assert.strictEqual(子1.出力.接続先一覧.includes(親.入力), true);
    assert.strictEqual(子2.出力.接続先一覧.includes(親.入力), true);
  });

  it("破棄が配下の子部品まで連鎖し、ノードが切断される", () => {
    const 親 = テスト用部品を作る();
    const 子 = テスト用部品を作る();
    const 孫 = テスト用部品を作る();

    親.部品.child(子.部品.child(孫.部品));

    親.部品.破棄する();

    assert.strictEqual(親.部品.破棄済みか, true);
    assert.strictEqual(子.部品.破棄済みか, true);
    assert.strictEqual(孫.部品.破棄済みか, true);

    assert.strictEqual(親.出力.切断回数 > 0, true);
    assert.strictEqual(子.出力.切断回数 > 0, true);
    assert.strictEqual(孫.出力.切断回数 > 0, true);
  });

  it("二重破棄は例外を投げる", () => {
    const 部品 = テスト用部品を作る().部品;
    部品.破棄する();
    assert.throws(() => 部品.破棄する(), /二重破棄はできません/);
  });

  it("破棄済みの部品へ childs を呼ぶと例外を投げる", () => {
    const 親 = テスト用部品を作る();
    const 子 = テスト用部品を作る();
    親.部品.破棄する();

    assert.throws(() => 親.部品.childs([子.部品]), /破棄済みの音声部品は操作できません/);
  });
});
