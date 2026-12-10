import { tv, type VariantProps } from "../../lib/tv";

export const skeletonVariants = tv({
  base: "animate-pulse bg-pp-fill-normal motion-reduce:animate-none",
  variants: {
    variant: {
      text: "h-4 w-full rounded-pp-xs",
      circular: "size-10 rounded-full",
      rectangular: "h-24 w-full rounded-pp-sm",
    },
  },
  defaultVariants: {
    variant: "text",
  },
});

export type SkeletonVariants = VariantProps<typeof skeletonVariants>;
