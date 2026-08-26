import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ブラウザの音声の作業場 } from "../../src/核/ブラウザの音声の作業場.ts";
import { 偽BaseAudioContext } from "../補助/偽BaseAudioContext.ts";

class 偽AudioContext extends 偽BaseAudioContext implements AudioContext {
  baseLatency: number = 0;
  outputLatency: number = 0;
  override state: AudioContextState = "running";
  閉じられたか: boolean = false;
  再開された回数: number = 0;

  状態を設定する(新状態: AudioContextState): void { this.state = 新状態; }
  async close(): Promise<void> {
    this.閉じられたか = true;
    this.state = "closed";
  }
  createMediaElementSource(): MediaElementAudioSourceNode { throw new Error("未実装"); }
  createMediaStreamDestination(): MediaStreamAudioDestinationNode { throw new Error("未実装"); }
  createMediaStreamSource(): MediaStreamAudioSourceNode { throw new Error("未実装"); }
  getOutputTimestamp(): AudioTimestamp { throw new Error("未実装"); }
  async suspend(): Promise<void> { this.state = "suspended"; }
  override async resume(): Promise<void> {
    this.再開された回数++;
    this.state = "running";
  }
}

function 偽環境で実行する(
  検証: (取得: () => 偽AudioContext) => void | Promise<void>,
): Promise<void> | void {
  const 元 = Reflect.get(globalThis, "AudioContext");
  let 偽の場: 偽AudioContext | null = null;
  Reflect.set(globalThis, "AudioContext", class extends 偽AudioContext {
    constructor() {
      super();
      偽の場 = this;
    }
  });
  try {
    const 結果 = 検証(() => 偽の場!);
    if (結果 instanceof Promise) {
      return 結果.finally(() => Reflect.set(globalThis, "AudioContext", 元));
    }
  } finally {
    Reflect.set(globalThis, "AudioContext", 元);
  }
}

describe("ブラウザの音声の作業場", () => {
  it("同期の作成する()でインスタンスが生成できる", () => {
    偽環境で実行する((取得) => {
      const 作業場 = ブラウザの音声の作業場.作成する();
      assert.notStrictEqual(作業場, undefined);
      assert.notStrictEqual(取得(), null);
    });
  });

  it("注入した音声処理の場に対して再開する()がresumeを呼ぶ", async () => {
    const 偽の場 = new 偽AudioContext();
    const 作業場 = ブラウザの音声の作業場.作成する(偽の場);

    await 偽の場.suspend();
    assert.strictEqual(作業場.状態(), "停止中");
    assert.strictEqual(偽の場.再開された回数, 0);

    await 作業場.再開する();
    assert.strictEqual(偽の場.再開された回数, 1);
    assert.strictEqual(作業場.状態(), "動作中");
  });

  it("状態()が各状態を正しく日本語に変換する", () => {
    偽環境で実行する((取得) => {
      const 作業場 = ブラウザの音声の作業場.作成する();
      const 偽の場 = 取得();
      assert.strictEqual(作業場.状態(), "動作中");
      偽の場.状態を設定する("suspended");
      assert.strictEqual(作業場.状態(), "停止中");
      偽の場.状態を設定する("closed");
      assert.strictEqual(作業場.状態(), "閉鎖済み");
      偽の場.状態を設定する("interrupted");
      assert.strictEqual(作業場.状態(), "中断中");
    });
  });

  it("破棄する()でcloseが呼ばれ、二重破棄は例外を投げる", async () => {
    await 偽環境で実行する(async (取得) => {
      const 作業場 = ブラウザの音声の作業場.作成する();
      const 偽の場 = 取得();
      await 作業場.破棄する();
      assert.strictEqual(偽の場.閉じられたか, true);
      assert.strictEqual(作業場.状態(), "閉鎖済み");
      await assert.rejects(
        () => 作業場.破棄する(),
        /ブラウザの音声の作業場は既に破棄されています。二重破棄はできません/,
      );
    });
  });
});
