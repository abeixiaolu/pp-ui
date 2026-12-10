import { forwardRef, type ComponentPropsWithoutRef, type Ref } from "react";
import { Field } from "@base-ui/react/field";
import { useDensity } from "../../config/config-provider";
import { cn } from "../../lib/cn";
import { textareaVariants } from "./theme";

export type TextareaSize = "lg" | "md" | "sm";

export type TextareaVariant = "outline" | "filled" | "borderless";

export type TextareaResize = "none" | "vertical" | "both";

type NativeTextareaProps = ComponentPropsWithoutRef<"textarea">;

export interface TextareaProps extends Omit<
  Field.Control.Props,
  "className" | "size" | "render" | "style" | "color" | "children"
> {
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
   * @default "none"
   */
  resize?: TextareaResize;
  /**
   * Grows with content via CSS `field-sizing-content`, capped around ten lines.
   * @zh 开启后通过 CSS `field-sizing-content` 随内容自动增高，约十行后出现滚动。
   * @default false
   */
  autoResize?: boolean;
  /**
   * Marks the textarea as having a validation error.
   * @zh 标记文本域是否处于校验错误状态。
   * @default false
   */
  invalid?: boolean;
  /**
   * Visible text row count for the underlying textarea.
   * @zh 底层文本域的可见行数。
   */
  rows?: NativeTextareaProps["rows"];
  /**
   * Visible character width for the underlying textarea.
   * @zh 底层文本域的可见字符宽度。
   */
  cols?: NativeTextareaProps["cols"];
  /**
   * Soft/hard wrap behavior for form submission.
   * @zh 表单提交时的软换行 / 硬换行行为。
   */
  wrap?: NativeTextareaProps["wrap"];
}

function isExplicitInvalid(invalid: boolean, ariaInvalid: TextareaProps["aria-invalid"]): boolean {
  if (invalid) return true;
  return ariaInvalid === true || ariaInvalid === "true";
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      size,
      variant = "outline",
      resize,
      autoResize = false,
      invalid = false,
      disabled,
      readOnly,
      rows,
      cols,
      wrap,
      "aria-invalid": ariaInvalid,
      onValueChange,
      ...rest
    },
    ref
  ) => {
    const density = useDensity();
    const resolvedSize: TextareaSize = size ?? (density === "compact" ? "sm" : "md");
    const resolvedResize: TextareaResize = resize ?? "none";
    const showInvalid = isExplicitInvalid(invalid, ariaInvalid);

    return (
      <Field.Control
        ref={ref as Ref<HTMLElement>}
        render={<textarea rows={rows} cols={cols} wrap={wrap} />}
        disabled={disabled}
        readOnly={readOnly}
        data-slot="textarea"
        data-size={resolvedSize}
        data-variant={variant}
        data-disabled={disabled ? "" : undefined}
        data-readonly={readOnly ? "" : undefined}
        {...(showInvalid ? { "aria-invalid": true as const, "data-invalid": "" } : {})}
        className={cn(
          textareaVariants({
            variant,
            size: resolvedSize,
            resize: resolvedResize,
            autoResize,
          }),
          className
        )}
        onValueChange={onValueChange}
        {...rest}
      />
    );
  }
);

Textarea.displayName = "Textarea";

export { Textarea, textareaVariants };
