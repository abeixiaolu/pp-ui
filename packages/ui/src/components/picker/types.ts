import type { ReactNode } from "react";

export type PickerSize = "lg" | "md" | "sm";

export type PickerSide = "top" | "bottom" | "left" | "right";
export type PickerAlign = "start" | "center" | "end";

export interface PickerPopupPlacement {
  side?: PickerSide;
  align?: PickerAlign;
  sideOffset?: number;
  collisionBoundary?: "clipping-ancestors" | Element | Element[] | null;
  collisionPadding?: number | Partial<Record<PickerSide, number>>;
}

export interface PickerOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
  icon?: ReactNode;
  meta?: ReactNode;
}

export interface PickerOptionGroup {
  label: string;
  options: PickerOption[];
}

export type PickerOptionItem = PickerOption | PickerOptionGroup;

export interface PickerOptionRenderState {
  selected: boolean;
  highlighted: boolean;
  disabled: boolean;
}

export function isOptionGroup(item: PickerOptionItem): item is PickerOptionGroup {
  return "options" in item;
}
