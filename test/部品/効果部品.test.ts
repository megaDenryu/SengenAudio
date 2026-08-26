import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { デシベル } from "../../src/値/デシベル.ts";
import { 秒 } from "../../src/値/秒.ts";
import { 周波数ヘルツ } from "../../src/値/周波数ヘルツ.ts";
import { 音量の比 } from "../../src/値/音量の比.ts";
import { 音声の出力先を作る } from "../../src/部品/音声の出力先.ts";
import { 全体の音量を作る } from "../../src/部品/全体の音量.ts";
import { 遅延を作る } from "../../src/部品/遅延.ts";
import { 動的圧縮を作る } from "../../src/部品/動的圧縮.ts";
import { 双二次の濾波を作る } from "../../src/部品/双二次の濾波.ts";
import { 濾波の種類 } from "../../src/部品/濾波の種類.ts";
import { 偽音声の作業場 } from "../補助/偽音声の作業場.ts";

describe("効果部品群", () => {
  it("音声の出力先を木の根として配置できる", () => {
    const 作業場 = new 偽音声の作業場();
    const 出力先 = 音声の出力先を作る({ 作業場 });
    const 音量 = 全体の音量を作る({ 作業場 });

    出力先.child(音量);
    assert.strictEqual(出力先.子部品一覧.length, 1);
  });

  it("全体の音量で音量を設定できる", () => {
    const 作業場 = new 偽音声の作業場();
    const 音量 = 全体の音量を作る({ 作業場, 初期音量: 音量の比.生成する(0.8) });
    assert.strictEqual(音量.現在の音量.数値(), 0.8);

    音量.音量を設定する(音量の比.生成する(0.5));
    assert.strictEqual(音量.現在の音量.数値(), 0.5);
  });

  it("遅延部品を構築してパラメータを更新できる", () => {
    const 作業場 = new 偽音声の作業場();
    const 遅延 = 遅延を作る({
      作業場,
      遅延の長さ: 秒.生成する(0.3),
      帰還の比: 音量の比.生成する(0.4),
      最大の遅延: 秒.生成する(1.0),
    });

    遅延.遅延の長さを設定する(秒.生成する(0.5));
    遅延.帰還の比を設定する(音量の比.生成する(0.6));
    assert.strictEqual(遅延.破棄済みか, false);
  });

  it("動的圧縮部品を構築してパラメータを更新できる", () => {
    const 作業場 = new 偽音声の作業場();
    const 圧縮 = 動的圧縮を作る({
      作業場,
      圧縮を始める音量: デシベル.生成する(-20),
      圧縮の折れ曲がりの幅: デシベル.生成する(10),
      圧縮比: 4,
      立ち上がり秒: 秒.生成する(0.01),
      戻り秒: 秒.生成する(0.2),
    });

    const ノード = 作業場.作った動的圧縮ノード一覧[0];
    assert.strictEqual(ノード.threshold.value, -20);
    assert.strictEqual(ノード.knee.value, 10);

    圧縮.圧縮を始める音量を設定する(デシベル.生成する(-15));
    圧縮.圧縮の折れ曲がりの幅を設定する(デシベル.生成する(6));
    圧縮.圧縮比を設定する(8);
    圧縮.立ち上がり秒を設定する(秒.生成する(0.02));
    圧縮.戻り秒を設定する(秒.生成する(0.4));

    assert.strictEqual(ノード.threshold.value, -15);
    assert.strictEqual(ノード.knee.value, 6);
    assert.strictEqual(ノード.ratio.value, 8);
    assert.strictEqual(ノード.attack.value, 0.02);
    assert.strictEqual(ノード.release.value, 0.4);
    assert.strictEqual(圧縮.破棄済みか, false);
  });

  it("双二次の濾波部品で種類と遮断周波数を設定できる", () => {
    const 作業場 = new 偽音声の作業場();
    const 濾波 = 双二次の濾波を作る({
      作業場,
      種類: 濾波の種類.低音通過(),
      遮断周波数: 周波数ヘルツ.生成する(1000),
      品質係数: 1.5,
    });

    濾波.遮断周波数を設定する(周波数ヘルツ.生成する(2000));
    濾波.品質係数を設定する(2.0);
    assert.strictEqual(濾波.破棄済みか, false);
  });
});
