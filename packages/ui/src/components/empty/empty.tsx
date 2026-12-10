import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { emptyVariants, type EmptySlot } from "./theme";

export interface EmptyProps extends Omit<ComponentPropsWithoutRef<"div">, "title"> {
  /** Optional icon rendered above the title. */
  icon?: ReactNode;
  /** Primary empty-state heading. */
  title?: ReactNode;
  /** Supporting description text. */
  description?: ReactNode;
  /** Optional action button or link. */
  action?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: Partial<Record<EmptySlot, string>>;
}

export const Empty = forwardRef<HTMLDivElement, EmptyProps>(function Empty(
  { icon, title, description, action, className, classNames, children, ...props },
  ref
) {
  const styles = emptyVariants();

  return (
    <div ref={ref} className={cn(styles.root(), classNames?.root, className)} {...props}>
      {icon ? <div className={cn(styles.icon(), classNames?.icon)}>{icon}</div> : null}
      {title ? <div className={cn(styles.title(), classNames?.title)}>{title}</div> : null}
      {description ? (
        <div className={cn(styles.description(), classNames?.description)}>{description}</div>
      ) : null}
      {action ? <div className={cn(styles.action(), classNames?.action)}>{action}</div> : null}
      {children}
    </div>
  );
});
