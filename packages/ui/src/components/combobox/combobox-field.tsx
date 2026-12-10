import { useRef, type ReactNode, type Ref } from "react";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { motion } from "motion/react";
import type { Locale } from "../../config/locales";
import { cn } from "../../lib/cn";
import { SelectTags } from "../select/select-tags";
import { useChipRowHeight } from "../select/use-chip-row-height";
import { comboboxTheme } from "./theme";
import type { ComboboxOption, ComboboxSize, ComboboxVariant } from "./types";

const CHIP_BORDER_Y = 2;

const CHIP_PAD_Y: Record<ComboboxSize, number> = {
  lg: 12,
  md: 12,
  sm: 8,
};

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref) {
    ref.current = value;
  }
}

function ChevronIcon({ open, className }: { open: boolean; className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={cn(className, open && "rotate-180")}
    >
      <path
        d="M4 6L8 10L12 6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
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

function SpinnerIcon({ className }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export interface ComboboxFieldProps {
  anchorRef: Ref<HTMLDivElement>;
  inputRef: Ref<HTMLInputElement>;
  className?: string;
  size: ComboboxSize;
  variant: ComboboxVariant;
  open: boolean;
  multiple: boolean;
  disabled: boolean;
  invalid: boolean;
  loading: boolean;
  allowClear: boolean;
  placeholder: string;
  leadingIcon?: ReactNode;
  selectedOptions: ComboboxOption[];
  maxTagCount?: number;
  maxTagPlaceholder?: (omittedOptions: ComboboxOption[]) => ReactNode;
  locale: Locale;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  onRemoveTag: (value: string) => void;
  onClear: () => void;
}

export function ComboboxField({
  anchorRef,
  inputRef,
  className,
  size,
  variant,
  open,
  multiple,
  disabled,
  invalid,
  loading,
  allowClear,
  placeholder,
  leadingIcon,
  selectedOptions,
  maxTagCount,
  maxTagPlaceholder,
  locale,
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  onRemoveTag,
  onClear,
}: ComboboxFieldProps) {
  const hasValue = selectedOptions.length > 0;
  const showClear = allowClear && hasValue && !disabled && !loading;
  const slots = comboboxTheme({ variant, size, multiple });
  const { measure: measureChipRows, height: chipRowsHeight } = useChipRowHeight(
    CHIP_PAD_Y[size] + CHIP_BORDER_Y
  );

  const visibleTags =
    multiple && maxTagCount !== undefined && maxTagCount >= 0
      ? selectedOptions.slice(0, maxTagCount)
      : selectedOptions;
  const omittedTags =
    multiple && maxTagCount !== undefined && maxTagCount >= 0
      ? selectedOptions.slice(maxTagCount)
      : [];

  return (
    <motion.div
      ref={anchorRef}
      data-slot="combobox"
      data-size={size}
      data-variant={variant}
      data-state={open ? "open" : "closed"}
      data-open={open ? "" : undefined}
      data-popup-open={open ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      data-invalid={invalid ? "" : undefined}
      data-loading={loading ? "" : undefined}
      style={multiple ? { height: chipRowsHeight } : undefined}
      className={slots.root({ class: className })}
    >
      {leadingIcon ? (
        <span aria-hidden="true" className={cn(slots.leadingIcon(), multiple && slots.chipRow())}>
          {leadingIcon}
        </span>
      ) : null}

      <div ref={multiple ? measureChipRows : undefined} className={slots.field()}>
        {multiple && hasValue ? (
          <div className={cn(slots.tags(), !leadingIcon && "-ml-1")}>
            <SelectTags
              tags={visibleTags}
              overflowCount={omittedTags.length}
              overflowContent={
                omittedTags.length > 0
                  ? maxTagPlaceholder
                    ? maxTagPlaceholder(omittedTags)
                    : `+${omittedTags.length}`
                  : undefined
              }
              size={size}
              disabled={disabled}
              slotPrefix="combobox"
              locale={locale}
              onRemoveTag={onRemoveTag}
            />
          </div>
        ) : null}

        <BaseCombobox.Input
          ref={(node) => assignRef(inputRef, node)}
          id={id}
          disabled={disabled}
          placeholder={multiple && hasValue ? undefined : placeholder}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          aria-invalid={ariaInvalid ?? (invalid ? true : undefined)}
          data-slot="combobox-input"
          className={slots.input()}
        />
      </div>

      <span className={cn(slots.trailing(), multiple && slots.chipRow())}>
        {loading ? <SpinnerIcon className={slots.spinner()} /> : null}
        {showClear ? (
          <button
            type="button"
            aria-label={locale.common.clear}
            onClick={(event) => {
              event.stopPropagation();
              onClear();
            }}
            className={slots.clear()}
          >
            <ClearIcon />
          </button>
        ) : null}
        <BaseCombobox.Trigger
          disabled={disabled}
          data-slot="combobox-trigger"
          className="inline-flex cursor-pointer items-center justify-center outline-none disabled:cursor-not-allowed"
          aria-label={locale.select.placeholder}
        >
          <ChevronIcon open={open} className={slots.chevron()} />
        </BaseCombobox.Trigger>
      </span>
    </motion.div>
  );
}
