"use client";

import * as React from "react";
import { cva } from "class-variance-authority";
import { motion, useReducedMotion, type Transition } from "motion/react";

import { IconSlot, type IconName } from "../config/icon-context";
import { cn } from "../lib/cn";
import { exitFallbackMs, spring } from "../lib/springs";

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

/**
 * 警告提示的语义状态。
 *
 * `destructive` 是 `error` 的向后兼容别名，两者视觉与无障碍语义完全一致。
 */
export type AlertVariant = "default" | "info" | "success" | "warning" | "error" | "destructive";

/** 警告提示的外观风格。`soft` 为浅色内嵌提示，`solid` 为强语义色填充。 */
export type AlertAppearance = "soft" | "solid";

/** 警告提示的尺寸规格。`sm` 用于紧凑场景，`md` 用于常规页面区块。 */
export type AlertSize = "sm" | "md";

/** 内部归一化后的语义状态，不再包含兼容别名 `destructive`。 */
type ResolvedAlertVariant = Exclude<AlertVariant, "destructive">;

/** Alert 上下文透传值。 */
interface AlertContextValue {
  /** 归一化后的语义状态。 */
  variant: ResolvedAlertVariant;
  /** 尺寸规格。 */
  size: AlertSize;
  /** 外观风格。 */
  appearance: AlertAppearance;
  /** 是否存在描述内容，用于切换疏密与标题层级。 */
  withDescription: boolean;
}

const AlertContext = React.createContext<AlertContextValue>({
  variant: "default",
  size: "md",
  appearance: "soft",
  withDescription: false,
});

/** 读取最近一层 Alert 的上下文。 */
function useAlertContext() {
  return React.useContext(AlertContext);
}

/**
 * 警告提示根组件属性。
 *
 * 同时支持配置化（`title` / `description` / `action`）与组合式（`AlertTitle` 等子组件）用法；
 * 两者同时传入时，先渲染配置化内容，再渲染 `children`。
 */
export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /**
   * 语义状态，默认 `default`。
   *
   * `destructive` 为 `error` 的向后兼容别名。
   */
  variant?: AlertVariant;
  /** 外观风格，默认 `soft`。 */
  appearance?: AlertAppearance;
  /** 尺寸规格，默认 `md`。 */
  size?: AlertSize;
  /** 是否为顶部通栏形态（无边框、去圆角、全宽），默认 `false`。 */
  banner?: boolean;
  /** 配置化标题。 */
  title?: React.ReactNode;
  /** 配置化描述内容，支持多行文本与 `ul` / `ol` 列表。 */
  description?: React.ReactNode;
  /**
   * 是否显示语义图标。
   *
   * 默认值：非 `default` 变体为 `true`，`default` 变体为 `false`。
   * 图标统一由全局 `IconSlot` 渲染，不支持局部替换。
   */
  showIcon?: boolean;
  /** 配置化操作区（按钮、链接等），单行时靠右，多行时自动顶部对齐。 */
  action?: React.ReactNode;
  /** 是否显示关闭按钮，默认 `false`。 */
  closable?: boolean;
  /** 受控显隐状态。传入后由外部完全控制。 */
  open?: boolean;
  /** 非受控模式下的初始显隐状态，默认 `true`。 */
  defaultOpen?: boolean;
  /** 显隐状态变化回调。 */
  onOpenChange?: (open: boolean) => void;
}

/** `AlertTitle` 属性。 */
export interface AlertTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}

/** `AlertDescription` 属性。使用 `div` 承载，避免业务传入块级内容时产生 DOM 嵌套告警。 */
export interface AlertDescriptionProps extends React.HTMLAttributes<HTMLDivElement> {}

/** `AlertAction` 属性。 */
export interface AlertActionProps extends React.HTMLAttributes<HTMLDivElement> {}

/* -------------------------------------------------------------------------------------------------
 * Variants (cva)
 * -----------------------------------------------------------------------------------------------*/

