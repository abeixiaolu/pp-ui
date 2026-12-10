import { Select as SelectPrimitive } from "@base-ui/react/select";
import {
  Children,
  forwardRef,
  isValidElement,
  useCallback,
  useMemo,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { useConfig, useDensity, useLocale } from "../../config/config-provider";
import { IconSlot } from "../../config/icon-context";
import { cn } from "../../lib/cn";
import { PopupShield } from "../../lib/popup";
import { getShapeRoles } from "../../lib/shape";
import { SelectContext } from "./context";
import {
  selectPopupVariants,
  selectTriggerVariants,
  type SelectSize,
  type SelectVariant,
} from "./theme";

export interface SelectProps {
  /**
   * Compound children such as `SelectTrigger` and `SelectContent`.
   * @zh 子组件内容，通常包含 `SelectTrigger` 与 `SelectContent`。
   */
  children: ReactNode;
  /**
   * Controlled selected value.
   * @zh 受控模式下当前选中的值。
   */
  value?: string;
  /**
   * Initial selected value in uncontrolled mode.
   * @zh 非受控模式下的默认选中值。
   */
  defaultValue?: string;
  /**
   * Callback fired when the selected value changes.
   * @zh 选中值变化时的回调函数。
   */
  onValueChange?: (value: string) => void;
  /**
   * Controlled open state of the dropdown popup.
   * @zh 受控模式下浮层的展开状态。
   */
  open?: boolean;
  /**
   * Initial open state in uncontrolled mode.
   * @zh 非受控模式下浮层的默认展开状态。
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * Callback fired when the popup open state changes.
   * @zh 浮层展开或收起时的回调函数。
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Whether the select is disabled.
   * @zh 是否禁用选择器。
   * @default false
   */
  disabled?: boolean;
  /**
   * Form field name submitted with native forms.
   * @zh 原生表单提交时的字段名。
   */
  name?: string;
  /**
   * Whether a selection is required for form submission.
   * @zh 表单提交时是否为必填项。
   * @default false
   */
  required?: boolean;
  /**
   * Size preset applied to both trigger and popup. Follows `ConfigProvider` density when omitted.
   * @zh 触发器与选项列表的尺寸预设；未指定时自动跟随 `ConfigProvider` 的全局密度配置。
   * @default "md"
   */
  size?: SelectSize;
}

function collectSelectItems(
  node: ReactNode,
  out: { value: string; label: ReactNode }[] = []
): { value: string; label: ReactNode }[] {
  Children.forEach(node, (child) => {
    if (!isValidElement(child)) return;
    const props = child.props as { value?: unknown; children?: ReactNode };
    if (typeof props.value === "string") {
      out.push({
        value: props.value,
        label: typeof props.children === "string" ? props.children : props.value,
      });
    } else if (props.children) {
      collectSelectItems(props.children, out);
    }
  });
  return out;
}

export function Select({
  children,
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  name,
  required,
  size,
}: SelectProps) {
  const density = useDensity();
  const resolvedSize: SelectSize = size ?? (density === "compact" ? "sm" : "md");
  const [internalValue, setInternalValue] = useState(defaultValue ?? "");
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const currentValue = value !== undefined ? value : internalValue;
  const isOpen = open !== undefined ? open : internalOpen;

  const items = useMemo(() => collectSelectItems(children), [children]);

  const handleValueChange = useCallback(
    (next: string | null) => {
      const normalized = next ?? "";
      if (value === undefined) {
        setInternalValue(normalized);
      }
      onValueChange?.(normalized);
    },
    [value, onValueChange]
  );

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (open === undefined) {
        setInternalOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
    },
    [open, onOpenChange]
  );

  const ctx = useMemo(
    () => ({
      value: currentValue,
      open: isOpen,
      size: resolvedSize,
      disabled,
    }),
    [currentValue, isOpen, resolvedSize, disabled]
  );

  return (
    <SelectContext.Provider value={ctx}>
      <SelectPrimitive.Root
        value={currentValue === "" ? null : currentValue}
        onValueChange={handleValueChange}
        open={isOpen}
        onOpenChange={handleOpenChange}
        items={items}
        disabled={disabled}
        name={name}
        required={required}
        modal={false}
      >
        {children}
      </SelectPrimitive.Root>
      <PopupShield open={isOpen} />
    </SelectContext.Provider>
  );
}

