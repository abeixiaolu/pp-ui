import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { useDensity, useShape, type ComponentDensity } from "../../config/config-provider";
import { cn } from "../../lib/cn";
import { getShapeRoles } from "../../lib/shape";

const badgeVariants = cva(
  "inline-flex shrink-0 items-center justify-center font-medium whitespace-nowrap select-none align-middle tabular-nums",
  {
    variants: {
      variant: {
        subtle: "",
        solid: "",
        outline: "border border-solid bg-transparent",
        dot: "bg-fill-normal text-main",
      },
      tone: {
        neutral: "",
        primary: "",
        success: "",
        warning: "",
        error: "",
        info: "",
      },
      size: {
        sm: "h-5 px-2 text-pp-body-compact gap-1 [&_svg]:size-3",
        md: "h-6 px-2.5 text-pp-sm gap-1.5 [&_svg]:size-3.5",
      },
    },
    compoundVariants: [
      { variant: "subtle", tone: "neutral", className: "bg-fill-normal text-normal" },
      { variant: "subtle", tone: "primary", className: "bg-primary-bg text-primary" },
      { variant: "subtle", tone: "success", className: "bg-success-bg text-success" },
      { variant: "subtle", tone: "warning", className: "bg-warning-bg text-warning" },
      { variant: "subtle", tone: "error", className: "bg-error-bg text-error" },
      { variant: "subtle", tone: "info", className: "bg-info-bg text-info" },
      { variant: "solid", tone: "neutral", className: "bg-main text-inverse" },
      { variant: "solid", tone: "primary", className: "bg-primary text-on-primary" },
      { variant: "solid", tone: "success", className: "bg-success text-on-primary" },
      { variant: "solid", tone: "warning", className: "bg-warning text-on-primary" },
      { variant: "solid", tone: "error", className: "bg-error text-on-primary" },
      { variant: "solid", tone: "info", className: "bg-info text-on-primary" },
      { variant: "outline", tone: "neutral", className: "border-edge-normal text-normal" },
      { variant: "outline", tone: "primary", className: "border-primary/40 text-primary" },
      { variant: "outline", tone: "success", className: "border-success/40 text-success" },
      { variant: "outline", tone: "warning", className: "border-warning/40 text-warning" },
      { variant: "outline", tone: "error", className: "border-error/40 text-error" },
      { variant: "outline", tone: "info", className: "border-info/40 text-info" },
    ],
    defaultVariants: {
      variant: "subtle",
      tone: "neutral",
      size: "sm",
    },
  }
);

const badgeDotVariants = cva("size-1.5 shrink-0 rounded-full", {
  variants: {
    tone: {
      neutral: "bg-assist",
      primary: "bg-primary",
      success: "bg-success",
      warning: "bg-warning",
      error: "bg-error",
      info: "bg-info",
    },
  },
  defaultVariants: {
    tone: "neutral",
  },
});

export type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

export type BadgeTone = NonNullable<VariantProps<typeof badgeVariants>["tone"]>;

export type BadgeSize = NonNullable<VariantProps<typeof badgeVariants>["size"]>;

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * Visual style preset of the badge.
   * @zh 徽标的视觉变体预设。
   * @default "subtle"
   */
  variant?: BadgeVariant;
  /**
   * Semantic color tone of the badge.
   * @zh 徽标的语义色调。
   * @default "neutral"
   */
  tone?: BadgeTone;
  /**
   * Height and horizontal padding preset. Follows `ConfigProvider` density when omitted.
   * @zh 徽标尺寸与内边距预设；未指定时自动跟随 `ConfigProvider` 的全局密度配置。
   * @default "sm"
   */
  size?: BadgeSize;
  /**
   * Optional leading icon rendered before the badge label.
   * @zh 展示在徽标文案前的可选前置图标。
   */
  icon?: ReactNode;
}

function resolveBadgeSize(size: BadgeSize | undefined, density: ComponentDensity): BadgeSize {
  if (size) return size;
  if (density === "compact") return "sm";
  return "sm";
}

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "subtle", tone = "neutral", size, icon, children, ...rest }, ref) => {
    const density = useDensity();
    const shape = useShape();
    const resolvedSize = resolveBadgeSize(size, density);

    return (
      <span
        ref={ref}
        data-slot="badge"
        data-variant={variant}
        data-tone={tone}
        data-size={resolvedSize}
        className={cn(
          badgeVariants({ variant, tone, size: resolvedSize }),
          getShapeRoles(shape).capsuleClass,
          className
        )}
        {...rest}
      >
        {variant === "dot" ? (
          <span data-slot="badge-dot" aria-hidden="true" className={badgeDotVariants({ tone })} />
        ) : null}
        {icon !== undefined && icon !== null ? (
          <span
            data-slot="badge-icon"
            aria-hidden="true"
            className="inline-flex shrink-0 items-center"
          >
            {icon}
          </span>
        ) : null}
        {children}
      </span>
    );
  }
);

Badge.displayName = "Badge";

export { Badge, badgeVariants };
