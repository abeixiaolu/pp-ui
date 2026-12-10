import { useCallback, useEffect, useRef } from "react";

const SELECTION_ACK_MS = 300;

export function useItemPressClose(applyOpen: (open: boolean) => void, enabled = true) {
  const timerRef = useRef<number | null>(null);

  const cancel = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);
  useEffect(() => cancel, [cancel]);

  return useCallback(
    (nextOpen: boolean, details: { reason: string }) => {
      cancel();
      if (enabled && !nextOpen && details.reason === "item-press") {
        timerRef.current = window.setTimeout(() => {
          timerRef.current = null;
          applyOpen(false);
        }, SELECTION_ACK_MS);
        return;
      }
      applyOpen(nextOpen);
    },
    [applyOpen, cancel, enabled]
  );
}
