import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import type { ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { drawerVariants, type DrawerSlot, type DrawerVariants } from "./theme";

export interface DrawerProps extends BaseDialog.Root.Props, DrawerVariants {
  /** Optional trigger element that opens the drawer. */
  trigger?: ReactNode;
  /** Drawer heading text. */
  title?: ReactNode;
  /** Optional supporting description. */
  description?: ReactNode;
  /** Main drawer content. */
  children: ReactNode;
  /** Optional footer actions. */
  footer?: ReactNode;
  /** Additional class name for the drawer panel. */
  className?: string;
  /** Per-slot class name overrides. */
  classNames?: Partial<Record<DrawerSlot, string>>;
}

export const Drawer = forwardRef<HTMLDivElement, DrawerProps>(function Drawer(
  { trigger, title, description, children, footer, placement, className, classNames, ...props },
  ref
) {
  const styles = drawerVariants({ placement });

  return (
    <BaseDialog.Root {...props}>
      {trigger ? <BaseDialog.Trigger render={trigger as never} /> : null}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={cn(styles.backdrop(), classNames?.backdrop)} />
        <BaseDialog.Popup
          ref={ref}
          data-slot="drawer-surface"
          data-pp-popup-seal=""
          className={cn(styles.popup(), classNames?.popup, className)}
        >
          {title || description ? (
            <div className={cn(styles.header(), classNames?.header)}>
              {title ? (
                <BaseDialog.Title className={cn(styles.title(), classNames?.title)}>
                  {title}
                </BaseDialog.Title>
              ) : null}
              {description ? (
                <BaseDialog.Description
                  className={cn(styles.description(), classNames?.description)}
                >
                  {description}
                </BaseDialog.Description>
              ) : null}
            </div>
          ) : null}
          <div className={cn(styles.body(), classNames?.body)}>{children}</div>
          {footer ? <div className={cn(styles.footer(), classNames?.footer)}>{footer}</div> : null}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
});
