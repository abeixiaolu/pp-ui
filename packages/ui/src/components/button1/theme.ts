import { tv } from "../../lib/tv";

export const button1Variants = tv({
  base: [
    "relative inline-flex min-w-0 max-w-full shrink items-center justify-center whitespace-nowrap font-normal",
    "cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2",
    "transition-colors duration-100 data-disabled:not-data-loading:cursor-not-allowed data-loading:cursor-wait",
    "[--btn-hover:var(--pp-accent-hover,var(--pp-primary-hover))] [--btn-active:var(--pp-accent-active,var(--pp-primary-active))]",
  ],
  variants: {
    size: {
      xl: "h-12 gap-2 rounded-pp-xl px-6 text-pp-lg",
      lg: "h-10 gap-2 rounded-(--pp-button-radius-lg) px-6 text-pp-md",
      md: "h-[34px] gap-2 rounded-pp-sm px-6 text-pp-md",
      sm: "h-6 gap-1 rounded-pp-xs px-3 text-pp-sm",
    },
    variant: {
      primary: [
        "bg-primary text-on-primary not-data-disabled:not-data-loading:hover:not-active:bg-(--btn-hover) not-data-disabled:not-data-loading:active:bg-(--btn-active)",
        "data-disabled:not-data-loading:bg-(--pp-accent-surface,var(--pp-primary-bg)) data-disabled:not-data-loading:text-(--pp-button-disabled-ink)",
      ],
      secondary: [
        "bg-(--pp-button-container) text-main ring-1 ring-inset ring-edge",
        "not-data-disabled:not-data-loading:hover:not-active:text-(--btn-hover) not-data-disabled:not-data-loading:hover:not-active:ring-(--btn-hover)",
        "not-data-disabled:not-data-loading:active:text-(--btn-active) not-data-disabled:not-data-loading:active:ring-(--btn-active)",
        "data-disabled:not-data-loading:bg-fill-normal data-disabled:not-data-loading:text-disable data-disabled:not-data-loading:ring-edge-normal",
      ],
      dashed: [
        "bg-fill-normal text-main before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:border before:border-dashed before:border-edge",
        "not-data-disabled:not-data-loading:hover:not-active:text-(--btn-hover) not-data-disabled:not-data-loading:hover:not-active:before:border-(--btn-hover)",
        "not-data-disabled:not-data-loading:active:text-(--btn-active) not-data-disabled:not-data-loading:active:before:border-(--btn-active)",
        "data-disabled:not-data-loading:text-disable data-disabled:not-data-loading:before:border-edge-normal",
      ],
      filled:
        "bg-fill-normal text-main not-data-disabled:not-data-loading:hover:not-active:bg-fill-hover not-data-disabled:not-data-loading:active:bg-fill-active data-disabled:not-data-loading:text-disable",
      text: "bg-(--pp-button-container) text-main not-data-disabled:not-data-loading:hover:not-active:bg-fill-hover not-data-disabled:not-data-loading:active:bg-fill-active data-disabled:not-data-loading:text-disable data-loading:text-primary",
      link: "bg-(--pp-button-container) text-primary not-data-disabled:not-data-loading:hover:not-active:bg-transparent not-data-disabled:not-data-loading:hover:not-active:text-(--btn-hover) not-data-disabled:not-data-loading:active:bg-transparent not-data-disabled:not-data-loading:active:text-(--btn-active) data-disabled:not-data-loading:bg-transparent data-disabled:not-data-loading:text-disable data-loading:bg-transparent",
    },
  },
  defaultVariants: { size: "lg", variant: "primary" },
});
