import { Select as SelectPrimitive } from "@base-ui/react/select";
import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type ReactNode,
} from "react";
import { useConfig } from "../../config/config-provider";
import { Elevated } from "../../config/surface";
import { useFluidHover } from "../../hooks/use-fluid-hover";
import { useKeyboardNavGate } from "../../hooks/use-keyboard-nav-gate";
import { cn } from "../../lib/cn";
import { isDisabledRow, popupMotionClass, popupPositionerClass } from "../../lib/popup";
import { RowOverlay } from "../../lib/row-overlay";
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

function rowIndexOf(target: EventTarget | null): number | null {
  const attr = (target as HTMLElement | null)
    ?.closest?.("[data-fluid-hover-index]")
    ?.getAttribute("data-fluid-hover-index");
  return attr == null ? null : Number(attr);
}

export const SelectContent = forwardRef<HTMLDivElement, SelectContentProps>(function SelectContent(
  { children, className, side = "bottom", align = "start", sideOffset = 6, container },
  ref
) {
  const { open, size, value } = useSelectContext();
  const { shape } = useConfig();
  const shapeRoles = getPopupShapeRoles(shape);
  const styles = selectPopupVariants({ size });

  const listRef = useRef<HTMLDivElement>(null);
  const indexCounterRef = useRef(0);
  const fluidHover = useFluidHover(listRef, {
    axis: "y",
    isItemDisabled: isDisabledRow,
  });
  const { remeasure, setActiveIndex, registerItem, itemRects, isMeasured } = fluidHover;
  const { keyboardNavRef, trackKeyboardNav } = useKeyboardNavGate(open);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [checkedIndex, setCheckedIndex] = useState<number | null>(null);

  const allocateIndex = useCallback(() => indexCounterRef.current++, []);

  useEffect(() => {
    if (open) remeasure();
  }, [open, remeasure]);

  useEffect(() => {
    if (!open) return;
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        const rows = listRef.current?.querySelectorAll<HTMLElement>("[data-fluid-hover-index]");
        const row = Array.from(rows ?? []).find((el) => el.getAttribute("data-value") === value);
        setCheckedIndex(row ? rowIndexOf(row) : null);
      });
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [open, value]);

  const [overlaysOpen, setOverlaysOpen] = useState(open);
  if (overlaysOpen !== open) {
    setOverlaysOpen(open);
    if (!open) {
      setCheckedIndex(null);
      setFocusedIndex(null);
      setActiveIndex(null);
    }
  }

  const checkedRect =
    isMeasured && checkedIndex !== null ? (itemRects[checkedIndex] ?? null) : null;
  const focusRect = isMeasured && focusedIndex !== null ? (itemRects[focusedIndex] ?? null) : null;

  const handleFocus = (e: FocusEvent<HTMLDivElement>) => {
    const idx = rowIndexOf(e.target);
    if (idx === null) return;
    setActiveIndex(idx);
    setFocusedIndex(keyboardNavRef.current && e.target.matches(":focus-visible") ? idx : null);
  };

  const handleBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    setFocusedIndex(null);
    setActiveIndex(null);
  };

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
          onKeyDownCapture={trackKeyboardNav}
          onMouseEnter={() => setFocusedIndex(null)}
          onFocus={handleFocus}
          onBlur={handleBlur}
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
                {open && checkedRect ? (
                  <RowOverlay
                    data-slot="select-selection-fill"
                    rect={checkedRect}
                    className={cn(shapeRoles.itemClass, "z-0 bg-fill-active")}
                  />
                ) : null}
                <FluidHoverHighlight
                  activeIndex={fluidHover.activeIndex}
                  itemRects={itemRects}
                  isMeasured={isMeasured}
                  session={fluidHover.session}
                  className={shapeRoles.itemClass}
                />
                {open && focusRect ? (
                  <RowOverlay
                    data-slot="select-focus-ring"
                    rect={{
                      left: focusRect.left - 2,
                      top: focusRect.top - 2,
                      width: focusRect.width + 4,
                      height: focusRect.height + 4,
                    }}
                    className={cn(shapeRoles.itemClass, "z-20 border border-focus")}
                  />
                ) : null}
                {children}
              </div>
            </ScrollArea>
          </SelectContentContext.Provider>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  );
});

SelectContent.displayName = "SelectContent";
