import type { ReactNode } from "react";
import { cn } from "@palmpay/ui";

/** 32px 分组头：左侧标题，右侧可选动作 */
export function RailHeader({
  title,
  action,
  className,
}: {
  title: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-8 items-center justify-between gap-2 pl-2 pr-1 select-none",
        className
      )}
    >
      <div
        className="text-site-caption min-w-0 truncate text-(--ff-fg)"
        style={{ fontVariationSettings: "'wght' 550, 'opsz' 18" }}
      >
        {title}
      </div>
      {action ? (
        <div className="flex shrink-0 items-center gap-0.5">{action}</div>
      ) : null}
    </div>
  );
}