const alertVariants = cva(
  "group/alert relative flex w-full min-w-0 border text-left transition-colors",
  {
    variants: {
      variant: {
        default: "",
        info: "",
        success: "",
        warning: "",
        error: "",
      },
      appearance: {
        soft: "",
        solid: "",
      },
      size: {
        sm: "gap-2 px-3 py-2 text-xs",
        md: "gap-3 px-4 py-3 text-sm",
      },
      withDescription: {
        true: "",
        false: "",
      },
      banner: {
        true: "rounded-none border-0",
        false: "rounded-lg",
      },
    },
    compoundVariants: [
      {
        withDescription: true,
        size: "sm",
        class: "gap-3 px-4 py-3",
      },
      {
        withDescription: true,
        size: "md",
        class: "gap-4 px-5 py-4",
      },
      {
        appearance: "soft",
        variant: "default",
        class: "border-border bg-card text-card-foreground",
      },
      {
        appearance: "soft",
        variant: "info",
        class: "border-info/25 bg-info-subtle text-foreground",
      },
      {
        appearance: "soft",
        variant: "success",
        class: "border-success/25 bg-success-subtle text-foreground",
      },
      {
        appearance: "soft",
        variant: "warning",
        class: "border-warning/30 bg-warning-subtle text-foreground",
      },
      {
        appearance: "soft",
        variant: "error",
        class: "border-destructive/25 bg-destructive-subtle text-foreground",
      },
      {
        appearance: "solid",
        variant: "default",
        class: "border-transparent bg-foreground text-background",
      },
      {
        appearance: "solid",
        variant: "info",
        class: "border-transparent bg-info text-info-foreground",
      },
      {
        appearance: "solid",
        variant: "success",
        class: "border-transparent bg-success text-success-foreground",
      },
      {
        appearance: "solid",
        variant: "warning",
        class: "border-transparent bg-warning text-warning-foreground",
      },
      {
        appearance: "solid",
        variant: "error",
        class: "border-transparent bg-destructive text-destructive-foreground",
      },
    ],
    defaultVariants: {
      variant: "default",
      appearance: "soft",
      size: "md",
      withDescription: false,
      banner: false,
    },
  }
);

const alertIconVariants = cva(
  "flex shrink-0 items-center justify-center [&_svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default: "",
        info: "",
        success: "",
        warning: "",
        error: "",
      },
      size: {
        sm: "[&_svg]:size-3.5",
        md: "[&_svg]:size-4",
      },
      appearance: {
        soft: "",
        solid: "text-current",
      },
      withDescription: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      { appearance: "soft", variant: "default", class: "text-muted-foreground" },
      { appearance: "soft", variant: "info", class: "text-info" },
      { appearance: "soft", variant: "success", class: "text-success" },
      { appearance: "soft", variant: "warning", class: "text-warning" },
      { appearance: "soft", variant: "error", class: "text-destructive" },
      { withDescription: true, size: "sm", class: "[&_svg]:size-4" },
      { withDescription: true, size: "md", class: "[&_svg]:size-5" },
    ],
    defaultVariants: {
      size: "md",
      appearance: "soft",
      withDescription: false,
    },
  }
);

const alertTitleVariants = cva("font-medium tracking-tight", {
  variants: {
    size: {
      sm: "text-xs leading-5",
      md: "text-sm leading-5",
    },
    appearance: {
      soft: "text-foreground",
      solid: "text-current",
    },
    withDescription: {
      true: "",
      false: "",
    },
  },
  compoundVariants: [
    { withDescription: true, size: "sm", class: "text-sm leading-5" },
    { withDescription: true, size: "md", class: "text-base leading-6" },
  ],
  defaultVariants: {
    size: "md",
    appearance: "soft",
    withDescription: false,
  },
});

const alertDescriptionVariants = cva(
  "min-w-0 text-pretty break-words [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-2 [&_ol]:my-1 [&_ol]:list-decimal [&_ol]:pl-4 [&_p:not(:last-child)]:mb-2 [&_ul]:my-1 [&_ul]:list-disc [&_ul]:pl-4 [&_li]:my-0.5",
  {
    variants: {
      size: {
        sm: "text-xs leading-5",
        md: "text-sm leading-5",
      },
      appearance: {
        soft: "text-foreground",
        solid: "text-current/85",
      },
    },
    defaultVariants: {
      size: "md",
      appearance: "soft",
    },
  }
);

