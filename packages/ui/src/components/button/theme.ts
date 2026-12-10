import { tv, type VariantProps } from "../../lib/tv";

export const buttonVariants = tv({
  base: [
    "inline-flex items-center justify-center outline-none cursor-pointer select-none whitespace-nowrap font-normal",
    "transition-[color,background-color,border-color,box-shadow] duration-100 ease-pp-standard",
    "disabled:pointer-events-none",
    "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-container",
  ],
  variants: {
    variant: {
      primary: [
        "bg-primary text-on-primary not-data-active:hover:bg-primary-hover active:bg-primary-active data-active:bg-primary-active",
        "shadow-[inset_0_0_0_0px_transparent] active:shadow-[inset_0_0_0_1px_var(--pp-bg-container)] data-active:shadow-[inset_0_0_0_1px_var(--pp-bg-container)]",
        "disabled:not-aria-busy:bg-primary-bg disabled:not-aria-busy:shadow-none",
      ],
      secondary: [
        "border border-solid border-edge bg-container text-main",
        "not-data-active:hover:border-primary-hover not-data-active:hover:text-primary-hover",
        "active:border-primary-active active:text-primary-active data-active:border-primary-active data-active:text-primary-active",
        "shadow-[inset_0_0_0_0px_transparent] active:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--pp-primary-active)_22%,transparent)] data-active:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--pp-primary-active)_22%,transparent)]",
        "disabled:not-aria-busy:border-edge-normal disabled:not-aria-busy:bg-fill-normal disabled:not-aria-busy:text-disable disabled:not-aria-busy:shadow-none",
      ],
      dashed: [
        "border border-dashed border-edge bg-fill-normal text-main",
        "not-data-active:hover:border-primary-hover not-data-active:hover:text-primary-hover",
        "active:border-primary-active active:text-primary-active data-active:border-primary-active data-active:text-primary-active",
        "shadow-[inset_0_0_0_0px_transparent] active:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--pp-primary-active)_22%,transparent)] data-active:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--pp-primary-active)_22%,transparent)]",
        "disabled:not-aria-busy:border-edge-normal disabled:not-aria-busy:text-disable disabled:not-aria-busy:shadow-none",
      ],
      filled: [
        "bg-fill-normal text-main not-data-active:hover:bg-fill-hover active:bg-fill-active data-active:bg-fill-active",
        "shadow-[inset_0_0_0_0px_transparent] active:shadow-[inset_0_0_0_1px_var(--pp-bg-container)] data-active:shadow-[inset_0_0_0_1px_var(--pp-bg-container)]",
        "disabled:not-aria-busy:text-disable disabled:not-aria-busy:shadow-none",
      ],
      text: [
        "bg-transparent text-main not-data-active:hover:bg-fill-hover active:bg-fill-active data-active:bg-fill-active aria-busy:text-primary",
        "disabled:not-aria-busy:text-disable",
      ],
      ghost: [
        "bg-transparent text-assist not-data-active:hover:bg-fill-hover not-data-active:hover:text-main",
        "active:bg-fill-active active:text-main data-active:bg-fill-active data-active:text-main",
        "disabled:not-aria-busy:text-disable",
      ],
      link: [
        "bg-transparent text-primary not-data-active:hover:text-primary-hover active:text-primary-active data-active:text-primary-active",
        "disabled:not-aria-busy:text-disable",
      ],
      destructive: [
        "bg-error text-on-primary not-data-active:hover:bg-[color-mix(in_oklab,var(--pp-error)_88%,black)]",
        "active:bg-[color-mix(in_oklab,var(--pp-error)_76%,black)] data-active:bg-[color-mix(in_oklab,var(--pp-error)_76%,black)]",
        "shadow-[inset_0_0_0_0px_transparent] active:shadow-[inset_0_0_0_1px_var(--pp-bg-container)] data-active:shadow-[inset_0_0_0_1px_var(--pp-bg-container)]",
        "disabled:not-aria-busy:bg-error-bg disabled:not-aria-busy:shadow-none",
      ],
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
  },
});

export type ButtonVariants = VariantProps<typeof buttonVariants>;
