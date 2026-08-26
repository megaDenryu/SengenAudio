import type { 周波数ヘルツ } from "../値/周波数ヘルツ.ts";
import type { 秒 } from "../値/秒.ts";
import type { I音声の作業場 } from "../核/音声の作業場.ts";
import type { 音声部品 } from "../核/音声部品.ts";
import { 濾波の種類 } from "../部品/濾波の種類.ts";
import type { 発振の波形 } from "../部品/発振の波形.ts";
import { 音源の基底, 指数の傾斜の下限の利得 } from "./音源の基底.ts";

export interface 減算濾波包絡設定 {
  readonly 始まりの遮断周波数: 周波数ヘルツ;
  readonly 終わりの遮断周波数: 周波数ヘルツ;
}

export interface 減算音量包絡設定 {
  readonly 立ち上がりの秒数: 秒;
  readonly 保持の秒数: 秒;
  readonly 減衰の秒数: 秒;
}

export interface 減算合成の音源構築引数 {
  readonly 作業場: I音声の作業場;
  readonly 波形: 発振の波形;
  readonly 濾波の包絡: 減算濾波包絡設定;
  readonly 音量の包絡: 減算音量包絡設定;
}

export interface 減算発音引数 {
  readonly 開始時刻: 秒;
  readonly 周波数: 周波数ヘルツ;
  readonly 長さ: 秒;
  readonly 出力先: 音声部品;
}

/**
 * 発振ノードから波形を生成し、濾波器で帯域を削って音色を作る減算音源。
 */
export class 減算合成の音源 extends 音源の基底 {
  private readonly _波形: 発振の波形;
  private readonly _濾波の包絡: 減算濾波包絡設定;
  private readonly _音量の包絡: 減算音量包絡設定;

  constructor(引数: 減算合成の音源構築引数) {
    super(引数.作業場);
    this._波形 = 引数.波形;
    this._濾波の包絡 = 引数.濾波の包絡;
    this._音量の包絡 = 引数.音量の包絡;
  }

  鳴らす(引数: 減算発音引数): void {
    const 発音台帳 = this.発音を始める(引数.出力先);

    const 発振 = this.作業場.発振ノードを作る();
    const 濾波 = this.作業場.双二次濾波ノードを作る();
    const 利得 = this.作業場.利得ノードを作る();
    発音台帳.ノードを登録する(発振);
    発音台帳.ノードを登録する(濾波);
    発音台帳.ノードを登録する(利得);

    const 開始秒 = 引数.開始時刻.数値();
    const 立ち上がりの終わりの秒 = 開始秒 + this._音量の包絡.立ち上がりの秒数.数値();
    const 保持の終わりの秒 = Math.max(
      立ち上がりの終わりの秒 + this._音量の包絡.保持の秒数.数値(),
      開始秒 + 引数.長さ.数値(),
    );
    const 減衰の終わりの秒 = 保持の終わりの秒 + this._音量の包絡.減衰の秒数.数値();
    const 下限の利得 = 指数の傾斜の下限の利得.数値();

    発振.type = this._波形.ブラウザの発振ノードの波形名();
    発振.frequency.setValueAtTime(引数.周波数.数値(), 開始秒);
    濾波.type = 濾波の種類.低音通過().ブラウザの濾波ノードの種別名();
    濾波.frequency.setValueAtTime(this._濾波の包絡.始まりの遮断周波数.数値(), 開始秒);
    濾波.frequency.exponentialRampToValueAtTime(
      this._濾波の包絡.終わりの遮断周波数.数値(),
      減衰の終わりの秒,
    );

    利得.gain.setValueAtTime(下限の利得, 開始秒);
    利得.gain.linearRampToValueAtTime(1.0, 立ち上がりの終わりの秒);
    利得.gain.setValueAtTime(1.0, 保持の終わりの秒);
    利得.gain.exponentialRampToValueAtTime(下限の利得, 減衰の終わりの秒);

    発振.connect(濾波);
    濾波.connect(利得);
    利得.connect(引数.出力先.入力ノード);

    発振.onended = () => this.発音を終える(発音台帳);
    発振.start(開始秒);
    発振.stop(減衰の終わりの秒);
  }
}
