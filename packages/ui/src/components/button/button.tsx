"use client";

import { forwardRef, type ReactNode } from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { useDensity } from "../../config/config-provider";

const buttonVariants = cva(
  [
    "group relative isolate inline-flex items-center justify-center outline-none cursor-pointer select-none whitespace-nowrap font-medium",
    "transition-colors duration-80",
    "disabled:not-aria-busy:opacity-50 disabled:pointer-events-none",
    "focus-visible:ring-2 focus-visible:ring-[color:var(--pp-focus-ring,#6a35ff)] focus-visible:ring-offset-1",
  ],
  {
    variants: {
      variant: {
        primary: "text-on-primary",
        secondary:
          "[--btn-fg:var(--pp-text-main)] [--btn-border:var(--pp-border-main)] text-[color:var(--btn-fg)] hover:[--btn-fg:var(--pp-primary-hover)] hover:[--btn-border:var(--pp-primary-hover)] active:[--btn-fg:var(--pp-primary-active)] active:[--btn-border:var(--pp-primary-active)]",
        dashed:
          "[--btn-fg:var(--pp-text-main)] [--btn-border:var(--pp-border-main)] border border-dashed border-[color:var(--btn-border)] text-[color:var(--btn-fg)] hover:[--btn-fg:var(--pp-primary-hover)] hover:[--btn-border:var(--pp-primary-hover)] active:[--btn-fg:var(--pp-primary-active)] active:[--btn-border:var(--pp-primary-active)]",
        filled: "text-main",
        text: "text-main",
        link: "text-link hover:text-link-hover active:text-link-active",
        destructive: "text-on-primary",
      },
      size: {
        xl: "h-12 min-h-12 px-6 text-[length:var(--pp-fs-title,16px)] leading-[var(--pp-lh-title,22px)] gap-2 rounded-[12px] [&_svg]:size-4",
        lg: "h-10 min-h-10 px-6 text-[length:var(--pp-fs-subtitle,14px)] leading-[var(--pp-lh-subtitle,20px)] gap-2 rounded-[8px] [&_svg]:size-4",
        md: "h-[34px] min-h-[34px] px-5 text-[length:var(--pp-fs-subtitle,14px)] leading-[var(--pp-lh-subtitle,20px)] gap-2 rounded-[6px] [&_svg]:size-4",
        sm: "h-6 min-h-6 px-3 text-[length:var(--pp-fs-body-compact,12px)] leading-[var(--pp-lh-body-compact,18px)] gap-1 rounded-[4px] [&_svg]:size-3",
        "icon-xl": "h-12 w-12 min-h-12 p-0 rounded-[12px] [&_svg]:size-4",
        "icon-lg": "h-10 w-10 min-h-10 p-0 rounded-[8px] [&_svg]:size-4",
        "icon-md": "h-[34px] w-[34px] min-h-[34px] p-0 rounded-[6px] [&_svg]:size-4",
        "icon-sm": "h-6 w-6 min-h-6 p-0 rounded-[4px] [&_svg]:size-3",
      },
      iconLeft: { true: "" },
      iconRight: { true: "" },
    },
    compoundVariants: [
      { size: "sm", iconLeft: true, className: "pl-2" },
      { size: "md", iconLeft: true, className: "pl-3.5" },
      { size: "lg", iconLeft: true, className: "pl-4" },
      { size: "xl", iconLeft: true, className: "pl-4" },
      { size: "sm", iconRight: true, className: "pr-2" },
      { size: "md", iconRight: true, className: "pr-3.5" },
      { size: "lg", iconRight: true, className: "pr-4" },
      { size: "xl", iconRight: true, className: "pr-4" },
    ],
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>;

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
   * Shows a centered spinner while keeping button width stable and blocking clicks.
   * @zh 加载中状态：居中显示加载动画，保持按钮原始宽度避免抖动，并阻止重复点击。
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
}

const bgVariants: Record<ButtonVariant, string> = {
  primary:
    "[--btn-bg:var(--pp-primary)] group-hover:[--btn-bg:var(--pp-primary-hover)] group-active:[--btn-bg:var(--pp-primary-active)] bg-[var(--btn-bg)] shadow-[0_0_0_1px_var(--btn-bg)] group-active:shadow-[0_0_0_0px_var(--btn-bg)]",
  secondary:
    "bg-container shadow-[0_0_0_1px_var(--btn-border,var(--pp-border-main)),inset_0_0_0_0px_var(--btn-border,var(--pp-border-main))] group-active:shadow-[0_0_0_0px_var(--btn-border,var(--pp-border-main)),inset_0_0_0_1px_var(--btn-border,var(--pp-border-main))]",
  dashed:
    "[--btn-bg:var(--pp-fill-normal)] bg-[var(--btn-bg)] shadow-[0_0_0_1px_var(--btn-bg)] group-active:shadow-[0_0_0_0px_var(--btn-bg)]",
  filled:
    "[--btn-bg:var(--pp-fill-normal)] group-hover:[--btn-bg:var(--pp-fill-hover)] group-active:[--btn-bg:var(--pp-fill-active)] bg-[var(--btn-bg)] shadow-[0_0_0_1px_var(--btn-bg)] group-active:shadow-[0_0_0_0px_var(--btn-bg)]",
  text: "bg-transparent shadow-[0_0_0_1px_transparent] group-hover:bg-fill-hover group-hover:shadow-[0_0_0_1px_var(--pp-fill-hover)] group-active:bg-fill-active group-active:shadow-[0_0_0_0px_var(--pp-fill-active)]",
  link: "bg-transparent",
  destructive:
    "[--btn-bg:var(--pp-error)] group-hover:[--btn-bg:color-mix(in_oklab,var(--pp-error)_88%,black)] group-active:[--btn-bg:color-mix(in_oklab,var(--pp-error)_76%,black)] bg-[var(--btn-bg)] shadow-[0_0_0_1px_var(--btn-bg)] group-active:shadow-[0_0_0_0px_var(--btn-bg)]",
};

const loadingBgVariants: Record<ButtonVariant, string> = Object.fromEntries(
  (Object.entries(bgVariants) as [ButtonVariant, string][]).map(([variant, classes]) => [
    variant,
    classes
      .split(" ")
      .filter((c) => !c.startsWith("group-hover:") && !c.startsWith("group-active:"))
      .join(" "),
  ])
) as Record<ButtonVariant, string>;

const activeBgVariants: Record<ButtonVariant, string> = {
  primary:
    "[--btn-bg:var(--pp-primary-active)] bg-[var(--btn-bg)] shadow-[0_0_0_1px_var(--btn-bg)] group-active:shadow-[0_0_0_0px_var(--btn-bg)]",
  secondary:
    "bg-container shadow-[0_0_0_1px_var(--pp-primary-active),inset_0_0_0_0px_var(--pp-primary-active)] group-active:shadow-[0_0_0_0px_var(--pp-primary-active),inset_0_0_0_1px_var(--pp-primary-active)]",
  dashed:
    "[--btn-bg:var(--pp-fill-normal)] bg-[var(--btn-bg)] shadow-[0_0_0_1px_var(--btn-bg)] group-active:shadow-[0_0_0_0px_var(--btn-bg)]",
  filled:
    "[--btn-bg:var(--pp-fill-active)] bg-[var(--btn-bg)] shadow-[0_0_0_1px_var(--btn-bg)] group-active:shadow-[0_0_0_0px_var(--btn-bg)]",
  text: "bg-fill-active shadow-[0_0_0_1px_var(--pp-fill-active)] group-active:shadow-[0_0_0_0px_var(--pp-fill-active)]",
  link: "bg-transparent",
  destructive:
    "[--btn-bg:color-mix(in_oklab,var(--pp-error)_76%,black)] bg-[var(--btn-bg)] shadow-[0_0_0_1px_var(--btn-bg)] group-active:shadow-[0_0_0_0px_var(--btn-bg)]",
};

const heldOutlineClass =
  "[--btn-fg:var(--pp-primary-active)] [--btn-border:var(--pp-primary-active)]";

function ButtonSpinner({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <g className="origin-center [transform-box:fill-box] animate-[pp-spinner-turn_1s_cubic-bezier(0.65,0,0.35,1)_infinite] motion-reduce:[animation-duration:2s]">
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
      disabled,
      children,
      ...rest
    },
    ref
  ) => {
    const density = useDensity();
    const resolvedSize: ButtonSize = size ?? (density === "compact" ? "sm" : "md");
    const isIconOnly = resolvedSize.startsWith("icon");
    const iconSize = resolvedSize === "sm" || resolvedSize === "icon-sm" ? 12 : 16;

    const expanded = (rest as { "aria-expanded"?: boolean | "true" | "false" })["aria-expanded"];
    const haspopup = (rest as { "aria-haspopup"?: unknown })["aria-haspopup"];
    const held =
      active || (!!haspopup && haspopup !== "dialog" && (expanded === true || expanded === "true"));

    const bgClass = held
      ? activeBgVariants[variant]
      : loading
        ? loadingBgVariants[variant]
        : bgVariants[variant];

    return (
      <BaseButton
        ref={ref}
        disabled={disabled || loading}
        focusableWhenDisabled={loading}
        aria-busy={loading || undefined}
        data-variant={variant}
        data-size={resolvedSize}
        data-active={held ? "" : undefined}
        data-loading={loading ? "" : undefined}
        className={cn(
          buttonVariants({
            variant,
            size: resolvedSize,
            iconLeft: !isIconOnly && !!leadingIcon,
            iconRight: !isIconOnly && !!trailingIcon,
          }),
          held && (variant === "secondary" || variant === "dashed") && heldOutlineClass,
          className
        )}
        {...rest}
      >
        <span
          aria-hidden="true"
          className={cn(
            variant === "link"
              ? "absolute inset-0 rounded-[inherit]"
              : "absolute inset-px rounded-[inherit] transition-[box-shadow,background-color] [transition-duration:180ms,80ms] [transition-timing-function:cubic-bezier(0.23,1,0.32,1),ease] group-active:[transition-duration:80ms,80ms]",
            bgClass
          )}
        />
        <span className="relative inline-flex items-center justify-center gap-[inherit]">
          {loading ? (
            <>
              <span className="inline-flex items-center justify-center gap-[inherit] opacity-0">
                {!isIconOnly && leadingIcon}
                {children}
                {!isIconOnly && trailingIcon}
              </span>
              <span className="absolute inset-0 flex items-center justify-center">
                <ButtonSpinner size={iconSize} />
              </span>
            </>
          ) : isIconOnly ? (
            children
          ) : (
            <>
              {leadingIcon && (
                <span className="inline-flex shrink-0 items-center justify-center">
                  {leadingIcon}
                </span>
              )}
              <span>{children}</span>
              {trailingIcon && (
                <span className="inline-flex shrink-0 items-center justify-center">
                  {trailingIcon}
                </span>
              )}
            </>
          )}
        </span>
      </BaseButton>
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };
