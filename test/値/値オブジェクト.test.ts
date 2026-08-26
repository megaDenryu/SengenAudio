import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { デシベル } from "../../src/値/デシベル.ts";
import { ミリ秒 } from "../../src/値/ミリ秒.ts";
import { 秒 } from "../../src/値/秒.ts";
import { 周波数ヘルツ } from "../../src/値/周波数ヘルツ.ts";
import { 半音 } from "../../src/値/半音.ts";
import { 音高番号 } from "../../src/値/音高番号.ts";
import { 音量の比 } from "../../src/値/音量の比.ts";

describe("音の値オブジェクト", () => {
  describe("秒", () => {
    it("0以上の有限数値で生成でき、四則演算ができる", () => {
      const 始点 = 秒.生成する(1.5);
      const 増分 = 秒.生成する(2.5);
      const 合計 = 始点.足す(増分);
      assert.strictEqual(合計.数値(), 4.0);
      assert.strictEqual(合計.差を求める(始点).数値(), 2.5);
    });

    it("0未満や無限大では例外を投げる", () => {
      assert.throws(() => 秒.生成する(-0.1));
      assert.throws(() => 秒.生成する(Number.POSITIVE_INFINITY));
      assert.throws(() => 秒.生成する(Number.NaN));
    });

    it("差が0未満になる引き算は例外を投げる", () => {
      const 小さい秒 = 秒.生成する(1.0);
      const 大きい秒 = 秒.生成する(2.0);
      assert.throws(() => 小さい秒.差を求める(大きい秒));
    });

    it("以前か と 以後か は同じ時刻を含み、より前か は含まない", () => {
      const 早い時刻 = 秒.生成する(1.0);
      const 遅い時刻 = 秒.生成する(2.0);
      const 同じ時刻 = 秒.生成する(1.0);

      assert.strictEqual(早い時刻.以前か(遅い時刻), true);
      assert.strictEqual(早い時刻.以前か(同じ時刻), true);
      assert.strictEqual(遅い時刻.以前か(早い時刻), false);

      assert.strictEqual(遅い時刻.以後か(早い時刻), true);
      assert.strictEqual(早い時刻.以後か(同じ時刻), true);
      assert.strictEqual(早い時刻.以後か(遅い時刻), false);

      assert.strictEqual(早い時刻.より前か(遅い時刻), true);
      assert.strictEqual(早い時刻.より前か(同じ時刻), false);
      assert.strictEqual(遅い時刻.より前か(早い時刻), false);
    });
  });

  describe("周波数ヘルツ", () => {
    it("0より大きい有限数値で生成できる", () => {
      const 基準周波数 = 周波数ヘルツ.生成する(440);
      assert.strictEqual(基準周波数.数値(), 440);
    });

    it("0以下や無限大では例外を投げる", () => {
      assert.throws(() => 周波数ヘルツ.生成する(0));
      assert.throws(() => 周波数ヘルツ.生成する(-100));
      assert.throws(() => 周波数ヘルツ.生成する(Number.POSITIVE_INFINITY));
    });
  });

  describe("音高番号", () => {
    it("0から127の整数で生成でき、周波数変換が既知の値と一致する", () => {
      const ラ440 = 音高番号.生成する(69);
      assert.strictEqual(ラ440.周波数へ変換する().数値(), 440);

      const ラ880 = 音高番号.生成する(81);
      assert.strictEqual(ラ880.周波数へ変換する().数値(), 880);
    });

    it("範囲外の数値や小数では例外を投げる", () => {
      assert.throws(() => 音高番号.生成する(-1));
      assert.throws(() => 音高番号.生成する(128));
      assert.throws(() => 音高番号.生成する(60.5));
    });

    it("半音の加算ができる", () => {
      const 中央ド = 音高番号.生成する(60);
      const オクターブ上 = 中央ド.半音を足す(半音.生成する(12));
      assert.strictEqual(オクターブ上.数値(), 72);
    });
  });

  describe("音量の比", () => {
    it("0から1の範囲で生成でき、掛け算ができる", () => {
      const 半分 = 音量の比.生成する(0.5);
      const さらに半分 = 半分.掛け算する(半分);
      assert.strictEqual(さらに半分.数値(), 0.25);
    });

    it("範囲外の数値では例外を投げる", () => {
      assert.throws(() => 音量の比.生成する(-0.01));
      assert.throws(() => 音量の比.生成する(1.01));
    });
  });

  describe("半音", () => {
    it("正負の整数で生成でき、加減算ができる", () => {
      const 上げ = 半音.生成する(3);
      const 下げ = 半音.生成する(-2);
      assert.strictEqual(上げ.足す(下げ).数値(), 1);
      assert.strictEqual(上げ.差を求める(下げ).数値(), 5);
    });

    it("小数では例外を投げる", () => {
      assert.throws(() => 半音.生成する(1.5));
    });
  });

  describe("ミリ秒", () => {
    it("0より大きい有限数値で生成でき、秒と相互に変換できる", () => {
      const 周期 = ミリ秒.生成する(25);
      assert.strictEqual(周期.数値(), 25);
      assert.strictEqual(周期.秒へ変換する().数値(), 0.025);
      assert.strictEqual(ミリ秒.秒から生成する(秒.生成する(0.5)).数値(), 500);
    });

    it("0以下や無限大では例外を投げる", () => {
      assert.throws(() => ミリ秒.生成する(0));
      assert.throws(() => ミリ秒.生成する(-1));
      assert.throws(() => ミリ秒.生成する(Number.POSITIVE_INFINITY));
      assert.throws(() => ミリ秒.生成する(Number.NaN));
    });
  });

  describe("デシベル", () => {
    it("減衰を表す負の値と0を受け付ける", () => {
      assert.strictEqual(デシベル.生成する(-20).数値(), -20);
      assert.strictEqual(デシベル.生成する(0).数値(), 0);
      assert.strictEqual(デシベル.生成する(10).数値(), 10);
    });

    it("無限大や非数では例外を投げる", () => {
      assert.throws(() => デシベル.生成する(Number.POSITIVE_INFINITY));
      assert.throws(() => デシベル.生成する(Number.NEGATIVE_INFINITY));
      assert.throws(() => デシベル.生成する(Number.NaN));
    });
  });
});
