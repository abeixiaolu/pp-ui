import type { ReactNode } from "react";
import { cn } from "@palmpay/ui";
import { RailHeader } from "./rail-header";
import { RailHairline } from "./rail-hairline";

export type RailGroupSpacing = "default" | "playground" | "none";

const SPACING: Record<RailGroupSpacing, string> = {
  /** 有分组标题的组前 16px */
  default: "mt-4 first:mt-0",
  /** 右侧栏 playground 组前 32px */
  playground: "mt-8",
  none: "",
};

/** 一个分组：可选标题 + 发丝线 + 行内容 */
export function RailGroup({
  title,
  action,
  spacing = "default",
  hairline = true,
  className,
  children,
}: {
  title?: ReactNode;
  action?: ReactNode;
  spacing?: RailGroupSpacing;
  hairline?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn(SPACING[spacing], className)}>
      {title != null ? <RailHeader title={title} action={action} /> : null}
      {title != null && hairline ? <RailHairline className="mb-1" /> : null}
      <div className="relative flex flex-col">{children}</div>
    </section>
  );
}
