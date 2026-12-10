import { useEffect, useRef } from "react";
import { IconSlot } from "../../config/icon-context";
import { useLocale } from "../../config/config-provider";
import { pickerListTheme } from "./picker-theme";
import type { PickerSize } from "./types";

export function PickerLoadMore({
  size,
  slotPrefix,
  enabled,
  loadingMore,
  onLoadMore,
}: {
  size: PickerSize;
  slotPrefix: string;
  enabled: boolean;
  loadingMore: boolean;
  onLoadMore?: () => void;
}) {
  const locale = useLocale();
  const sentinelRef = useRef<HTMLDivElement>(null);
  const lockedRef = useRef(false);
  const slots = pickerListTheme({ size });

  useEffect(() => {
    if (!enabled || !onLoadMore || loadingMore) {
      lockedRef.current = false;
      return;
    }
    const node = sentinelRef.current;
    if (!node) return;

    const root =
      node.closest<HTMLElement>(
        '[data-slot$="-scroll-viewport"], [data-slot="scroll-area-viewport"]'
      ) ?? null;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        if (lockedRef.current) return;
        lockedRef.current = true;
        onLoadMore();
      },
      { root, rootMargin: "48px", threshold: 0 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [enabled, loadingMore, onLoadMore]);

  if (!enabled) return null;

  return (
    <div
      ref={sentinelRef}
      data-slot={`${slotPrefix}-load-more`}
      className={slots.loadMore()}
      aria-hidden={loadingMore ? undefined : true}
    >
      {loadingMore ? (
        <>
          <IconSlot name="spinner" size={14} className="text-primary" />
          <span>{locale.common.loading}</span>
        </>
      ) : null}
    </div>
  );
}
