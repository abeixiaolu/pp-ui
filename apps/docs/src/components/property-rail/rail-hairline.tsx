import { cn } from "@palmpay/ui";

/** 1px 发丝线，左右各缩进 8px */
export function RailHairline({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("mx-2 h-px shrink-0 bg-(--ff-hairline)", className)}
    />
  );
}
