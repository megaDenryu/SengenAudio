import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { 秒 } from "../../src/値/秒.ts";
import { 乱数の種 } from "../../src/値/乱数の種.ts";
import { 決定論的疑似乱数 } from "../../src/部品/疑似乱数.ts";
import { 残響を作る } from "../../src/部品/残響.ts";
import { 偽音声の作業場 } from "../補助/偽音声の作業場.ts";

describe("残響と疑似乱数", () => {
  it("決定論的疑似乱数は同じ種から同一の標本列を生成する", () => {
    const 乱数生成器1 = 決定論的疑似乱数.種から生成する(乱数の種.生成する(12345));
    const 乱数生成器2 = 決定論的疑似乱数.種から生成する(乱数の種.生成する(12345));

    for (let 添字 = 0; 添字 < 100; 添字++) {
      const 標本1 = 乱数生成器1.次の音響標本を生成する();
      const 標本2 = 乱数生成器2.次の音響標本を生成する();
      assert.strictEqual(標本1, 標本2);
    }
  });

  it("乱数の種は0・整数でない値・32ビットで0になる値を受け付けない", () => {
    assert.throws(() => 乱数の種.生成する(0));
    assert.throws(() => 乱数の種.生成する(0.5));
    assert.throws(() => 乱数の種.生成する(-0.9));
    assert.throws(() => 乱数の種.生成する(4294967296));
  });

  it("隣の種は1つ大きい種を返し、0になる場合だけ1へ避ける", () => {
    assert.strictEqual(乱数の種.生成する(999).隣の種().数値(), 1000);
    assert.strictEqual(乱数の種.生成する(-1).隣の種().数値(), 1);
  });

  it("残響部品は同一の種から同一の残響の応答緩衝を生成する", () => {
    const 作業場 = new 偽音声の作業場();
    const 長さ = 秒.生成する(1.0);
    const 減衰の指数 = 3.0;
    const 種 = 乱数の種.生成する(999);

    const 残響1 = 残響を作る({ 作業場, 長さ, 減衰の指数, 種 });
    const 残響2 = 残響を作る({ 作業場, 長さ, 減衰の指数, 種 });

    const 緩衝1 = 残響1.応答緩衝;
    const 緩衝2 = 残響2.応答緩衝;

    assert.strictEqual(緩衝1.length, 緩衝2.length);
    assert.strictEqual(緩衝1.numberOfChannels, 緩衝2.numberOfChannels);

    const 左標本列1 = 緩衝1.getChannelData(0);
    const 左標本列2 = 緩衝2.getChannelData(0);
    for (let 添字 = 0; 添字 < 左標本列1.length; 添字++) {
      assert.strictEqual(左標本列1[添字], 左標本列2[添字]);
    }
  });

  it("異なる種からは異なる残響の応答緩衝が生成される", () => {
    const 作業場 = new 偽音声の作業場();
    const 長さ = 秒.生成する(0.1);
    const 残響1 = 残響を作る({ 作業場, 長さ, 減衰の指数: 2.0, 種: 乱数の種.生成する(10) });
    const 残響2 = 残響を作る({ 作業場, 長さ, 減衰の指数: 2.0, 種: 乱数の種.生成する(20) });

    const 左標本列1 = 残響1.応答緩衝.getChannelData(0);
    const 左標本列2 = 残響2.応答緩衝.getChannelData(0);

    let 差分あり = false;
    for (let 添字 = 0; 添字 < 左標本列1.length; 添字++) {
      if (左標本列1[添字] !== 左標本列2[添字]) {
        差分あり = true;
        break;
      }
    }
    assert.strictEqual(差分あり, true);
  });
});
