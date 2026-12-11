"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { useRegisterFluidHoverItem, type UseFluidHoverReturn } from "./use-fluid-hover";

type FluidHoverListContextValue = {
  registerItem: UseFluidHoverReturn["registerItem"];
  claimIndex: () => number;
};

const FluidHoverListContext = createContext<FluidHoverListContextValue | null>(null);

/** 为可注册行提供稳定的 index 分配（按子树渲染顺序）。 */
export function FluidHoverListProvider({
  registerItem,
  children,
}: {
  registerItem: UseFluidHoverReturn["registerItem"];
  children: ReactNode;
}) {
  const seq = useRef(0);
  const claimIndex = useCallback(() => seq.current++, []);
  // 每轮 Provider 渲染从 0 开始，子项在首次挂载时 claim 一次
  seq.current = 0;
  const value = useRef<FluidHoverListContextValue>({ registerItem, claimIndex });
  value.current.registerItem = registerItem;
  value.current.claimIndex = claimIndex;
  return (
    <FluidHoverListContext.Provider value={value.current}>{children}</FluidHoverListContext.Provider>
  );
}

/** 领取 index 并注册到父级 fluid 列表；列表外使用时为 no-op。 */
export function useFluidHoverListItem(ref: RefObject<HTMLElement | null>) {
  const ctx = useContext(FluidHoverListContext);
  // 子项自身重渲染时不可再次 claim，否则同一 DOM 会双注册导致 activeIndex 漂移
  const indexRef = useRef<number | undefined>(undefined);
  if (ctx && indexRef.current === undefined) {
    indexRef.current = ctx.claimIndex();
  }
  if (!ctx) {
    indexRef.current = undefined;
  }
  const index = indexRef.current;
  useRegisterFluidHoverItem(ctx?.registerItem, index, ref);
  return index;
}