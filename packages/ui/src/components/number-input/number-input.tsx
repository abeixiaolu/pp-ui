import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { forwardRef, type ReactNode } from "react";
import { useDensity, useLocale } from "../../config/config-provider";
import { cn } from "../../lib/cn";
import { numberInputVariants, type NumberInputSlot } from "./theme";

export type NumberInputSize = "lg" | "md" | "sm";

export type NumberInputVariant = "outline" | "filled" | "borderless";

export interface NumberInputProps extends Omit<
  BaseNumberField.Root.Props,
  "className" | "format" | "prefix"
> {
  /**
   * Currency or unit prefix rendered before the input.
   * @zh 渲染在输入框左侧的货币或单位前缀。
   */
  prefix?: ReactNode;
  /**
   * Unit suffix rendered after the input.
   * @zh 渲染在输入框右侧的单位后缀。
   */
  suffix?: ReactNode;
  /**
   * Placeholder text for the numeric input.
   * @zh 数字输入框的占位提示文本。
   */
  placeholder?: string;
  /**
   * Accessible label when no external label is associated.
   * @zh 未关联外部标签时的无障碍名称。
   */
  "aria-label"?: string;
  /**
   * Decimal precision (sets minimum and maximum fraction digits).
   * @zh 小数精度（同时设置最小与最大小数位数）。
   */
  precision?: number;
  /**
   * Whether to show thousand separators.
   * @zh 是否显示千分位分隔符。
   * @default true
   */
  thousandSeparator?: boolean;
  /**
   * Whether to show increment/decrement stepper buttons.
   * @zh 是否显示增减步进按钮。
   * @default true
   */
  showControls?: boolean;
  /**
   * Height and padding preset. Follows `ConfigProvider` density when omitted.
   * @zh 输入框尺寸与内边距预设；未指定时自动跟随 `ConfigProvider` 的全局密度配置。
   * @default "md"
   */
  size?: NumberInputSize;
  /**
   * Visual surface style of the input container.
   * @zh 输入框的视觉变体（描边、填充或无边框）。
   * @default "outline"
   */
  variant?: NumberInputVariant;
  /**
   * Additional CSS classes merged onto the root element.
   * @zh 合并到根元素的自定义 CSS 类名。
   */
  className?: string;
  /**
   * Per-slot CSS class overrides.
   * @zh 各内部插槽的自定义 CSS 类名覆盖。
   */
  classNames?: Partial<Record<NumberInputSlot, string>>;
}

export const NumberInput = forwardRef<HTMLDivElement, NumberInputProps>(function NumberInput(
  {
    prefix,
    suffix,
    placeholder,
    "aria-label": ariaLabel,
    precision,
    thousandSeparator = true,
    showControls = true,
    size,
    variant = "outline",
    className,
    classNames,
    ...props
  },
  ref
) {
  const density = useDensity();
  const locale = useLocale();
  const resolvedSize: NumberInputSize = size ?? (density === "compact" ? "sm" : "md");
  const styles = numberInputVariants({ size: resolvedSize, variant });
  const formatOptions: Intl.NumberFormatOptions = {
    useGrouping: thousandSeparator,
    ...(precision !== undefined
      ? { minimumFractionDigits: precision, maximumFractionDigits: precision }
      : {}),
  };

  return (
    <BaseNumberField.Root
      ref={ref}
      format={formatOptions}
      data-size={resolvedSize}
      data-variant={variant}
      className={cn(styles.root(), classNames?.root, className)}
      {...props}
    >
      <BaseNumberField.Group
        data-size={resolvedSize}
        data-variant={variant}
        className={cn(styles.group(), classNames?.group)}
      >
        {prefix ? <span className={cn(styles.prefix(), classNames?.prefix)}>{prefix}</span> : null}
        <BaseNumberField.Input
          aria-label={ariaLabel}
          placeholder={placeholder}
          className={cn(styles.input(), classNames?.input)}
        />
        {suffix ? <span className={cn(styles.suffix(), classNames?.suffix)}>{suffix}</span> : null}
        {showControls ? (
          <div className={cn(styles.controls(), classNames?.controls)}>
            <BaseNumberField.Increment
              aria-label={locale.numberInput.increment}
              className={cn(styles.step(), classNames?.step)}
            >
              <svg aria-hidden="true" viewBox="0 0 12 12" fill="none" className="size-2.5">
                <path
                  d="M3 7.5 6 4.5l3 3"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </BaseNumberField.Increment>
            <BaseNumberField.Decrement
              aria-label={locale.numberInput.decrement}
              className={cn(styles.step(), classNames?.step)}
            >
              <svg aria-hidden="true" viewBox="0 0 12 12" fill="none" className="size-2.5">
                <path
                  d="M3 4.5 6 7.5l3-3"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </BaseNumberField.Decrement>
          </div>
        ) : null}
      </BaseNumberField.Group>
    </BaseNumberField.Root>
  );
});

NumberInput.displayName = "NumberInput";
