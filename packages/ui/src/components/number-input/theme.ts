import { tv, type VariantProps } from "../../lib/tv";

export type NumberInputSlot =
  | "root"
  | "group"
  | "prefix"
  | "input"
  | "suffix"
  | "controls"
  | "step";

export const numberInputVariants = tv({
  slots: {
    root: "inline-flex w-full flex-col",
    group:
      "flex items-center overflow-hidden rounded-pp-sm border border-pp-border-normal bg-pp-bg-container transition-[border-color,box-shadow] duration-150 ease-pp-spring-fast focus-within:border-pp-primary focus-within:outline-2 focus-within:outline-offset-0 focus-within:outline-pp-focus-ring/25 data-disabled:cursor-not-allowed data-disabled:bg-pp-fill-disable",
    prefix: "shrink-0 pl-3 text-pp-sm text-pp-text-assist select-none",
    input:
      "min-w-0 flex-1 bg-transparent px-3 text-pp-md text-pp-text-main tabular-nums outline-none placeholder:text-pp-text-assist disabled:cursor-not-allowed disabled:text-pp-text-disable",
    suffix: "shrink-0 pr-3 text-pp-sm text-pp-text-assist select-none",
    controls: "flex flex-col border-l border-pp-border-disable",
    step: "flex h-1/2 w-7 items-center justify-center text-pp-text-assist transition-colors hover:bg-pp-fill-hover hover:text-pp-text-main disabled:pointer-events-none disabled:opacity-40",
  },
  variants: {
    size: {
      sm: {
        group: "h-8",
        input: "px-2.5 text-pp-sm",
      },
      md: {
        group: "h-9",
        input: "px-3 text-pp-md",
      },
      lg: {
        group: "h-10",
        input: "px-3.5 text-pp-lg",
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export type NumberInputVariants = VariantProps<typeof numberInputVariants>;
