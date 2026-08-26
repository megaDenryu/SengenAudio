/**
 * 双二次濾波器のフィルタ種別を表す判別共用体。
 * 文字列リテラルをそのまま外部へ露出させず、型安全な判別共用体として扱う。
 */
export type 濾波の種類 =
  | { readonly 区分: "低音通過" }
  | { readonly 区分: "高音通過" }
  | { readonly 区分: "帯域通過" };

export const 濾波の種類一覧 = {
  低音通過: { 区分: "低音通過" } as const,
  高音通過: { 区分: "高音通過" } as const,
  帯域通過: { 区分: "帯域通過" } as const,
} as const;

/**
 * 濾波の種類を Web Audio API の BiquadFilterType 文字列へ変換する。
 */
export function 濾波の種類をWebAudio形式へ変換する(
  種類: 濾波の種類,
): BiquadFilterType {
  switch (種類.区分) {
    case "低音通過":
      return "lowpass";
    case "高音通過":
      return "highpass";
    case "帯域通過":
      return "bandpass";
  }
}