const alertActionVariants = cva("flex shrink-0 flex-wrap items-center", {
  variants: {
    size: {
      sm: "gap-1.5",
      md: "gap-2",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

const alertCloseVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-md outline-none transition-colors duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none",
  {
    variants: {
      variant: {
        default: "",
        info: "",
        success: "",
        warning: "",
        error: "",
      },
      size: {
        sm: "size-5 [&_svg]:size-3",
        md: "size-6 [&_svg]:size-3.5",
      },
      appearance: {
        soft: "text-muted-foreground hover:text-foreground",
        solid: "text-current/80 hover:text-current",
      },
    },
    defaultVariants: {
      size: "md",
      appearance: "soft",
    },
  }
);

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const ALERT_CLOSE_FALLBACK_MS = exitFallbackMs(spring.moderate);

const SNAP: Transition = { duration: 0 };
const OPACITY_ENTER: Transition = {
  type: "tween",
  duration: spring.moderate.duration,
  ease: "easeOut",
};
const OPACITY_LEAVE: Transition = {
  type: "tween",
  ...spring.moderate.exit,
  ease: "easeIn",
};

function alertCollapseTransition(expanded: boolean, reduceMotion: boolean): Transition {
  if (reduceMotion) {
    return {
      height: SNAP,
      scale: SNAP,
      opacity: expanded ? OPACITY_ENTER : OPACITY_LEAVE,
    };
  }
  if (expanded) {
    return {
      height: spring.moderate,
      opacity: spring.moderate,
      scale: spring.moderate,
    };
  }
  const exitHeight: Transition = {
    type: "spring",
    duration: spring.moderate.exit.duration,
    bounce: 0,
  };
  return {
    height: exitHeight,
    opacity: OPACITY_LEAVE,
    scale: OPACITY_LEAVE,
  };
}

/** 将 `destructive` 归一化为 `error`，确保视觉与语义完全一致。 */
function resolveVariant(variant: AlertVariant): ResolvedAlertVariant {
  return variant === "destructive" ? "error" : variant;
}

/** 递归判断子节点中是否存在 `AlertDescription`。 */
function hasAlertDescription(children: React.ReactNode): boolean {
  let found = false;

  const visit = (nodes: React.ReactNode) => {
    React.Children.forEach(nodes, (child) => {
      if (found || !React.isValidElement(child)) return;

      if (child.type === AlertDescription) {
        found = true;
        return;
      }

      if (child.type === React.Fragment) {
        visit((child.props as { children?: React.ReactNode }).children);
      }
    });
  };

  visit(children);
  return found;
}

/** 将直接子节点中的 `AlertAction` 拆到右侧操作区，其余内容留在正文区。 */
function splitAlertChildren(children: React.ReactNode): {
  content: React.ReactNode[];
  actions: React.ReactNode[];
} {
  const content: React.ReactNode[] = [];
  const actions: React.ReactNode[] = [];

  React.Children.forEach(children, (child) => {
    if (React.isValidElement(child) && child.type === AlertAction) {
      actions.push(child);
      return;
    }
    content.push(child);
  });

  return { content, actions };
}

/* -------------------------------------------------------------------------------------------------
 * Components
 * -----------------------------------------------------------------------------------------------*/

/**
 * 警告提示根组件。
 *
 * - 组合式：`<Alert><AlertTitle /><AlertDescription /></Alert>`，完全兼容 shadcn/ui 原生用法。
 * - 配置化：`<Alert title="..." description="..." action={<Button />} />`。
 */
const Alert = React.forwardRef<HTMLDivElement, AlertProps>(function Alert(
  {
    className,
    variant = "default",
    appearance = "soft",
    size = "md",
    banner = false,
    title,
    description,
    showIcon,
    action,
    closable = false,
    open,
    defaultOpen = true,
    onOpenChange,
    children,
    role,
    "aria-live": ariaLive,
    ...props
  },
  ref
) {
  const resolvedVariant = resolveVariant(variant);
  const controlled = open !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isOpen = controlled ? open : uncontrolledOpen;

  const [mounted, setMounted] = React.useState(isOpen);
  const closeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const frameRef = React.useRef<number | null>(null);
  const openTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCloseTimer = React.useCallback(() => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    if (isOpen) {
      clearCloseTimer();

      if (typeof requestAnimationFrame === "function") {
        frameRef.current = requestAnimationFrame(() => {
          frameRef.current = null;
          setMounted(true);
        });
      } else {
        openTimerRef.current = setTimeout(() => {
          openTimerRef.current = null;
          setMounted(true);
        }, 0);
      }
    } else {
      clearCloseTimer();
      closeTimerRef.current = setTimeout(() => {
        closeTimerRef.current = null;
        setMounted(false);
      }, ALERT_CLOSE_FALLBACK_MS);
    }

    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      if (openTimerRef.current !== null) {
        clearTimeout(openTimerRef.current);
        openTimerRef.current = null;
      }
      clearCloseTimer();
    };
  }, [clearCloseTimer, isOpen]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!controlled) {
      setUncontrolledOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
  };

  const hasDescription = description != null || hasAlertDescription(children);
  const reduceMotion = useReducedMotion() ?? false;
  const measureRef = React.useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = React.useState(0);

  React.useLayoutEffect(() => {
    const el = measureRef.current;
    if (!el) return;

    const measure = () => {
      setContentHeight(el.offsetHeight);
    };

    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [
    children,
    title,
    description,
    size,
    banner,
    closable,
    action,
    resolvedVariant,
    appearance,
    hasDescription,
  ]);

  const handleCollapseAnimationComplete = () => {
    if (isOpen) return;
    clearCloseTimer();
    setMounted(false);
  };

  if (!mounted && !isOpen) {
    return null;
  }

  const expanded = isOpen;
  const iconName: IconName = resolvedVariant === "default" ? "info" : resolvedVariant;
  const shouldShowIcon = showIcon ?? resolvedVariant !== "default";
  const { content, actions } = splitAlertChildren(children);
  const hasAction = action != null || actions.length > 0;
  const contentGap = hasDescription
    ? size === "sm"
      ? "gap-1.5"
      : "gap-2"
    : size === "sm"
      ? "gap-0.5"
      : "gap-1";
  const defaultRole =
    resolvedVariant === "error" || resolvedVariant === "warning" ? "alert" : "status";
  const defaultAriaLive =
    resolvedVariant === "error" || resolvedVariant === "warning" ? "assertive" : "polite";

  return (
    <AlertContext.Provider
      value={{ variant: resolvedVariant, size, appearance, withDescription: hasDescription }}
    >
      <div data-slot="alert-root" data-state={isOpen ? "open" : "closed"} className="w-full">
        <motion.div
          data-slot="alert-collapse"
          initial={false}
          animate={{
            height: expanded ? contentHeight : 0,
            opacity: expanded ? 1 : 0,
            scale: expanded ? 1 : 0.98,
          }}
          style={{ overflow: "hidden", transformOrigin: "top center" }}
          transition={alertCollapseTransition(expanded, reduceMotion)}
          onAnimationComplete={handleCollapseAnimationComplete}
        >
          <div
            ref={measureRef}
            data-slot="alert-body"
            aria-hidden={!expanded || undefined}
            className="min-h-0"
          >
            <div
              ref={ref}
              data-slot="alert"
              data-variant={variant}
              data-appearance={appearance}
              data-size={size}
              data-banner={banner ? "" : undefined}
              role={role ?? defaultRole}
              aria-live={ariaLive ?? defaultAriaLive}
              className={cn(
                alertVariants({
                  variant: resolvedVariant,
                  appearance,
                  size,
                  banner,
                  withDescription: hasDescription,
                }),
                "has-data-[slot=alert-description]:items-start",
                hasDescription ? "items-start" : "items-center",
                className
              )}
              {...props}
            >
              {shouldShowIcon ? (
                <span
                  data-slot="alert-icon"
                  aria-hidden="true"
                  className={cn(
                    alertIconVariants({
                      variant: resolvedVariant,
                      appearance,
                      size,
                      withDescription: hasDescription,
                    }),
                    "group-has-data-[slot=alert-description]/alert:mt-0.5",
                    hasDescription ? "mt-0.5" : "mt-0"
                  )}
                >
                  <IconSlot name={iconName} aria-hidden="true" />
                </span>
              ) : null}

              <div
                data-slot="alert-content"
                className={cn("flex min-w-0 flex-1 flex-col", contentGap)}
              >
                {title != null ? <AlertTitle>{title}</AlertTitle> : null}
                {description != null ? <AlertDescription>{description}</AlertDescription> : null}
                {content}
              </div>

              {hasAction ? (
                <div
                  data-slot="alert-actions"
                  className={cn(
                    "shrink-0",
                    // 有描述时顶对齐标题首行；勿加 mt，避免比标题行高的操作钮被整体下推
                    "group-has-data-[slot=alert-description]/alert:self-start",
                    hasDescription ? "self-start" : "self-center"
                  )}
                >
                  {action != null ? <AlertAction>{action}</AlertAction> : null}
                  {actions}
                </div>
              ) : null}

              {closable ? (
                <button
                  type="button"
                  data-slot="alert-close"
                  aria-label="关闭"
                  className={cn(
                    alertCloseVariants({ variant: resolvedVariant, appearance, size }),
                    // 关闭钮尺寸对齐标题行高，与操作区同样不加 mt
                    "group-has-data-[slot=alert-description]/alert:self-start",
                    hasDescription ? "self-start" : "self-center"
                  )}
                  onClick={() => handleOpenChange(false)}
                >
                  <IconSlot name="close" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>
        </motion.div>
      </div>
    </AlertContext.Provider>
  );
});
Alert.displayName = "Alert";

/**
 * 警告提示标题。默认渲染 `<h5>`：单行时与正文同号，存在描述时提升一档。
 */
const AlertTitle = React.forwardRef<HTMLHeadingElement, AlertTitleProps>(function AlertTitle(
  { className, children, ...props },
  ref
) {
  const { size, appearance, withDescription } = useAlertContext();

  return (
    <h5
      ref={ref}
      data-slot="alert-title"
      className={cn(
        alertTitleVariants({ size, appearance, withDescription }),
        "[&_a]:font-medium [&_a]:underline [&_a]:underline-offset-2",
        className
      )}
      {...props}
    >
      {children}
    </h5>
  );
});
AlertTitle.displayName = "AlertTitle";

/**
 * 警告提示描述内容。
 *
 * 固定使用 `<div>`，允许安全传入段落、列表等块级内容，避免 `<p>` 嵌套告警。
 */
const AlertDescription = React.forwardRef<HTMLDivElement, AlertDescriptionProps>(
  function AlertDescription({ className, ...props }, ref) {
    const { size, appearance } = useAlertContext();

    return (
      <div
        ref={ref}
        data-slot="alert-description"
        className={cn(alertDescriptionVariants({ size, appearance }), className)}
        {...props}
      />
    );
  }
);
AlertDescription.displayName = "AlertDescription";

/**
 * 警告提示操作区。用于组合式模式下承载按钮或链接，自动 `shrink-0` 并与内容对齐。
 */
const AlertAction = React.forwardRef<HTMLDivElement, AlertActionProps>(function AlertAction(
  { className, ...props },
  ref
) {
  const { size } = useAlertContext();

  return (
    <div
      ref={ref}
      data-slot="alert-action"
      className={cn(alertActionVariants({ size }), className)}
      {...props}
    />
  );
});
AlertAction.displayName = "AlertAction";

export { Alert, AlertAction, AlertDescription, AlertTitle };
