"use client";

import {
  Children,
  Fragment,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { motion, useReducedMotion } from "../../lib/motion";
import { cn } from "../../lib/cn";
import { spring } from "../../lib/springs";
import { IconSwap } from "../../primitives/icon-swap";
import { Spinner } from "../spinner";
import { useConfig } from "../config-provider";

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

const buttonVariants = cva(
  "focus-visible:border-focus focus-visible:ring-primary/50 aria-invalid:ring-error/20 dark:aria-invalid:ring-error/40 aria-invalid:border-error dark:aria-invalid:border-error/50 rounded-control border bg-clip-padding text-sm font-normal focus-visible:ring-3 aria-invalid:ring-3 [&_svg:not([class*='size-'])]:size-4 group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap transition-[color,background-color,border-color,box-shadow,opacity] outline-none select-none disabled:cursor-not-allowed disabled:text-tertiary aria-disabled:cursor-not-allowed aria-disabled:text-tertiary [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-active disabled:border-subtle disabled:bg-fill-quaternary aria-disabled:border-subtle aria-disabled:bg-fill-quaternary",
        outline:
          "border-subtle bg-transparent text-default hover:border-primary-hover hover:bg-fill-tertiary hover:text-primary-hover active:border-primary-active active:bg-fill-primary active:text-primary-active disabled:border-subtle disabled:bg-fill-quaternary aria-disabled:border-subtle aria-disabled:bg-fill-quaternary",
        secondary:
          "border-transparent bg-fill-tertiary text-default hover:bg-fill-secondary active:bg-fill-primary disabled:border-subtle disabled:bg-fill-quaternary aria-disabled:border-subtle aria-disabled:bg-fill-quaternary",
        ghost:
          "border-transparent text-default hover:bg-fill-tertiary active:bg-fill-primary disabled:bg-transparent aria-disabled:bg-transparent",
        error:
          "border-transparent bg-error-bg text-error hover:bg-[color-mix(in_oklab,var(--color-error-bg),var(--color-error)_10%)] active:bg-[color-mix(in_oklab,var(--color-error-bg),var(--color-error)_18%)] focus-visible:ring-error/20 dark:focus-visible:ring-error/40 focus-visible:border-error/40 disabled:border-subtle disabled:bg-fill-quaternary aria-disabled:border-subtle aria-disabled:bg-fill-quaternary",
        link: "border-transparent text-primary hover:text-primary-hover active:text-primary-active",
      },
      size: {
        lg: "h-control-lg gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        md: "h-control-md gap-1.5 px-2.5 in-data-[slot=button-group]:rounded-control has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        sm: "h-control-sm gap-1 px-2.5 in-data-[slot=button-group]:rounded-control has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5",
      },
      iconOnly: {
        true: "px-0",
        false: "",
      },
      block: {
        true: "w-full",
        false: "",
      },
    },
    compoundVariants: [
      { iconOnly: true, size: "lg", class: "size-control-lg" },
      { iconOnly: true, size: "md", class: "size-control-md" },
      { iconOnly: true, size: "sm", class: "size-control-sm" },
    ],
    defaultVariants: {
      variant: "default",
      size: "md",
      iconOnly: false,
      block: false,
    },
  }
);

type ButtonSize = "lg" | "md" | "sm";
type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>;

