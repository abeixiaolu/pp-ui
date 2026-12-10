import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { forwardRef, type ReactNode } from "react";
import { useDensity } from "../../config/config-provider";
import { cn } from "../../lib/cn";
import { checkboxVariants, type CheckboxSlot } from "./theme";

export type CheckboxSize = "lg" | "md" | "sm";

export interface CheckboxProps extends Omit<BaseCheckbox.Root.Props, "className" | "children"> {
  /**
   * Label content rendered next to the checkbox.
   * @zh 复选框右侧渲染的标签内容。
   */
  children?: ReactNode;
  /**
   * Size preset of the checkbox. Follows `ConfigProvider` density when omitted.
   * @zh 复选框尺寸预设；未指定时自动跟随 `ConfigProvider` 的全局密度配置。
   * @default "md"
   */
  size?: CheckboxSize;
  /**
   * Additional CSS classes merged onto the root label element.
   * @zh 合并到根元素的自定义 CSS 类名。
   */
  className?: string;
  /**
   * Per-slot CSS class overrides.
   * @zh 各内部插槽的自定义 CSS 类名覆盖。
   */
  classNames?: Partial<Record<CheckboxSlot, string>>;
}

export const Checkbox = forwardRef<HTMLElement, CheckboxProps>(function Checkbox(
  { children, className, classNames, size, indeterminate, ...props },
  ref
) {
  const density = useDensity();
  const resolvedSize: CheckboxSize = size ?? (density === "compact" ? "sm" : "md");
  const styles = checkboxVariants({ size: resolvedSize });

  return (
    <label data-size={resolvedSize} className={cn(styles.root(), classNames?.root, className)}>
      <BaseCheckbox.Root
        ref={ref}
        indeterminate={indeterminate}
        data-slot="checkbox-control"
        data-size={resolvedSize}
        className={cn(styles.control(), classNames?.control)}
        {...props}
      >
        <BaseCheckbox.Indicator className={cn(styles.indicator(), classNames?.indicator)}>
          {indeterminate ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 12 12"
              fill="none"
              className="size-3 stroke-current stroke-2"
            >
              <path d="M2.5 6h7" strokeLinecap="round" />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 12 12"
              fill="none"
              className="size-3 stroke-current stroke-2"
            >
              <path d="M2.5 6.2 5 8.5 9.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      {children ? <span className={cn(styles.label(), classNames?.label)}>{children}</span> : null}
    </label>
  );
});

Checkbox.displayName = "Checkbox";

export interface CheckboxGroupProps extends Omit<BaseCheckboxGroup.Props, "className"> {
  /**
   * Additional CSS classes merged onto the group container.
   * @zh 合并到复选框组容器的自定义 CSS 类名。
   */
  className?: string;
}

export const CheckboxGroup = forwardRef<HTMLDivElement, CheckboxGroupProps>(function CheckboxGroup(
  { className, ...props },
  ref
) {
  const styles = checkboxVariants();
  return <BaseCheckboxGroup ref={ref} className={cn(styles.group(), className)} {...props} />;
});

CheckboxGroup.displayName = "CheckboxGroup";
