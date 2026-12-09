"use client";

import { forwardRef, useRef, useState, type MouseEvent, type ReactNode, type Ref } from "react";
import { Input as BaseInput } from "@base-ui/react/input";
import { cva } from "class-variance-authority";
import { useDensity, useLocale } from "../../config/config-provider";
import { cn } from "../../lib/cn";

const inputVariants = cva(
  [
    "flex w-full min-w-0 cursor-text items-center border border-solid font-normal text-main outline-none",
    "transition-colors duration-100 ease-pp-standard",
    "has-aria-invalid:border-error has-aria-invalid:hover:border-error has-aria-invalid:focus-within:border-error",
    "has-disabled:cursor-not-allowed has-disabled:text-disable",
  ],
  {
    variants: {
      variant: {
        outline: [
          "border-edge-normal bg-container hover:border-primary-hover",
          "focus-within:border-primary focus-within:hover:border-primary",
          "has-disabled:border-edge-normal has-disabled:bg-fill-disable has-disabled:hover:border-edge-normal",
        ],
        filled: [
          "border-transparent bg-fill-normal hover:bg-fill-hover",
          "focus-within:border-primary focus-within:bg-container focus-within:hover:bg-container",
          "has-disabled:border-transparent has-disabled:bg-fill-disable has-disabled:hover:bg-fill-disable",
        ],
        borderless: [
          "border-transparent bg-transparent hover:bg-fill-hover/60",
          "focus-within:border-transparent focus-within:bg-transparent focus-within:hover:bg-transparent",
          "has-disabled:border-transparent has-disabled:bg-transparent has-disabled:hover:bg-transparent",
        ],
      },
      size: {
        lg: "h-12 gap-3 rounded-pp-md px-4 text-pp-lg",
        md: "h-10 gap-3 rounded-pp-sm px-3 text-pp-md",
        sm: "h-8 gap-2 rounded-pp-xs px-2 text-pp-sm",
      },
    },
    defaultVariants: {
      variant: "outline",
      size: "md",
    },
  }
);

export type InputSize = "lg" | "md" | "sm";

export type InputVariant = "outline" | "filled" | "borderless";

export interface InputProps extends Omit<BaseInput.Props, "className" | "size" | "children"> {
  /**
   * Additional CSS classes merged onto the root element.
   * @zh 合并到输入框根元素的自定义 CSS 类名。
   */
  className?: string;
  /**
   * Height and padding preset. Follows `ConfigProvider` density when omitted.
   * @zh 输入框尺寸与内边距预设；未指定时自动跟随 `ConfigProvider` 的全局密度配置。
   * @default "md"
   */
  size?: InputSize;
  /**
   * Visual surface style of the input container.
   * @zh 输入框的视觉变体（描边、填充或无边框）。
   * @default "outline"
   */
  variant?: InputVariant;
  /**
   * Icon rendered before the text.
   * @zh 输入内容左侧的前缀图标。
   */
  leadingIcon?: ReactNode;
  /**
   * Icon rendered after the text.
   * @zh 输入内容右侧的后缀图标。
   */
  trailingIcon?: ReactNode;
  /**
   * Shows a clear button while the field is focused and not empty.
   * @zh 聚焦且有内容时显示清空按钮。
   * @default true
   */
  allowClear?: boolean;
}

function toText(value: InputProps["value"] | InputProps["defaultValue"]): string {
  if (value == null) return "";
  return String(value);
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref) {
    ref.current = value;
  }
}

function ClearIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M14.6667 8C14.6667 11.6819 11.6819 14.6667 8 14.6667C4.3181 14.6667 1.33333 11.6819 1.33333 8C1.33333 4.3181 4.3181 1.33333 8 1.33333C11.6819 1.33333 14.6667 4.3181 14.6667 8ZM10.3101 5.68999C10.0758 5.45568 9.69587 5.45568 9.46155 5.68999L8.00006 7.15149L6.53871 5.69014C6.30439 5.45582 5.92449 5.45582 5.69018 5.69014C5.45586 5.92445 5.45586 6.30435 5.69018 6.53866L7.15153 8.00002L5.69032 9.46123C5.456 9.69554 5.456 10.0754 5.69032 10.3098C5.92463 10.5441 6.30453 10.5441 6.53885 10.3098L8.00006 8.84854L9.46141 10.3099C9.69572 10.5442 10.0756 10.5442 10.3099 10.3099C10.5443 10.0756 10.5443 9.69568 10.3099 9.46137L8.84859 8.00002L10.3101 6.53852C10.5444 6.30421 10.5444 5.92431 10.3101 5.68999Z"
        fill="currentColor"
      />
    </svg>
  );
}

function setNativeValue(input: HTMLInputElement, next: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  setter?.call(input, next);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      size,
      variant = "outline",
      leadingIcon,
      trailingIcon,
      allowClear = true,
      disabled,
      readOnly,
      value,
      defaultValue,
      onValueChange,
      onFocus,
      onBlur,
      ...rest
    },
    ref
  ) => {
    const density = useDensity();
    const locale = useLocale();
    const resolvedSize: InputSize = size ?? (density === "compact" ? "sm" : "md");
    const rootRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const [focused, setFocused] = useState(false);
    const [uncontrolledValue, setUncontrolledValue] = useState(() => toText(defaultValue));
    const currentValue = value !== undefined ? toText(value) : uncontrolledValue;
    const showClear = allowClear && focused && currentValue.length > 0 && !disabled && !readOnly;

    const handleClear = (event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      const input = inputRef.current;
      if (!input) return;
      setNativeValue(input, "");
      input.focus();
    };

    const suffix = (
      <>
        {trailingIcon ? (
          <span className="inline-flex size-4 shrink-0 items-center justify-center text-icon">
            {trailingIcon}
          </span>
        ) : null}
        {showClear ? (
          <button
            type="button"
            aria-label={locale.common.clear}
            className="inline-flex size-4 shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-icon outline-none transition-[opacity,transform,scale,color] duration-(--pp-duration-enter-fast,120ms) ease-pp-spring-fast hover:text-normal starting:opacity-0 starting:scale-75 motion-reduce:scale-100 motion-reduce:starting:scale-100"
            onMouseDown={(event) => event.preventDefault()}
            onClick={handleClear}
          >
            <ClearIcon />
          </button>
        ) : null}
      </>
    );

    return (
      <div
        ref={rootRef}
        data-size={resolvedSize}
        data-variant={variant}
        data-disabled={disabled ? "" : undefined}
        className={cn(inputVariants({ variant, size: resolvedSize }), className)}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {leadingIcon ? (
            <span className="inline-flex size-4 shrink-0 items-center justify-center text-icon">
              {leadingIcon}
            </span>
          ) : null}
          <BaseInput
            ref={(node) => {
              const input = node as HTMLInputElement | null;
              inputRef.current = input;
              assignRef(ref, input);
            }}
            value={value}
            defaultValue={defaultValue}
            disabled={disabled}
            readOnly={readOnly}
            {...rest}
            className="min-w-0 flex-1 bg-transparent text-inherit outline-none caret-primary placeholder:text-assist disabled:cursor-not-allowed disabled:placeholder:text-disable pointer-coarse:text-[16px]"
            onFocus={(event) => {
              setFocused(true);
              onFocus?.(event);
            }}
            onBlur={(event) => {
              const next = event.relatedTarget instanceof Node ? event.relatedTarget : null;
              if (!rootRef.current?.contains(next)) setFocused(false);
              onBlur?.(event);
            }}
            onValueChange={(next, details) => {
              if (value === undefined) setUncontrolledValue(next);
              onValueChange?.(next, details);
            }}
          />
        </div>
        {trailingIcon || showClear ? (
          <span className="inline-flex shrink-0 items-center gap-2">{suffix}</span>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";

export { Input, inputVariants };
