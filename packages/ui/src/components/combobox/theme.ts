import { tv, type VariantProps } from "../../lib/tv";

export type ComboboxSlot =
  | "field"
  | "popup"
  | "list"
  | "item"
  | "empty"
  | "chip"
  | "chipRemove"
  | "error";

export const comboboxFieldVariants = tv({
  base: [
    "group flex w-full min-w-0 cursor-text items-center border border-solid font-normal text-main outline-none",
    "transition-[color,background-color,border-color,box-shadow] duration-100 ease-pp-standard",
    "has-aria-invalid:border-error has-aria-invalid:hover:border-error has-aria-invalid:focus-within:border-error",
    "data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:text-disable",
  ],
  variants: {
    variant: {
      outline: [
        "border-edge-normal bg-container hover:border-primary-hover focus-within:border-primary focus-within:hover:border-primary",
        "data-disabled:border-edge-normal data-disabled:bg-fill-disable data-disabled:hover:border-edge-normal",
      ],
      filled: [
        "border-transparent bg-fill-normal hover:bg-fill-hover focus-within:border-primary focus-within:bg-container focus-within:hover:bg-container",
        "data-disabled:border-transparent data-disabled:bg-fill-disable data-disabled:hover:bg-fill-disable",
      ],
      borderless: [
        "border-transparent bg-transparent hover:bg-fill-hover/60 focus-within:border-transparent focus-within:bg-transparent",
        "data-disabled:border-transparent data-disabled:bg-transparent data-disabled:hover:bg-transparent",
      ],
    },
    size: {
      lg: "min-h-12 min-w-44 gap-2.5 px-3.5 text-pp-lg",
      md: "min-h-10 min-w-40 gap-2 px-3 text-pp-md",
      sm: "min-h-8 min-w-32 gap-1.5 px-2.5 text-pp-sm",
    },
  },
  defaultVariants: {
    variant: "outline",
    size: "md",
  },
});

export const comboboxPopupVariants = tv({
  slots: {
    popup:
      "flex min-w-(--anchor-width) max-h-[min(300px,var(--available-height))] flex-col overflow-hidden border border-edge-normal text-main select-none outline-none",
    list: "relative flex flex-col gap-0.5 p-1 outline-none data-empty:p-0",
    item: [
      "relative z-1 flex shrink-0 cursor-pointer items-center outline-none select-none",
      "text-normal transition-colors duration-100 ease-pp-standard",
      "data-highlighted:text-main data-selected:text-main",
      "data-disabled:pointer-events-none data-disabled:text-disable",
    ],
    empty: "my-auto px-3 text-center text-assist not-empty:py-6",
    chip: [
      "inline-flex max-w-full shrink-0 items-center gap-0.5 bg-fill-normal pl-2 pr-0.5 text-main outline-none",
      "transition-[opacity,transform,background-color] duration-(--pp-duration-enter-fast,120ms) ease-pp-spring-fast",
      "starting:opacity-0 starting:scale-95 motion-reduce:starting:scale-100",
      "focus-visible:ring-2 focus-visible:ring-focus",
    ],
    chipRemove: [
      "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-pp-xs text-icon outline-none",
      "transition-colors duration-100 hover:bg-fill-active hover:text-main",
      "focus-visible:ring-2 focus-visible:ring-focus",
    ],
    fieldButton: [
      "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-pp-xs text-icon outline-none",
      "transition-colors duration-100 hover:text-main",
      "focus-visible:ring-2 focus-visible:ring-focus data-disabled:pointer-events-none",
    ],
    clearButton: [
      "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-pp-xs text-icon outline-none",
      "transition-[color,background-color] duration-100 hover:bg-fill-hover hover:text-main active:bg-fill-active",
      "focus-visible:ring-2 focus-visible:ring-focus data-disabled:pointer-events-none",
    ],
    error: "text-pp-sm text-error",
  },
  variants: {
    size: {
      lg: {
        item: "h-10 gap-2.5 px-3 text-pp-lg",
        empty: "text-pp-md",
        chip: "h-7 text-pp-sm",
        chipRemove: "size-5",
        fieldButton: "size-6",
        clearButton: "size-6",
      },
      md: {
        item: "h-9 gap-2 px-2.5 text-pp-md",
        empty: "text-pp-md",
        chip: "h-6 text-pp-sm",
        chipRemove: "size-5",
        fieldButton: "size-6",
        clearButton: "size-6",
      },
      sm: {
        item: "h-7 gap-1.5 px-2 text-pp-sm",
        empty: "text-pp-sm",
        chip: "h-5 text-pp-sm",
        chipRemove: "size-4",
        fieldButton: "size-5",
        clearButton: "size-5",
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export type ComboboxFieldVariants = VariantProps<typeof comboboxFieldVariants>;
export type ComboboxVariant = NonNullable<ComboboxFieldVariants["variant"]>;
export type ComboboxSize = NonNullable<ComboboxFieldVariants["size"]>;
