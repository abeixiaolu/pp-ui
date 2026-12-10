import { Menu as BaseMenu } from "@base-ui/react/menu";
import type { ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { popupMotionClass, popupPositionerClass } from "../../lib/popup";
import { dropdownMenuVariants, type DropdownMenuSlot } from "./theme";

export interface DropdownMenuProps extends BaseMenu.Root.Props {
  /** Trigger element that opens the menu. */
  trigger?: ReactNode;
  /** Menu items and separators. */
  children: ReactNode;
  /** Additional class name for the menu popup. */
  className?: string;
  /** Per-slot class name overrides. */
  classNames?: Partial<Record<DropdownMenuSlot, string>>;
  /** Preferred side of the trigger. */
  side?: BaseMenu.Positioner.Props["side"];
  /** Offset from the trigger in pixels. */
  sideOffset?: number;
}

export const DropdownMenu = forwardRef<HTMLDivElement, DropdownMenuProps>(function DropdownMenu(
  { trigger, children, className, classNames, side = "bottom", sideOffset = 6, ...props },
  ref
) {
  const styles = dropdownMenuVariants();

  return (
    <BaseMenu.Root {...props}>
      {trigger ? <BaseMenu.Trigger render={trigger as never} /> : null}
      <BaseMenu.Portal>
        <BaseMenu.Positioner side={side} sideOffset={sideOffset} className={popupPositionerClass}>
          <BaseMenu.Popup
            ref={ref}
            data-slot="dropdown-menu-popup"
            data-pp-popup-seal=""
            className={cn(popupMotionClass, styles.popup(), classNames?.popup, className)}
          >
            {children}
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
});

export interface DropdownMenuItemProps extends Omit<BaseMenu.Item.Props, "className"> {
  /** Additional class name for the menu item. */
  className?: string;
}

export const DropdownMenuItem = forwardRef<HTMLDivElement, DropdownMenuItemProps>(
  function DropdownMenuItem({ className, ...props }, ref) {
    const styles = dropdownMenuVariants();
    return <BaseMenu.Item ref={ref} className={cn(styles.item(), className)} {...props} />;
  }
);

export interface DropdownMenuSeparatorProps extends Omit<BaseMenu.Separator.Props, "className"> {
  /** Additional class name for the separator. */
  className?: string;
}

export const DropdownMenuSeparator = forwardRef<HTMLDivElement, DropdownMenuSeparatorProps>(
  function DropdownMenuSeparator({ className, ...props }, ref) {
    const styles = dropdownMenuVariants();
    return (
      <BaseMenu.Separator ref={ref} className={cn(styles.separator(), className)} {...props} />
    );
  }
);
