import { tv } from "../../lib/tv";
import { pickerListTheme } from "../select/picker-theme";

export const comboboxTheme = tv({
  extend: pickerListTheme,
  slots: {
    root: [
      "group relative flex w-full min-w-0 cursor-text items-center border border-solid font-normal text-main outline-none",
      "transition-colors duration-100 ease-pp-standard",
      "data-invalid:border-error data-invalid:hover:border-error data-invalid:focus-within:border-error data-invalid:data-open:border-error",
      "data-disabled:cursor-not-allowed data-disabled:text-disable",
    ],
    leadingIcon: "inline-flex shrink-0 items-center text-icon [&>svg]:size-4",
    field: "flex min-w-0 flex-1 flex-wrap items-center gap-1",
    tags: "flex min-w-0 flex-wrap items-center gap-1",
    input:
      "min-w-16 flex-1 bg-transparent text-left text-main outline-none placeholder:text-assist disabled:cursor-not-allowed pointer-coarse:text-[16px]",
    trailing: "inline-flex shrink-0 items-center gap-1",
    clear:
      "inline-flex cursor-pointer items-center justify-center text-assist transition-colors duration-100 hover:text-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
    chevron: "shrink-0 text-icon transition-transform duration-160 ease-pp-standard",
    spinner: "shrink-0 animate-spin text-primary",
    chipRow: "",
  },
  variants: {
    variant: {
      outline: {
        root: [
          "border-edge-normal bg-container hover:border-primary-hover",
          "focus-within:border-primary focus-within:hover:border-primary",
          "data-open:border-primary data-open:hover:border-primary",
          "data-disabled:border-edge-normal data-disabled:bg-fill-disable data-disabled:hover:border-edge-normal",
        ],
      },
      borderless: {
        root: [
          "w-auto border-transparent bg-transparent shadow-none hover:bg-fill-hover",
          "focus-within:border-transparent focus-within:bg-fill-hover focus-within:hover:bg-fill-hover",
          "data-open:border-transparent data-open:bg-fill-active data-open:hover:bg-fill-active",
          "data-popup-open:bg-fill-active",
          "data-disabled:border-transparent data-disabled:bg-transparent data-disabled:hover:bg-transparent",
        ],
      },
    },
    size: {
      lg: {
        root: "min-h-12 gap-2.5 rounded-pp-md px-4 py-2 text-pp-lg",
        input: "text-pp-lg",
        chipRow: "h-7",
      },
      md: {
        root: "min-h-10 gap-2 rounded-pp-sm px-3 py-1.5 text-pp-md",
        input: "text-pp-md",
        chipRow: "h-6",
      },
      sm: {
        root: "min-h-8 gap-1.5 rounded-pp-xs px-2 py-1 text-pp-sm",
        input: "text-pp-sm",
        chipRow: "h-5",
      },
    },
    multiple: {
      true: {},
      false: {},
    },
  },
  compoundVariants: [
    {
      multiple: true,
      size: "lg",
      class: {
        root: "min-h-11 items-start! gap-1.5 px-2.5 py-1.5",
      },
    },
    {
      multiple: true,
      size: "md",
      class: {
        root: "min-h-9 items-start! gap-1 px-2.5 py-1.5",
      },
    },
    {
      multiple: true,
      size: "sm",
      class: {
        root: "min-h-7 items-start! gap-1 px-2 py-1",
      },
    },
  ],
  defaultVariants: {
    variant: "outline",
    size: "md",
    multiple: false,
  },
});
