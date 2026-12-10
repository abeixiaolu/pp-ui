import { Select as SelectPrimitive } from "@base-ui/react/select";
import {
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { useConfig } from "../../config/config-provider";
import { Elevated } from "../../config/surface";
import { useFluidHover, useRegisterFluidHoverItem } from "../../hooks/use-fluid-hover";
import { cn } from "../../lib/cn";
import { isDisabledRow, popupMotionClass, popupPositionerClass } from "../../lib/popup";
import { getPopupShapeRoles } from "../../lib/shape";
import { FluidHoverHighlight } from "../fluid-hover-highlight";
import { ScrollArea } from "../scroll-area";
import { SelectContentContext, useSelectContext } from "./context";
import { selectPopupVariants } from "./theme";

export interface SelectContentProps {
  /**
   * Option items, groups, labels, and separators rendered inside the popup.
   * @zh 弹出面板内的选项、分组、标签与分隔线。
   */
  children: ReactNode;
  /**
   * Additional CSS classes merged onto the popup surface.
   * @zh 合并到浮层容器的自定义 CSS 类名。
   */
  className?: string;
  /**
   * Preferred side relative to the trigger.
   * @zh 浮层相对触发器的首选弹出方向。
   * @default "bottom"
   */
  side?: SelectPrimitive.Positioner.Props["side"];
  /**
   * Alignment along the trigger edge.
   * @zh 浮层相对触发器边缘的对齐方式。
   * @default "start"
   */
  align?: SelectPrimitive.Positioner.Props["align"];
  /**
   * Distance between the trigger and popup in pixels.
   * @zh 浮层与触发器之间的像素间距。
   * @default 6
   */
  sideOffset?: number;
  /**
   * Portal mount container element.
   * @zh 浮层 Portal 挂载的目标容器。
   */
  container?: SelectPrimitive.Portal.Props["container"];
}

export const SelectContent = forwardRef<HTMLDivElement, SelectContentProps>(
  function SelectContent(
    {
      children,
      className,
      side = "bottom",
      align = "start",
      sideOffset = 6,
      container,
    },
    ref
  ) {
    const { open, size } = useSelectContext();
    const { shape } = useConfig();
    const shapeRoles = getPopupShapeRoles(shape);
    const styles = selectPopupVariants({ size });

    const listRef = useRef<HTMLDivElement>(null);
    const indexCounterRef = useRef(0);
    const fluidHover = useFluidHover(listRef, {
      axis: "y",
      isItemDisabled: isDisabledRow,
    });
    const { remeasure, setActiveIndex, registerItem } = fluidHover;

    const allocateIndex = useCallback(() => indexCounterRef.current++, []);

    useEffect(() => {
      if (open) {
        remeasure();
      } else {
        setActiveIndex(null);
      }
    }, [open, remeasure, setActiveIndex]);

    const contentCtx = useMemo(
      () => ({
        registerItem,
        allocateIndex,
        itemShapeClass: shapeRoles.itemClass,
      }),
      [registerItem, allocateIndex, shapeRoles.itemClass]
    );

    return (
      <SelectPrimitive.Portal container={container}>
        <SelectPrimitive.Positioner
          side={side}
          align={align}
          sideOffset={sideOffset}
          alignItemWithTrigger={false}
          className={popupPositionerClass}
        >
          <SelectPrimitive.Popup
            ref={ref}
            data-slot="select-popup"
            data-pp-popup-seal=""
            data-size={size}
            render={<Elevated offset={1} shadowLevel="lg" />}
            className={cn(popupMotionClass, shapeRoles.containerClass, styles.popup(), className)}
          >
            <SelectContentContext.Provider value={contentCtx}>
              <ScrollArea
                className="flex min-h-0 flex-1 flex-col"
                viewportClassName="max-h-[min(292px,var(--available-height))] scroll-fade"
              >
                <div
                  ref={listRef}
                  data-slot="select-list"
                  className={styles.list()}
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
              </ScrollArea>
            </SelectContentContext.Provider>
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </SelectPrimitive.Portal>
    );
  }
);

SelectContent.displayName = "SelectContent";

export interface SelectItemProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /**
   * Unique string value represented by this option.
   * @zh 该选项对应的唯一字符串值。
   */
  value: string;
  /**
   * Option label content.
   * @zh 选项展示内容。
   */
  children: ReactNode;
  /**
   * Leading icon rendered before the option text.
   * @zh 展示在选项文字左侧的前缀图标。
   */
  leadingIcon?: ReactNode;
  /**
   * Whether this option is disabled.
   * @zh 是否禁用该选项。
   * @default false
   */
  disabled?: boolean;
}

