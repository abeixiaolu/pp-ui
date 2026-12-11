"use client";

import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cva } from "class-variance-authority";

import { useLocale } from "../config/config-provider";
import { IconSlot } from "../config/icon-context";
import { cn } from "../lib/cn";

export type InputSize = "sm" | "md" | "lg";

/** Shape of the control. Not a semantic hierarchy like Button's variant. */
export type InputVariant = "outlined" | "filled" | "borderless" | "underlined";

const inputVariants = cva(
  "w-full min-w-0 border px-2.5 py-1 text-base shadow-xs transition-[color,background-color,border-color,box-shadow] outline-none placeholder:text-muted-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground md:text-sm disabled:pointer-events-none disabled:cursor-not-allowed disabled:text-muted-foreground",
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
      size: {
        sm: "h-control-sm",
        md: "h-control-md",
        lg: "h-control-lg",
      },
    },
    defaultVariants: {
      variant: "outlined",
      size: "md",
    },
  }
);

export interface InputProps extends Omit<React.ComponentProps<"input">, "size"> {
  /**
   * Control height. `sm` 24px, `md` 34px, `lg` 40px. Matches Button heights.
   * @zh 控件高度。`sm` 24px、`md` 34px、`lg` 40px，与 Button 对齐。
   * @default "md"
   */
  size?: InputSize;
  /**
   * Visual shape of the control. Shape only, unlike Button's semantic variant.
   * @zh 控件形态，不是 Button 那种语义层级。
   * @default "outlined"
   */
  variant?: InputVariant;
  /**
   * Shows a clear button while the input has a value. Hidden when disabled or read-only.
   * @zh 有值时显示清除按钮。禁用或只读时不显示。
   * @default false
   */
  allowClear?: boolean;
}

/** Right padding reserved for the clear button so it never covers typed text. */
const clearPaddingClasses: Record<InputSize, string> = {
  sm: "data-[size=sm]:pr-6",
  md: "data-[size=md]:pr-8",
  lg: "data-[size=lg]:pr-9",
};

/**
 * 包裹层需要和输入框同宽，清除按钮才会贴在输入框右侧。
 * 只同步影响宽度的工具类，样式类仍只作用于 input。
 */
const wrapperSizingPattern =
  /^(?:[a-z0-9-]+:)*(?:w-|min-w-|max-w-|basis-|flex-(?:1|auto|initial|none)$|grow(?:-0)?$|shrink(?:-0)?$)/;

function wrapperSizingClasses(className?: string) {
  if (!className) return "";
  return className
    .split(/\s+/)
    .filter((token) => wrapperSizingPattern.test(token))
    .join(" ");
}

function textOf(value: unknown): string {
  return value == null ? "" : String(value);
}

function setNativeInputValue(element: HTMLInputElement, value: string) {
  // 走原型上的 setter，绕过 React 的 value tracker，才能让随后的 input 事件触发 onChange
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  if (setter) {
    setter.call(element, value);
    return;
  }
  element.value = value;
}

function assignRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref && typeof ref === "object") {
    (ref as React.MutableRefObject<T | null>).current = value;
  }
}

function Input({
  className,
  type,
  size = "md",
  variant = "outlined",
  allowClear = false,
  disabled,
  readOnly,
  value,
  defaultValue,
  onChange,
  ref,
  ...props
}: InputProps) {
  const locale = useLocale();
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [uncontrolledValue, setUncontrolledValue] = React.useState(() => textOf(defaultValue));

  const isControlled = value !== undefined;
  const currentValue = isControlled ? textOf(value) : uncontrolledValue;
  const showClear = allowClear && !disabled && !readOnly && currentValue.length > 0;
  const wrapperSizing = wrapperSizingClasses(className);

  const setRefs = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      assignRef(ref, node);
    },
    [ref]
  );

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    if (!isControlled) {
      setUncontrolledValue(event.currentTarget.value);
    }
    onChange?.(event);
  }

  function handleClear() {
    const element = inputRef.current;
    if (!element) return;

    setNativeInputValue(element, "");
    // 原生事件让受控调用方的 onChange 收到空值，非受控则同步内部状态
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
    setUncontrolledValue("");
    element.focus();
  }

  const input = (
    <InputPrimitive
      ref={setRefs}
      type={type}
      data-slot="input"
      data-size={size}
      data-variant={variant}
      disabled={disabled}
      readOnly={readOnly}
      value={value}
      defaultValue={defaultValue}
      onChange={handleChange}
      className={cn(
        inputVariants({ variant, size }),
        allowClear && clearPaddingClasses[size],
        className
      )}
      {...props}
    />
  );

  if (!allowClear) {
    return input;
  }

  return (
    <span
      data-slot="input-wrapper"
      className={cn("relative flex w-full min-w-0 flex-1 items-center", wrapperSizing)}
    >
      {input}
      {showClear ? (
        <button
          type="button"
          aria-label={locale.common.clear}
          onMouseDown={(event) => event.preventDefault()}
          onClick={handleClear}
          className={cn(
            "text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-sm transition-colors outline-none focus-visible:ring-2",
            size === "sm" ? "right-1 size-4" : "right-1.5 size-5"
          )}
        >
          <IconSlot name="close" size={size === "sm" ? 12 : 14} aria-hidden="true" />
        </button>
      ) : null}
    </span>
  );
}

export { Input };
