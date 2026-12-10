import { tv, type VariantProps } from "../../lib/tv";

export type SelectSlot =
  | "trigger"
  | "popup"
  | "list"
  | "item"
  | "label"
  | "separator"
  | "error";

export const selectTriggerVariants = tv({
  base: [
    "group inline-flex w-full min-w-0 cursor-pointer items-center justify-between border border-solid font-normal text-main outline-none",
    "transition-[color,background-color,border-color,box-shadow] duration-100 ease-pp-standard",
    "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1 focus-visible:ring-offset-container",
    "aria-invalid:border-error aria-invalid:hover:border-error",
    "disabled:cursor-not-allowed disabled:text-disable",
  ],
  variants: {
    variant: {
      outline: [
        "border-edge-normal bg-container hover:border-primary-hover data-popup-open:border-primary",
        "disabled:border-edge-normal disabled:bg-fill-disable disabled:hover:border-edge-normal",
      ],
      filled: [
        "border-transparent bg-fill-normal hover:bg-fill-hover data-popup-open:border-primary data-popup-open:bg-container",
        "disabled:border-transparent disabled:bg-fill-disable disabled:hover:bg-fill-disable",
      ],
      borderless: [
        "border-transparent bg-transparent hover:bg-fill-hover/60 data-popup-open:bg-fill-active",
        "disabled:border-transparent disabled:bg-transparent disabled:hover:bg-transparent",
      ],
    },
    size: {
      lg: "h-12 min-w-44 gap-3 px-4 text-pp-lg",
      md: "h-10 min-w-40 gap-2.5 px-3 text-pp-md",
      sm: "h-8 min-w-32 gap-2 px-2.5 text-pp-sm",
    },
  },
  defaultVariants: {
    variant: "outline",
    size: "md",
  },
});

export const selectPopupVariants = tv({
  slots: {
    popup:
      "flex min-w-(--anchor-width) max-h-[min(300px,var(--available-height))] flex-col overflow-hidden border border-edge-normal text-main select-none outline-none",
    list: "relative flex flex-col gap-0.5 p-1",
    item: [
      "relative z-1 flex shrink-0 cursor-pointer items-center outline-none select-none",
      "text-normal transition-colors duration-100 ease-pp-standard",
      "data-highlighted:text-main data-selected:text-main",
      "data-disabled:pointer-events-none data-disabled:text-disable",
    ],
    label: "shrink-0 px-2.5 py-1.5 text-pp-sm font-medium text-assist",
    separator: "mx-1 my-1 h-px shrink-0 bg-separate-line",
    error: "text-pp-sm text-error",
  },
  variants: {
    size: {
      lg: {
        item: "h-10 gap-2.5 px-3 text-pp-lg",
      },
      md: {
        item: "h-9 gap-2 px-2.5 text-pp-md",
      },
      sm: {
        item: "h-7 gap-1.5 px-2 text-pp-sm",
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export type SelectTriggerVariants = VariantProps<typeof selectTriggerVariants>;
export type SelectVariant = NonNullable<SelectTriggerVariants["variant"]>;
export type SelectSize = NonNullable<SelectTriggerVariants["size"]>;
