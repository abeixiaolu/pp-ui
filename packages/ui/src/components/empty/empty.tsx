import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { forwardRef } from "react";
import { useDensity, useLocale, useShape } from "../../config/config-provider";
import { cn } from "../../lib/cn";
import { getShapeRoles } from "../../lib/shape";
import { emptyVariants, type EmptySlot, type EmptyVariants } from "./theme";

export type EmptySize = NonNullable<EmptyVariants["size"]>;

export interface EmptyProps extends Omit<ComponentPropsWithoutRef<"div">, "title">, EmptyVariants {
  /**
   * Optional icon rendered above the title.
   * @zh 渲染在标题上方的可选图标。
   */
  icon?: ReactNode;
  /**
   * Primary empty-state heading. Falls back to `locale.common.empty` when omitted.
   * @zh 空状态主标题；未指定时回退为当前语言包的 `common.empty`。
   */
  title?: ReactNode;
  /**
   * Supporting description text.
   * @zh 辅助说明文本。
   */
  description?: ReactNode;
  /**
   * Optional action button or link.
   * @zh 可选的操作按钮或链接。
   */
  action?: ReactNode;
  /**
   * Size preset of the empty state. Follows `ConfigProvider` density when omitted.
   * @zh 空状态尺寸预设；未指定时自动跟随 `ConfigProvider` 的全局密度配置。
   * @default "md"
   */
  size?: EmptySize;
  /**
   * Per-slot class name overrides.
   * @zh 各子区域的自定义类名覆盖。
   */
  classNames?: Partial<Record<EmptySlot, string>>;
}

export const Empty = forwardRef<HTMLDivElement, EmptyProps>(function Empty(
  { icon, title, description, action, size, className, classNames, children, ...props },
  ref
) {
  const density = useDensity();
  const shape = useShape();
  const locale = useLocale();
  const resolvedSize: EmptySize = size ?? (density === "compact" ? "sm" : "md");
  const resolvedTitle = title !== undefined ? title : children ? null : locale.common.empty;
  const styles = emptyVariants({ size: resolvedSize });

  return (
    <div
      ref={ref}
      data-slot="empty"
      data-size={resolvedSize}
      className={cn(
        styles.root(),
        getShapeRoles(shape).containerClass,
        classNames?.root,
        className
      )}
      {...props}
    >
      {icon ? (
        <div data-slot="empty-icon" className={cn(styles.icon(), classNames?.icon)}>
          {icon}
        </div>
      ) : null}
      {resolvedTitle ? (
        <div data-slot="empty-title" className={cn(styles.title(), classNames?.title)}>
          {resolvedTitle}
        </div>
      ) : null}
      {description ? (
        <div
          data-slot="empty-description"
          className={cn(styles.description(), classNames?.description)}
        >
          {description}
        </div>
      ) : null}
      {action ? (
        <div data-slot="empty-action" className={cn(styles.action(), classNames?.action)}>
          {action}
        </div>
      ) : null}
      {children}
    </div>
  );
});

Empty.displayName = "Empty";
