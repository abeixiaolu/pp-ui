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
    group: [
      "flex items-center overflow-hidden border border-solid font-normal text-main outline-none",
      "transition-colors duration-100 ease-pp-standard",
      "has-aria-invalid:border-error has-aria-invalid:hover:border-error has-aria-invalid:focus-within:border-error",
      "data-disabled:cursor-not-allowed data-disabled:text-disable",
    ],
    prefix: "shrink-0 pl-3 text-pp-sm text-assist select-none",
    input:
      "min-w-0 flex-1 bg-transparent text-inherit tabular-nums outline-none caret-primary placeholder:text-assist disabled:cursor-not-allowed disabled:text-disable disabled:placeholder:text-disable pointer-coarse:text-[16px]",
    suffix: "shrink-0 pr-3 text-pp-sm text-assist select-none",
    controls: "flex h-full flex-col border-l border-edge-normal",
    step: "flex h-1/2 w-7 cursor-pointer items-center justify-center text-assist transition-colors duration-100 ease-pp-standard hover:bg-fill-hover hover:text-main disabled:pointer-events-none disabled:opacity-40",
  },
  variants: {
    variant: {
      outline: {
        group: [
          "border-edge-normal bg-container hover:border-primary-hover",
          "focus-within:border-primary focus-within:hover:border-primary",
          "data-disabled:border-edge-normal data-disabled:bg-fill-disable data-disabled:hover:border-edge-normal",
        ],
      },
      filled: {
        group: [
          "border-transparent bg-fill-normal hover:bg-fill-hover",
          "focus-within:border-primary focus-within:bg-container focus-within:hover:bg-container",
          "data-disabled:border-transparent data-disabled:bg-fill-disable data-disabled:hover:bg-fill-disable",
        ],
      },
      borderless: {
        group: [
          "border-transparent bg-transparent hover:bg-fill-hover/60",
          "focus-within:border-transparent focus-within:bg-transparent focus-within:hover:bg-transparent",
          "data-disabled:border-transparent data-disabled:bg-transparent data-disabled:hover:bg-transparent",
        ],
      },
    },
    size: {
      sm: {
        group: "h-8 rounded-pp-xs",
        input: "px-2 text-pp-sm",
      },
      md: {
        group: "h-10 rounded-pp-sm",
        input: "px-3 text-pp-md",
      },
      lg: {
        group: "h-12 rounded-pp-md",
        input: "px-4 text-pp-lg",
      },
    },
  },
  defaultVariants: {
    variant: "outline",
    size: "md",
  },
});

export type NumberInputVariants = VariantProps<typeof numberInputVariants>;
