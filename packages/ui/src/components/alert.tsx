"use client";

import * as React from "react";
import { cva } from "class-variance-authority";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type ValueAnimationTransition,
} from "motion/react";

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

/**
 * 展开 / 收起参数，全部由动效 Token 派生。
 * 占位行（单行 grid，轨道在 0fr ~ 1fr 间变化）与提示本体分开运动：
 * - 展开：行先打开，本体晚一个 fast 档再淡入，并带 slow 档回弹从 40% 长到 100%；
 * - 收起：行立即开始收起，本体随行缩到 60% 并淡出，可见高度始终等于行高，不会被裁切。
 */
const alertMotion = {
  appear: {
    row: { type: "spring", duration: spring.moderate.duration * 2, bounce: 0 },
    body: {
      type: "spring",
      duration: spring.slow.duration,
      bounce: spring.slow.bounce,
      delay: spring.fast.duration,
    },
    fromScale: 0.4,
  },
  dismiss: {
    row: { duration: spring.moderate.exit.duration * 2, ease: "easeInOut" },
    shrinkTo: 0.6,
  },
} satisfies {
  appear: { row: ValueAnimationTransition; body: ValueAnimationTransition; fromScale: number };
  dismiss: { row: ValueAnimationTransition; shrinkTo: number };
};

const ALERT_CLOSE_FALLBACK_MS = exitFallbackMs({ exit: alertMotion.dismiss.row });

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

interface AlertMotionProps {
  open: boolean;
  /** 挂载时是否播放展开动画；首次渲染即展开时直接就位 */
  appear: boolean;
  /** 通栏横幅无法从两端缩放，改为随行滑入滑出 */
  slide: boolean;
  reduceMotion: boolean;
  onExited: () => void;
  children: React.ReactNode;
}

function AlertMotion({ open, appear, slide, reduceMotion, onExited, children }: AlertMotionProps) {
  const scaled = !slide && !reduceMotion;
  const slides = slide && !reduceMotion;

  // 所有样式都由这几个值派生，行与本体在同一帧渲染
  const row = useMotionValue(appear ? 0 : 1);
  const shown = useMotionValue(appear ? 0 : 1);
  const scale = useMotionValue(appear && scaled ? alertMotion.appear.fromScale : 1);
  // flex 纵向父容器的 gap，随行收起一并扣回，挂载 / 卸载时下方内容不跳
  const gap = useMotionValue(0);
  // 展开时本体的回弹会略超出行，不裁切；收起时本体不会大于行，裁切无代价
  const overflow = useMotionValue(slide ? "hidden" : "visible");

  const gridTemplateRows = useTransform(row, (v) => `${v}fr`);
  const marginBottom = useTransform([row, gap], ([r, g]: number[]) => (r - 1) * g);
  const y = useTransform(row, (v) => (slides ? `${(v - 1) * 100}%` : "0%"));
  const pointerEvents = useTransform(shown, (v) => (v > 0.5 ? "auto" : "none"));

  const rootRef = React.useRef<HTMLDivElement>(null);
  const onExitedRef = React.useRef(onExited);
  React.useEffect(() => {
    onExitedRef.current = onExited;
  });

  // 在布局副作用里测量：ref 回调早于 useTransform 订阅，首帧会丢失 gap；
  // 每次切换都重测，兄弟节点可能随显隐一起增减（如关闭后出现的“重新打开”按钮）
  useIsoLayoutEffect(() => {
    const parent = rootRef.current?.parentElement;
    if (!parent) return;
    const style = getComputedStyle(parent);
    const column =
      parent.children.length > 1 &&
      style.display.endsWith("flex") &&
      style.flexDirection.startsWith("column");
    gap.set(column ? parseFloat(style.rowGap) || 0 : 0);
  }, [gap, open]);

  React.useEffect(() => {
    const { appear: enter, dismiss: leave } = alertMotion;

    if (open) {
      // 展开（或收起途中重新打开，从当前位置继续）
      overflow.set(slide ? "hidden" : "visible");
      const openRow = animate(row, 1, reduceMotion ? { duration: 0 } : enter.row);
      if (slides) {
        const follow = row.on("change", (v) => shown.set(v));
        return () => {
          follow();
          openRow.stop();
        };
      }
      const show = animate(shown, 1, reduceMotion ? spring.fast : enter.body);
      const grow = scaled ? animate(scale, 1, enter.body) : undefined;
      return () => {
        openRow.stop();
        show.stop();
        grow?.stop();
      };
    }

    if (reduceMotion) {
      const hide = animate(shown, 0, spring.fast.exit);
      hide.then(() => onExitedRef.current());
      return () => hide.stop();
    }

    // 收起：行从头开始收，本体随行；在行收到 shrinkTo 时本体已完全消失。
    // 均从当前值出发，展开途中收起不会跳变
    overflow.set("hidden");
    const end = slide ? 0 : Math.min(leave.shrinkTo, 0.99);
    const rowFrom = row.get();
    const shownFrom = shown.get();
    const scaleFrom = scale.get();
    const unfollow = row.on("change", (v) => {
      const left = rowFrom > end ? (v - end) / (rowFrom - end) : rowFrom > 0 ? v / rowFrom : 0;
      shown.set(shownFrom * Math.min(1, Math.max(0, left)));
      if (scaled) scale.set(Math.min(scaleFrom, Math.max(v, end)));
    });
    const close = animate(row, 0, leave.row);
    close.then(() => onExitedRef.current());
    return () => {
      unfollow();
      close.stop();
    };
  }, [open, reduceMotion, slide, slides, scaled, row, shown, scale, overflow]);

  return (
    <motion.div
      ref={rootRef}
      data-slot="alert-root"
      data-state={open ? "open" : "closed"}
      // 裁切放在 grid 上而非轨道项：低于 1fr 时 Chrome 按 f² 计算轨道高度
      className="grid w-full"
      style={{ gridTemplateRows, marginBottom, overflow }}
    >
      <div data-slot="alert-collapse" className="min-h-0">
        <motion.div style={{ opacity: shown, scale, y, pointerEvents, transformOrigin: "top" }}>
          {children}
        </motion.div>
      </div>
    </motion.div>
  );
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
  // 记录是否经历过关闭；用于区分「首次挂载即展开」与「关闭后重新打开」
  const wasClosedRef = React.useRef(!isOpen);

  const clearCloseTimer = React.useCallback(() => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  // 打开时同步挂载，避免 rAF 延迟导致重新打开无动画 / 高度锁死
  if (isOpen && !mounted) {
    setMounted(true);
  }

  React.useEffect(() => {
    if (isOpen) {
      clearCloseTimer();
      return;
    }

    wasClosedRef.current = true;
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      setMounted(false);
    }, ALERT_CLOSE_FALLBACK_MS);

    return () => {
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

  const handleCollapseAnimationComplete = () => {
    if (isOpen) return;
    clearCloseTimer();
    setMounted(false);
  };

  if (!mounted && !isOpen) {
    return null;
  }

  const expanded = isOpen;
  // 仅首次挂载即为展开时跳过进入动画；关闭后再打开需完整展开
  const skipEnterAnimation = expanded && !wasClosedRef.current;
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
      <AlertMotion
        open={expanded}
        appear={!skipEnterAnimation}
        slide={banner}
        reduceMotion={reduceMotion}
        onExited={handleCollapseAnimationComplete}
      >
        <div data-slot="alert-body" aria-hidden={!expanded || undefined}>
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
      </AlertMotion>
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
