"use client";

import { useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";

/**
 * Base UI 关闭浮层时，一旦它能检测到的 CSS 动画结束就会卸载，
 * 从而截断 Motion 的退出 spring。在 onOpenChange 里调用
 * `preventUnmountOnClose()` 可保持挂载，直到 Content 调用
 * `actionsRef.unmount()`。受控 `open={false}` 不会走进 onOpenChange，
 * 因此通过 `actionsRef.close()` 重放一次关闭以走完整退出流程。
 *
 * `rootOpen` 在受控关闭时短暂保持为 true，直到 close() 重放完成；
 * 交互关闭时则与逻辑 `open` 同步降为 false，驱动 `transitionStatus=ending`。
 */
export function usePopupExit<
  TActions extends { close: () => void; unmount: () => void },
  TDetails extends { preventUnmountOnClose: () => void } = {
    preventUnmountOnClose: () => void;
  },
>(
  open: boolean,
  setOpen: (open: boolean, eventDetails: TDetails) => void,
  externalActionsRef?: RefObject<TActions | null> | null
) {
  const innerActionsRef = useRef<TActions | null>(null);
  // 与调用方传入的 actionsRef 合并：Base UI 只接受 RefObject，故用读写同步的对象 ref
  const actionsRef = useMemo<RefObject<TActions | null>>(() => {
    if (!externalActionsRef) return innerActionsRef;
    return {
      get current() {
        return innerActionsRef.current;
      },
      set current(value) {
        innerActionsRef.current = value;
        externalActionsRef.current = value;
      },
    };
  }, [externalActionsRef]);
  const [rootOpen, setRootOpen] = useState(open);

  if (open && !rootOpen) {
    setRootOpen(true);
  }

  useLayoutEffect(() => {
    if (open || !rootOpen) return;
    // 受控 open→false：重放 close，确保走 preventUnmountOnClose + ending
    if (actionsRef.current) {
      actionsRef.current.close();
    } else {
      setRootOpen(false);
    }
  }, [open, rootOpen]);

  const onOpenChange = (next: boolean, details: TDetails) => {
    if (!next) {
      details.preventUnmountOnClose();
      // 立即降下 rootOpen，让 Primitive 进入 ending；Portal 由 preventUnmount 保活
      setRootOpen(false);
    } else {
      setRootOpen(true);
    }
    if (next !== open) setOpen(next, details);
  };

  return {
    actionsRef,
    // 打开中或受控关闭尚未重放 close 时保持挂载；交互关闭后为 false 以进入 ending
    rootOpen: open || rootOpen,
    onOpenChange,
  };
}
