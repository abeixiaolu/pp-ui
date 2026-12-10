import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { Field } from "@base-ui/react/field";
import { useDensity } from "../../config/config-provider";
import { cn } from "../../lib/cn";
import { textareaVariants } from "./theme";

export type TextareaSize = "lg" | "md" | "sm";

export type TextareaVariant = "outline" | "filled" | "borderless";

export type TextareaResize = "none" | "vertical" | "both";

export interface TextareaProps extends Omit<ComponentPropsWithoutRef<"textarea">, "size"> {
  /**
   * Additional CSS classes merged onto the textarea element.
   * @zh 合并到文本域元素的自定义 CSS 类名。
   */
  className?: string;
  /**
   * Height and padding preset. Follows `ConfigProvider` density when omitted.
   * @zh 文本域尺寸与内边距预设；未指定时自动跟随 `ConfigProvider` 的全局密度配置。
   * @default "md"
   */
  size?: TextareaSize;
  /**
   * Visual surface style of the textarea.
   * @zh 文本域的视觉变体（描边、填充或无边框）。
   * @default "outline"
   */
  variant?: TextareaVariant;
  /**
   * Controls whether and how the textarea can be resized by the user.
   * @zh 控制用户是否可以调整文本域尺寸以及调整方向。
   * @default "vertical"
   */
  resize?: TextareaResize;
  /**
   * Marks the textarea as having a validation error.
   * @zh 标记文本域是否处于校验错误状态。
   * @default false
   */
  invalid?: boolean;
  /**
   * Callback fired when the textarea value changes, receiving the string value and Base UI event details.
   * @zh 文本域值变化时触发的回调，接收字符串值与 Base UI 事件详情。
   */
  onValueChange?: Field.Control.Props["onValueChange"];
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      size,
      variant = "outline",
      resize = "vertical",
      invalid = false,
      disabled,
      "aria-invalid": ariaInvalid,
      onValueChange,
      ...rest
    },
    ref
  ) => {
    const density = useDensity();
    const resolvedSize: TextareaSize = size ?? (density === "compact" ? "sm" : "md");
    const isInvalid = Boolean(invalid || (ariaInvalid !== undefined && ariaInvalid !== false));

    return (
      <Field.Control
        ref={ref}
        render={<textarea />}
        disabled={disabled}
        data-size={resolvedSize}
        data-variant={variant}
        data-disabled={disabled ? "" : undefined}
        {...(isInvalid ? { "aria-invalid": true, "data-invalid": "" } : {})}
        className={cn(textareaVariants({ variant, size: resolvedSize, resize }), className)}
        onValueChange={onValueChange}
        {...(rest as Record<string, unknown>)}
      />
    );
  }
);

Textarea.displayName = "Textarea";

export { Textarea, textareaVariants };
