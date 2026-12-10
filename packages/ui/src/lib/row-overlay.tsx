import { useEffect, useState, type ComponentPropsWithoutRef } from "react";
import type { FluidHoverItemRect } from "../hooks/use-fluid-hover";
import { cn } from "./cn";

export interface RowOverlayProps extends Omit<ComponentPropsWithoutRef<"span">, "style"> {
  /** 覆盖层目标矩形，相对列表容器 */
  rect: FluidHoverItemRect;
  /** 为 true 时跳过位移过渡，直接贴到目标位置 */
  instant?: boolean;
}

export function RowOverlay({ rect, instant = false, className, ...props }: RowOverlayProps) {
  const [canGlide, setCanGlide] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setCanGlide(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute top-0 left-0",
        canGlide && !instant
          ? "transition-[transform,width,height] duration-(--pp-duration-enter-normal,160ms) ease-pp-spring-moderate motion-reduce:transition-none"
          : "transition-none",
        className
      )}
      style={{
        transform: `translate3d(${rect.left}px, ${rect.top}px, 0)`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
      }}
      {...props}
    />
  );
}
