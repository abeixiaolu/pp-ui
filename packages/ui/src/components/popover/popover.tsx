import { Popover as BasePopover } from "@base-ui/react/popover";
import { forwardRef, useState, type ReactNode } from "react";
import { useConfig } from "../../config/config-provider";
import { Elevated } from "../../config/surface";
import { cn } from "../../lib/cn";
import { PopupShield, popupMotionClass, popupPositionerClass } from "../../lib/popup";
import { getPopupShapeRoles } from "../../lib/shape";
import { popoverVariants, type PopoverSlot } from "./theme";

export interface PopoverProps extends BasePopover.Root.Props {
  /**
   * Trigger element that opens the popover.
   * @zh 触发打开气泡卡片的元素。
   */
  trigger?: ReactNode;
  /**
   * Popover content.
   * @zh 气泡卡片内容。
   */
  children: ReactNode;
  /**
   * Additional class name for the popup surface.
   * @zh 合并到气泡卡片容器的自定义 CSS 类名。
   */
  className?: string;
  /**
   * Per-slot class name overrides.
   * @zh 按插槽覆盖的自定义 CSS 类名。
   */
  classNames?: Partial<Record<PopoverSlot, string>>;
  /**
   * Preferred side of the trigger.
   * @zh 气泡卡片相对触发器的首选弹出方向。
   * @default "bottom"
   */
  side?: BasePopover.Positioner.Props["side"];
  /**
   * Offset from the trigger in pixels.
   * @zh 气泡卡片与触发器之间的像素间距。
   * @default 8
   */
  sideOffset?: number;
  /**
   * Portal mount container element.
   * @zh 浮层 Portal 挂载的目标容器。
   */
  container?: BasePopover.Portal.Props["container"];
  /**
   * Whether to keep the portal mounted while closed.
   * @zh 关闭时是否保留 Portal 节点在 DOM 中。
   * @default false
   */
  keepMounted?: BasePopover.Portal.Props["keepMounted"];
}

export const Popover = forwardRef<HTMLDivElement, PopoverProps>(function Popover(
  {
    trigger,
    children,
    className,
    classNames,
    side = "bottom",
    sideOffset = 8,
    container,
    keepMounted,
    open,
    defaultOpen = false,
    onOpenChange,
    ...props
  },
  ref
) {
  const { shape } = useConfig();
  const shapeRoles = getPopupShapeRoles(shape);
  const styles = popoverVariants();

  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = open ?? internalOpen;

  const handleOpenChange: NonNullable<BasePopover.Root.Props["onOpenChange"]> = (
    nextOpen,
    eventDetails
  ) => {
    if (open === undefined) {
      setInternalOpen(nextOpen);
    }
    onOpenChange?.(nextOpen, eventDetails);
  };

  return (
    <BasePopover.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={handleOpenChange}
      {...props}
    >
      {trigger ? <BasePopover.Trigger render={trigger as never} /> : null}
      <PopupShield open={isOpen} />
      <BasePopover.Portal container={container} keepMounted={keepMounted}>
        <BasePopover.Positioner
          side={side}
          sideOffset={sideOffset}
          className={popupPositionerClass}
        >
          <BasePopover.Popup
            ref={ref}
            data-slot="popover-popup"
            data-pp-popup-seal=""
            render={<Elevated offset={1} shadowLevel="lg" />}
            className={cn(
              popupMotionClass,
              shapeRoles.containerClass,
              styles.popup(),
              classNames?.popup,
              className
            )}
          >
            {children}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
});

Popover.displayName = "Popover";

export const PopoverTrigger = BasePopover.Trigger;
export const PopoverTitle = BasePopover.Title;
export const PopoverDescription = BasePopover.Description;
export const PopoverClose = BasePopover.Close;
