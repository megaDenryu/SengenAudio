import type { 周波数ヘルツ } from "../値/周波数ヘルツ.ts";
import type { 秒 } from "../値/秒.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import type { 音声部品 } from "../核/音声部品.ts";
import { 発振の波形 } from "../部品/発振の波形.ts";
import { 音源の基底, 指数の傾斜の下限の利得 } from "./音源の基底.ts";

export interface 周波数変調合成の音源構築引数 {
  readonly 作業場: I音声の作業場;
  readonly 変調波の周波数比: number;
  readonly 変調の深さ: number;
  readonly 深さの減衰の秒数: 秒;
}

export interface 周波数変調発音引数 {
  readonly 開始時刻: 秒;
  readonly 周波数: 周波数ヘルツ;
  readonly 長さ: 秒;
  readonly 出力先: 音声部品;
}

/**
 * 搬送波を発振させ、変調波によって周波数変調をかける音源。
 */
export class 周波数変調合成の音源 extends 音源の基底 {
  private readonly _変調波の周波数比: number;
  private readonly _変調の深さ: number;
  private readonly _深さの減衰の秒数: 秒;

  constructor(引数: 周波数変調合成の音源構築引数) {
    super(引数.作業場);
    if (引数.変調波の周波数比 <= 0) {
      throw new Error(`変調波の周波数比は0より大きくなければなりません: ${引数.変調波の周波数比}`);
    }
    if (引数.変調の深さ < 0) {
      throw new Error(`変調の深さは0以上でなければなりません: ${引数.変調の深さ}`);
    }
    this._変調波の周波数比 = 引数.変調波の周波数比;
    this._変調の深さ = 引数.変調の深さ;
    this._深さの減衰の秒数 = 引数.深さの減衰の秒数;
  }

  鳴らす(引数: 周波数変調発音引数): void {
    const 発音台帳 = this.発音を始める(引数.出力先);

    const 搬送波 = this.作業場.発振ノードを作る();
    const 変調波 = this.作業場.発振ノードを作る();
    const 変調利得 = this.作業場.利得ノードを作る();
    const 主利得 = this.作業場.利得ノードを作る();
    発音台帳.ノードを登録する(搬送波);
    発音台帳.ノードを登録する(変調波);
    発音台帳.ノードを登録する(変調利得);
    発音台帳.ノードを登録する(主利得);

    const 開始秒 = 引数.開始時刻.数値();
    const 周波数 = 引数.周波数.数値();
    const 停止秒 = 開始秒 + 引数.長さ.数値();
    const 下限の利得 = 指数の傾斜の下限の利得.数値();
    const 正弦 = 発振の波形.正弦().ブラウザの発振ノードの波形名();

    搬送波.type = 正弦;
    搬送波.frequency.setValueAtTime(周波数, 開始秒);
    変調波.type = 正弦;
    変調波.frequency.setValueAtTime(周波数 * this._変調波の周波数比, 開始秒);

    const 最大深さ = 周波数 * this._変調の深さ;
    変調利得.gain.setValueAtTime(Math.max(下限の利得, 最大深さ), 開始秒);
    変調利得.gain.exponentialRampToValueAtTime(
      下限の利得,
      開始秒 + this._深さの減衰の秒数.数値(),
    );

    変調波.connect(変調利得);
    変調利得.connect(搬送波.frequency);
    主利得.gain.setValueAtTime(1.0, 開始秒);
    主利得.gain.exponentialRampToValueAtTime(下限の利得, 停止秒);
    搬送波.connect(主利得);
    主利得.connect(引数.出力先.入力ノード);

    搬送波.onended = () => this.発音を終える(発音台帳);
    搬送波.start(開始秒);
    変調波.start(開始秒);
    搬送波.stop(停止秒);
    変調波.stop(停止秒);
  }
}
