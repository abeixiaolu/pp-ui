import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { alertVariants, type AlertSlot, type AlertVariants } from "./theme";

export interface AlertProps extends Omit<ComponentPropsWithoutRef<"div">, "title">, AlertVariants {
  /** Alert heading text or element. */
  title?: ReactNode;
  /** Detailed description rendered below the title. */
  description?: ReactNode;
  /** Optional leading icon. */
  icon?: ReactNode;
  /** Optional trailing action slot. */
  action?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: Partial<Record<AlertSlot, string>>;
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  { variant, title, description, icon, action, className, classNames, children, ...props },
  ref
) {
  const styles = alertVariants({ variant });

  return (
    <div
      ref={ref}
      role="alert"
      className={cn(styles.root(), classNames?.root, className)}
      {...props}
    >
      {icon ? <span className={cn(styles.icon(), classNames?.icon)}>{icon}</span> : null}
      <div className={cn(styles.body(), classNames?.body)}>
        {title ? <div className={cn(styles.title(), classNames?.title)}>{title}</div> : null}
        {description ? (
          <div className={cn(styles.description(), classNames?.description)}>{description}</div>
        ) : null}
        {children}
      </div>
      {action ? <div className={cn(styles.action(), classNames?.action)}>{action}</div> : null}
    </div>
  );
});
