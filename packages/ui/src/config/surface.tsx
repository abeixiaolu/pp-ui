"use client";

import {
  createContext,
  forwardRef,
  useContext,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { cva } from "class-variance-authority";
import { cn } from "../lib/cn";

export const MAX_SURFACE_LEVEL = 4;

export type SurfaceLevel = 0 | 1 | 2 | 3 | 4;

export type SurfaceShadowLevel = "none" | "xs" | "sm" | "md" | "lg";

const SURFACE_DEFAULT_SHADOW: Record<SurfaceLevel, SurfaceShadowLevel> = {
  0: "none",
  1: "xs",
  2: "sm",
  3: "md",
  4: "lg",
};

export const elevatedVariants = cva("", {
  variants: {
    level: {
      0: "bg-surface-0",
      1: "bg-surface-1",
      2: "bg-surface-2",
      3: "bg-surface-3",
      4: "bg-surface-4",
    },
    shadowLevel: {
      none: "shadow-none",
      xs: "shadow-pp-xs",
      sm: "shadow-pp-sm",
      md: "shadow-pp-md",
      lg: "shadow-pp-lg",
    },
  },
  defaultVariants: {
    level: 1,
    shadowLevel: "xs",
  },
});

function clampSurfaceLevel(level: number, maxLevel: number = MAX_SURFACE_LEVEL): SurfaceLevel {
  const cap = Math.max(0, Math.min(MAX_SURFACE_LEVEL, Math.round(maxLevel)));
  return Math.max(0, Math.min(cap, Math.round(level))) as SurfaceLevel;
}

const SurfaceContext = createContext<SurfaceLevel>(0);

export interface SurfaceProviderProps {
  /** Surface elevation level provided to descendants (clamped to `0..4`). */
  level: number;
  children: ReactNode;
}

export function SurfaceProvider({ level, children }: SurfaceProviderProps) {
  return (
    <SurfaceContext.Provider value={clampSurfaceLevel(level)}>{children}</SurfaceContext.Provider>
  );
}

export function useSurface(): SurfaceLevel {
  return useContext(SurfaceContext);
}

export interface ElevatedProps extends ComponentPropsWithoutRef<"div"> {
  /** Steps above the parent surface level. @default 1 */
  offset?: number;
  /** Explicit shadow weight override. Defaults to the shadow mapped from the computed surface level. */
  shadowLevel?: SurfaceShadowLevel;
  /** Upper bound for the computed surface level. @default 4 */
  maxLevel?: number;
}

export const Elevated = forwardRef<HTMLDivElement, ElevatedProps>(
  (
    { offset = 1, shadowLevel, maxLevel = MAX_SURFACE_LEVEL, className, children, ...props },
    ref
  ) => {
    const parentLevel = useSurface();
    const level = clampSurfaceLevel(parentLevel + offset, maxLevel);
    const resolvedShadow = shadowLevel ?? SURFACE_DEFAULT_SHADOW[level];

    return (
      <SurfaceProvider level={level}>
        <div
          ref={ref}
          data-surface-level={level}
          data-shadow-level={resolvedShadow}
          className={cn(elevatedVariants({ level, shadowLevel: resolvedShadow }), className)}
          {...props}
        >
          {children}
        </div>
      </SurfaceProvider>
    );
  }
);

Elevated.displayName = "Elevated";
