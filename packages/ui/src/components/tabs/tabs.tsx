import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ForwardedRef,
  type ReactNode,
} from "react";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { useDensity } from "../../config/config-provider";
import { useFluidHover, useRegisterFluidHoverItem } from "../../hooks/use-fluid-hover";
import { cn } from "../../lib/cn";
import { FluidHoverHighlight } from "../fluid-hover-highlight";
import {
  tabsIndicatorVariants,
  tabsListVariants,
  tabsTriggerVariants,
  type TabsListVariants,
  type TabsTriggerVariants,
} from "./theme";

export type TabsVariant = NonNullable<TabsListVariants["variant"]>;
export type TabsSize = NonNullable<TabsTriggerVariants["size"]>;
export type TabsOrientation = NonNullable<TabsListVariants["orientation"]>;

interface TabsContextValue {
  variant: TabsVariant;
  size: TabsSize;
  orientation: TabsOrientation;
}

interface TabsListContextValue {
  registerItem: (index: number, element: HTMLElement | null) => void;
  allocateIndex: () => number;
}

const TabsContext = createContext<TabsContextValue>({
  variant: "pill",
  size: "md",
  orientation: "horizontal",
});

const TabsListContext = createContext<TabsListContextValue | null>(null);

function isTabHoverDisabled(el: HTMLElement): boolean {
  return (
    el.getAttribute("aria-disabled") === "true" ||
    el.hasAttribute("data-disabled") ||
    el.getAttribute("aria-selected") === "true" ||
    el.hasAttribute("data-active")
  );
}

function mergeRefs<T>(...refs: Array<ForwardedRef<T> | undefined>) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node);
      else if (ref && "current" in ref) ref.current = node;
    }
  };
}

export interface TabsProps extends Omit<TabsPrimitive.Root.Props, "className" | "orientation"> {
  /**
   * Additional CSS classes merged onto the root container.
   * @zh 合并到标签页根元素的自定义 CSS 类名。
   */
  className?: string;
  /**
   * Visual style of the tab list and active indicator.
   * @zh 标签栏与选中指示器的视觉变体。
   * @default "pill"
   */
  variant?: TabsVariant;
  /**
   * Size of the tab triggers. Follows `ConfigProvider` density when omitted.
   * @zh 标签尺寸；未指定时自动跟随 `ConfigProvider` 的全局密度配置。
   * @default "md"
   */
  size?: TabsSize;
  /**
   * Layout direction of the tabs and panels.
   * @zh 标签页的排列方向。
   * @default "horizontal"
   */
  orientation?: TabsOrientation;
}

const Tabs = forwardRef<HTMLDivElement, TabsProps>(
  ({ className, variant = "pill", size, orientation = "horizontal", ...rest }, ref) => {
    const density = useDensity();
    const resolvedSize: TabsSize = size ?? (density === "compact" ? "sm" : "md");
    const contextValue = useMemo<TabsContextValue>(
      () => ({ variant, size: resolvedSize, orientation }),
      [variant, resolvedSize, orientation]
    );

    return (
      <TabsContext.Provider value={contextValue}>
        <TabsPrimitive.Root
          ref={ref}
          orientation={orientation}
          data-slot="tabs"
          data-variant={variant}
          data-size={resolvedSize}
          data-orientation={orientation}
          className={cn(
            "flex",
            orientation === "vertical" ? "flex-row gap-4" : "flex-col",
            className
          )}
          {...rest}
        />
      </TabsContext.Provider>
    );
  }
);
Tabs.displayName = "Tabs";

export interface TabsListProps extends Omit<TabsPrimitive.List.Props, "className"> {
  /**
   * Additional CSS classes merged onto the tab list container.
   * @zh 合并到标签列表容器的自定义 CSS 类名。
   */
  className?: string;
}

