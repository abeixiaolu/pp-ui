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
import {
  FluidHoverHighlight,
  useFluidHover,
  useFluidHoverSelect,
  useRegisterFluidHoverItem,
  type FluidHoverActiveStore,
  type UseFluidHoverReturn,
  cn,
} from "@palmpay/ui";

type RailFluidListContextValue = {
  registerItem: UseFluidHoverReturn["registerItem"];
  claimIndex: () => number;
  generation: number;
  activeStore: FluidHoverActiveStore;
};

const RailFluidListContext = createContext<RailFluidListContextValue | null>(null);

/**
 * 一组独立的 fluid hover 作用域（设置组 / playground 组各一实例）。
 * `popupOpen` 为 true 时熄灭高亮，避免与下拉菜单双高亮。
 */
export function RailFluidScope({
  children,
  popupOpen = false,
  className,
}: {
  children: ReactNode;
  popupOpen?: boolean;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hover = useFluidHover(containerRef, { gapClick: true });

  const seq = useRef(0);
  const generationRef = useRef(0);
  const childrenRef = useRef<ReactNode>(undefined);
  if (childrenRef.current !== children || generationRef.current === 0) {
    childrenRef.current = children;
    generationRef.current += 1;
    seq.current = 0;
  }
  const generation = generationRef.current;
  const claimIndex = useCallback(() => seq.current++, []);

  const listValue = useMemo<RailFluidListContextValue>(
    () => ({
      registerItem: hover.registerItem,
      claimIndex,
      generation,
      activeStore: hover.activeStore,
    }),
    [hover.registerItem, hover.activeStore, claimIndex, generation]
  );

  return (
    <div
      ref={containerRef}
      className={cn("relative", className)}
      data-fluid-hover-active-index={hover.activeIndex ?? undefined}
      onMouseEnter={hover.handlers.onMouseEnter}
      onMouseMove={hover.handlers.onMouseMove}
      onMouseLeave={hover.handlers.onMouseLeave}
      onClick={hover.handlers.onClick}
    >
      <FluidHoverHighlight
        hover={hover}
        hidden={popupOpen}
        className="rounded-[min(var(--pp-radius),8px)] bg-(--pp-hover)"
      />
      <RailFluidListContext.Provider value={listValue}>{children}</RailFluidListContext.Provider>
    </div>
  );
}

function useClaimedIndex(ctx: RailFluidListContextValue | null) {
  const indexRef = useRef<number | undefined>(undefined);
  const generationRef = useRef(-1);

  if (!ctx) {
    indexRef.current = undefined;
    generationRef.current = -1;
    return undefined;
  }
  if (generationRef.current !== ctx.generation || indexRef.current === undefined) {
    generationRef.current = ctx.generation;
    indexRef.current = ctx.claimIndex();
  }
  return indexRef.current;
}

/** 将元素注册为 fluid hover 项；返回是否处于激活态（仅本行订阅） */
export function useRailFluidItem(ref: RefObject<HTMLElement | null>) {
  const ctx = useContext(RailFluidListContext);
  const index = useClaimedIndex(ctx);
  useRegisterFluidHoverItem(ctx?.registerItem, index, ref);
  const active = useFluidHoverSelect(ctx?.activeStore ?? nullStore, (v) =>
    index === undefined ? false : v === index
  );
  return { index, active };
}

const nullStore: FluidHoverActiveStore = {
  subscribe: () => () => {},
  get: () => null,
};

export function useRailFluidActiveStore() {
  return useContext(RailFluidListContext)?.activeStore ?? nullStore;
}
