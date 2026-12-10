import { Field as BaseField } from "@base-ui/react/field";
import { forwardRef, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { fieldVariants, type FieldSlot } from "./theme";

export interface FieldProps extends Omit<BaseField.Root.Props, "className"> {
  /**
   * Label text or element for the field.
   * @zh 表单字段的标签文本或元素。
   */
  label?: ReactNode;
  /**
   * Helper description rendered below the control.
   * @zh 渲染在控件下方的辅助说明文案。
   */
  description?: ReactNode;
  /**
   * Error message rendered when the field is invalid.
   * @zh 校验失败时显示的错误提示信息。
   */
  error?: ReactNode;
  /**
   * Additional CSS classes merged onto the root element.
   * @zh 合并到根元素的自定义 CSS 类名。
   */
  className?: string;
  /**
   * Per-slot CSS class overrides.
   * @zh 各内部插槽的自定义 CSS 类名覆盖。
   */
  classNames?: Partial<Record<FieldSlot, string>>;
}

export const Field = forwardRef<HTMLDivElement, FieldProps>(function Field(
  { label, description, error, className, classNames, children, ...props },
  ref
) {
  const styles = fieldVariants();

  return (
    <BaseField.Root ref={ref} className={cn(styles.root(), classNames?.root, className)} {...props}>
      {label ? (
        <BaseField.Label className={cn(styles.label(), classNames?.label)}>{label}</BaseField.Label>
      ) : null}
      {children}
      {description ? (
        <BaseField.Description className={cn(styles.description(), classNames?.description)}>
          {description}
        </BaseField.Description>
      ) : null}
      {error ? (
        <BaseField.Error match={Boolean(error)} className={cn(styles.error(), classNames?.error)}>
          {error}
        </BaseField.Error>
      ) : null}
    </BaseField.Root>
  );
});

Field.displayName = "Field";

export const FieldLabel = BaseField.Label;
export const FieldDescription = BaseField.Description;
export const FieldError = BaseField.Error;
export const FieldControl = BaseField.Control;
