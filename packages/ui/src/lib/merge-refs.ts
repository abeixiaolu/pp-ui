import type { MutableRefObject, Ref, RefCallback } from "react";

/**
 * 合并多个 React ref（对象 ref / 回调 ref / nullish）。
 * Base UI 的 `render` 回调会传入定位/焦点用的 `props.ref`，与本地 ref 共存时必须合并，禁止覆盖。
 */
export function mergeRefs<T>(...refs: Array<Ref<T> | undefined | null>): RefCallback<T> {
  return (value) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") {
        ref(value);
      } else {
        (ref as MutableRefObject<T | null>).current = value;
      }
    }
  };
}
