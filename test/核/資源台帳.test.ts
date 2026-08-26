import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { 資源台帳, type 破棄可能資源 } from "../../src/核/資源台帳.ts";

class 記録用破棄資源 implements 破棄可能資源 {
  破棄されたか: boolean = false;
  破棄する(): void {
    this.破棄されたか = true;
  }
}

describe("資源台帳", () => {
  it("登録された資源を一括破棄する", () => {
    const 台帳 = new 資源台帳();
    const 資源1 = new 記録用破棄資源();
    const 資源2 = new 記録用破棄資源();

    台帳.登録する(資源1);
    台帳.登録する(資源2);
    assert.strictEqual(台帳.登録資源数, 2);
    assert.strictEqual(台帳.破棄済みか, false);

    台帳.すべて破棄する();
    assert.strictEqual(台帳.破棄済みか, true);
    assert.strictEqual(台帳.登録資源数, 0);
    assert.strictEqual(資源1.破棄されたか, true);
    assert.strictEqual(資源2.破棄されたか, true);
  });

  it("二重破棄は例外を投げる", () => {
    const 台帳 = new 資源台帳();
    台帳.すべて破棄する();
    assert.throws(() => 台帳.すべて破棄する(), /二重破棄はできません/);
  });

  it("破棄済みの台帳への登録や解除は例外を投げる", () => {
    const 台帳 = new 資源台帳();
    const 資源 = new 記録用破棄資源();
    台帳.すべて破棄する();

    assert.throws(() => 台帳.登録する(資源));
    assert.throws(() => 台帳.解除する(資源));
  });

  it("登録解除された資源は一括破棄の対象から外れる", () => {
    const 台帳 = new 資源台帳();
    const 資源 = new 記録用破棄資源();
    台帳.登録する(資源);
    台帳.解除する(資源);

    台帳.すべて破棄する();
    assert.strictEqual(資源.破棄されたか, false);
  });
});
