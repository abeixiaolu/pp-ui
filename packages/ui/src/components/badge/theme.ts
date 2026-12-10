import { tv, type VariantProps } from "../../lib/tv";

export const badgeVariants = tv({
  base: "inline-flex shrink-0 items-center justify-center font-medium whitespace-nowrap select-none align-middle tabular-nums",
  variants: {
    variant: {
      subtle: "",
      solid: "",
      outline: "border border-solid bg-transparent",
      dot: "bg-fill-normal text-main",
    },
    tone: {
      neutral: "",
      primary: "",
      success: "",
      warning: "",
      error: "",
      info: "",
    },
    size: {
      sm: "h-5 px-2 text-pp-body-compact gap-1 [&_svg]:size-3",
      md: "h-6 px-2.5 text-pp-sm gap-1.5 [&_svg]:size-3.5",
    },
  },
  compoundVariants: [
    { variant: "subtle", tone: "neutral", class: "bg-fill-normal text-normal" },
    { variant: "subtle", tone: "primary", class: "bg-primary-bg text-primary" },
    { variant: "subtle", tone: "success", class: "bg-success-bg text-success" },
    { variant: "subtle", tone: "warning", class: "bg-warning-bg text-warning" },
    { variant: "subtle", tone: "error", class: "bg-error-bg text-error" },
    { variant: "subtle", tone: "info", class: "bg-info-bg text-info" },
    { variant: "solid", tone: "neutral", class: "bg-main text-inverse" },
    { variant: "solid", tone: "primary", class: "bg-primary text-on-primary" },
    { variant: "solid", tone: "success", class: "bg-success text-on-primary" },
    { variant: "solid", tone: "warning", class: "bg-warning text-on-primary" },
    { variant: "solid", tone: "error", class: "bg-error text-on-primary" },
    { variant: "solid", tone: "info", class: "bg-info text-on-primary" },
    { variant: "outline", tone: "neutral", class: "border-edge-normal text-normal" },
    { variant: "outline", tone: "primary", class: "border-primary/40 text-primary" },
    { variant: "outline", tone: "success", class: "border-success/40 text-success" },
    { variant: "outline", tone: "warning", class: "border-warning/40 text-warning" },
    { variant: "outline", tone: "error", class: "border-error/40 text-error" },
    { variant: "outline", tone: "info", class: "border-info/40 text-info" },
  ],
  defaultVariants: {
    variant: "subtle",
    tone: "neutral",
    size: "sm",
  },
});

export const badgeDotVariants = tv({
  base: "size-1.5 shrink-0 rounded-full",
  variants: {
    tone: {
      neutral: "bg-assist",
      primary: "bg-primary",
      success: "bg-success",
      warning: "bg-warning",
      error: "bg-error",
      info: "bg-info",
    },
  },
  defaultVariants: {
    tone: "neutral",
  },
});

export type BadgeVariants = VariantProps<typeof badgeVariants>;
