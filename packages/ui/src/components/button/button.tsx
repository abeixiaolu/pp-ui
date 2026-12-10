import { forwardRef, type ReactNode } from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { cn } from "../../lib/cn";
import { useDensity, useShape } from "../../config/config-provider";
import { getShapeRoles } from "../../lib/shape";
import { IconSwap } from "../icon-swap";
import { KbdGroup, formatShortcutKeys } from "../kbd";
import { buttonSurfaceVariants, buttonVariants, type ButtonVariants } from "./theme";

export type ButtonVariant = NonNullable<ButtonVariants["variant"]>;

export type ButtonSize = "xl" | "lg" | "md" | "sm" | "icon-xl" | "icon-lg" | "icon-md" | "icon-sm";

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
   * @zh 加载中：在前置图标位置显示加载图标，并阻止重复点击。
   * @default false
   */
  loading?: boolean;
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
    const hasShortcut = !isIconOnly && shortcut != null && shortcut.length > 0;
    const resolvedAriaKeyShortcuts =
      ariaKeyShortcuts ??
      (shortcut != null && shortcut.length > 0 ? formatAriaKeyShortcuts(shortcut) : undefined);
    const capsuleClass = shape === "pill" ? getShapeRoles(shape).capsuleClass : undefined;

    const expanded = (rest as { "aria-expanded"?: boolean | "true" | "false" })["aria-expanded"];
    const haspopup = (rest as { "aria-haspopup"?: unknown })["aria-haspopup"];
    const held =
      active || (!!haspopup && haspopup !== "dialog" && (expanded === true || expanded === "true"));

    const labelContent = (
      <>
        <span className="[text-box:trim-both_cap_alphabetic]">{children}</span>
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
        disabled={disabled || loading}
        focusableWhenDisabled={loading}
        aria-busy={loading || undefined}
        aria-keyshortcuts={resolvedAriaKeyShortcuts}
        data-slot="button"
        data-variant={variant}
        data-size={resolvedSize}
        data-active={held ? "" : undefined}
        data-loading={loading ? "" : undefined}
        className={cn(
          buttonVariants({
            variant,
            size: resolvedSize,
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
            !isIconOnly && !leadingIcon && loading && "transition-[width] duration-160 ease-pp-spring-moderate motion-reduce:transition-none"
          )}
        >
          {isIconOnly ? (
            <IconSwap swapped={loading} from={children} to={<ButtonSpinner size={spinnerSize} />} />
          ) : leadingIcon ? (
            <>
              <IconSwap
                swapped={loading}
                from={leadingIcon}
                to={<ButtonSpinner size={spinnerSize} />}
                className="shrink-0"
              />
              {labelContent}
            </>
          ) : loading ? (
            <>
              <span className="inline-flex shrink-0 items-center justify-center">
                <ButtonSpinner size={spinnerSize} />
              </span>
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
