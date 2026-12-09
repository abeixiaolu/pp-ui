"use client";

import { forwardRef, type ReactNode } from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { useDensity } from "../../config/config-provider";

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center outline-none cursor-pointer select-none whitespace-nowrap font-normal",
    "transition-colors duration-100 ease-pp-standard",
    "disabled:pointer-events-none",
    "focus-visible:ring-2 focus-visible:ring-[color:var(--pp-focus-ring,#6a35ff)] focus-visible:ring-offset-2 focus-visible:ring-offset-container",
  ],
  {
    variants: {
      variant: {
        primary: "",
        secondary: "",
        dashed: "",
        filled: "",
        text: "",
        link: "",
        destructive: "",
      },
      size: {
        xl: "h-12 min-h-12 px-6 text-[16px] leading-6 gap-2 rounded-pp-lg [&_svg]:size-4",
        lg: "h-10 min-h-10 px-6 text-[14px] leading-[22px] gap-2 rounded-pp-md [&_svg]:size-4",
        md: "h-[34px] min-h-[34px] px-6 text-[14px] leading-[22px] gap-2 rounded-pp-sm [&_svg]:size-4",
        sm: "h-6 min-h-6 px-3 text-[12px] leading-5 gap-1 rounded-pp-xs [&_svg]:size-3",
        "icon-xl": "size-12 min-h-12 p-0 rounded-pp-lg [&_svg]:size-4",
        "icon-lg": "size-10 min-h-10 p-0 rounded-pp-md [&_svg]:size-4",
        "icon-md": "size-[34px] min-h-[34px] p-0 rounded-pp-sm [&_svg]:size-4",
        "icon-sm": "size-6 min-h-6 p-0 rounded-pp-xs [&_svg]:size-3",
      },
      iconLeft: { true: "", false: "" },
      iconRight: { true: "", false: "" },
    },
    compoundVariants: [
      { size: "sm", iconLeft: true, className: "pl-2.5" },
      { size: "md", iconLeft: true, className: "pl-5" },
      { size: "lg", iconLeft: true, className: "pl-5" },
      { size: "xl", iconLeft: true, className: "pl-5" },
      { size: "sm", iconRight: true, className: "pr-2.5" },
      { size: "md", iconRight: true, className: "pr-5" },
      { size: "lg", iconRight: true, className: "pr-5" },
      { size: "xl", iconRight: true, className: "pr-5" },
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
   * Shows a spinner before the label and blocks clicks.
   * @zh 加载中：在文案前显示加载图标，并阻止重复点击。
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

/** 静止态含 Hover / Pressed；`held` 为外部强制按下。禁用色单独叠加，加载中（aria-busy）不套用。 */
const idleStyles: Record<ButtonVariant, string> = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-active",
  secondary:
    "border border-solid border-edge bg-container text-main hover:border-primary-hover hover:text-primary-hover active:border-primary-active active:text-primary-active",
  dashed:
    "border border-dashed border-edge bg-fill-normal text-main hover:border-primary-hover hover:text-primary-hover active:border-primary-active active:text-primary-active",
  filled: "bg-fill-normal text-main hover:bg-fill-hover active:bg-fill-active",
  text: "bg-transparent text-main hover:bg-fill-hover active:bg-fill-active aria-busy:text-primary",
  link: "bg-transparent text-primary hover:text-primary-hover active:text-primary-active",
  destructive:
    "bg-error text-on-primary hover:bg-[color-mix(in_oklab,var(--pp-error)_88%,black)] active:bg-[color-mix(in_oklab,var(--pp-error)_76%,black)]",
};

const heldStyles: Record<ButtonVariant, string> = {
  primary: "bg-primary-active text-on-primary",
  secondary: "border border-solid border-primary-active bg-container text-primary-active",
  dashed: "border border-dashed border-primary-active bg-fill-normal text-primary-active",
  filled: "bg-fill-active text-main",
  text: "bg-fill-active text-main",
  link: "bg-transparent text-primary-active",
  destructive: "bg-[color-mix(in_oklab,var(--pp-error)_76%,black)] text-on-primary",
};

const disabledStyles: Record<ButtonVariant, string> = {
  primary: "disabled:not-aria-busy:bg-primary-bg",
  secondary:
    "disabled:not-aria-busy:border-edge-normal disabled:not-aria-busy:bg-fill-normal disabled:not-aria-busy:text-disable",
  dashed: "disabled:not-aria-busy:border-edge-normal disabled:not-aria-busy:text-disable",
  filled: "disabled:not-aria-busy:text-disable",
  text: "disabled:not-aria-busy:text-disable",
  link: "disabled:not-aria-busy:text-disable",
  destructive: "disabled:not-aria-busy:bg-error-bg",
};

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
            iconLeft: !isIconOnly && (loading || !!leadingIcon),
            iconRight: !isIconOnly && !!trailingIcon,
          }),
          held ? heldStyles[variant] : idleStyles[variant],
          disabledStyles[variant],
          className
        )}
        {...rest}
      >
        {loading ? <ButtonSpinner size={iconSize} /> : null}
        {isIconOnly ? (
          loading ? null : (
            children
          )
        ) : (
          <>
            {!loading && leadingIcon ? (
              <span className="inline-flex shrink-0 items-center justify-center">
                {leadingIcon}
              </span>
            ) : null}
            {children}
            {trailingIcon ? (
              <span className="inline-flex shrink-0 items-center justify-center">
                {trailingIcon}
              </span>
            ) : null}
          </>
        )}
      </BaseButton>
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };
