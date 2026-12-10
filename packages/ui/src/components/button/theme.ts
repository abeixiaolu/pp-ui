import { tv, type VariantProps } from "../../lib/tv";

export const buttonVariants = tv({
  base: [
    "group relative isolate inline-flex items-center justify-center outline-none cursor-pointer select-none whitespace-nowrap font-normal",
    "transition-[color,opacity] duration-80 ease-pp-standard",
    "disabled:pointer-events-none",
    "data-loading:cursor-default data-loading:opacity-65",
    "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-container",
  ],
  variants: {
    variant: {
      primary: "text-on-primary",
      secondary: [
        "text-main not-data-loading:hover:text-primary-hover",
        "active:text-primary-active data-active:text-primary-active",
        "not-data-loading:hover:active:text-primary-active",
        "disabled:not-aria-busy:text-disable",
      ],
      dashed: [
        "text-main not-data-loading:hover:text-primary-hover",
        "active:text-primary-active data-active:text-primary-active",
        "disabled:not-aria-busy:text-disable",
      ],
      filled: "text-main disabled:not-aria-busy:text-disable",
      text: [
        "bg-transparent text-main aria-busy:text-primary",
        "disabled:not-aria-busy:text-disable",
      ],
      ghost: [
        "bg-transparent text-assist not-data-loading:hover:text-main",
        "active:text-main data-active:text-main",
        "disabled:not-aria-busy:text-disable",
      ],
      link: [
        "bg-transparent text-primary not-data-loading:hover:text-primary-hover",
        "active:text-primary-active data-active:text-primary-active",
        "disabled:not-aria-busy:text-disable",
      ],
      destructive: "text-on-primary",
    },
    size: {
      xl: "h-12 min-h-12 px-6 text-pp-lg gap-2 rounded-pp-lg [&_svg]:size-4",
      lg: "h-10 min-h-10 px-6 text-pp-md gap-2 rounded-pp-md [&_svg]:size-4",
      md: "h-[34px] min-h-[34px] px-6 text-pp-md gap-2 rounded-pp-sm [&_svg]:size-4",
      sm: "h-6 min-h-6 px-3 text-pp-sm gap-1 rounded-pp-xs [&_svg]:size-3",
      "icon-xl": "size-12 min-h-12 p-0 rounded-pp-lg [&_svg]:size-4",
      "icon-lg": "size-10 min-h-10 p-0 rounded-pp-md [&_svg]:size-4",
      "icon-md": "size-[34px] min-h-[34px] p-0 rounded-pp-sm [&_svg]:size-4",
      "icon-sm": "size-6 min-h-6 p-0 rounded-pp-xs [&_svg]:size-3",
    },
    iconLeft: { true: "", false: "" },
    iconRight: { true: "", false: "" },
    block: { true: "w-full", false: "" },
  },
  compoundVariants: [
    { size: "sm", iconLeft: true, class: "pl-2.5" },
    { size: "md", iconLeft: true, class: "pl-5" },
    { size: "lg", iconLeft: true, class: "pl-5" },
    { size: "xl", iconLeft: true, class: "pl-5" },
    { size: "sm", iconRight: true, class: "pr-2.5" },
    { size: "md", iconRight: true, class: "pr-5" },
    { size: "lg", iconRight: true, class: "pr-5" },
    { size: "xl", iconRight: true, class: "pr-5" },
  ],
  defaultVariants: {
    variant: "primary",
    size: "md",
    block: false,
  },
});

