import { forwardRef, useEffect, useRef, useState, type ReactNode } from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { useDensity, useShape, useTheme } from "../../config/config-provider";
import { isThemePreset } from "../../config/theme";
import { IconSlot } from "../../config/icon-context";
import { cn } from "../../lib/cn";
import type { VariantProps } from "../../lib/tv";
import { IconSwap } from "../icon-swap";
import { Tooltip } from "../tooltip";
import { button1Variants } from "./theme";

export type Button1Variant = NonNullable<VariantProps<typeof button1Variants>["variant"]>;
export type Button1Size = NonNullable<VariantProps<typeof button1Variants>["size"]>;
export interface Button1Props extends Omit<BaseButton.Props, "children" | "className"> {
  /**
   * Visible action label, also used for the overflow tooltip.
   * @zh 操作文案，截断时悬停或聚焦可查看完整文字。
   */
  children: string;
  /**
   * Visual hierarchy from the Button component set.
   * @zh 正式设计款式。
   * @default "primary"
   */
  variant?: Button1Variant;
  /**
   * Height preset. Compact density defaults to sm.
   * @zh 高度档位。普通密度默认 40px，紧凑密度默认 24px。
   * @default "lg"
   */
  size?: Button1Size;
  /**
   * Decorative icon preceding the label.
   * @zh 文案前的装饰图标，加载时由加载图标替换。
   */
  leadingIcon?: ReactNode;
  /**
   * Non-interactive content after the label, such as a status badge or keyboard hint.
   * @zh 文案后的非交互内容，可放状态标签或快捷键提示。
   */
  trailingContent?: ReactNode;
  /**
   * Display a spinner and suppress repeated activation.
   * @zh 显示加载图标并阻止重复触发。
   * @default false
   */
  loading?: boolean;
  /** Additional root classes. @zh 附加到按钮根节点的类名。 */
  className?: string;
}

export const Button1 = forwardRef<HTMLButtonElement, Button1Props>(function Button1(
  {
    children,
    variant = "primary",
    size,
    leadingIcon,
    trailingContent,
    loading = false,
    disabled,
    className,
    ...props
  },
  ref
) {
  const density = useDensity();
  const shape = useShape();
  const theme = useTheme();
  const resolvedSize = size ?? (density === "compact" ? "sm" : "lg");
  const iconSize = resolvedSize === "sm" ? 12 : 16;
  const label = useRef<HTMLSpanElement>(null);
  const [truncated, setTruncated] = useState(false);

  useEffect(() => {
    const node = label.current;
    if (!node) return;
    const measure = () => setTruncated(node.scrollWidth > node.clientWidth);
    measure();
    const observer =
      typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
    observer?.observe(node);
    document.fonts?.addEventListener("loadingdone", measure);
    return () => {
      observer?.disconnect();
      document.fonts?.removeEventListener("loadingdone", measure);
    };
  }, [children, resolvedSize, leadingIcon, loading]);

  const spinner = <IconSlot name="spinner" size={iconSize} aria-hidden="true" />;
  return (
    <Tooltip content={children} disabled={!truncated || disabled || loading}>
      <BaseButton
        {...props}
        ref={ref}
        disabled={disabled || loading}
        focusableWhenDisabled={loading || props.focusableWhenDisabled}
        aria-busy={loading || undefined}
        data-loading={loading ? "" : undefined}
        data-slot="button1"
        data-size={resolvedSize}
        data-variant={variant}
        className={cn(
          button1Variants({ variant, size: resolvedSize }),
          shape === "sharp" && "rounded-none",
          shape === "pill" && "rounded-full",
          (typeof theme !== "string" || !isThemePreset(theme)) &&
            "[--btn-hover:var(--pp-primary-hover)] [--btn-active:var(--pp-primary-active)]",
          className
        )}
      >
        {(leadingIcon || loading) && (
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex shrink-0 items-center justify-center [&_svg]:size-full",
              resolvedSize === "sm" ? "size-3" : "size-4"
            )}
          >
            {leadingIcon ? (
              <IconSwap
                className="size-full [&>[data-slot]]:size-full"
                swapped={loading}
                from={leadingIcon}
                to={spinner}
              />
            ) : (
              spinner
            )}
          </span>
        )}
        <span ref={label} data-slot="button1-label" className="min-w-0 truncate">
          {children}
        </span>
        {trailingContent && <span className="inline-flex shrink-0">{trailingContent}</span>}
      </BaseButton>
    </Tooltip>
  );
});
Button1.displayName = "Button1";
export { button1Variants };
