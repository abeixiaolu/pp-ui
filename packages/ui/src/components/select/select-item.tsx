import { Select as SelectPrimitive } from "@base-ui/react/select";
import {
  forwardRef,
  useCallback,
  useContext,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { useRegisterFluidHoverItem } from "../../hooks/use-fluid-hover";
import { cn } from "../../lib/cn";
import { CheckMark } from "../../lib/check-mark";
import { SelectContentContext, useSelectContext } from "./context";
import { selectPopupVariants } from "./theme";

export interface SelectItemProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /**
   * Unique string value represented by this option.
   * @zh 该选项对应的唯一字符串值。
   */
  value: string;
  /**
   * Option label content.
   * @zh 选项展示内容。
   */
  children: ReactNode;
  /**
   * Leading icon rendered before the option text.
   * @zh 展示在选项文字左侧的前缀图标。
   */
  leadingIcon?: ReactNode;
  /**
   * Whether this option is disabled.
   * @zh 是否禁用该选项。
   * @default false
   */
  disabled?: boolean;
}

export const SelectItem = forwardRef<HTMLDivElement, SelectItemProps>(function SelectItem(
  { className, children, leadingIcon, value, disabled = false, ...props },
  ref
) {
  const { size, value: selectedValue } = useSelectContext();
  const contentCtx = useContext(SelectContentContext);
  const [index] = useState(() => contentCtx?.allocateIndex() ?? 0);
  const internalRef = useRef<HTMLDivElement>(null);
  const styles = selectPopupVariants({ size });
  useRegisterFluidHoverItem(contentCtx?.registerItem, index, internalRef);

  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      internalRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    },
    [ref]
  );

  return (
    <SelectPrimitive.Item
      ref={setRefs}
      value={value}
      disabled={disabled}
      label={typeof children === "string" ? children : undefined}
      data-slot="select-item"
      data-value={value}
      data-fluid-hover-index={index}
      className={cn(contentCtx?.itemShapeClass ?? "rounded-pp-xs", styles.item(), className)}
      {...props}
    >
      {leadingIcon ? (
        <span className="inline-flex size-4 shrink-0 items-center justify-center text-icon">
          {leadingIcon}
        </span>
      ) : null}
      <SelectPrimitive.ItemText className="grid min-w-0 flex-1 items-center">
        <span className="col-start-1 row-start-1 truncate group-data-selected:font-medium in-data-selected:font-medium">
          {children}
        </span>
        <span aria-hidden="true" className="invisible col-start-1 row-start-1 truncate font-medium">
          {children}
        </span>
      </SelectPrimitive.ItemText>
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex shrink-0 items-center justify-center text-primary",
          size === "sm" ? "size-3.5" : "size-4"
        )}
      >
        <CheckMark checked={selectedValue === value} slot="select-item-check" />
      </span>
    </SelectPrimitive.Item>
  );
});

SelectItem.displayName = "SelectItem";

export interface SelectGroupProps extends Omit<SelectPrimitive.Group.Props, "className"> {
  /**
   * Additional CSS classes merged onto the option group.
   * @zh 合并到选项分组容器的自定义 CSS 类名。
   */
  className?: string;
}

export const SelectGroup = forwardRef<HTMLDivElement, SelectGroupProps>(function SelectGroup(
  { className, ...props },
  ref
) {
  return (
    <SelectPrimitive.Group
      ref={ref}
      data-slot="select-group"
      className={cn("flex flex-col gap-0.5", className)}
      {...props}
    />
  );
});

SelectGroup.displayName = "SelectGroup";

export interface SelectLabelProps extends Omit<SelectPrimitive.GroupLabel.Props, "className"> {
  /**
   * Additional CSS classes merged onto the group label.
   * @zh 合并到分组标题的自定义 CSS 类名。
   */
  className?: string;
}

export const SelectLabel = forwardRef<HTMLDivElement, SelectLabelProps>(function SelectLabel(
  { className, ...props },
  ref
) {
  const styles = selectPopupVariants();
  return (
    <SelectPrimitive.GroupLabel
      ref={ref}
      data-slot="select-label"
      className={cn(styles.label(), className)}
      {...props}
    />
  );
});

SelectLabel.displayName = "SelectLabel";

export interface SelectSeparatorProps extends Omit<SelectPrimitive.Separator.Props, "className"> {
  /**
   * Additional CSS classes merged onto the separator.
   * @zh 合并到分隔线的自定义 CSS 类名。
   */
  className?: string;
}

export const SelectSeparator = forwardRef<HTMLDivElement, SelectSeparatorProps>(
  function SelectSeparator({ className, ...props }, ref) {
    const styles = selectPopupVariants();
    return (
      <SelectPrimitive.Separator
        ref={ref}
        data-slot="select-separator"
        className={cn(styles.separator(), className)}
        {...props}
      />
    );
  }
);

SelectSeparator.displayName = "SelectSeparator";