export const buttonSurfaceVariants = tv({
  base: [
    "pointer-events-none absolute inset-px rounded-[inherit]",
    "transition-[box-shadow,background-color,border-color] [transition-duration:180ms,80ms,80ms]",
    "[transition-timing-function:var(--pp-ease-out,ease-out),var(--pp-ease-standard),var(--pp-ease-standard)]",
    "group-active:[transition-duration:80ms,80ms,80ms]",
    "motion-reduce:transition-colors motion-reduce:[transition-duration:80ms]",
  ],
  variants: {
    variant: {
      primary: [
        "[--btn-bg:var(--pp-primary)]",
        "group-not-data-loading:group-hover:[--btn-bg:var(--pp-primary-hover)]",
        "group-active:[--btn-bg:var(--pp-primary-active)]",
        "group-data-active:[--btn-bg:var(--pp-primary-active)]",
        "group-disabled:group-not-aria-busy:[--btn-bg:var(--pp-primary-bg)]",
        "bg-(--btn-bg) shadow-[0_0_0_1px_var(--btn-bg)]",
        "group-active:shadow-[0_0_0_0px_var(--btn-bg)]",
        "motion-reduce:group-active:shadow-[0_0_0_1px_var(--btn-bg)]",
      ],
      secondary: [
        "bg-container shadow-[0_0_0_1px_var(--pp-border-main),inset_0_0_0_0px_var(--pp-border-main)]",
        "group-not-data-loading:group-hover:shadow-[0_0_0_1px_var(--pp-primary-hover),inset_0_0_0_0px_var(--pp-primary-hover)]",
        "group-active:shadow-[0_0_0_0px_var(--pp-primary-active),inset_0_0_0_1px_var(--pp-primary-active)]",
        "group-not-data-loading:group-hover:group-active:shadow-[0_0_0_0px_var(--pp-primary-active),inset_0_0_0_1px_var(--pp-primary-active)]",
        "group-data-active:shadow-[0_0_0_1px_var(--pp-primary-active),inset_0_0_0_0px_var(--pp-primary-active)]",
        "group-data-active:group-active:shadow-[0_0_0_0px_var(--pp-primary-active),inset_0_0_0_1px_var(--pp-primary-active)]",
        "group-disabled:group-not-aria-busy:bg-fill-normal group-disabled:group-not-aria-busy:shadow-[0_0_0_1px_var(--pp-border-normal)]",
        "motion-reduce:group-active:shadow-[0_0_0_1px_var(--pp-primary-active),inset_0_0_0_0px_var(--pp-primary-active)]",
        "motion-reduce:group-data-active:group-active:shadow-[0_0_0_1px_var(--pp-primary-active),inset_0_0_0_0px_var(--pp-primary-active)]",
      ],
      dashed: [
        "inset-0 border border-dashed border-edge bg-fill-normal",
        "group-not-data-loading:group-hover:border-primary-hover",
        "group-active:border-primary-active group-data-active:border-primary-active",
        "group-active:inset-px motion-reduce:group-active:inset-0",
        "group-disabled:group-not-aria-busy:border-edge-normal",
      ],
      filled: [
        "[--btn-bg:var(--pp-fill-normal)]",
        "group-not-data-loading:group-hover:[--btn-bg:var(--pp-fill-hover)]",
        "group-active:[--btn-bg:var(--pp-fill-active)]",
        "group-data-active:[--btn-bg:var(--pp-fill-active)]",
        "group-disabled:group-not-aria-busy:[--btn-bg:var(--pp-fill-normal)]",
        "bg-(--btn-bg) shadow-[0_0_0_1px_var(--btn-bg)]",
        "group-active:shadow-[0_0_0_0px_var(--btn-bg)]",
        "motion-reduce:group-active:shadow-[0_0_0_1px_var(--btn-bg)]",
      ],
      text: [
        "bg-transparent shadow-[0_0_0_1px_transparent]",
        "group-not-data-loading:group-hover:bg-fill-hover group-not-data-loading:group-hover:shadow-[0_0_0_1px_var(--pp-fill-hover)]",
        "group-active:bg-fill-active group-active:shadow-[0_0_0_0px_var(--pp-fill-active)]",
        "group-not-data-loading:group-hover:group-active:bg-fill-active group-not-data-loading:group-hover:group-active:shadow-[0_0_0_0px_var(--pp-fill-active)]",
        "group-data-active:bg-fill-active group-data-active:shadow-[0_0_0_1px_var(--pp-fill-active)]",
        "group-data-active:group-active:shadow-[0_0_0_0px_var(--pp-fill-active)]",
        "motion-reduce:group-active:shadow-[0_0_0_1px_var(--pp-fill-active)]",
        "motion-reduce:group-data-active:group-active:shadow-[0_0_0_1px_var(--pp-fill-active)]",
      ],
      ghost: [
        "bg-transparent shadow-[0_0_0_1px_transparent]",
        "group-not-data-loading:group-hover:bg-fill-hover group-not-data-loading:group-hover:shadow-[0_0_0_1px_var(--pp-fill-hover)]",
        "group-active:bg-fill-active group-active:shadow-[0_0_0_0px_var(--pp-fill-active)]",
        "group-data-active:bg-fill-active group-data-active:shadow-[0_0_0_1px_var(--pp-fill-active)]",
        "group-data-active:group-active:shadow-[0_0_0_0px_var(--pp-fill-active)]",
        "motion-reduce:group-active:shadow-[0_0_0_1px_var(--pp-fill-active)]",
        "motion-reduce:group-data-active:group-active:shadow-[0_0_0_1px_var(--pp-fill-active)]",
      ],
      link: "hidden",
      destructive: [
        "[--btn-bg:var(--pp-error)]",
        "group-not-data-loading:group-hover:[--btn-bg:color-mix(in_oklab,var(--pp-error)_88%,black)]",
        "group-active:[--btn-bg:color-mix(in_oklab,var(--pp-error)_76%,black)]",
        "group-data-active:[--btn-bg:color-mix(in_oklab,var(--pp-error)_76%,black)]",
        "group-disabled:group-not-aria-busy:[--btn-bg:var(--pp-error-bg)]",
        "bg-(--btn-bg) shadow-[0_0_0_1px_var(--btn-bg)]",
        "group-active:shadow-[0_0_0_0px_var(--btn-bg)]",
        "motion-reduce:group-active:shadow-[0_0_0_1px_var(--btn-bg)]",
      ],
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});

export type ButtonVariants = VariantProps<typeof buttonVariants>;
