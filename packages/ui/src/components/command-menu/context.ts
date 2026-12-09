"use client";

import { createContext, useContext } from "react";
import type { CommandMenuContextValue } from "./types";

export const CommandMenuContext = createContext<CommandMenuContextValue | null>(null);

export function useCommandMenuContext(): CommandMenuContextValue {
  const ctx = useContext(CommandMenuContext);
  if (!ctx) {
    throw new Error("CommandMenu compound components must be rendered within <CommandMenu>");
  }
  return ctx;
}
