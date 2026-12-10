import { Popover as BasePopover } from "@base-ui/react/popover";
import type { ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { popupMotionClass, popupPositionerClass } from "../../lib/popup";
import { popoverVariants, type PopoverSlot } from "./theme";

export interface PopoverProps extends BasePopover.Root.Props {
  /** Trigger element that opens the popover. */
  trigger?: ReactNode;
  /** Popover content. */
  children: ReactNode;
  /** Additional class name for the popup surface. */
  className?: string;
  /** Per-slot class name overrides. */
  classNames?: Partial<Record<PopoverSlot, string>>;
  /** Preferred side of the trigger. */
  side?: BasePopover.Positioner.Props["side"];
  /** Offset from the trigger in pixels. */
  sideOffset?: number;
}

export const Popover = forwardRef<HTMLDivElement, PopoverProps>(function Popover(
  { trigger, children, className, classNames, side = "bottom", sideOffset = 8, ...props },
  ref
) {
  const styles = popoverVariants();

  return (
    <BasePopover.Root {...props}>
      {trigger ? <BasePopover.Trigger render={trigger as never} /> : null}
      <BasePopover.Portal>
        <BasePopover.Positioner
          side={side}
          sideOffset={sideOffset}
          className={popupPositionerClass}
        >
          <BasePopover.Popup
            ref={ref}
            data-slot="popover-popup"
            data-pp-popup-seal=""
            className={cn(popupMotionClass, styles.popup(), classNames?.popup, className)}
          >
            {children}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
});

export const PopoverTrigger = BasePopover.Trigger;
export const PopoverTitle = BasePopover.Title;
export const PopoverDescription = BasePopover.Description;
export const PopoverClose = BasePopover.Close;
