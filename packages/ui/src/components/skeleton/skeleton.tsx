import type { ComponentPropsWithoutRef } from "react";
import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { skeletonVariants, type SkeletonVariants } from "./theme";

export type SkeletonVariant = NonNullable<SkeletonVariants["variant"]>;

export interface SkeletonProps extends ComponentPropsWithoutRef<"div">, SkeletonVariants {
  /**
   * Shape preset of the skeleton placeholder.
   * @zh 骨架屏占位符的形状预设。
   * @default "text"
   */
  variant?: SkeletonVariant;
}

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(function Skeleton(
  { variant = "text", className, ...props },
  ref
) {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-slot="skeleton"
      data-variant={variant}
      className={cn(skeletonVariants({ variant }), className)}
      {...props}
    />
  );
});

Skeleton.displayName = "Skeleton";
