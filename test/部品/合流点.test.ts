import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { 音量の比 } from "../../src/値/音量の比.ts";
import { 音声の出力先を作る } from "../../src/部品/音声の出力先.ts";
import { 全体の音量を作る } from "../../src/部品/全体の音量.ts";
import { 合流点を作る } from "../../src/部品/合流点.ts";
import { 偽音声の作業場 } from "../補助/偽音声の作業場.ts";
import { 偽AudioNodeとして検証する } from "../補助/型判定.ts";

describe("合流点", () => {
  it("主経路と送り先の両方へ信号が接続される", () => {
    const 作業場 = new 偽音声の作業場();
    const 出力先 = 音声の出力先を作る({ 作業場 });
    const センド効果 = 全体の音量を作る({ 作業場 });
    const 合流点部品 = 合流点を作る({ 作業場 });

    // 主経路に合流点を接続
    出力先.child(合流点部品);

    // センド効果へ送り先を足す
    合流点部品.送り先を足す(センド効果, 音量の比.生成する(0.3));

    assert.strictEqual(合流点部品.送り先数, 1);

    // 主経路の接続確認: 合流点部品の出力ノードが親(出力先)の入力ノードへ接続されている
    const 合流点出力 = 偽AudioNodeとして検証する(合流点部品.出力ノード);
    assert.strictEqual(合流点出力.接続先一覧.includes(出力先.入力ノード), true);

    // 送り経路の接続確認: 合流点部品から送り利得ノード経由でセンド効果の入力ノードへ接続されている
    const 合流点ノード = 偽AudioNodeとして検証する(合流点部品.入力ノード);
    assert.strictEqual(合流点ノード.接続先一覧.length, 2);
    // 送り利得ノードを探してセンド効果への接続を検証
    const 送り利得一覧 = 合流点ノード.接続先一覧
      .map((ノード) => 偽AudioNodeとして検証する(ノード))
      .filter((ノード) => ノード !== 出力先.入力ノード);
    assert.strictEqual(送り利得一覧.length, 1);
    const 送り利得 = 送り利得一覧[0];
    assert.notStrictEqual(送り利得, undefined);
    if (送り利得 !== undefined) {
      assert.strictEqual(送り利得.接続先一覧.includes(センド効果.入力ノード), true);
    }
  });

  it("合流点部品を破棄すると送り利得ノードも破棄・切断される", () => {
    const 作業場 = new 偽音声の作業場();
    const センド効果 = 全体の音量を作る({ 作業場 });
    const 合流点部品 = 合流点を作る({ 作業場 });

    合流点部品.送り先を足す(センド効果, 音量の比.生成する(0.5));
    const 合流点ノード = 偽AudioNodeとして検証する(合流点部品.入力ノード);
    const 最初の接続先 = 合流点ノード.接続先一覧[0];
    assert.notStrictEqual(最初の接続先, undefined);
    if (最初の接続先 !== undefined) {
      const 送り利得 = 偽AudioNodeとして検証する(最初の接続先);
      合流点部品.破棄する();

      assert.strictEqual(合流点部品.破棄済みか, true);
      assert.strictEqual(送り利得.切断回数 > 0, true);
    }
  });

  it("破棄済みの音声部品を送り先に指定すると例外を投げる", () => {
    const 作業場 = new 偽音声の作業場();
    const センド効果 = 全体の音量を作る({ 作業場 });
    const 合流点部品 = 合流点を作る({ 作業場 });

    センド効果.破棄する();
    assert.throws(
      () => 合流点部品.送り先を足す(センド効果, 音量の比.生成する(0.5)),
      /破棄済みの音声部品を送り先に指定することはできません/,
    );
  });
});
