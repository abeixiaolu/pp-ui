import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import type { ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { numberInputVariants, type NumberInputSlot, type NumberInputVariants } from "./theme";

export interface NumberInputProps
  extends Omit<BaseNumberField.Root.Props, "className" | "format" | "prefix">, NumberInputVariants {
  /** Currency or unit prefix rendered before the input. */
  prefix?: ReactNode;
  /** Unit suffix rendered after the input. */
  suffix?: ReactNode;
  /** Placeholder text for the numeric input. */
  placeholder?: string;
  /** Accessible label when no external label is associated. */
  "aria-label"?: string;
  /** Decimal precision (sets minimum and maximum fraction digits). */
  precision?: number;
  /** Whether to show thousand separators (default true). */
  thousandSeparator?: boolean;
  /** Whether to show increment/decrement stepper buttons. */
  showControls?: boolean;
  /** Additional class name for the root element. */
  className?: string;
  /** Per-slot class name overrides. */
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
    className,
    classNames,
    ...props
  },
  ref
) {
  const styles = numberInputVariants({ size });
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
      className={cn(styles.root(), classNames?.root, className)}
      {...props}
    >
      <BaseNumberField.Group className={cn(styles.group(), classNames?.group)}>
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
              aria-label="Increase value"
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
              aria-label="Decrease value"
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
