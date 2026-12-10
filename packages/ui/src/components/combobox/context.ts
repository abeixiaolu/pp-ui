import { createContext, useContext, type ReactNode, type RefObject } from "react";
import type { ComboboxSize } from "./theme";

export type ComboboxItemData = string | { value: string; label: string };

export type ComboboxValue<Multiple extends boolean> = Multiple extends true ? string[] : string;

export const CREATE_VALUE = "\u0000create";

export function itemValue(item: ComboboxItemData): string {
  return typeof item === "string" ? item : item.value;
}

export function itemLabel(item: ComboboxItemData): string {
  return typeof item === "string" ? item : item.label;
}

export function isCreateItem(item: ComboboxItemData): boolean {
  return itemValue(item) === CREATE_VALUE;
}

export function toValues(v: string | readonly string[] | undefined): string[] {
  if (v === undefined) return [];
  if (Array.isArray(v)) return [...v];
  return v === "" ? [] : [v as string];
}

export interface ComboboxContextValue {
  values: string[];
  multiple: boolean;
  inputValue: string;
  open: boolean;
  size: ComboboxSize;
  anchorRef: RefObject<HTMLDivElement | null>;
  disabled: boolean;
  itemsByValue: Map<string, ComboboxItemData>;
  createRow: ReactNode | null;
  allSelected: boolean;
}

export const ComboboxContext = createContext<ComboboxContextValue | null>(null);

export interface ComboboxHighlight {
  index: number;
  keyboard: boolean;
  auto: boolean;
}

export const ComboboxHighlightContext = createContext<ComboboxHighlight | null>(null);

export function useComboboxContext(): ComboboxContextValue {
  const ctx = useContext(ComboboxContext);
  if (!ctx) {
    throw new Error("Combobox compound components must be rendered inside <Combobox>");
  }
  return ctx;
}

export interface ComboboxContentContextValue {
  registerItem: (index: number, element: HTMLElement | null) => void;
  itemShapeClass: string;
}

export const ComboboxContentContext = createContext<ComboboxContentContextValue | null>(null);

export const ComboboxItemIndexContext = createContext<number>(0);
