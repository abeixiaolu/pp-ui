import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { useConfig, useLocale } from "../../config/config-provider";
import { IconSlot } from "../../config/icon-context";
import { cn } from "../../lib/cn";
import { getShapeRoles } from "../../lib/shape";
import { spring } from "../../lib/springs";
import { itemLabel, itemValue, useComboboxContext, type ComboboxItemData } from "./context";
import {
  comboboxFieldVariants,
  comboboxPopupVariants,
  type ComboboxSize,
  type ComboboxVariant,
} from "./theme";
import { useChipRowHeight } from "./use-chip-row-height";

export interface ComboboxFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "value" | "defaultValue" | "onChange"
> {
  /**
   * Visual surface variant of the combobox field.
   * @zh 输入容器的视觉变体（描边、填充或无边框）。
   * @default "outline"
   */
  variant?: ComboboxVariant;
  /**
   * Leading icon rendered before the text input or chips.
   * @zh 展示在输入框左侧的前缀图标。
   */
  leadingIcon?: ReactNode;
  /**
   * Placeholder text shown when empty.
   * @zh 输入框为空时显示的占位文案。
   */
  placeholder?: string;
  /**
   * Validation error message displayed below the field.
   * @zh 校验错误提示信息，传入时进入错误态并在下方展示。
   */
  error?: string;
  /**
   * Renders a clear button to reset the selection and query.
   * @zh 是否显示清空按钮以一键清除选中值与搜索词。
   * @default false
   */
  clearable?: boolean;
  /**
   * Optional size override for the field alone.
   * @zh 仅覆盖输入框的尺寸预设；建议优先在 `<Combobox>` 上设置。
   */
  size?: ComboboxSize;
}

export type ComboboxInputProps = ComboboxFieldProps;

export type ComboboxChipsProps = ComboboxFieldProps;

function FieldControls({ clearable, size }: { clearable: boolean; size: ComboboxSize }) {
  const locale = useLocale();
  const styles = comboboxPopupVariants({ size });
  const iconSize = size === "sm" ? 14 : 16;

  return (
    <span className="inline-flex shrink-0 items-center gap-0.5">
      {clearable ? (
        <span
          className={cn(
            "inline-flex shrink-0 items-center justify-center",
            size === "sm" ? "size-5" : "size-6"
          )}
        >
          <ComboboxPrimitive.Clear
            aria-label={locale.common.clear}
            className={styles.clearButton()}
          >
            <IconSlot name="close" size={iconSize} />
          </ComboboxPrimitive.Clear>
        </span>
      ) : null}
      <ComboboxPrimitive.Trigger
        aria-label={locale.select.open}
        tabIndex={-1}
        className={styles.fieldButton()}
      >
        <IconSlot
          name="chevron-down"
          size={iconSize}
          className="transition-transform duration-(--pp-duration-enter-fast,120ms) ease-pp-spring-fast group-data-popup-open:rotate-180 motion-reduce:transition-none"
        />
      </ComboboxPrimitive.Trigger>
    </span>
  );
}

export const ComboboxInput = forwardRef<HTMLInputElement, ComboboxInputProps>(
  function ComboboxInput(
    {
      className,
      variant = "outline",
      leadingIcon,
      placeholder,
      error,
      clearable = false,
      size,
      ...props
    },
    ref
  ) {
    const { shape } = useConfig();
    const locale = useLocale();
    const shapeRoles = getShapeRoles(shape);
    const { anchorRef, size: rootSize, disabled, open } = useComboboxContext();
    const resolvedSize = size ?? rootSize;
    const popupStyles = comboboxPopupVariants({ size: resolvedSize });
    const resolvedPlaceholder = placeholder ?? locale.common.searchPlaceholder;

    return (
      <div className="flex w-full flex-col gap-1" data-slot="combobox-input-wrapper">
        <ComboboxPrimitive.InputGroup
          ref={anchorRef}
          data-slot="combobox-input-group"
          data-variant={variant}
          data-size={resolvedSize}
          data-disabled={disabled ? "" : undefined}
          data-popup-open={open ? "" : undefined}
          className={cn(
            comboboxFieldVariants({ variant, size: resolvedSize }),
            shapeRoles.inputClass,
            className
          )}
        >
          {leadingIcon ? (
            <span className="inline-flex size-4 shrink-0 items-center justify-center text-icon">
              {leadingIcon}
            </span>
          ) : null}
          <ComboboxPrimitive.Input
            ref={ref}
            placeholder={resolvedPlaceholder}
            aria-invalid={error ? true : undefined}
            data-slot="combobox-input"
            className="min-w-0 flex-1 bg-transparent text-inherit outline-none caret-primary placeholder:text-assist disabled:cursor-not-allowed disabled:placeholder:text-disable pointer-coarse:text-[16px]"
            {...props}
          />
          <FieldControls clearable={clearable} size={resolvedSize} />
        </ComboboxPrimitive.InputGroup>
        {error ? (
          <span data-slot="combobox-error" className={popupStyles.error()}>
            {error}
          </span>
        ) : null}
      </div>
    );
  }
);