export const SelectItem = forwardRef<HTMLDivElement, SelectItemProps>(function SelectItem(
  { className, children, leadingIcon, value, disabled = false, ...props },
  ref
) {
  const { size } = useSelectContext();
  const contentCtx = useContext(SelectContentContext);
  const [index] = useState(() => contentCtx?.allocateIndex() ?? 0);
  const internalRef = useRef<HTMLDivElement>(null);
  const styles = selectPopupVariants({ size });

  useRegisterFluidHoverItem(contentCtx?.registerItem, index, internalRef);

  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      internalRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    },
    [ref]
  );

  return (
    <SelectPrimitive.Item
      ref={setRefs}
      value={value}
      disabled={disabled}
      label={typeof children === "string" ? children : undefined}
      data-slot="select-item"
      data-value={value}
      className={cn(contentCtx?.itemShapeClass ?? "rounded-pp-xs", styles.item(), className)}
      {...props}
    >
      {leadingIcon ? (
        <span className="inline-flex size-4 shrink-0 items-center justify-center text-icon">
          {leadingIcon}
        </span>
      ) : null}
      <SelectPrimitive.ItemText className="grid min-w-0 flex-1 items-center">
        <span className="col-start-1 row-start-1 truncate group-data-selected:font-medium in-data-selected:font-medium">
          {children}
        </span>
        <span aria-hidden="true" className="invisible col-start-1 row-start-1 truncate font-medium">
          {children}
        </span>
      </SelectPrimitive.ItemText>
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex shrink-0 items-center justify-center text-primary",
          size === "sm" ? "size-3.5" : "size-4"
        )}
      >
        <SelectPrimitive.ItemIndicator keepMounted={false}>
          <svg
            viewBox="0 0 16 16"
            fill="none"
            className="size-full stroke-current stroke-2"
            aria-hidden="true"
          >
            <path
              d="M3.5 8.5L6.5 11.5L12.5 4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray={1}
              className="pp-check-draw"
            />
          </svg>
        </SelectPrimitive.ItemIndicator>
      </span>
    </SelectPrimitive.Item>
  );
});

SelectItem.displayName = "SelectItem";

export interface SelectGroupProps extends Omit<SelectPrimitive.Group.Props, "className"> {
  /**
   * Additional CSS classes merged onto the option group.
   * @zh 合并到选项分组容器的自定义 CSS 类名。
   */
  className?: string;
}

export const SelectGroup = forwardRef<HTMLDivElement, SelectGroupProps>(function SelectGroup(
  { className, ...props },
  ref
) {
  return (
    <SelectPrimitive.Group
      ref={ref}
      data-slot="select-group"
      className={cn("flex flex-col gap-0.5", className)}
      {...props}
    />
  );
});

SelectGroup.displayName = "SelectGroup";

export interface SelectLabelProps extends Omit<SelectPrimitive.GroupLabel.Props, "className"> {
  /**
   * Additional CSS classes merged onto the group label.
   * @zh 合并到分组标题的自定义 CSS 类名。
   */
  className?: string;
}

export const SelectLabel = forwardRef<HTMLDivElement, SelectLabelProps>(function SelectLabel(
  { className, ...props },
  ref
) {
  const styles = selectPopupVariants();
  return (
    <SelectPrimitive.GroupLabel
      ref={ref}
      data-slot="select-label"
      className={cn(styles.label(), className)}
      {...props}
    />
  );
});

SelectLabel.displayName = "SelectLabel";

export interface SelectSeparatorProps extends Omit<SelectPrimitive.Separator.Props, "className"> {
  /**
   * Additional CSS classes merged onto the separator.
   * @zh 合并到分隔线的自定义 CSS 类名。
   */
  className?: string;
}

export const SelectSeparator = forwardRef<HTMLDivElement, SelectSeparatorProps>(
  function SelectSeparator({ className, ...props }, ref) {
    const styles = selectPopupVariants();
    return (
      <SelectPrimitive.Separator
        ref={ref}
        data-slot="select-separator"
        className={cn(styles.separator(), className)}
        {...props}
      />
    );
  }
);

SelectSeparator.displayName = "SelectSeparator";
