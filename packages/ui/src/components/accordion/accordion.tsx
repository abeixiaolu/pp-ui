"use client";

import * as React from "react";
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { cva, type VariantProps } from "class-variance-authority";
import { motion, useReducedMotion } from "../../lib/motion";
import { cn } from "../../lib/cn";
import { exitFallbackMs, spring } from "../../lib/springs";
import { IconSlot } from "../../config/icon-context";

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

const motionConflictKeys = [
  "onDrag",
  "onDragStart",
  "onDragEnd",
  "onAnimationStart",
  "onAnimationEnd",
  "onAnimationIteration",
] as const;

function omitMotionProps<T extends object>(props: T) {
  const next = { ...props } as Record<string, unknown>;
  for (const key of motionConflictKeys) {
    delete next[key];
  }
  return next as Omit<T, (typeof motionConflictKeys)[number]>;
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

/** Accordion visual style. @zh 手风琴视觉风格。 */
export type AccordionVariant = "default" | "bordered" | "card";
/** Accordion size. @zh 手风琴尺寸。 */
export type AccordionSize = "sm" | "md" | "lg";
/** Expand icon placement. @zh 展开图标位置。 */
export type ExpandIconPosition = "left" | "right";

/**
 * Config item for the `items` mode.
 * @zh 配置化模式下的单项数据。
 */
export interface AccordionItemConfig {
  /**
   * Unique id mapped to the item `value`.
   * @zh 唯一标识，对应折叠项的 `value`。
   */
  key: string;
  /**
   * Panel title.
   * @zh 标题。
   */
  label: React.ReactNode;
  /**
   * Secondary text under or beside the title.
   * @zh 标题下方或旁侧的次要说明。
   */
  description?: React.ReactNode;
  /**
   * Leading icon before the title.
   * @zh 标题前缀图标。
   */
  icon?: React.ReactNode;
  /**
   * Trailing header slot (tag, button, switch, etc.), rendered outside the trigger button.
   * @zh 标题栏右侧扩展区（标签、按钮、开关等），渲染在触发按钮外侧。
   */
  extra?: React.ReactNode;
  /**
   * Panel body.
   * @zh 面板内容。
   */
  children: React.ReactNode;
  /**
   * Disables this item.
   * @zh 是否禁用该折叠项。
   */
  disabled?: boolean;
  /**
   * Per-item override: keep DOM mounted when collapsed. Falls back to root `keepMounted`.
   * @zh 单项覆盖：收起后是否仍挂载内容。未设置时继承根级 `keepMounted`。
   */
  keepMounted?: boolean;
  /**
   * Extra class names for this item.
   * @zh 单项自定义类名。
   */
  className?: string;
}

/**
 * Custom expand icon: a node, a render function, or `null` to hide.
 * @zh 自定义展开图标：React 节点、按展开态渲染的函数，或传 `null` 隐藏。
 */
export type AccordionExpandIcon =
  | React.ReactNode
  | ((props: { isOpen?: boolean }) => React.ReactNode)
  | null;

interface AccordionContextValue {
  variant: AccordionVariant;
  size: AccordionSize;
  expandIcon: AccordionExpandIcon | undefined;
  expandIconPosition: ExpandIconPosition;
  keepMounted: boolean;
}

const AccordionContext = React.createContext<AccordionContextValue>({
  variant: "default",
  size: "md",
  expandIcon: undefined,
  expandIconPosition: "right",
  keepMounted: false,
});

function useAccordionContext() {
  return React.useContext(AccordionContext);
}

const AccordionItemStateContext = React.createContext(false);

const AccordionItemOverridesContext = React.createContext<{
  keepMounted?: boolean;
}>({});

function useAccordionItemOpen() {
  return React.useContext(AccordionItemStateContext);
}

/* -------------------------------------------------------------------------------------------------
 * Variants (cva)
 * -----------------------------------------------------------------------------------------------*/

const accordionVariants = cva("flex w-full flex-col", {
  variants: {
    variant: {
      default: "",
      bordered: "overflow-hidden rounded-lg border",
      card: "gap-3",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

const accordionItemVariants = cva("group/accordion-item", {
  variants: {
    variant: {
      default: "not-last:border-b",
      bordered: "not-last:border-b",
      card: "rounded-lg border",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

const accordionHeaderVariants = cva("flex items-center justify-between gap-2", {
  variants: {
    variant: {
      default: "",
      bordered: "bg-fill-tertiary/40",
      card: "",
    },
    size: {
      sm: "",
      md: "",
      lg: "",
    },
  },
  compoundVariants: [
    { variant: "bordered", size: "sm", class: "px-3" },
    { variant: "bordered", size: "md", class: "px-4" },
    { variant: "bordered", size: "lg", class: "px-5" },
    { variant: "card", size: "sm", class: "px-3" },
    { variant: "card", size: "md", class: "px-4" },
    { variant: "card", size: "lg", class: "px-5" },
  ],
  defaultVariants: {
    variant: "default",
    size: "md",
  },
});

const accordionTriggerVariants = cva(
  "relative flex flex-1 items-center justify-between rounded-md text-left font-medium transition-colors outline-none focus-visible:border-focus focus-visible:ring-3 focus-visible:ring-primary/50 aria-disabled:pointer-events-none aria-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "hover:underline",
        bordered: "hover:underline",
        card: "hover:underline",
      },
      size: {
        sm: "gap-2 py-2 text-xs",
        md: "gap-2.5 py-3 text-sm",
        lg: "gap-3 py-4 text-base",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

const accordionContentInnerVariants = cva(
  "[&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-default [&_p:not(:last-child)]:mb-4",
  {
    variants: {
      size: {
        sm: "px-3 pb-2 text-xs",
        md: "px-4 pb-3 text-sm",
        lg: "px-5 pb-4 text-base",
      },
      variant: {
        default: "px-0",
        bordered: "",
        card: "",
      },
    },
    compoundVariants: [
      { variant: "bordered", size: "sm", class: "pt-2" },
      { variant: "bordered", size: "md", class: "pt-3" },
      { variant: "bordered", size: "lg", class: "pt-4" },
    ],
    defaultVariants: {
      size: "md",
      variant: "default",
    },
  }
);

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

function AccordionExpandIcon({ isOpen }: { isOpen: boolean }) {
  const { expandIcon } = useAccordionContext();

  if (expandIcon === null) return null;

  if (typeof expandIcon === "function") {
    return <>{expandIcon({ isOpen })}</>;
  }

  if (expandIcon !== undefined) {
    return (
      <span data-slot="accordion-trigger-icon" className="inline-flex shrink-0">
        {expandIcon}
      </span>
    );
  }

  return (
    <motion.span
      className="pointer-events-none inline-flex shrink-0"
      animate={{ rotate: isOpen ? 180 : 0 }}
      transition={spring.fast}
    >
      <IconSlot
        name="chevron-down"
        data-slot="accordion-trigger-icon"
        className="size-4 text-tertiary"
      />
    </motion.span>
  );
}

function AccordionTriggerLabel({
  icon,
  description,
  children,
}: {
  icon?: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <span className="flex min-w-0 flex-1 items-start gap-2">
      {icon ? (
        <span
          data-slot="accordion-trigger-prefix-icon"
          className="mt-0.5 inline-flex shrink-0 [&_svg:not([class*='size-'])]:size-4"
        >
          {icon}
        </span>
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span data-slot="accordion-trigger-label" className="leading-none">
          {children}
        </span>
        {description ? (
          <span
            data-slot="accordion-trigger-description"
            className="text-tertiary text-xs font-normal"
          >
            {description}
          </span>
        ) : null}
      </span>
    </span>
  );
}

/** extra 区域仅拦截 click 冒泡，避免破坏 Dropdown / Popover 的 pointerdown 外部关闭 */
function AccordionExtra({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const stop = (event: Event) => event.stopPropagation();
    el.addEventListener("click", stop);
    return () => {
      el.removeEventListener("click", stop);
    };
  }, []);

  return (
    <div ref={ref} data-slot="accordion-extra" className="flex shrink-0 items-center gap-2">
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Accordion (Root)
 * -----------------------------------------------------------------------------------------------*/

export interface AccordionProps
  extends Omit<AccordionPrimitive.Root.Props, "className">, VariantProps<typeof accordionVariants> {
  /**
   * Additional CSS classes merged onto the root element.
   * @zh 合并到根节点的自定义类名。
   */
  className?: string;
  /**
   * Config data source. When set, renders the list and ignores `children`.
   * @zh 配置化数据源。传入后自动渲染列表，并忽略 `children`。
   */
  items?: AccordionItemConfig[];
  /**
   * Allow multiple panels open at once.
   * @zh 是否允许同时展开多个面板。
   * @default false
   */
  multiple?: boolean;
  /**
   * When `multiple` is false, whether all panels can be collapsed.
   * @zh 单选模式下是否允许收起全部面板。
   * @default true
   */
  collapsible?: boolean;
  /**
   * Visual style: `default` | `bordered` | `card`.
   * @zh 视觉风格，可选 `default`、`bordered`、`card`。
   * @default "default"
   */
  variant?: AccordionVariant;
  /**
   * Size controlling header/content padding and type scale.
   * @zh 尺寸，控制标题与内容区的内边距和字号。
   * @default "md"
   */
  size?: AccordionSize;
  /**
   * Custom expand icon; pass `null` to hide; defaults to ChevronDown.
   * @zh 自定义展开图标；传 `null` 可隐藏；默认使用向下箭头。
   */
  expandIcon?: AccordionExpandIcon;
  /**
   * Expand icon placement.
   * @zh 展开图标位置。
   * @default "right"
   */
  expandIconPosition?: ExpandIconPosition;
  /**
   * Keep panel DOM mounted while closed (e.g. form validation).
   * @zh 收起后是否仍挂载面板内容（适用于表单校验等场景）。
   * @default false
   */
  keepMounted?: boolean;
  /**
   * Controlled open item value(s).
   * @zh 受控模式下当前展开项的值。
   */
  value?: AccordionPrimitive.Root.Props["value"];
  /**
   * Uncontrolled initially open item value(s).
   * @zh 非受控模式下初始展开项的值。
   */
  defaultValue?: AccordionPrimitive.Root.Props["defaultValue"];
  /**
   * Called when open item value(s) change.
   * @zh 展开项变化时的回调。
   */
  onValueChange?: AccordionPrimitive.Root.Props["onValueChange"];
  /**
   * Disables the entire accordion.
   * @zh 是否禁用整个折叠面板。
   * @default false
   */
  disabled?: boolean;
  /**
   * Composition children when `items` is not used.
   * @zh 未使用 `items` 时的组合式子节点。
   */
  children?: React.ReactNode;
}

const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(function Accordion(
  {
    className,
    children,
    items,
    multiple = false,
    collapsible = true,
    variant = "default",
    size = "md",
    expandIcon,
    expandIconPosition = "right",
    keepMounted = false,
    onValueChange,
    ...props
  },
  ref
) {
  const contextValue = React.useMemo<AccordionContextValue>(
    () => ({
      variant: variant ?? "default",
      size: size ?? "md",
      expandIcon,
      expandIconPosition,
      keepMounted,
    }),
    [variant, size, expandIcon, expandIconPosition, keepMounted]
  );

  const handleValueChange = React.useCallback<
    NonNullable<AccordionPrimitive.Root.Props["onValueChange"]>
  >(
    (value, eventDetails) => {
      if (!multiple && !collapsible && value.length === 0) {
        eventDetails.cancel();
        return;
      }
      onValueChange?.(value, eventDetails);
    },
    [multiple, collapsible, onValueChange]
  );

  return (
    <AccordionContext.Provider value={contextValue}>
      <AccordionPrimitive.Root
        ref={ref}
        data-slot="accordion"
        data-variant={variant}
        data-size={size}
        multiple={multiple}
        keepMounted={keepMounted}
        onValueChange={handleValueChange}
        className={cn(accordionVariants({ variant }), className)}
        {...props}
      >
        {items
          ? items.map((item) => (
              <AccordionItem
                key={item.key}
                value={item.key}
                disabled={item.disabled}
                className={item.className}
                keepMounted={item.keepMounted}
              >
                <AccordionTrigger
                  icon={item.icon}
                  description={item.description}
                  extra={item.extra}
                >
                  {item.label}
                </AccordionTrigger>
                <AccordionContent keepMounted={item.keepMounted}>{item.children}</AccordionContent>
              </AccordionItem>
            ))
          : children}
      </AccordionPrimitive.Root>
    </AccordionContext.Provider>
  );
});
Accordion.displayName = "Accordion";

/* -------------------------------------------------------------------------------------------------
 * AccordionItem
 * -----------------------------------------------------------------------------------------------*/

export interface AccordionItemProps extends Omit<AccordionPrimitive.Item.Props, "className"> {
  /**
   * Additional CSS classes merged onto the item root.
   * @zh 合并到折叠项根节点的自定义类名。
   */
  className?: string;
  /**
   * Unique value identifying this item.
   * @zh 折叠项的唯一标识值。
   */
  value?: AccordionPrimitive.Item.Props["value"];
  /**
   * Disables this item.
   * @zh 是否禁用该折叠项。
   * @default false
   */
  disabled?: boolean;
  /**
   * Per-item override: keep DOM mounted when collapsed. Falls back to root `keepMounted`.
   * @zh 单项覆盖：收起后是否仍挂载内容。未设置时继承根级 `keepMounted`。
   */
  keepMounted?: boolean;
  /**
   * Item children (trigger and content).
   * @zh 子节点，通常为标题触发区与内容区。
   */
  children?: React.ReactNode;
}

const AccordionItem = React.forwardRef<HTMLDivElement, AccordionItemProps>(function AccordionItem(
  { className, children, keepMounted: itemKeepMounted, ...props },
  ref
) {
  const { variant } = useAccordionContext();

  const overrides = React.useMemo(() => ({ keepMounted: itemKeepMounted }), [itemKeepMounted]);

  return (
    <AccordionPrimitive.Item
      {...props}
      ref={ref}
      data-slot="accordion-item"
      className={cn(accordionItemVariants({ variant }), className)}
      render={(htmlProps, state) => (
        <AccordionItemOverridesContext.Provider value={overrides}>
          <AccordionItemStateContext.Provider value={state.open}>
            <div {...htmlProps} />
          </AccordionItemStateContext.Provider>
        </AccordionItemOverridesContext.Provider>
      )}
    >
      {children}
    </AccordionPrimitive.Item>
  );
});
AccordionItem.displayName = "AccordionItem";

/* -------------------------------------------------------------------------------------------------
 * AccordionTrigger
 * -----------------------------------------------------------------------------------------------*/

export interface AccordionTriggerProps extends Omit<AccordionPrimitive.Trigger.Props, "className"> {
  /**
   * Additional CSS classes merged onto the trigger button.
   * @zh 合并到标题触发按钮的自定义类名。
   */
  className?: string;
  /**
   * Leading icon before the title.
   * @zh 标题前缀图标。
   */
  icon?: React.ReactNode;
  /**
   * Secondary text under the title.
   * @zh 标题下方的次要说明。
   */
  description?: React.ReactNode;
  /**
   * Trailing header slot rendered as a sibling of the trigger button (not nested inside it).
   * @zh 标题栏右侧扩展区，作为触发按钮的兄弟节点渲染，避免非法嵌套按钮。
   */
  extra?: React.ReactNode;
  /**
   * Trigger label content.
   * @zh 标题文本内容。
   */
  children?: React.ReactNode;
  /**
   * Disables the trigger.
   * @zh 是否禁用标题触发按钮。
   * @default false
   */
  disabled?: boolean;
}

const AccordionTrigger = React.forwardRef<HTMLButtonElement, AccordionTriggerProps>(
  function AccordionTrigger({ className, children, icon, description, extra, ...props }, ref) {
    const { variant, size, expandIconPosition, expandIcon } = useAccordionContext();
    const isOpen = useAccordionItemOpen();
    const showExpandIcon = expandIcon !== null;

    const expandIconNode = showExpandIcon ? (
      <span className="inline-flex size-4 shrink-0 items-center justify-center self-center">
        <AccordionExpandIcon isOpen={isOpen} />
      </span>
    ) : null;

    return (
      <AccordionPrimitive.Header
        data-slot="accordion-header"
        className={cn(accordionHeaderVariants({ variant, size }))}
      >
        <AccordionPrimitive.Trigger
          ref={ref}
          data-slot="accordion-trigger"
          className={cn(accordionTriggerVariants({ variant, size }), className)}
          {...props}
        >
          {expandIconPosition === "left" ? (
            <>
              {expandIconNode}
              <AccordionTriggerLabel icon={icon} description={description}>
                {children}
              </AccordionTriggerLabel>
            </>
          ) : (
            <>
              <AccordionTriggerLabel icon={icon} description={description}>
                {children}
              </AccordionTriggerLabel>
              {expandIconNode}
            </>
          )}
        </AccordionPrimitive.Trigger>
        {extra ? <AccordionExtra>{extra}</AccordionExtra> : null}
      </AccordionPrimitive.Header>
    );
  }
);
AccordionTrigger.displayName = "AccordionTrigger";

/* -------------------------------------------------------------------------------------------------
 * AccordionContent
 * -----------------------------------------------------------------------------------------------*/

export interface AccordionContentProps extends Omit<AccordionPrimitive.Panel.Props, "className"> {
  /**
   * Additional CSS classes merged onto the content inner wrapper.
   * @zh 合并到内容区内层容器的自定义类名。
   */
  className?: string;
  /**
   * Keep this panel mounted while closed. Falls back to item/root `keepMounted`.
   * @zh 收起后是否仍挂载本面板内容。未设置时继承折叠项或根级 `keepMounted`。
   */
  keepMounted?: boolean;
  /**
   * Panel body.
   * @zh 面板内容。
   */
  children?: React.ReactNode;
}

const AccordionContent = React.forwardRef<HTMLDivElement, AccordionContentProps>(
  function AccordionContent(
    { className, children, keepMounted: keepMountedProp, style: _panelStyle, ...props },
    ref
  ) {
    const { variant, size, keepMounted: contextKeepMounted } = useAccordionContext();
    const itemOverrides = React.useContext(AccordionItemOverridesContext);
    const isOpen = useAccordionItemOpen();
    const reduceMotion = useReducedMotion() ?? false;

    const keepMounted = keepMountedProp ?? itemOverrides.keepMounted ?? contextKeepMounted;

    const innerRef = React.useRef<HTMLDivElement | null>(null);
    const roRef = React.useRef<ResizeObserver | null>(null);
    const [contentHeight, setContentHeight] = React.useState<number | null>(null);

    const [prevOpen, setPrevOpen] = React.useState(isOpen);
    const [toggling, setToggling] = React.useState(false);
    if (prevOpen !== isOpen) {
      setPrevOpen(isOpen);
      setToggling(true);
    }

    const [exitComplete, setExitComplete] = React.useState(!isOpen);
    if (isOpen && exitComplete) {
      setExitComplete(false);
    }

    const measureRef = React.useCallback((el: HTMLDivElement | null) => {
      roRef.current?.disconnect();
      roRef.current = null;
      innerRef.current = el;
      if (!el) return;
      if (el.offsetHeight > 0) setContentHeight(el.offsetHeight);
      // jsdom 等环境可能没有 ResizeObserver，仅做一次性测量。
      if (typeof ResizeObserver === "undefined") return;
      const ro = new ResizeObserver(() => {
        if (el.offsetHeight > 0) setContentHeight(el.offsetHeight);
      });
      ro.observe(el);
      roRef.current = ro;
    }, []);

    useIsoLayoutEffect(() => {
      if (isOpen && innerRef.current && innerRef.current.offsetHeight > 0) {
        setContentHeight(innerRef.current.offsetHeight);
      }
    }, [isOpen]);

    // 收起动画未完成时兜底卸载，避免后台标签页卡住 onAnimationComplete
    React.useEffect(() => {
      if (isOpen || keepMounted || exitComplete) return;
      const id = setTimeout(() => {
        setToggling(false);
        setExitComplete(true);
      }, exitFallbackMs(spring.fast));
      return () => clearTimeout(id);
    }, [isOpen, keepMounted, exitComplete]);

    const panelKeepMounted = keepMounted || isOpen || !exitComplete;

    return (
      <AccordionPrimitive.Panel
        data-slot="accordion-content"
        keepMounted={panelKeepMounted}
        render={(panelProps) => {
          const {
            hidden: _hidden,
            style: _style,
            ref: panelRef,
            ...restPanel
          } = panelProps as React.HTMLAttributes<HTMLDivElement> & {
            hidden?: boolean;
            ref?: React.Ref<HTMLDivElement>;
          };
          const useHidden = !keepMounted && !isOpen && exitComplete;
          return (
            <div {...restPanel} ref={panelRef} hidden={useHidden}>
              <motion.div
                ref={ref}
                className="overflow-hidden"
                // 默认展开首屏：toggling=false → initial=false 不闪烁；
                // 用户点击展开：toggling=true → 从 height:0 平滑展开
                initial={toggling ? { height: 0, opacity: 0 } : false}
                animate={{
                  // 默认展开且尚未测到高度时用 auto，避免首帧 height:0 闪烁
                  height: isOpen ? (contentHeight ?? "auto") : 0,
                  opacity: isOpen ? 1 : 0,
                }}
                transition={
                  reduceMotion || !toggling
                    ? { duration: 0 }
                    : isOpen
                      ? { ...spring.fast, opacity: { duration: 0.06 } }
                      : { ...spring.fast.exit, opacity: { duration: 0.04 } }
                }
                onAnimationComplete={() => {
                  setToggling(false);
                  if (!isOpen) setExitComplete(true);
                }}
                {...omitMotionProps(props)}
              >
                <div
                  ref={measureRef}
                  className={cn(accordionContentInnerVariants({ variant, size }), className)}
                >
                  {children}
                </div>
              </motion.div>
            </div>
          );
        }}
      />
    );
  }
);
AccordionContent.displayName = "AccordionContent";

export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  accordionVariants,
  accordionItemVariants,
  accordionTriggerVariants,
};
