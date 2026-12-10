import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { AddIcon } from "@palmpay/icons";
import {
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { useConfig } from "../../config/config-provider";
import { Elevated } from "../../config/surface";
import { useFluidHover } from "../../hooks/use-fluid-hover";
import { cn } from "../../lib/cn";
import { isDisabledRow, popupMotionClass, popupPositionerClass } from "../../lib/popup";
import { getPopupShapeRoles } from "../../lib/shape";
import { FluidHoverHighlight } from "../fluid-hover-highlight";
import { ScrollArea } from "../scroll-area";
import { ComboboxItem } from "./combobox-item";
import {
  CREATE_VALUE,
  ComboboxContentContext,
  ComboboxHighlightContext,
  ComboboxItemIndexContext,
  isCreateItem,
  itemValue,
  useComboboxContext,
  type ComboboxItemData,
} from "./context";
import { comboboxPopupVariants } from "./theme";

export interface ComboboxContentProps {
  /**
   * Popup children such as `ComboboxList` and `ComboboxEmpty`.
   * @zh 浮层内容，通常包含 `ComboboxList` 与 `ComboboxEmpty`。
   */
  children: ReactNode;
  /**
   * Additional CSS classes merged onto the popup surface.
   * @zh 合并到浮层容器的自定义 CSS 类名。
   */
  className?: string;
  /**
   * Preferred side relative to the field anchor.
   * @zh 浮层相对输入框的首选弹出方向。
   * @default "bottom"
   */
  side?: ComboboxPrimitive.Positioner.Props["side"];
  /**
   * Alignment along the field edge.
   * @zh 浮层相对输入框边缘的对齐方式。
   * @default "start"
   */
  align?: ComboboxPrimitive.Positioner.Props["align"];
  /**
   * Distance between the field and popup in pixels.
   * @zh 浮层与输入框之间的像素间距。
   * @default 6
   */
  sideOffset?: number;
  /**
   * Boundary element constraining popup flipping and shifting.
   * @zh 约束浮层翻转与偏移的边界容器元素。
   */
  collisionBoundary?: Element | null;
  /**
   * Padding from the collision boundary edges in pixels.
   * @zh 浮层与碰撞边界边缘的像素留白。
   * @default 0
   */
  collisionPadding?: number;
  /**
   * Portal mount container element.
   * @zh 浮层 Portal 挂载的目标容器。
   */
  container?: ComboboxPrimitive.Portal.Props["container"];
  /**
   * Whether to keep the portal mounted while closed.
   * @zh 关闭时是否保留 Portal 节点在 DOM 中。
   * @default false
   */
  keepMounted?: ComboboxPrimitive.Portal.Props["keepMounted"];
}

export const ComboboxContent = forwardRef<HTMLDivElement, ComboboxContentProps>(
  function ComboboxContent(
    {
      className,
      children,
      side = "bottom",
      align = "start",
      sideOffset = 6,
      collisionBoundary,
      collisionPadding,
      container,
      keepMounted,
    },
    ref
  ) {
    const { anchorRef, size } = useComboboxContext();
    const { shape } = useConfig();
    const shapeRoles = getPopupShapeRoles(shape);
    const styles = comboboxPopupVariants({ size });

    return (
      <ComboboxPrimitive.Portal container={container} keepMounted={keepMounted}>
        <ComboboxPrimitive.Positioner
          anchor={anchorRef}
          side={side}
          align={align}
          sideOffset={sideOffset}
          collisionBoundary={collisionBoundary ?? undefined}
          collisionPadding={collisionPadding}
          className={popupPositionerClass}
        >
          <ComboboxPrimitive.Popup
            ref={ref}
            data-slot="combobox-popup"
            data-pp-popup-seal=""
            data-size={size}
            render={<Elevated offset={1} shadowLevel="lg" />}
            className={cn(popupMotionClass, shapeRoles.containerClass, styles.popup(), className)}
          >
            {children}
          </ComboboxPrimitive.Popup>
        </ComboboxPrimitive.Positioner>
      </ComboboxPrimitive.Portal>
    );
  }
);

ComboboxContent.displayName = "ComboboxContent";

export interface ComboboxListProps {
  /**
   * Additional CSS classes merged onto the list element.
   * @zh 合并到选项列表容器的自定义 CSS 类名。
   */
  className?: string;
  /**
   * Render function invoked for each filtered item.
   * @zh 为每个匹配选项渲染列表项的回调：`(item, index) => <ComboboxItem ... />`。
   */
  children: (item: ComboboxItemData, index: number) => ReactNode;
}

export const ComboboxList = forwardRef<HTMLDivElement, ComboboxListProps>(function ComboboxList(
  { className, children },
  ref
) {
  const { open, createRow, size } = useComboboxContext();
  const highlight = useContext(ComboboxHighlightContext);
  const { shape } = useConfig();
  const shapeRoles = getPopupShapeRoles(shape);
  const styles = comboboxPopupVariants({ size });
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerInsideRef = useRef(false);

  const fluidHover = useFluidHover(containerRef, {
    axis: "y",
    isItemDisabled: isDisabledRow,
  });
  const { remeasure, setActiveIndex, registerItem, handlers } = fluidHover;

  useEffect(() => {
    if (open) {
      remeasure();
    } else {
      pointerInsideRef.current = false;
      setActiveIndex(null);
    }
  }, [open, remeasure, setActiveIndex]);

  useEffect(() => {
    if (pointerInsideRef.current && (!highlight || highlight.auto)) return;
    if (!highlight) {
      setActiveIndex(null);
    } else if (highlight.keyboard) {
      setActiveIndex(highlight.index);
    }
  }, [highlight, setActiveIndex]);

  const contentCtx = useMemo(
    () => ({
      registerItem,
      itemShapeClass: shapeRoles.itemClass,
    }),
    [registerItem, shapeRoles.itemClass]
  );

  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      containerRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    },
    [ref]
  );

  return (
    <ComboboxContentContext.Provider value={contentCtx}>
      <ScrollArea
        className="flex min-h-0 flex-1 flex-col [&:not(:has([role=option]))]:flex-none"
        viewportClassName="max-h-[min(292px,var(--available-height))] scroll-fade"
      >
        <ComboboxPrimitive.List
          ref={setRefs}
          data-slot="combobox-list"
          onMouseEnter={() => {
            pointerInsideRef.current = true;
            handlers.onMouseEnter();
          }}
          onMouseMove={(event) => {
            pointerInsideRef.current = true;
            handlers.onMouseMove(event);
          }}
          onMouseLeave={() => {
            pointerInsideRef.current = false;
            handlers.onMouseLeave();
          }}
          onClick={handlers.onClick}
          className={cn(styles.list(), className)}
        >
          <FluidHoverHighlight
            activeIndex={fluidHover.activeIndex}
            itemRects={fluidHover.itemRects}
            isMeasured={fluidHover.isMeasured}
            session={fluidHover.session}
            className={shapeRoles.itemClass}
          />
          <ComboboxPrimitive.Collection>
            {(item: ComboboxItemData, index: number) => (
              <ComboboxItemIndexContext.Provider key={itemValue(item)} value={index}>
                {isCreateItem(item) ? (
                  <ComboboxItem value={CREATE_VALUE} leadingIcon={<AddIcon size={16} />}>
                    {createRow}
                  </ComboboxItem>
                ) : (
                  children(item, index)
                )}
              </ComboboxItemIndexContext.Provider>
            )}
          </ComboboxPrimitive.Collection>
        </ComboboxPrimitive.List>
      </ScrollArea>
    </ComboboxContentContext.Provider>
  );
});

ComboboxList.displayName = "ComboboxList";
