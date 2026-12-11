"use client";

import * as React from "react";
import { cva } from "class-variance-authority";

import { cn } from "../lib/cn";
import type { InputVariant } from "./input";

/** Shape of the control. Not a semantic hierarchy like Button's variant. */
export type TextareaVariant = InputVariant;

const textareaVariants = cva(
  "flex field-sizing-content min-h-16 w-full border px-2.5 py-2 text-base shadow-xs transition-[color,background-color,border-color,box-shadow] outline-none placeholder:text-muted-foreground md:text-sm disabled:pointer-events-none disabled:cursor-not-allowed disabled:text-muted-foreground",
  {
    variants: {
      variant: {
        outlined:
          "rounded-md border-input bg-transparent hover:border-primary-hover focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 disabled:border-border disabled:bg-muted",
        filled:
          "rounded-md border-transparent bg-muted/60 hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 disabled:border-transparent disabled:bg-muted",
        borderless:
          "rounded-md border-transparent bg-transparent shadow-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 disabled:border-transparent disabled:bg-muted",
        underlined:
          "rounded-none border-x-0 border-t-0 border-b-input bg-transparent shadow-none hover:border-b-primary-hover focus-visible:border-b-ring aria-invalid:border-b-destructive dark:aria-invalid:border-b-destructive/50 disabled:border-b-border disabled:bg-muted",
      },
    },
    defaultVariants: {
      variant: "outlined",
    },
  }
);

export interface TextareaProps extends React.ComponentProps<"textarea"> {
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
  showCount = false,
  disabled,
  value,
  defaultValue,
  maxLength,
  onChange,
  ref,
  ...props
}: TextareaProps) {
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
      data-variant={variant}
      disabled={disabled}
      value={value}
      defaultValue={defaultValue}
      maxLength={maxLength}
      onChange={showCount ? handleChange : onChange}
      className={cn(textareaVariants({ variant }), className)}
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
        className="text-muted-foreground in-data-[slot=input-group]:absolute in-data-[slot=input-group]:top-full in-data-[slot=input-group]:right-0 in-data-[slot=input-group]:mt-1.5 text-right text-xs tabular-nums"
        aria-live="polite"
      >
        {countLabel}
      </div>
    </div>
  );
}

export { Textarea };
