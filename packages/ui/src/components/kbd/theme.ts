import { tv, type VariantProps } from "../../lib/tv";

export const kbdVariants = tv({
  base: [
    "inline-flex shrink-0 items-center justify-center rounded-pp-xs font-mono font-normal leading-none",
    "select-none whitespace-nowrap align-middle",
  ],
  variants: {
    variant: {
      default: "bg-fill-normal text-normal",
      subtle: "bg-main/8 text-assist",
      inverse: "bg-on-primary/15 text-on-primary",
    },
    size: {
      sm: "h-4.5 min-w-4.5 px-1 text-pp-body-compact",
      md: "h-5.5 min-w-5.5 px-1.5 text-pp-sm",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "sm",
  },
});

export type KbdVariants = VariantProps<typeof kbdVariants>;