const TabsList = forwardRef<HTMLDivElement, TabsListProps>(
  ({ className, children, onMouseEnter, onMouseMove, onMouseLeave, onClick, ...rest }, ref) => {
    const { variant, size, orientation } = useContext(TabsContext);
    const listRef = useRef<HTMLDivElement>(null);
    const nextIndexRef = useRef(0);
    const hover = useFluidHover(listRef, {
      axis: orientation === "vertical" ? "y" : "x",
      isItemDisabled: isTabHoverDisabled,
    });

    const allocateIndex = useCallback(() => {
      const idx = nextIndexRef.current;
      nextIndexRef.current += 1;
      return idx;
    }, []);

    const listContextValue = useMemo<TabsListContextValue>(
      () => ({ registerItem: hover.registerItem, allocateIndex }),
      [hover.registerItem, allocateIndex]
    );

    return (
      <TabsListContext.Provider value={listContextValue}>
        <TabsPrimitive.List
          ref={mergeRefs(listRef, ref)}
          data-slot="tabs-list"
          data-variant={variant}
          data-size={size}
          data-orientation={orientation}
          data-pointer-hover={hover.activeIndex !== null ? "" : undefined}
          className={cn(tabsListVariants({ variant, orientation }), className)}
          onMouseEnter={(event) => {
            hover.handlers.onMouseEnter();
            onMouseEnter?.(event);
          }}
          onMouseMove={(event) => {
            hover.handlers.onMouseMove(event);
            onMouseMove?.(event);
          }}
          onMouseLeave={(event) => {
            hover.handlers.onMouseLeave();
            onMouseLeave?.(event);
          }}
          onClick={(event) => {
            hover.handlers.onClick(event);
            if (event.target instanceof Element && event.target.closest("[role='tab']")) {
              hover.setActiveIndex(null);
            }
            onClick?.(event);
          }}
          {...rest}
        >
          <FluidHoverHighlight
            activeIndex={hover.activeIndex}
            itemRects={hover.itemRects}
            isMeasured={hover.isMeasured}
            session={hover.session}
            className="rounded-pp-xs bg-fill-normal/40"
          />
          <TabsPrimitive.Indicator
            data-slot="tabs-indicator"
            data-variant={variant}
            data-orientation={orientation}
            className={tabsIndicatorVariants({ variant, orientation })}
          />
          {children}
        </TabsPrimitive.List>
      </TabsListContext.Provider>
    );
  }
);
TabsList.displayName = "TabsList";

export interface TabsTriggerProps extends Omit<TabsPrimitive.Tab.Props, "className"> {
  /**
   * Additional CSS classes merged onto the tab trigger button.
   * @zh 合并到标签按钮的自定义 CSS 类名。
   */
  className?: string;
  /**
   * Optional leading icon displayed before the tab label.
   * @zh 可选的前置图标，展示在标签文案左侧。
   */
  icon?: ReactNode;
}

const TabsTrigger = forwardRef<HTMLElement, TabsTriggerProps>(
  ({ className, icon, children, ...rest }, ref) => {
    const { variant, size, orientation } = useContext(TabsContext);
    const listContext = useContext(TabsListContext);
    const triggerRef = useRef<HTMLElement>(null);
    const [hoverIndex] = useState(() => listContext?.allocateIndex());

    useRegisterFluidHoverItem(listContext?.registerItem, hoverIndex, triggerRef);

    return (
      <TabsPrimitive.Tab
        ref={mergeRefs(triggerRef, ref)}
        data-slot="tabs-trigger"
        data-variant={variant}
        data-size={size}
        data-orientation={orientation}
        className={cn(tabsTriggerVariants({ variant, size, orientation }), className)}
        {...rest}
      >
        {icon ? (
          <span aria-hidden="true" className="inline-flex shrink-0 items-center [&>svg]:size-4">
            {icon}
          </span>
        ) : null}
        <span className="inline-grid place-items-center">
          <span aria-hidden="true" className="invisible col-start-1 row-start-1 font-medium">
            {children}
          </span>
          <span className="col-start-1 row-start-1">{children}</span>
        </span>
      </TabsPrimitive.Tab>
    );
  }
);
TabsTrigger.displayName = "TabsTrigger";

export interface TabsPanelProps extends Omit<TabsPrimitive.Panel.Props, "className"> {
  /**
   * Additional CSS classes merged onto the tab panel container.
   * @zh 合并到标签内容面板的自定义 CSS 类名。
   */
  className?: string;
}

const TabsPanel = forwardRef<HTMLDivElement, TabsPanelProps>(({ className, ...rest }, ref) => {
  const { orientation } = useContext(TabsContext);

  return (
    <TabsPrimitive.Panel
      ref={ref}
      data-slot="tabs-panel"
      data-orientation={orientation}
      className={cn(
        "outline-none focus-visible:rounded-pp-sm focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-container",
        orientation === "vertical" ? "flex-1" : "mt-3",
        className
      )}
      {...rest}
    />
  );
});
TabsPanel.displayName = "TabsPanel";

export { Tabs, TabsList, TabsTrigger, TabsPanel, tabsListVariants, tabsTriggerVariants };
