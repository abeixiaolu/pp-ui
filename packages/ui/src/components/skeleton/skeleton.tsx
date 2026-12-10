import type { ComponentPropsWithoutRef } from "react";
import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { skeletonVariants, type SkeletonVariants } from "./theme";

export interface SkeletonProps extends ComponentPropsWithoutRef<"div">, SkeletonVariants {}

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(function Skeleton(
  { variant, className, ...props },
  ref
) {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(skeletonVariants({ variant }), className)}
      {...props}
    />
  );
});
