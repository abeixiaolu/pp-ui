"use client";

import * as React from "react";
import { cva } from "class-variance-authority";

import { cn } from "../../lib/cn";
import { useConfig } from "../config-provider";
import type { InputSize, InputVariant } from "../input";

/** Shape of the control. Not a semantic hierarchy like Button's variant. */
export type TextareaVariant = InputVariant;

const textareaVariants = cva(
  "flex field-sizing-content w-full border px-2.5 py-2 text-base shadow-sm transition-[color,background-color,border-color,box-shadow] outline-none placeholder:text-tertiary md:text-sm disabled:pointer-events-none disabled:cursor-not-allowed disabled:text-tertiary",
  {
    variants: {
      variant: {
        outlined:
          "rounded-md border-default bg-transparent hover:border-primary-hover focus-visible:border-focus focus-visible:ring-3 focus-visible:ring-primary/50 aria-invalid:border-error aria-invalid:ring-3 aria-invalid:ring-error/20 dark:aria-invalid:border-error/50 dark:aria-invalid:ring-error/40 disabled:border-subtle disabled:bg-fill-quaternary",
        filled:
          "rounded-md border-transparent bg-fill-tertiary hover:bg-fill-secondary focus-visible:border-focus focus-visible:ring-3 focus-visible:ring-primary/50 aria-invalid:border-error aria-invalid:ring-3 aria-invalid:ring-error/20 dark:aria-invalid:border-error/50 dark:aria-invalid:ring-error/40 disabled:border-transparent disabled:bg-fill-quaternary",
        borderless:
          "rounded-md border-transparent bg-transparent shadow-none hover:bg-fill-tertiary focus-visible:ring-3 focus-visible:ring-primary/50 aria-invalid:ring-3 aria-invalid:ring-error/20 dark:aria-invalid:ring-error/40 disabled:border-transparent disabled:bg-fill-quaternary",
        underlined:
          "rounded-none border-x-0 border-t-0 border-b-default bg-transparent shadow-none hover:border-b-primary-hover focus-visible:border-b-focus aria-invalid:border-b-error dark:aria-invalid:border-b-error/50 disabled:border-b-divider disabled:bg-fill-quaternary",
      },
      size: {
        sm: "min-h-12",
        md: "min-h-16",
        lg: "min-h-24",
      },
    },
    defaultVariants: {
      variant: "outlined",
      size: "md",
    },
  }
);

export interface TextareaProps extends React.ComponentProps<"textarea"> {
  /**
   * Control height. `sm` 48px, `md` 64px, `lg` 96px minimum. Matches Input/Button sizing rhythm.
   * @zh 控件最小高度。`sm` 48px、`md` 64px、`lg` 96px，与 Input / Button 的尺寸节奏对齐。
   * @default "md"
   */
  size?: InputSize;
  /**
   * Visual shape of the control. Shape only, unlike Button's semantic variant.
   * @zh 控件形态，不是 Button 那种语义层级。
   * @default "outlined"
   */
  variant?: TextareaVariant;
  /**
   * Shows a character count below the textarea. With `maxLength`, renders `current / maxLength`.
   * @zh 在文本框下方显示字数；有 `maxLength` 时显示「当前 / maxLength」。
   * @default false
   */
  showCount?: boolean;
}

function textOf(value: unknown): string {
  return value == null ? "" : String(value);
}

function Textarea({
  className,
  variant = "outlined",
  size: sizeProp,
  showCount = false,
  disabled: disabledProp,
  value,
  defaultValue,
  maxLength,
  onChange,
  ref,
  ...props
}: TextareaProps) {
  const { size: configSize, disabled: configDisabled } = useConfig();
  const size: InputSize = sizeProp ?? configSize;
  const disabled = disabledProp ?? configDisabled;
  const [uncontrolledValue, setUncontrolledValue] = React.useState(() => textOf(defaultValue));
  const isControlled = value !== undefined;
  const currentValue = isControlled ? textOf(value) : uncontrolledValue;

  function handleChange(event: React.ChangeEvent<HTMLTextAreaElement>) {
    if (!isControlled) {
      setUncontrolledValue(event.currentTarget.value);
    }
    onChange?.(event);
  }

  const textarea = (
    <textarea
      ref={ref}
      data-slot="textarea"
      data-size={size}
      data-variant={variant}
      disabled={disabled}
      value={value}
      defaultValue={defaultValue}
      maxLength={maxLength}
      onChange={showCount ? handleChange : onChange}
      className={cn(textareaVariants({ variant, size }), className)}
      {...props}
    />
  );

  if (!showCount) {
    return textarea;
  }

  const countLabel =
    maxLength != null ? `${currentValue.length} / ${maxLength}` : `${currentValue.length}`;

  return (
    <div data-slot="textarea-root" className="flex w-full min-w-0 flex-1 flex-col gap-1.5">
      {textarea}
      <div
        data-slot="textarea-count"
        className="text-tertiary in-data-[slot=input-group]:absolute in-data-[slot=input-group]:top-full in-data-[slot=input-group]:right-0 in-data-[slot=input-group]:mt-1.5 text-right text-xs tabular-nums"
        aria-live="polite"
      >
        {countLabel}
      </div>
    </div>
  );
}

export { Textarea };
