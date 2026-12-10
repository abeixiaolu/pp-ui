import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import type { ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { checkboxVariants, type CheckboxSlot, type CheckboxVariants } from "./theme";

export interface CheckboxProps
  extends Omit<BaseCheckbox.Root.Props, "className" | "children">, CheckboxVariants {
  /** Label content rendered next to the checkbox. */
  children?: ReactNode;
  /** Additional class name for the root element. */
  className?: string;
  /** Per-slot class name overrides. */
  classNames?: Partial<Record<CheckboxSlot, string>>;
}

export const Checkbox = forwardRef<HTMLElement, CheckboxProps>(function Checkbox(
  { children, className, classNames, size, ...props },
  ref
) {
  const styles = checkboxVariants({ size });

  return (
    <label className={cn(styles.root(), classNames?.root, className)}>
      <BaseCheckbox.Root
        ref={ref}
        data-slot="checkbox-control"
        className={cn(styles.control(), classNames?.control)}
        {...props}
      >
        <BaseCheckbox.Indicator className={cn(styles.indicator(), classNames?.indicator)}>
          <svg
            aria-hidden="true"
            viewBox="0 0 12 12"
            fill="none"
            className="size-3 stroke-current stroke-2"
          >
            <path d="M2.5 6.2 5 8.5 9.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      {children ? <span className={cn(styles.label(), classNames?.label)}>{children}</span> : null}
    </label>
  );
});

export interface CheckboxGroupProps extends Omit<BaseCheckboxGroup.Props, "className"> {
  /** Additional class name for the group container. */
  className?: string;
}

export const CheckboxGroup = forwardRef<HTMLDivElement, CheckboxGroupProps>(function CheckboxGroup(
  { className, ...props },
  ref
) {
  const styles = checkboxVariants();
  return <BaseCheckboxGroup ref={ref} className={cn(styles.group(), className)} {...props} />;
});
