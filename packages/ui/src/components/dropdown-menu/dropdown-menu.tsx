import { Menu as BaseMenu } from "@base-ui/react/menu";
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useConfig } from "../../config/config-provider";
import { Elevated } from "../../config/surface";
import { useFluidHover } from "../../hooks/use-fluid-hover";
import { cn } from "../../lib/cn";
import {
  PopupShield,
  isDisabledRow,
  popupMotionClass,
  popupPositionerClass,
} from "../../lib/popup";
import { getPopupShapeRoles } from "../../lib/shape";
import { FluidHoverHighlight } from "../fluid-hover-highlight";
import { dropdownMenuVariants, type DropdownMenuSlot } from "./theme";

interface DropdownMenuContextValue {
  registerItem: (index: number, element: HTMLElement | null) => void;
  allocateIndex: () => number;
  itemShapeClass: string;
}

const DropdownMenuContext = createContext<DropdownMenuContextValue | null>(null);

export interface DropdownMenuProps extends BaseMenu.Root.Props {
  /**
   * Trigger element that opens the menu.
   * @zh 触发打开下拉菜单的元素。
   */
  trigger?: ReactNode;
  /**
   * Menu items and separators.
   * @zh 菜单项与分隔线内容。
   */
  children: ReactNode;
  /**
   * Additional class name for the menu popup.
   * @zh 合并到菜单浮层容器的自定义 CSS 类名。
   */
  className?: string;
  /**
   * Per-slot class name overrides.
   * @zh 按插槽覆盖的自定义 CSS 类名。
   */
  classNames?: Partial<Record<DropdownMenuSlot, string>>;
  /**
   * Preferred side of the trigger.
   * @zh 菜单相对触发器的首选弹出方向。
   * @default "bottom"
   */
  side?: BaseMenu.Positioner.Props["side"];
  /**
   * Offset from the trigger in pixels.
   * @zh 菜单与触发器之间的像素间距。
   * @default 6
   */
  sideOffset?: number;
  /**
   * Portal mount container element.
   * @zh 浮层 Portal 挂载的目标容器。
   */
  container?: BaseMenu.Portal.Props["container"];
  /**
   * Whether to keep the portal mounted while closed.
   * @zh 关闭时是否保留 Portal 节点在 DOM 中。
   * @default false
   */
  keepMounted?: BaseMenu.Portal.Props["keepMounted"];
}

export const DropdownMenu = forwardRef<HTMLDivElement, DropdownMenuProps>(function DropdownMenu(
  {
    trigger,
    children,
    className,
    classNames,
    side = "bottom",
    sideOffset = 6,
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
  const styles = dropdownMenuVariants();

  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = open ?? internalOpen;

  const listRef = useRef<HTMLDivElement>(null);
  const indexCounterRef = useRef(0);
  const fluidHover = useFluidHover(listRef, {
    axis: "y",
    isItemDisabled: isDisabledRow,
  });

  const allocateIndex = useCallback(() => indexCounterRef.current++, []);

  const handleOpenChange: NonNullable<BaseMenu.Root.Props["onOpenChange"]> = (
    nextOpen,
    eventDetails
  ) => {
    if (open === undefined) {
      setInternalOpen(nextOpen);
    }
    onOpenChange?.(nextOpen, eventDetails);
  };

  return (
    <BaseMenu.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={handleOpenChange}
      {...props}
    >
      {trigger ? <BaseMenu.Trigger render={trigger as never} /> : null}
      <PopupShield open={isOpen} />
      <BaseMenu.Portal container={container} keepMounted={keepMounted}>
        <BaseMenu.Positioner side={side} sideOffset={sideOffset} className={popupPositionerClass}>
          <BaseMenu.Popup
            ref={ref}
            data-slot="dropdown-menu-popup"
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
            <DropdownMenuContext.Provider
              value={{
                registerItem: fluidHover.registerItem,
                allocateIndex,
                itemShapeClass: shapeRoles.itemClass,
              }}
            >
              <div
                ref={listRef}
                data-slot="dropdown-menu-list"
                className="relative flex flex-col"
                {...fluidHover.handlers}
              >
                <FluidHoverHighlight
                  activeIndex={fluidHover.activeIndex}
                  itemRects={fluidHover.itemRects}
                  isMeasured={fluidHover.isMeasured}
                  session={fluidHover.session}
                  className={shapeRoles.itemClass}
                />
                {children}
              </div>
            </DropdownMenuContext.Provider>
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
});

DropdownMenu.displayName = "DropdownMenu";

export interface DropdownMenuItemProps extends Omit<BaseMenu.Item.Props, "className"> {
  /**
   * Additional class name for the menu item.
   * @zh 合并到菜单项的自定义 CSS 类名。
   */
  className?: string;
}

export const DropdownMenuItem = forwardRef<HTMLDivElement, DropdownMenuItemProps>(
  function DropdownMenuItem({ className, ...props }, ref) {
    const ctx = useContext(DropdownMenuContext);
    const [index] = useState(() => ctx?.allocateIndex() ?? 0);
    const styles = dropdownMenuVariants();

    const setRefs = useCallback(
      (node: HTMLDivElement | null) => {
        ctx?.registerItem(index, node);
        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ctx, index, ref]
    );

    return (
      <BaseMenu.Item
        ref={setRefs}
        data-slot="dropdown-menu-item"
        className={cn(ctx?.itemShapeClass ?? "rounded-pp-xs", styles.item(), className)}
        {...props}
      />
    );
  }
);

DropdownMenuItem.displayName = "DropdownMenuItem";

export interface DropdownMenuSeparatorProps extends Omit<BaseMenu.Separator.Props, "className"> {
  /**
   * Additional class name for the separator.
   * @zh 合并到分隔线的自定义 CSS 类名。
   */
  className?: string;
}

export const DropdownMenuSeparator = forwardRef<HTMLDivElement, DropdownMenuSeparatorProps>(
  function DropdownMenuSeparator({ className, ...props }, ref) {
    const styles = dropdownMenuVariants();
    return (
      <BaseMenu.Separator
        ref={ref}
        data-slot="dropdown-menu-separator"
        className={cn(styles.separator(), className)}
        {...props}
      />
    );
  }
);

DropdownMenuSeparator.displayName = "DropdownMenuSeparator";
