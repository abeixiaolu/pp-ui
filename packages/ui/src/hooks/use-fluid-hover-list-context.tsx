"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { useRegisterFluidHoverItem, type UseFluidHoverReturn } from "./use-fluid-hover";

type FluidHoverListContextValue = {
  registerItem: UseFluidHoverReturn["registerItem"];
  claimIndex: () => number;
  /** children 变化时递增；子项据此判断是否需要按新的 DOM 顺序重新领取下标 */
  generation: number;
};

const FluidHoverListContext = createContext<FluidHoverListContextValue | null>(null);

/** 为可注册行提供稳定的 index 分配（按子树渲染顺序，列表变更后重新编号）。 */
export function FluidHoverListProvider({
  registerItem,
  children,
}: {
  registerItem: UseFluidHoverReturn["registerItem"];
  children: ReactNode;
}) {
  const seq = useRef(0);
  const generationRef = useRef(0);
  const childrenRef = useRef<ReactNode>(undefined);
  // 仅在 children 变化时开启新一代编号；悬停等与列表无关的重渲染不能清零 seq，
  // 否则单独更新的子项会重新领到 0 并挤掉原注册
  if (childrenRef.current !== children || generationRef.current === 0) {
    childrenRef.current = children;
    generationRef.current += 1;
    seq.current = 0;
  }
  const generation = generationRef.current;
  const claimIndex = useCallback(() => seq.current++, []);
  // 换代时下发新 Context 对象，保证所有子项（含 memo 子树）按本次渲染顺序重新 claim
  const value = useMemo<FluidHoverListContextValue>(
    () => ({ registerItem, claimIndex, generation }),
    [registerItem, claimIndex, generation]
  );
  return <FluidHoverListContext.Provider value={value}>{children}</FluidHoverListContext.Provider>;
}

/** 领取 index 并注册到父级 fluid 列表；列表外使用时为 no-op。 */
export function useFluidHoverListItem(ref: RefObject<HTMLElement | null>) {
  const ctx = useContext(FluidHoverListContext);
  const index = useClaimedIndex(ctx);
  useRegisterFluidHoverItem(ctx?.registerItem, index, ref);
  return index;
}

/**
 * 回调 ref 版本：元素会被原语自行卸载/重挂（如 cmdk 过滤）而本组件不重渲染时使用，
 * 注册随元素挂载走。返回的 ref 是稳定的，需原样挂到元素上。
 */
export function useFluidHoverListItemRef() {
  const ctx = useContext(FluidHoverListContext);
  const index = useClaimedIndex(ctx);
  const registerItem = ctx?.registerItem;
  const ref = useCallback(
    (element: HTMLElement | null) => {
      if (registerItem && index !== undefined) registerItem(index, element);
    },
    [registerItem, index]
  );
  return { index, ref };
}

function useClaimedIndex(ctx: FluidHoverListContextValue | null) {
  const indexRef = useRef<number | undefined>(undefined);
  const generationRef = useRef<number>(-1);

  if (!ctx) {
    indexRef.current = undefined;
    generationRef.current = -1;
  } else if (indexRef.current === undefined || generationRef.current !== ctx.generation) {
    // 首次挂载，或列表 Provider 因增删/排序重渲染后按 DOM 顺序重新分配
    indexRef.current = ctx.claimIndex();
    generationRef.current = ctx.generation;
  }

  return indexRef.current;
}
