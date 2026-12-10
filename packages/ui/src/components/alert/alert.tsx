import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { forwardRef, useState } from "react";
import { useLocale, useShape } from "../../config/config-provider";
import { cn } from "../../lib/cn";
import { getShapeRoles } from "../../lib/shape";
import { alertVariants, type AlertSlot, type AlertVariants } from "./theme";

export type AlertVariant = NonNullable<AlertVariants["variant"]>;

export interface AlertProps extends Omit<ComponentPropsWithoutRef<"div">, "title">, AlertVariants {
  /**
   * Visual semantic variant of the alert.
   * @zh 警告提示的视觉语义变体。
   * @default "info"
   */
  variant?: AlertVariant;
  /**
   * Alert heading text or element.
   * @zh 警告提示的标题文本或元素。
   */
  title?: ReactNode;
  /**
   * Detailed description rendered below the title.
   * @zh 标题下方渲染的详细描述内容。
   */
  description?: ReactNode;
  /**
   * Optional leading icon.
   * @zh 可选的前置图标。
   */
  icon?: ReactNode;
  /**
   * Optional trailing action slot.
   * @zh 可选的尾部操作区域。
   */
  action?: ReactNode;
  /**
   * Whether the alert can be dismissed with a close button.
   * @zh 是否显示关闭按钮以允许关闭警告提示。
   * @default false
   */
  closable?: boolean;
  /**
   * Callback fired when the close button is clicked.
   * @zh 点击关闭按钮时触发的回调。
   */
  onClose?: () => void;
  /**
   * Per-slot class name overrides.
   * @zh 各子区域的自定义类名覆盖。
   */
  classNames?: Partial<Record<AlertSlot, string>>;
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  {
    variant = "info",
    title,
    description,
    icon,
    action,
    closable = false,
    onClose,
    className,
    classNames,
    children,
    role,
    ...props
  },
  ref
) {
  const [dismissed, setDismissed] = useState(false);
  const shape = useShape();
  const locale = useLocale();
  const styles = alertVariants({ variant });

  if (dismissed) {
    return null;
  }

  const resolvedRole = role ?? (variant === "error" || variant === "warning" ? "alert" : "status");

  return (
    <div
      ref={ref}
      role={resolvedRole}
      data-slot="alert"
      data-variant={variant}
      className={cn(
        styles.root(),
        getShapeRoles(shape).containerClass,
        classNames?.root,
        className
      )}
      {...props}
    >
      {icon ? (
        <span data-slot="alert-icon" className={cn(styles.icon(), classNames?.icon)}>
          {icon}
        </span>
      ) : null}
      <div data-slot="alert-body" className={cn(styles.body(), classNames?.body)}>
        {title ? (
          <div data-slot="alert-title" className={cn(styles.title(), classNames?.title)}>
            {title}
          </div>
        ) : null}
        {description ? (
          <div
            data-slot="alert-description"
            className={cn(styles.description(), classNames?.description)}
          >
            {description}
          </div>
        ) : null}
        {children}
      </div>
      {action ? (
        <div data-slot="alert-action" className={cn(styles.action(), classNames?.action)}>
          {action}
        </div>
      ) : null}
      {closable ? (
        <button
          type="button"
          data-slot="alert-close"
          aria-label={locale.common.close}
          className={cn(styles.close(), classNames?.close)}
          onClick={() => {
            setDismissed(true);
            onClose?.();
          }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="size-4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 4L4 12M4 4l8 8" />
          </svg>
        </button>
      ) : null}
    </div>
  );
});

Alert.displayName = "Alert";
