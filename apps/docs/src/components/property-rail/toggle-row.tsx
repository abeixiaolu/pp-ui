"use client";

import { useId, useRef, type ReactNode } from "react";
import { Switch, cn } from "@palmpay/ui";
import { PropertyRow, type PropertyRowDensity } from "./property-row";
import { useRailFluidItem } from "./rail-fluid-scope";

/** 整行可点的 Switch 行；fluid hover 注册整行 */
export function ToggleRow({
  label,
  checked,
  onCheckedChange,
  disabled,
  density,
  className,
  "aria-label": ariaLabel,
}: {
  label: ReactNode;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  density?: PropertyRowDensity;
  className?: string;
  "aria-label"?: string;
}) {
  const id = useId();
  const rowRef = useRef<HTMLDivElement>(null);
  const { active } = useRailFluidItem(rowRef);

  return (
    <PropertyRow
      rowRef={rowRef}
      active={active}
      label={
        <label htmlFor={id} className="cursor-pointer">
          {label}
        </label>
      }
      density={density}
      disabled={disabled}
      className={cn("cursor-pointer", className)}
      onClick={() => {
        if (disabled) return;
        onCheckedChange(!checked);
      }}
    >
      <Switch
        id={id}
        size="sm"
        checked={checked}
        disabled={disabled}
        aria-label={ariaLabel}
        onCheckedChange={(next) => onCheckedChange(Boolean(next))}
        onClick={(e) => e.stopPropagation()}
        className="pointer-events-auto"
      />
    </PropertyRow>
  );
}
