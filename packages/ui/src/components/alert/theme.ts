import { tv, type VariantProps } from "../../lib/tv";

export type AlertSlot = "root" | "icon" | "body" | "title" | "description" | "action" | "close";

export const alertVariants = tv({
  slots: {
    root: "flex items-start gap-3 border px-4 py-3 text-pp-md",
    icon: "mt-0.5 shrink-0",
    body: "flex min-w-0 flex-1 flex-col gap-0.5",
    title: "font-medium text-main",
    description: "text-pp-sm text-normal",
    action: "shrink-0",
    close:
      "inline-flex size-6 shrink-0 items-center justify-center rounded-pp-xs text-icon transition-colors hover:bg-fill-hover hover:text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
  },
  variants: {
    variant: {
      default: {
        root: "border-edge-normal bg-surface-1 text-main",
      },
      info: {
        root: "border-info/25 bg-info-bg text-info",
      },
      success: {
        root: "border-success/25 bg-success-bg text-success",
      },
      warning: {
        root: "border-warning/25 bg-warning-bg text-warning",
      },
      error: {
        root: "border-error/25 bg-error-bg text-error",
      },
    },
  },
  defaultVariants: {
    variant: "info",
  },
});

export type AlertVariants = VariantProps<typeof alertVariants>;
