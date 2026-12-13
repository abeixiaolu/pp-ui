"use client";

import type { ReactNode } from "react";
import { ScrollArea, cn } from "@palmpay/ui";

/**
 * 右侧栏外壳：sticky、宽度、折叠态由外部 class 控制；
 * 内部负责 scroll-fade 与内容槽位。
 */
export function PropertyRail({
  open,
  children,
  className,
  "aria-label": ariaLabel = "Live settings",
}: {
  open: boolean;
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <aside
      aria-label={ariaLabel}
      aria-hidden={!open}
      inert={!open ? true : undefined}
      className={cn(
        "ff-rail property-rail sticky top-4 mt-4 hidden h-[calc(100svh-2rem)] shrink-0 self-start flex-col xl:flex",
        open
          ? "mr-3 w-66 translate-x-0 opacity-100"
          : "pointer-events-none mr-0 w-0 translate-x-3 overflow-hidden opacity-0",
        className
      )}
    >
      <ScrollArea className="property-rail-scroll h-full pb-4">
        <div className="flex w-66 flex-col">{children}</div>
      </ScrollArea>
    </aside>
  );
}
