"use client";

import * as React from "react";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "../lib/cn";
import { spring } from "../lib/springs";

const motionConflictKeys = [
  "onDrag",
  "onDragStart",
  "onDragEnd",
  "onAnimationStart",
  "onAnimationEnd",
  "onAnimationIteration",
] as const;

function omitMotionProps<T extends object>(props: T) {
  const next = { ...props } as Record<string, unknown>;
  for (const key of motionConflictKeys) {
    delete next[key];
  }
  return next as Omit<T, (typeof motionConflictKeys)[number]>;
}

function Tabs({ className, orientation = "horizontal", ...props }: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      className={cn("gap-2 group/tabs flex data-horizontal:flex-col", className)}
      {...props}
    />
  );
}

const tabsListVariants = cva(
  "rounded-lg p-[3px] group-data-horizontal/tabs:h-9 data-[variant=line]:rounded-none group/tabs-list relative inline-flex w-fit items-center justify-center text-muted-foreground group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col",
  {
    variants: {
      variant: {
        default: "bg-muted",
        line: "gap-1 bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function TabsTriggerLabel({ children }: { children: React.ReactNode }) {
  if (typeof children === "string" || typeof children === "number") {
    const label = String(children);
    return (
      <span className="relative inline-flex flex-col items-center">
        <span className="invisible h-0 overflow-hidden font-semibold" aria-hidden>
          {label}
        </span>
        <span className="font-medium group-data-active/trigger:font-semibold">{label}</span>
      </span>
    );
  }
  return <>{children}</>;
}

function TabsList({
  className,
  variant = "default",
  children,
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  const reduceMotion = useReducedMotion() ?? false;
  const transition = reduceMotion ? { duration: 0 } : spring.moderate;
  const isLine = variant === "line";

  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    >
      <TabsPrimitive.Indicator
        data-slot="tabs-indicator"
        render={(indicatorProps, state) => {
          const rest = omitMotionProps(indicatorProps as React.HTMLAttributes<HTMLSpanElement>);
          const pos = state.activeTabPosition;
          const size = state.activeTabSize;
          const ready = Boolean(pos && size);
          const horizontal = state.orientation === "horizontal";

          // 始终渲染同一 motion 节点，避免 ready 前后卸载重建；用 transform 驱动位置
          const lineAnimate =
            ready && pos && size
              ? horizontal
                ? {
                    x: pos.left,
                    y: pos.top + size.height - 2,
                    width: size.width,
                    height: 2,
                  }
                : {
                    x: pos.left + size.width - 2,
                    y: pos.top,
                    width: 2,
                    height: size.height,
                  }
              : { x: 0, y: 0, width: 0, height: 0 };

          const pillAnimate =
            ready && pos && size
              ? {
                  x: pos.left,
                  y: pos.top,
                  width: size.width,
                  height: size.height,
                }
              : { x: 0, y: 0, width: 0, height: 0 };

          return (
            <motion.span
              {...rest}
              hidden={!ready}
              className={cn(
                "pointer-events-none absolute top-0 left-0 z-0",
                isLine
                  ? "rounded-none bg-foreground"
                  : "rounded-[max(0px,calc(var(--radius-lg)-3px))] bg-background shadow-sm dark:bg-input/30"
              )}
              initial={false}
              animate={isLine ? lineAnimate : pillAnimate}
              transition={transition}
            />
          );
        }}
      />
      {children}
    </TabsPrimitive.List>
  );
}

function TabsTrigger({ className, children, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "group/trigger relative z-10 gap-1.5 rounded-[max(0px,calc(var(--radius-lg)-3px))] border border-transparent px-2 py-1 text-sm group-data-[variant=line]/tabs-list:rounded-none [&_svg:not([class*='size-'])]:size-4 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center whitespace-nowrap bg-transparent font-medium text-foreground/60 transition-colors group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0",
        "group-data-[variant=line]/tabs-list:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent",
        "data-active:text-foreground dark:data-active:text-foreground",
        className
      )}
      {...props}
    >
      <TabsTriggerLabel>{children}</TabsTriggerLabel>
    </TabsPrimitive.Tab>
  );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("text-sm flex-1 outline-none", className)}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants };
