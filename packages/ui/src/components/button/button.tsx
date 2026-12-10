import {
  forwardRef,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { cn } from "../../lib/cn";
import { useDensity, useShape } from "../../config/config-provider";
import { getShapeRoles } from "../../lib/shape";
import { IconSwap } from "../icon-swap";
import { KbdGroup, formatShortcutKeys } from "../kbd";
import { buttonSurfaceVariants, buttonVariants, type ButtonVariants } from "./theme";

export type ButtonVariant = NonNullable<ButtonVariants["variant"]>;

export type ButtonSize = "xl" | "lg" | "md" | "sm" | "icon-xl" | "icon-lg" | "icon-md" | "icon-sm";

export type ButtonLoading =
  | boolean
  | {
      /** Delay in ms before the loading visual appears. */
      delay?: number;
      /** Custom loading indicator replacing the default spinner. */
      icon?: ReactNode;
    };

const TWO_CN_CHAR_RE = /^[\u4E00-\u9FA5]{2}$/;

const UNBORDERED_VARIANTS = new Set<ButtonVariant>(["text", "ghost", "link"]);

function resolveLoadingConfig(loading: ButtonLoading | undefined): {
  active: boolean;
  delay: number;
  icon: ReactNode | undefined;
} {
  if (loading && typeof loading === "object") {
    const delay = typeof loading.delay === "number" ? loading.delay : 0;
    return {
      active: true,
      delay,
      icon: loading.icon,
    };
  }
  return {
    active: !!loading,
    delay: 0,
    icon: undefined,
  };
}

function insertTwoCNCharSpace(children: ReactNode, enabled: boolean): ReactNode {
  if (!enabled || typeof children !== "string" || !TWO_CN_CHAR_RE.test(children)) {
    return children;
  }
  return `${children[0]} ${children[1]}`;
}

export interface ButtonProps extends Omit<BaseButton.Props, "className"> {
  /**
   * Additional CSS classes merged onto the root element.
   * @zh 合并到按钮根元素的自定义 CSS 类名。
   */
  className?: string;
  /**
   * Visual hierarchy of the button.
   * @zh 按钮的视觉语义变体，用于区分页面中的操作层级。
   * @default "primary"
   */
  variant?: ButtonVariant;
  /**
   * Button height & padding preset. Follows `ConfigProvider` density when omitted.
   * @zh 按钮尺寸与内边距预设；未指定时自动跟随 `ConfigProvider` 的全局密度配置。
   * @default "md"
   */
  size?: ButtonSize;
  /**
   * Shows a spinner in the leading icon position and blocks clicks.
   * Pass `{ delay, icon }` to defer the spinner or replace it.
   * @zh 加载中：在前置图标位置显示加载图标，并阻止重复点击。可传入 `{ delay, icon }` 延迟显示或自定义图标。
   * @default false
   */
  loading?: ButtonLoading;
  /**
   * Stretch the button to fill the width of its parent.
   * @zh 使按钮宽度撑满父容器。
   * @default false
   */
  block?: boolean;
  /**
   * Insert a space between exactly two Chinese characters in the label.
   * Skipped for `text` / `ghost` / `link`, icon-only buttons, and when a leading icon is present.
   * @zh 两个汉字文案之间自动插入空隙；`text` / `ghost` / `link`、纯图标按钮以及带前置图标时不生效。
   * @default true
   */
  autoInsertSpace?: boolean;
  /**
   * Icon rendered before the label.
   * @zh 按钮文案左侧的前置图标节点。
   */
  leadingIcon?: ReactNode;
  /**
   * Icon rendered after the label.
   * @zh 按钮文案右侧的后置图标节点。
   */
  trailingIcon?: ReactNode;
  /**
   * Forces the pressed/engaged visual state (e.g. while an attached popover is open).
   * @zh 强制保持按钮的激活/按下视觉态（例如关联的浮层或下拉菜单处于打开状态时）。
   * @default false
   */
  active?: boolean;
  /**
   * Keyboard shortcut hint rendered on the right side of non-icon buttons and forwarded to `aria-keyshortcuts`.
   * @zh 显示在非图标按钮右侧的快捷键提示，未显式传入 `aria-keyshortcuts` 时自动透传。
   */
  shortcut?: string | readonly string[];
}

function formatAriaKeyShortcuts(shortcut: string | readonly string[]): string | undefined {
  const keys = formatShortcutKeys(shortcut, "mac").map((token) => {
    if (token === "⌘") return "Meta";
    if (token === "⌃") return "Control";
    if (token === "⌥") return "Alt";
    if (token === "⇧") return "Shift";
    return token;
  });
  return keys.length > 0 ? keys.join("+") : undefined;
}

function ButtonSpinner({ size }: { size: number }) {
  const scale = size / 16;
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <g
        className="origin-center [transform-box:fill-box] animate-[pp-spinner-turn_1s_cubic-bezier(0.65,0,0.35,1)_infinite] motion-reduce:[animation-duration:2s]"
        style={{ transform: `scale(${scale})` }}
      >
        <circle
          cx="8"
          cy="8"
          r="6.25"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          pathLength="100"
          transform="rotate(-90 8 8)"
          className="animate-[pp-spinner-breathe_1s_cubic-bezier(0.65,0,0.35,1)_infinite] motion-reduce:[animation-duration:2s]"
        />
      </g>
    </svg>
  );
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size,
      loading = false,
      block = false,
      autoInsertSpace = true,
      leadingIcon,
      trailingIcon,
      active = false,
      shortcut,
      "aria-keyshortcuts": ariaKeyShortcuts,
      disabled,
      children,
      ...rest
    },
    ref
  ) => {
    const density = useDensity();
    const shape = useShape();
    const resolvedSize: ButtonSize = size ?? (density === "compact" ? "sm" : "md");
    const isIconOnly = resolvedSize.startsWith("icon");
    const spinnerSize =
      resolvedSize === "xl" || resolvedSize === "icon-xl"
        ? 16
        : resolvedSize === "lg" || resolvedSize === "icon-lg"
          ? 16
          : resolvedSize === "md" || resolvedSize === "icon-md"
            ? 16
            : 12;

    const loadingConfig = useMemo(() => resolveLoadingConfig(loading), [loading]);
    const [innerLoading, setInnerLoading] = useState(
      () => loadingConfig.active && loadingConfig.delay <= 0
    );

    useEffect(() => {
      if (!loadingConfig.active) {
        setInnerLoading(false);
        return;
      }
      if (loadingConfig.delay <= 0) {
        setInnerLoading(true);
        return;
      }
      setInnerLoading(false);
      const timer = window.setTimeout(() => setInnerLoading(true), loadingConfig.delay);
      return () => window.clearTimeout(timer);
    }, [loadingConfig.active, loadingConfig.delay]);

    const loadingIcon = loadingConfig.icon ?? <ButtonSpinner size={spinnerSize} />;
    const hasShortcut = !isIconOnly && shortcut != null && shortcut.length > 0;
    const resolvedAriaKeyShortcuts =
      ariaKeyShortcuts ??
      (shortcut != null && shortcut.length > 0 ? formatAriaKeyShortcuts(shortcut) : undefined);
    const capsuleClass = shape === "pill" ? getShapeRoles(shape).capsuleClass : undefined;

    const expanded = (rest as { "aria-expanded"?: boolean | "true" | "false" })["aria-expanded"];
    const haspopup = (rest as { "aria-haspopup"?: unknown })["aria-haspopup"];
    const held =
      active || (!!haspopup && haspopup !== "dialog" && (expanded === true || expanded === "true"));

    const shouldInsertSpace =
      autoInsertSpace &&
      !innerLoading &&
      !isIconOnly &&
      !leadingIcon &&
      !UNBORDERED_VARIANTS.has(variant);
    const labelChildren = insertTwoCNCharSpace(children, shouldInsertSpace);

    const labelContent = (
      <>
        <span className="[text-box:trim-both_cap_alphabetic]">{labelChildren}</span>
        {trailingIcon ? (
          <span className="inline-flex shrink-0 items-center justify-center">{trailingIcon}</span>
        ) : null}
        {hasShortcut ? (
          <KbdGroup
            keys={shortcut}
            size="sm"
            variant={variant === "primary" || variant === "destructive" ? "inverse" : "subtle"}
            aria-hidden="true"
            className="shrink-0"
          />
        ) : null}
      </>
    );

    return (
      <BaseButton
        ref={ref}
        disabled={disabled || innerLoading}
        focusableWhenDisabled={innerLoading}
        aria-busy={innerLoading || undefined}
        aria-keyshortcuts={resolvedAriaKeyShortcuts}
        data-slot="button"
        data-variant={variant}
        data-size={resolvedSize}
        data-block={block ? "" : undefined}
        data-active={held ? "" : undefined}
        data-loading={innerLoading ? "" : undefined}
        className={cn(
          buttonVariants({
            variant,
            size: resolvedSize,
            block,
            iconLeft: !isIconOnly && !!leadingIcon,
            iconRight: !isIconOnly && (!!trailingIcon || hasShortcut),
          }),
          capsuleClass,
          className
        )}
        {...rest}
      >
        {variant !== "link" ? (
          <span
            aria-hidden="true"
            data-slot="button-surface"
            className={buttonSurfaceVariants({ variant })}
          />
        ) : null}
        <span
          className={cn(
            "relative inline-flex items-center justify-center gap-[inherit]",
            !isIconOnly &&
              !leadingIcon &&
              innerLoading &&
              "transition-[width] duration-160 ease-pp-spring-moderate motion-reduce:transition-none"
          )}
        >
          {isIconOnly ? (
            <IconSwap swapped={innerLoading} from={children} to={loadingIcon} />
          ) : leadingIcon ? (
            <>
              <IconSwap
                swapped={innerLoading}
                from={leadingIcon}
                to={loadingIcon}
                className="shrink-0"
              />
              {labelContent}
            </>
          ) : innerLoading ? (
            <>
              <span className="inline-flex shrink-0 items-center justify-center">{loadingIcon}</span>
              {labelContent}
            </>
          ) : (
            labelContent
          )}
        </span>
      </BaseButton>
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };
