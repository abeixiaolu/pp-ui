import { tv, type VariantProps } from "../../lib/tv";

export type AlertSlot = "root" | "icon" | "body" | "title" | "description" | "action";

export const alertVariants = tv({
  slots: {
    root: "flex items-start gap-3 rounded-pp-lg border px-4 py-3 text-pp-md",
    icon: "mt-0.5 shrink-0",
    body: "flex min-w-0 flex-1 flex-col gap-0.5",
    title: "font-medium text-pp-text-main",
    description: "text-pp-sm text-pp-text-normal",
    action: "shrink-0",
  },
  variants: {
    variant: {
      info: {
        root: "border-pp-info/25 bg-pp-info-bg text-pp-info",
      },
      success: {
        root: "border-pp-success/25 bg-pp-success-bg text-pp-success",
      },
      warning: {
        root: "border-pp-warning/25 bg-pp-warning-bg text-pp-warning",
      },
      error: {
        root: "border-pp-error/25 bg-pp-error-bg text-pp-error",
      },
    },
  },
  defaultVariants: {
    variant: "info",
  },
});

export type AlertVariants = VariantProps<typeof alertVariants>;