Select.displayName = "Select";

export interface SelectTriggerProps
  extends Omit<ComponentPropsWithoutRef<"button">, "children" | "color"> {
  /**
   * Visual surface variant of the trigger button.
   * @zh 触发按钮的视觉变体（描边、填充或无边框）。
   * @default "outline"
   */
  variant?: SelectVariant;
  /**
   * Leading icon rendered before the selected value.
   * @zh 展示在选中值左侧的前缀图标。
   */
  leadingIcon?: ReactNode;
  /**
   * Placeholder text shown when no value is selected.
   * @zh 未选中任何选项时显示的占位文案。
   */
  placeholder?: string;
  /**
   * Validation error message displayed below the trigger.
   * @zh 校验错误提示信息，传入时触发器进入错误态并在下方展示。
   */
  error?: string;
  /**
   * Optional size override for the trigger alone.
   * @zh 仅覆盖触发器的尺寸预设；建议优先在 `<Select>` 上设置。
   */
  size?: SelectSize;
}

export const SelectTrigger = forwardRef<HTMLButtonElement, SelectTriggerProps>(
  function SelectTrigger(
    {
      className,
      variant = "outline",
      leadingIcon,
      placeholder,
      error,
      size,
      disabled: disabledProp,
      ...props
    },
    ref
  ) {
    const ctx = SelectContext;
    const selectCtx = useMemo(() => ctx, [ctx]);
    const { shape } = useConfig();
    const locale = useLocale();
    const shapeRoles = getShapeRoles(shape);
    const popupStyles = selectPopupVariants();

    return (
      <selectCtx.Consumer>
        {(parent) => {
          const resolvedSize = size ?? parent?.size ?? "md";
          const isDisabled = disabledProp ?? parent?.disabled ?? false;
          const resolvedPlaceholder = placeholder ?? locale.select.placeholder;

          return (
            <div className="flex w-full flex-col gap-1" data-slot="select-trigger-wrapper">
              <SelectPrimitive.Trigger
                ref={ref}
                disabled={isDisabled}
                aria-invalid={error ? true : undefined}
                data-slot="select-trigger"
                data-variant={variant}
                data-size={resolvedSize}
                data-disabled={isDisabled ? "" : undefined}
                className={cn(
                  selectTriggerVariants({ variant, size: resolvedSize }),
                  shapeRoles.inputClass,
                  className
                )}
                {...props}
              >
                <span className="flex min-w-0 flex-1 items-center gap-2">
                  {leadingIcon ? (
                    <span className="inline-flex size-4 shrink-0 items-center justify-center text-icon">
                      {leadingIcon}
                    </span>
                  ) : null}
                  <SelectPrimitive.Value
                    placeholder={resolvedPlaceholder}
                    className="min-w-0 flex-1 truncate text-left data-placeholder:text-assist"
                  />
                </span>
                <SelectPrimitive.Icon className="inline-flex shrink-0 items-center justify-center text-icon transition-transform duration-(--pp-duration-enter-fast,120ms) ease-pp-spring-fast group-data-popup-open:rotate-180 motion-reduce:transition-none">
                  <IconSlot name="chevron-down" size={resolvedSize === "sm" ? 14 : 16} />
                </SelectPrimitive.Icon>
              </SelectPrimitive.Trigger>
              {error ? (
                <span data-slot="select-error" className={popupStyles.error()}>
                  {error}
                </span>
              ) : null}
            </div>
          );
        }}
      </selectCtx.Consumer>
    );
  }
);

SelectTrigger.displayName = "SelectTrigger";