ComboboxInput.displayName = "ComboboxInput";

export const ComboboxChips = forwardRef<HTMLInputElement, ComboboxChipsProps>(
  function ComboboxChips(
    {
      className,
      variant = "outline",
      leadingIcon,
      placeholder,
      error,
      clearable = false,
      size,
      ...props
    },
    ref
  ) {
    const { shape } = useConfig();
    const locale = useLocale();
    const shapeRoles = getShapeRoles(shape);
    const { anchorRef, open, disabled, inputValue, size: rootSize } = useComboboxContext();
    const resolvedSize = size ?? rootSize;
    const popupStyles = comboboxPopupVariants({ size: resolvedSize });
    const resolvedPlaceholder = placeholder ?? locale.common.searchPlaceholder;
    const reduceMotion = useReducedMotion();
    const { measure: measureChipRows, height: chipRowsHeight } = useChipRowHeight(
      resolvedSize === "sm" ? 10 : 14
    );

    return (
      <div className="flex w-full flex-col gap-1" data-slot="combobox-chips-wrapper">
        <ComboboxPrimitive.Chips
          ref={anchorRef}
          render={<motion.div style={{ height: chipRowsHeight }} />}
          data-slot="combobox-chips"
          data-variant={variant}
          data-size={resolvedSize}
          data-disabled={disabled ? "" : undefined}
          data-popup-open={open ? "" : undefined}
          className={cn(
            comboboxFieldVariants({ variant, size: resolvedSize }),
            "items-start!",
            resolvedSize === "sm" ? "py-1" : "py-1.5",
            shapeRoles.inputClass,
            className
          )}
        >
          {leadingIcon ? (
            <span
              className={cn(
                "inline-flex shrink-0 items-center justify-center text-icon",
                resolvedSize === "sm" ? "h-5" : "h-6"
              )}
            >
              {leadingIcon}
            </span>
          ) : null}
          <div ref={measureChipRows} className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
            <ComboboxPrimitive.Value>
              {(selected: ComboboxItemData[] | null) => (
                <>
                  <AnimatePresence initial={false} mode="popLayout">
                    {(selected ?? []).map((item) => {
                      const label = itemLabel(item);
                      return (
                        <motion.span
                          key={itemValue(item)}
                          layout={!reduceMotion}
                          initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{
                            opacity: 0,
                            scale: reduceMotion ? 1 : 0.9,
                            pointerEvents: "none",
                            transition: spring.fast.exit,
                          }}
                          transition={spring.fast}
                          style={{ originX: 0 }}
                          data-slot="combobox-chip-motion"
                          className="inline-flex max-w-full shrink-0"
                        >
                          <ComboboxPrimitive.Chip
                            aria-label={label}
                            data-slot="combobox-chip"
                            className={cn(popupStyles.chip(), shapeRoles.chipClass)}
                          >
                            <span className="truncate">{label}</span>
                            <ComboboxPrimitive.ChipRemove
                              aria-label={`${locale.select.remove} ${label}`}
                              data-slot="combobox-chip-remove"
                              className={popupStyles.chipRemove()}
                            >
                              <IconSlot name="close" size={resolvedSize === "sm" ? 10 : 12} />
                            </ComboboxPrimitive.ChipRemove>
                          </ComboboxPrimitive.Chip>
                        </motion.span>
                      );
                    })}
                  </AnimatePresence>
                  <span className="flex min-w-8 flex-auto">
                    <ComboboxPrimitive.Input
                      ref={ref}
                      size={Math.max(1, inputValue.length + 1)}
                      placeholder={selected?.length ? undefined : resolvedPlaceholder}
                      aria-invalid={error ? true : undefined}
                      data-slot="combobox-input"
                      className={cn(
                        "w-full min-w-0 bg-transparent text-inherit outline-none caret-primary placeholder:text-assist disabled:cursor-not-allowed disabled:placeholder:text-disable pointer-coarse:text-[16px]",
                        resolvedSize === "sm" ? "h-5 leading-5" : "h-6 leading-6"
                      )}
                      {...props}
                    />
                  </span>
                </>
              )}
            </ComboboxPrimitive.Value>
          </div>
          <FieldControls clearable={clearable} size={resolvedSize} />
        </ComboboxPrimitive.Chips>
        {error ? (
          <span data-slot="combobox-error" className={popupStyles.error()}>
            {error}
          </span>
        ) : null}
      </div>
    );
  }
);

ComboboxChips.displayName = "ComboboxChips";
