"use client";

import type { ReactNode } from "react";
import { cn } from "@palmpay/ui";

export type PropertyRowDensity = "default" | "compact";

const HEIGHT: Record<PropertyRowDensity, string> = {
  default: "h-9",
  compact: "h-7",
};

/** label 左、控件右的基础行（不注册 fluid hover；由 ControlRow / ToggleRow 负责） */
export function PropertyRow({
  label,
  children,
  density = "default",
  disabled = false,
  className,
  onClick,
  rowRef,
  active,
}: {
  label: ReactNode;
  children: ReactNode;
  density?: PropertyRowDensity;
  disabled?: boolean;
  className?: string;
  onClick?: () => void;
  rowRef?: React.RefObject<HTMLDivElement | null>;
  active?: boolean;
}) {
  return (
    <div
      ref={rowRef}
      data-fluid-hover-active={active ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      onClick={disabled ? undefined : onClick}
      className={cn(
        "relative z-10 flex items-center justify-between gap-3 pl-2 select-none",
        HEIGHT[density],
        disabled && "pointer-events-none opacity-40",
        className
      )}
    >
      <span className="text-site-body shrink-0 whitespace-nowrap text-(--ff-subtle)">
        {label}
      </span>
      <div className="rail-row-control flex min-w-0 shrink-0 self-stretch items-center justify-end">
        {children}
      </div>
    </div>
  );
}