export interface ButtonProps extends Omit<ButtonPrimitive.Props, "className"> {
  /**
   * Additional CSS classes merged onto the root element.
   * @zh 合并到按钮根元素的自定义 CSS 类名。
   */
  className?: string;
  /**
   * Visual hierarchy. Keeps the six existing styles: default, outline, secondary, ghost, error, link.
   * @zh 视觉层级。保留现有 6 档：default、outline、secondary、ghost、error、link。
   * @default "default"
   */
  variant?: ButtonVariant;
  /**
   * Control height. `lg` 40px, `md` 34px, `sm` 24px. Icon-only buttons use the same three heights and become square.
   * @zh 控件高度。`lg` 40px、`md` 34px、`sm` 24px。纯图标按钮使用同一套高度，并呈正方形。
   * @default "md"
   */
  size?: ButtonSize;
  /**
   * Shows a spinner in the leading-icon position and prevents the action from firing again.
   * @zh 加载中。在前置图标位置显示 spinner，并阻止再次触发。
   * @default false
   */
  loading?: boolean;
  /**
   * Stretches the button to the width of its container.
   * @zh 撑满容器宽度，用于表单底部或窄栏里的主按钮。默认仍是内容宽度。
   * @default false
   */
  block?: boolean;
  /**
   * Disables the button. Same as `loading`, the action will not fire.
   * @zh 禁用按钮。与 `loading` 一样不会触发操作。
   * @default false
   */
  disabled?: boolean;
  /**
   * When `false`, the root is not a native `<button>` (e.g. rendered as a link).
   * @zh 为 `false` 时根节点不是原生 `<button>`（例如渲染为链接）。
   * @default true
   */
  nativeButton?: boolean;
  /**
   * Replace the default button element. Use with `nativeButton={false}` for links: `render={<a href="..." />}`.
   * @zh 替换默认的 button 元素。跳转时配合 `nativeButton={false}`：`render={<a href="..." />}`。
   */
  render?: ButtonPrimitive.Props["render"];
  /**
   * Button content. Use `data-icon="inline-start"` / `"inline-end"` on icon nodes for leading/trailing placement.
   * @zh 按钮内容。图标节点用 `data-icon="inline-start"` / `"inline-end"` 标记前置/后置。
   */
  children?: ReactNode;
}

const TEXT_TAGS = new Set(["span", "div", "p", "strong", "em", "b", "i", "label", "small"]);

function classNameOf(node: ReactElement): string {
  const value = (node.props as { className?: unknown }).className;
  return typeof value === "string" ? value : "";
}

function isSrOnly(node: ReactNode): boolean {
  return isValidElement(node) && /(^|\s)sr-only(\s|$)/.test(classNameOf(node));
}

function iconPlacement(node: ReactNode): "start" | "end" | undefined {
  if (!isValidElement(node)) return undefined;
  const value = (node.props as { "data-icon"?: unknown })["data-icon"];
  if (value === "inline-start") return "start";
  if (value === "inline-end") return "end";
  return undefined;
}

function flattenChildren(children: ReactNode): ReactNode[] {
  const result: ReactNode[] = [];
  Children.forEach(children, (child) => {
    if (isValidElement(child) && child.type === Fragment) {
      result.push(...flattenChildren((child.props as { children?: ReactNode }).children));
      return;
    }
    if (child == null || typeof child === "boolean") return;
    if (typeof child === "string" && child.trim() === "") return;
    result.push(child);
  });
  return result;
}

function isTextNode(node: ReactNode): boolean {
  return typeof node === "string" || typeof node === "number";
}

function isTextContainer(node: ReactNode): boolean {
  return isValidElement(node) && typeof node.type === "string" && TEXT_TAGS.has(node.type);
}

function stripLinkNavigation(render: ButtonPrimitive.Props["render"]) {
  if (!isValidElement(render)) return render;
  const props = render.props as { href?: unknown; to?: unknown };
  if (props.href == null && props.to == null) return render;
  return cloneElement(render as ReactElement<Record<string, unknown>>, {
    href: undefined,
    to: undefined,
  });
}

function iconBoxClass(size: ButtonSize) {
  // 固定盒隔离 animate-spin 放大的 AABB，避免把布局撑偏
  return size === "sm" ? "size-3.5" : "size-4";
}

function ButtonSpinner({ size }: { size: ButtonSize }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-visible",
        iconBoxClass(size)
      )}
    >
      <Spinner
        aria-hidden="true"
        role="presentation"
        aria-label={undefined}
        className={cn("origin-center", iconBoxClass(size))}
      />
    </span>
  );
}

