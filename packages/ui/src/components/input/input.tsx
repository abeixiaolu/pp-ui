import {
  forwardRef,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type Ref,
} from "react";
import { Input as BaseInput } from "@base-ui/react/input";
import { DocumentIcon } from "@palmpay/icons";
import { IconSlot } from "../../config/icon-context";
import { useDensity, useLocale } from "../../config/config-provider";
import { cn } from "../../lib/cn";
import { inputVariants } from "./theme";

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
  /**
   * Marks the input as having a validation error.
   * @zh 标记输入框是否处于校验错误状态。
   * @default false
   */
  invalid?: boolean;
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

function isExplicitInvalid(invalid: boolean, ariaInvalid: InputProps["aria-invalid"]): boolean {
  if (invalid) return true;
  return ariaInvalid === true || ariaInvalid === "true";
}

function setNativeValue(input: HTMLInputElement, next: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  setter?.call(input, next);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

const padXClassName: Record<InputSize, string> = {
  lg: "px-4",
  md: "px-3",
  sm: "px-2",
};

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      size,
      variant = "outline",
      leadingIcon,
      trailingIcon,
      allowClear = true,
      invalid = false,
      disabled,
      readOnly,
      type = "text",
      value,
      defaultValue,
      onValueChange,
      onFocus,
      onBlur,
      onChange,
      "aria-invalid": ariaInvalid,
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
    const [hasFile, setHasFile] = useState(false);
    const [uncontrolledValue, setUncontrolledValue] = useState(() => toText(defaultValue));
    const currentValue = value !== undefined ? toText(value) : uncontrolledValue;
    const isFile = type === "file";
    const showInvalid = isExplicitInvalid(invalid, ariaInvalid);
    const canClear = allowClear && !disabled && !readOnly && !isFile;
    const showClear = canClear && focused && currentValue.length > 0;
    const resolvedLeadingIcon =
      leadingIcon ?? (isFile ? <DocumentIcon aria-hidden size={16} /> : null);

    const handleClear = (event: ReactMouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      const input = inputRef.current;
      if (!input) return;
      setNativeValue(input, "");
      input.focus();
    };

    const handleFocusShieldMouseDown = (event: ReactMouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      inputRef.current?.focus();
    };

    const iconClassName = cn(
      "inline-flex size-4 shrink-0 items-center justify-center",
      "transition-colors duration-100 ease-pp-standard",
      "group-has-disabled:text-disable",
      isFile ? (hasFile ? "text-main" : "text-assist") : "text-icon group-focus-within:text-main"
    );

    return (
      <div
        ref={rootRef}
        data-slot="input"
        data-size={resolvedSize}
        data-variant={variant}
        data-disabled={disabled ? "" : undefined}
        data-readonly={readOnly ? "" : undefined}
        data-focused={focused ? "" : undefined}
        className={cn(inputVariants({ variant, size: resolvedSize }), "relative px-0!", className)}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-hidden
          disabled={disabled}
          className="absolute inset-0 z-0 cursor-text border-0 bg-transparent p-0"
          onMouseDown={handleFocusShieldMouseDown}
        />
        <div
          className={cn(
            "pointer-events-none relative z-1 flex min-w-0 flex-1 items-center gap-2",
            padXClassName[resolvedSize]
          )}
        >
          {resolvedLeadingIcon ? (
            <button
              type="button"
              tabIndex={-1}
              aria-hidden
              disabled={disabled}
              className={cn(
                iconClassName,
                "pointer-events-auto cursor-text border-0 bg-transparent p-0"
              )}
              onMouseDown={handleFocusShieldMouseDown}
            >
              {resolvedLeadingIcon}
            </button>
          ) : null}
          <BaseInput
            ref={(node) => {
              const input = node as HTMLInputElement | null;
              inputRef.current = input;
              assignRef(ref, input);
            }}
            type={type}
            value={value}
            defaultValue={defaultValue}
            disabled={disabled}
            readOnly={readOnly}
            data-slot="input-control"
            aria-invalid={showInvalid ? true : undefined}
            {...rest}
            className={cn(
              "pointer-events-auto min-w-0 flex-1 bg-transparent text-inherit outline-none caret-primary placeholder:text-assist",
              "disabled:cursor-not-allowed disabled:placeholder:text-disable pointer-coarse:text-[16px]",
              isFile && [
                "file:mr-2 file:cursor-pointer file:border-0 file:bg-transparent file:p-0 file:font-[inherit] file:text-[length:inherit] file:text-main",
                "flex items-center",
                hasFile ? "text-main" : "text-assist",
              ]
            )}
            onFocus={(event) => {
              setFocused(true);
              onFocus?.(event);
            }}
            onBlur={(event) => {
              const next = event.relatedTarget instanceof Node ? event.relatedTarget : null;
              if (!rootRef.current?.contains(next)) setFocused(false);
              onBlur?.(event);
            }}
            onChange={(event) => {
              if (isFile) setHasFile(Boolean(event.currentTarget.files?.length));
              onChange?.(event);
            }}
            onValueChange={(next, details) => {
              if (value === undefined) setUncontrolledValue(next);
              onValueChange?.(next, details);
            }}
          />
          {canClear ? (
            <span
              className={cn(
                "grid shrink-0 overflow-hidden",
                showClear && "pointer-events-auto",
                showClear
                  ? "grid-cols-[1.25rem] transition-[grid-template-columns] duration-(--pp-duration-enter-fast,120ms) ease-pp-spring-fast"
                  : "grid-cols-[0fr] transition-[grid-template-columns] duration-(--pp-duration-exit-fast,80ms) ease-pp-standard"
              )}
              aria-hidden={!showClear}
            >
              <span className="flex min-w-0 justify-end overflow-hidden">
                <button
                  type="button"
                  tabIndex={showClear ? 0 : -1}
                  aria-label={locale.common.clear}
                  disabled={!showClear}
                  className={cn(
                    "inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-icon outline-none",
                    "hover:bg-fill-hover hover:text-normal",
                    "motion-reduce:scale-100 motion-reduce:transition-[opacity,color,background-color]",
                    showClear
                      ? "scale-100 opacity-100 transition-[opacity,scale,color,background-color] duration-(--pp-duration-enter-fast,120ms) ease-pp-spring-fast"
                      : "pointer-events-none scale-75 opacity-0 transition-[opacity,scale,color,background-color] duration-(--pp-duration-exit-fast,80ms) ease-pp-standard"
                  )}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={handleClear}
                >
                  <IconSlot name="close" size={14} />
                </button>
              </span>
            </span>
          ) : null}
          {trailingIcon ? (
            <button
              type="button"
              tabIndex={-1}
              aria-hidden
              disabled={disabled}
              className={cn(
                iconClassName,
                "pointer-events-auto cursor-text border-0 bg-transparent p-0"
              )}
              onMouseDown={handleFocusShieldMouseDown}
            >
              {trailingIcon}
            </button>
          ) : null}
        </div>
      </div>
    );
  }
);

Input.displayName = "Input";

export { Input, inputVariants };
