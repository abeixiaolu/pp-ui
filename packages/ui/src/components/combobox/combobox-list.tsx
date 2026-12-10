import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { AddIcon } from "@palmpay/icons";
import {
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { useConfig } from "../../config/config-provider";
import { useFluidHover, type FluidHoverItemRect } from "../../hooks/use-fluid-hover";
import { cn } from "../../lib/cn";
import { isDisabledRow } from "../../lib/popup";
import { useMergeSplitBlocks, useSelectionRuns } from "../../hooks/use-merge-split";
import { RowOverlay } from "../../lib/row-overlay";
import { SelectionBackgrounds } from "../../lib/selection-backgrounds";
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

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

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

function useFilterReflow(inputValue: string, itemRects: FluidHoverItemRect[]): boolean {
  const [reflow, setReflow] = useState<{
    query: string;
    armedRects: FluidHoverItemRect[] | null;
  }>(() => ({ query: inputValue, armedRects: null }));
  if (reflow.query !== inputValue) {
    setReflow({ query: inputValue, armedRects: itemRects });
  }
  const landed = reflow.armedRects !== null && itemRects !== reflow.armedRects;
  useEffect(() => {
    if (!landed) return;
    const armed = reflow.armedRects;
    const frame = requestAnimationFrame(() =>
      setReflow((r) => (r.armedRects === armed ? { ...r, armedRects: null } : r))
    );
    return () => cancelAnimationFrame(frame);
  }, [landed, reflow.armedRects]);
  return reflow.armedRects !== null;
}

function useHoldEmptyHeight(listRef: RefObject<HTMLDivElement | null>) {
  useIsoLayoutEffect(() => {
    const list = listRef.current;
    const surface = list?.closest<HTMLElement>('[data-slot="scroll-area"]')?.parentElement;
    if (!list || !surface) return;
    let shownHeight = 0;
    const sync = () => {
      if (list.querySelector('[role="option"]')) {
        surface.style.minHeight = "";
        shownHeight = surface.offsetHeight;
      } else if (shownHeight) {
        surface.style.minHeight = `${shownHeight}px`;
      }
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(list, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      surface.style.minHeight = "";
    };
  }, [listRef]);
}

export const ComboboxList = forwardRef<HTMLDivElement, ComboboxListProps>(function ComboboxList(
  { className, children },
  ref
) {
  const { open, values, multiple, inputValue, createRow, size } = useComboboxContext();
  const highlight = useContext(ComboboxHighlightContext);
  const { shape } = useConfig();
  const { itemClass, itemRadius } = getPopupShapeRoles(shape);
  const styles = comboboxPopupVariants({ size });
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerInsideRef = useRef(false);

  const fluidHover = useFluidHover(containerRef, {
    axis: "y",
    isItemDisabled: isDisabledRow,
  });
  const { remeasure, setActiveIndex, registerItem, handlers, itemRects, isMeasured } = fluidHover;
  const filteredItems = ComboboxPrimitive.useFilteredItems<ComboboxItemData>();
  const checkedIndices = useMemo(
    () => filteredItems.flatMap((item, i) => (values.includes(itemValue(item)) ? [i] : [])),
    [filteredItems, values]
  );
  const reflowSnap = useFilterReflow(inputValue, itemRects);

  useEffect(() => {
    if (open) {
      remeasure();
    } else {
      pointerInsideRef.current = false;
    }
  }, [open, remeasure]);

  useEffect(() => {
    if (pointerInsideRef.current && (!highlight || highlight.auto)) return;
    if (!highlight) {
      setActiveIndex(null);
    } else if (highlight.keyboard) {
      setActiveIndex(highlight.index);
    }
  }, [highlight, setActiveIndex]);

  const [overlaysOpen, setOverlaysOpen] = useState(open);
  if (overlaysOpen !== open) {
    setOverlaysOpen(open);
    if (!open) {
      setActiveIndex(null);
    }
  }

  useHoldEmptyHeight(containerRef);

  const checkedRect =
    isMeasured && !multiple && checkedIndices.length > 0
      ? (itemRects[checkedIndices[0]] ?? null)
      : null;
  const runs = useSelectionRuns(multiple ? checkedIndices : []);
  const blocks = useMergeSplitBlocks(runs, isMeasured && open ? itemRects : [], itemRadius);
  const fillClass = `${itemClass} z-0 bg-fill-active`;
  const highlightClass = reflowSnap ? `${itemClass} transition-none` : itemClass;

  const contentCtx = useMemo(
    () => ({
      registerItem,
      itemShapeClass: itemClass,
    }),
    [registerItem, itemClass]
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
          {open && checkedRect ? (
            <RowOverlay
              data-slot="combobox-selection-fill"
              rect={checkedRect}
              instant={reflowSnap}
              className={fillClass}
            />
          ) : null}
          {open && multiple ? (
            <SelectionBackgrounds
              blocks={reflowSnap ? blocks.map((b) => ({ ...b, instant: true })) : blocks}
            />
          ) : null}
          <FluidHoverHighlight
            activeIndex={fluidHover.activeIndex}
            itemRects={itemRects}
            isMeasured={isMeasured}
            session={fluidHover.session}
            className={highlightClass}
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