function LeadingSlot({
  loading,
  mode,
  size,
  icon,
  spaced,
}: {
  loading: boolean;
  mode: "swap" | "insert";
  size: ButtonSize;
  icon?: ReactNode;
  /** swap 模式下为前置图标与文字补间距；insert 的间距放在展开槽内，收起时不占位 */
  spaced?: boolean;
}) {
  const gap = size === "sm" ? "pe-1" : "pe-1.5";
  const box = iconBoxClass(size);

  const reduceMotion = useReducedMotion() ?? false;
  const insertTransition = reduceMotion ? { duration: 0 } : spring.fast;

  if (mode === "swap") {
    return (
      <span className={cn("inline-flex shrink-0 items-center", spaced && gap)}>
        <IconSwap
          active={loading}
          className={cn("shrink-0", box)}
          a={
            <span className={cn("inline-flex items-center justify-center [&_svg]:size-full", box)}>
              {icon}
            </span>
          }
          b={<ButtonSpinner size={size} />}
        />
      </span>
    );
  }

  const boxH = size === "sm" ? "h-3.5" : "h-4";

  return (
    <motion.span
      aria-hidden="true"
      className={cn("grid items-center", boxH)}
      initial={false}
      animate={{ gridTemplateColumns: loading ? "1fr" : "0fr" }}
      transition={insertTransition}
    >
      <span className={cn("flex min-w-0 items-center overflow-hidden", boxH)}>
        <span className={cn("inline-flex items-center", gap)} data-slot="button-spinner">
          <ButtonSpinner size={size} />
        </span>
      </span>
    </motion.span>
  );
}

function Button({
  className,
  variant = "default",
  size: sizeProp,
  loading = false,
  block = false,
  disabled: disabledProp,
  focusableWhenDisabled,
  render,
  children,
  onKeyDown,
  ...props
}: ButtonProps) {
  const { size: configSize, disabled: configDisabled } = useConfig();
  const size: ButtonSize = sizeProp ?? configSize;
  const disabled = disabledProp ?? configDisabled;
  const nodes = flattenChildren(children);
  const visual = nodes.filter((node) => !isSrOnly(node));
  const hasText = visual.some((node) => isTextNode(node) || isTextContainer(node));
  const iconOnly =
    visual.length > 0 &&
    !hasText &&
    visual.every((node) => isValidElement(node) && !isTextContainer(node));

  const inactive = Boolean(disabled || loading);

  const explicitStart = visual.filter((node) => iconPlacement(node) === "start");
  const explicitEnd = new Set(visual.filter((node) => iconPlacement(node) === "end"));

  let leading: ReactNode[] = explicitStart;
  if (!iconOnly && leading.length === 0 && hasText) {
    const firstTextIndex = visual.findIndex((node) => isTextNode(node) || isTextContainer(node));
    leading = visual
      .slice(0, firstTextIndex)
      .filter((node) => isValidElement(node) && !explicitEnd.has(node));
  }

  const leadingSet = new Set(leading);
  const content = nodes.filter((node) => !leadingSet.has(node));

  const leadingMode: "swap" | "insert" = iconOnly || leading.length > 0 ? "swap" : "insert";
  const leadingIcon = iconOnly ? visual : leading;

  const resolvedRender = inactive ? stripLinkNavigation(render) : render;
  const contentGap = size === "sm" ? "gap-1" : "gap-1.5";
  // 默认 motion.button：过滤 Trigger 注入的 onDrag*/onAnimation*，避免与 Motion 冲突
  const rootRender: ButtonPrimitive.Props["render"] =
    resolvedRender ??
    ((buttonProps) => (
      <motion.button
        {...omitMotionProps(buttonProps)}
        whileTap={inactive ? undefined : { scale: 0.98 }}
        transition={spring.fast}
      />
    ));

  return (
    <ButtonPrimitive
      data-slot="button"
      data-size={size}
      data-loading={loading ? "" : undefined}
      aria-busy={loading || undefined}
      disabled={inactive}
      focusableWhenDisabled={focusableWhenDisabled ?? loading}
      render={rootRender}
      className={cn(
        buttonVariants({
          variant,
          size,
          iconOnly,
          block,
        }),
        className
      )}
      onKeyDown={(event) => {
        if (inactive && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
        }
        onKeyDown?.(event);
      }}
      {...(resolvedRender ? props : omitMotionProps(props))}
    >
      <span
        className={cn(
          "inline-flex items-center justify-center leading-none",
          iconOnly && "size-full"
        )}
      >
        <LeadingSlot
          loading={loading}
          mode={leadingMode}
          size={size}
          spaced={!iconOnly && leadingMode === "swap"}
          icon={iconOnly ? <>{leadingIcon}</> : leading.length > 0 ? <>{leading}</> : null}
        />
        {iconOnly ? (
          nodes.filter((node) => isSrOnly(node))
        ) : (
          <span className={cn("inline-flex items-center justify-center leading-none", contentGap)}>
            {content}
          </span>
        )}
      </span>
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants };
