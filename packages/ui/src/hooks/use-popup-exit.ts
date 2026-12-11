"use client";

import { useLayoutEffect, useRef, useState } from "react";

/**
 * Base UI 关闭浮层时，一旦它能检测到的 CSS 动画结束就会卸载，
 * 从而截断 Motion 的退出 spring。在 onOpenChange 里调用
 * `preventUnmountOnClose()` 可保持挂载，直到 Content 调用
 * `actionsRef.unmount()`。受控 `open={false}` 不会走进 onOpenChange，
 * 因此通过 `actionsRef.close()` 重放一次关闭以走完整退出流程。
 */
export function usePopupExit<
  TActions extends { close: () => void; unmount: () => void },
  TDetails extends { preventUnmountOnClose: () => void } = {
    preventUnmountOnClose: () => void;
  },
>(open: boolean, setOpen: (open: boolean, eventDetails: TDetails) => void) {
  const actionsRef = useRef<TActions | null>(null);
  const [rootOpen, setRootOpen] = useState(open);
  if (open && !rootOpen) setRootOpen(true);

  useLayoutEffect(() => {
    if (open || !rootOpen) return;
    if (actionsRef.current) actionsRef.current.close();
    else setRootOpen(false);
  }, [open, rootOpen]);

  const onOpenChange = (next: boolean, details: TDetails) => {
    if (!next) {
      details.preventUnmountOnClose();
      setRootOpen(false);
    }
    if (next !== open) setOpen(next, details);
  };

  return { actionsRef, rootOpen: open || rootOpen, onOpenChange };
}
