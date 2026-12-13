"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@palmpay/ui";
import { PropertyRow, type PropertyRowDensity } from "./property-row";
import { useRailFluidItem } from "./rail-fluid-scope";

/** borderless Select / 色板等控件行：fluid hover 只照亮右侧 trigger */
export function ControlRow({
  label,
  children,
  density,
  disabled,
  className,
}: {
  label: ReactNode;
  children: ReactNode;
  density?: PropertyRowDensity;
  disabled?: boolean;
  className?: string;
}) {
  const triggerWrapRef = useRef<HTMLDivElement>(null);
  const { active } = useRailFluidItem(triggerWrapRef);

  return (
    <PropertyRow label={label} density={density} disabled={disabled} className={className}>
      <div
        ref={triggerWrapRef}
        data-fluid-hover-active={active ? "" : undefined}
        className={cn(
          "rail-control-target relative z-10 flex h-full max-w-full min-w-0 self-stretch items-center",
          "[&_[data-slot=select-trigger]]:border-0 [&_[data-slot=select-trigger]]:bg-transparent",
          "[&_[data-slot=select-trigger]]:shadow-none [&_[data-slot=select-trigger]]:hover:bg-transparent",
          "dark:[&_[data-slot=select-trigger]]:bg-transparent dark:[&_[data-slot=select-trigger]]:hover:bg-transparent",
          // 覆盖 Select size 的 h-control-*，撑满行高，消除 fluid hover 缝隙
          "[&_[data-slot=select-trigger]]:!h-full [&_[data-slot=select-trigger]]:min-w-0",
          "[&_[data-slot=select-trigger]]:justify-end [&_[data-slot=select-trigger]]:rounded-[min(var(--ff-radius),8px)]",
          "[&_[data-slot=select-trigger]]:px-1.5 [&_[data-slot=select-trigger]]:py-0",
          "[&_[data-slot=select-trigger]]:text-site-body",
          "[&_svg]:text-(--ff-subtle) [&_[data-fluid-hover-active]_svg]:text-(--ff-fg)",
          "[&_svg]:stroke-[1.5] [&_[data-fluid-hover-active]_svg]:stroke-2"
        )}
      >
        {children}
      </div>
    </PropertyRow>
  );
}

/** 设置面板 / playground 共用的 borderless Select trigger 类 */
export const RAIL_SELECT_TRIGGER_CLASS =
  "!h-full min-w-0 w-auto justify-end rounded-[min(var(--ff-radius),8px)] border-0 bg-transparent px-1.5 py-0 text-site-body shadow-none hover:bg-transparent dark:bg-transparent dark:hover:bg-transparent";
