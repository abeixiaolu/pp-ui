import { forwardRef } from "react";
import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import type { SwitchRootProps } from "@base-ui/react/switch";
import { useDensity } from "../../config/config-provider";
import { cn } from "../../lib/cn";
import { switchVariants, thumbVariants } from "./theme";

export type SwitchSize = "md" | "sm";

export interface SwitchProps extends Omit<SwitchRootProps, "className"> {
  /**
   * Additional CSS classes merged onto the root element.
   * @zh 合并到开关根元素的自定义 CSS 类名。
   */
  className?: string;
  /**
   * Track size. Follows `ConfigProvider` density when omitted.
   * @zh 开关尺寸；未指定时自动跟随 `ConfigProvider` 的全局密度配置。
   * @default "md"
   */
  size?: SwitchSize;
}

const Switch = forwardRef<HTMLElement, SwitchProps>(
  ({ className, size, disabled, ...rest }, ref) => {
    const density = useDensity();
    const resolvedSize: SwitchSize = size ?? (density === "compact" ? "sm" : "md");

    return (
      <SwitchPrimitive.Root
        ref={ref}
        disabled={disabled}
        data-size={resolvedSize}
        className={cn(switchVariants({ size: resolvedSize }), className)}
        {...rest}
      >
        <SwitchPrimitive.Thumb className={thumbVariants({ size: resolvedSize })} />
      </SwitchPrimitive.Root>
    );
  }
);

Switch.displayName = "Switch";

export { Switch, switchVariants };
