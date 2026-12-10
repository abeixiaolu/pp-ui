import { tv, type VariantProps } from "../../lib/tv";

export type EmptySlot = "root" | "icon" | "title" | "description" | "action";

export const emptyVariants = tv({
  slots: {
    root: "flex flex-col items-center justify-center border border-dashed border-edge-normal bg-container text-center",
    icon: "flex items-center justify-center rounded-full bg-fill-normal text-icon",
    title: "font-medium text-main",
    description: "mt-1 max-w-sm text-pp-sm text-assist",
    action: "mt-4",
  },
  variants: {
    size: {
      sm: {
        root: "px-4 py-6",
        icon: "mb-2 size-9",
        title: "text-pp-sm",
      },
      md: {
        root: "px-6 py-10",
        icon: "mb-3 size-11",
        title: "text-pp-md",
      },
      lg: {
        root: "px-8 py-14",
        icon: "mb-4 size-14",
        title: "text-pp-lg",
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export type EmptyVariants = VariantProps<typeof emptyVariants>;
