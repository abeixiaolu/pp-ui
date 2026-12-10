import { tv, type VariantProps } from "../../lib/tv";

export type CardSlot = "root" | "header" | "title" | "description" | "content" | "footer";

export const cardVariants = tv({
  slots: {
    root: "text-main transition-colors",
    header: "flex flex-col gap-1.5 p-5 pb-3",
    title: "text-pp-title font-semibold text-main",
    description: "text-pp-sm text-assist",
    content: "p-5 pt-0",
    footer: "flex items-center justify-end gap-2 border-t border-separate-line p-5 pt-4",
  },
  variants: {
    variant: {
      outline: {
        root: "border border-edge-normal bg-container shadow-pp-xs",
      },
      elevated: {
        root: "border border-edge-normal/60 bg-container shadow-pp-md",
      },
      filled: {
        root: "border border-transparent bg-surface-1",
      },
    },
  },
  defaultVariants: {
    variant: "outline",
  },
});

export type CardVariants = VariantProps<typeof cardVariants>;
