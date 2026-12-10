import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { useDensity, useShape, type ComponentDensity } from "../../config/config-provider";
import { cn } from "../../lib/cn";
import { getShapeRoles } from "../../lib/shape";
import { badgeDotVariants, badgeVariants, type BadgeVariants } from "./theme";

export type BadgeVariant = NonNullable<BadgeVariants["variant"]>;

export type BadgeTone = NonNullable<BadgeVariants["tone"]>;

export type BadgeSize = NonNullable<BadgeVariants["size"]>;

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
