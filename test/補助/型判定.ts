import { 偽AudioNode } from "./偽AudioNode.ts";

/**
 * AudioNode がテスト用 偽AudioNode であることを保証する型ガード関数。
 */
export function 偽AudioNodeとして検証する(ノード: AudioNode): 偽AudioNode {
  if (ノード instanceof 偽AudioNode) {
    return ノード;
  }
  throw new Error("AudioNode が 偽AudioNode ではありません");
}
