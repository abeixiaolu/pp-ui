import { createContext, useContext } from "react";
import type { SelectSize } from "./theme";

export interface SelectContextValue {
  value: string;
  open: boolean;
  size: SelectSize;
  disabled: boolean;
}

export const SelectContext = createContext<SelectContextValue | null>(null);

export function useSelectContext(): SelectContextValue {
  const ctx = useContext(SelectContext);
  if (!ctx) {
    throw new Error("Select compound components must be rendered inside <Select>");
  }
  return ctx;
}

export interface SelectContentContextValue {
  registerItem: (index: number, element: HTMLElement | null) => void;
  allocateIndex: () => number;
  itemShapeClass: string;
}

export const SelectContentContext = createContext<SelectContentContextValue | null>(null);
