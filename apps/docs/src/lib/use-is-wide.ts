import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/** 与 Tailwind `xl` / 右栏断点对齐：≥1280px */
export function useIsWide() {
  return useSyncExternalStore(
    (onStoreChange) => {
      const query = window.matchMedia("(min-width: 1280px)");
      query.addEventListener("change", onStoreChange);
      return () => query.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia("(min-width: 1280px)").matches,
    () => false
  );
}

/** SSR 安全的客户端挂载探测 */
export function useMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
