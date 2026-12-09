import { forwardRef, type ReactNode } from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { useDensity, useShape } from "../../config/config-provider";
import { getShapeRoles } from "../../lib/shape";
import { IconSwap } from "../icon-swap";
import { KbdGroup, formatShortcutKeys } from "../kbd";

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center outline-none cursor-pointer select-none whitespace-nowrap font-normal",
    "transition-[color,background-color,border-color,box-shadow] duration-100 ease-pp-standard",
    "disabled:pointer-events-none",
    "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-container",
  ],
  {
    variants: {
      variant: {
        primary: [
          "bg-primary text-on-primary not-data-active:hover:bg-primary-hover active:bg-primary-active data-active:bg-primary-active",
          "shadow-[inset_0_0_0_0px_transparent] active:shadow-[inset_0_0_0_1px_var(--pp-bg-container)] data-active:shadow-[inset_0_0_0_1px_var(--pp-bg-container)]",
          "disabled:not-aria-busy:bg-primary-bg disabled:not-aria-busy:shadow-none",
        ],
        secondary: [
          "border border-solid border-edge bg-container text-main",
          "not-data-active:hover:border-primary-hover not-data-active:hover:text-primary-hover",
          "active:border-primary-active active:text-primary-active data-active:border-primary-active data-active:text-primary-active",
          "shadow-[inset_0_0_0_0px_transparent] active:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--pp-primary-active)_22%,transparent)] data-active:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--pp-primary-active)_22%,transparent)]",
          "disabled:not-aria-busy:border-edge-normal disabled:not-aria-busy:bg-fill-normal disabled:not-aria-busy:text-disable disabled:not-aria-busy:shadow-none",
        ],
        dashed: [
          "border border-dashed border-edge bg-fill-normal text-main",
          "not-data-active:hover:border-primary-hover not-data-active:hover:text-primary-hover",
          "active:border-primary-active active:text-primary-active data-active:border-primary-active data-active:text-primary-active",
          "shadow-[inset_0_0_0_0px_transparent] active:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--pp-primary-active)_22%,transparent)] data-active:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--pp-primary-active)_22%,transparent)]",
          "disabled:not-aria-busy:border-edge-normal disabled:not-aria-busy:text-disable disabled:not-aria-busy:shadow-none",
        ],
        filled: [
          "bg-fill-normal text-main not-data-active:hover:bg-fill-hover active:bg-fill-active data-active:bg-fill-active",
          "shadow-[inset_0_0_0_0px_transparent] active:shadow-[inset_0_0_0_1px_var(--pp-bg-container)] data-active:shadow-[inset_0_0_0_1px_var(--pp-bg-container)]",
          "disabled:not-aria-busy:text-disable disabled:not-aria-busy:shadow-none",
        ],
        text: [
          "bg-transparent text-main not-data-active:hover:bg-fill-hover active:bg-fill-active data-active:bg-fill-active aria-busy:text-primary",
          "disabled:not-aria-busy:text-disable",
        ],
        ghost: [
          "bg-transparent text-assist not-data-active:hover:bg-fill-hover not-data-active:hover:text-main",
          "active:bg-fill-active active:text-main data-active:bg-fill-active data-active:text-main",
          "disabled:not-aria-busy:text-disable",
        ],
        link: [
          "bg-transparent text-primary not-data-active:hover:text-primary-hover active:text-primary-active data-active:text-primary-active",
          "disabled:not-aria-busy:text-disable",
        ],
        destructive: [
          "bg-error text-on-primary not-data-active:hover:bg-[color-mix(in_oklab,var(--pp-error)_88%,black)]",
          "active:bg-[color-mix(in_oklab,var(--pp-error)_76%,black)] data-active:bg-[color-mix(in_oklab,var(--pp-error)_76%,black)]",
          "shadow-[inset_0_0_0_0px_transparent] active:shadow-[inset_0_0_0_1px_var(--pp-bg-container)] data-active:shadow-[inset_0_0_0_1px_var(--pp-bg-container)]",
          "disabled:not-aria-busy:bg-error-bg disabled:not-aria-busy:shadow-none",
        ],
      },
      size: {
        xl: "h-12 min-h-12 px-6 text-pp-lg gap-2 rounded-pp-lg [&_svg]:size-4",
        lg: "h-10 min-h-10 px-6 text-pp-md gap-2 rounded-pp-md [&_svg]:size-4",
        md: "h-[34px] min-h-[34px] px-6 text-pp-md gap-2 rounded-pp-sm [&_svg]:size-4",
        sm: "h-6 min-h-6 px-3 text-pp-sm gap-1 rounded-pp-xs [&_svg]:size-3",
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
    const iconSize = resolvedSize === "sm" || resolvedSize === "icon-sm" ? 12 : 16;
    const resolvedAriaKeyShortcuts =
      ariaKeyShortcuts ?? (shortcut !== undefined ? formatAriaKeyShortcuts(shortcut) : undefined);
    const capsuleClass = shape === "pill" ? getShapeRoles(shape).capsuleClass : undefined;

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
            iconLeft: !isIconOnly && (loading || !!leadingIcon),
            iconRight: !isIconOnly && (!!trailingIcon || !!shortcut),
          }),
          capsuleClass,
          className
        )}
        {...rest}
      >
        {isIconOnly ? (
          <IconSwap swapped={loading} from={children} to={<ButtonSpinner size={iconSize} />} />
        ) : (
          <>
            {leadingIcon ? (
              <IconSwap
                swapped={loading}
                from={leadingIcon}
                to={<ButtonSpinner size={iconSize} />}
                className="shrink-0"
              />
            ) : loading ? (
              <ButtonSpinner size={iconSize} />
            ) : null}
            {children}
            {trailingIcon ? (
              <span className="inline-flex shrink-0 items-center justify-center">
                {trailingIcon}
              </span>
            ) : null}
            {shortcut ? (
              <KbdGroup
                keys={shortcut}
                size="sm"
                variant={variant === "primary" || variant === "destructive" ? "inverse" : "subtle"}
                aria-hidden="true"
                className="shrink-0"
              />
            ) : null}
          </>
        )}
      </BaseButton>
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };
