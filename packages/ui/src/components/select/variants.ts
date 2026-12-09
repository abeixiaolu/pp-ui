import { cva } from "class-variance-authority";

export const selectTriggerVariants = cva(
  [
    "group relative flex w-full min-w-0 cursor-pointer items-center border border-solid font-normal text-main outline-none",
    "transition-colors duration-100 ease-pp-standard",
    "data-invalid:border-error data-invalid:hover:border-error data-invalid:focus-within:border-error data-invalid:data-open:border-error",
    "data-disabled:cursor-not-allowed data-disabled:text-disable",
  ],
  {
    variants: {
      variant: {
        outline: [
          "border-edge-normal bg-container hover:border-primary-hover",
          "focus-within:border-primary focus-within:hover:border-primary",
          "data-open:border-primary data-open:hover:border-primary",
          "data-disabled:border-edge-normal data-disabled:bg-fill-disable data-disabled:hover:border-edge-normal",
        ],
        borderless: [
          "w-auto border-transparent bg-transparent shadow-none hover:bg-fill-hover",
          "focus-within:border-transparent focus-within:bg-fill-hover focus-within:hover:bg-fill-hover",
          "data-open:border-transparent data-open:bg-fill-active data-open:hover:bg-fill-active",
          "data-popup-open:bg-fill-active",
          "data-disabled:border-transparent data-disabled:bg-transparent data-disabled:hover:bg-transparent",
        ],
      },
      size: {
        lg: "min-h-12 gap-2.5 rounded-pp-md px-4 py-2 text-pp-lg",
        md: "min-h-10 gap-2 rounded-pp-sm px-3 py-1.5 text-pp-md",
        sm: "min-h-8 gap-1.5 rounded-pp-xs px-2 py-1 text-pp-sm",
      },
    },
    defaultVariants: {
      variant: "outline",
      size: "md",
    },
  }
);

export const selectTagVariants = cva(
  "inline-flex max-w-full items-center gap-0.5 rounded-pp-xs bg-fill-normal font-normal text-main data-disabled:text-disable",
  {
    variants: {
      size: {
        lg: "h-7 pl-2 pr-0.5 text-pp-sm",
        md: "h-6 pl-2 pr-0.5 text-pp-sm",
        sm: "h-5 pl-1.5 pr-0.5 text-pp-body-compact",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export const selectTagRemoveVariants = cva(
  [
    "relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-pp-xs text-assist outline-none",
    "transition-colors duration-100 ease-pp-standard",
    "hover:bg-fill-active hover:text-main active:bg-fill-active",
    "focus-visible:ring-2 focus-visible:ring-focus",
    "before:absolute before:-inset-0.5",
  ],
  {
    variants: {
      size: {
        lg: "size-6",
        md: "size-5",
        sm: "size-4",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export const selectOptionVariants = cva(
  [
    "relative z-1 flex w-full cursor-pointer select-none items-center justify-between gap-2 rounded-pp-xs text-left font-normal text-main outline-none",
    "transition-colors duration-100 ease-pp-standard",
    "data-highlighted:bg-fill-normal group-data-pointer-hover/select-list:data-highlighted:bg-transparent",
    "data-selected:font-medium data-selected:text-primary",
    "data-disabled:cursor-not-allowed data-disabled:text-disable",
  ],
  {
    variants: {
      size: {
        lg: "min-h-11 px-3 py-2 text-pp-lg",
        md: "min-h-9 px-2.5 py-1.5 text-pp-md",
        sm: "min-h-8 px-2 py-1 text-pp-sm",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);
