import { Field as BaseField } from "@base-ui/react/field";
import type { ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { fieldVariants, type FieldSlot } from "./theme";

export interface FieldProps extends Omit<BaseField.Root.Props, "className"> {
  /** Label text or element for the field. */
  label?: ReactNode;
  /** Helper description rendered below the control. */
  description?: ReactNode;
  /** Error message rendered when invalid. */
  error?: ReactNode;
  /** Additional class name for the root element. */
  className?: string;
  /** Per-slot class name overrides. */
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

export const FieldLabel = BaseField.Label;
export const FieldDescription = BaseField.Description;
export const FieldError = BaseField.Error;
export const FieldControl = BaseField.Control;
