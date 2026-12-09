import { useRef, type MouseEvent, type ReactNode, type Ref } from "react";
import { Combobox } from "@base-ui/react/combobox";
import { motion } from "motion/react";
import type { Locale } from "../../config/locales";
import { cn } from "../../lib/cn";
import { SelectTags } from "./select-tags";
import type { SelectOption, SelectSize, SelectVariant } from "./types";
import { useChipRowHeight } from "./use-chip-row-height";
import { selectTriggerVariants } from "./variants";

const CHIP_BORDER_Y = 2;

const CHIP_PAD_Y: Record<SelectSize, number> = {
  lg: 12,
  md: 12,
  sm: 8,
};

const CHIP_ROW_H: Record<SelectSize, string> = {
  lg: "h-7",
  md: "h-6",
  sm: "h-5",
};

const MULTI_GAP = "gap-1";

const MULTI_FIELD: Record<SelectSize, string> = {
  lg: "min-h-11 items-start! gap-1.5 px-2.5 py-1.5",
  md: "min-h-9 items-start! gap-1 px-2.5 py-1.5",
  sm: "min-h-7 items-start! gap-1 px-2 py-1",
};

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref) {
    ref.current = value;
  }
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={cn(
        "shrink-0 text-icon transition-transform duration-160 ease-pp-standard",
        open && "rotate-180"
      )}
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

function SpinnerIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0 animate-spin text-primary"
    >
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export interface SelectTriggerProps {
  anchorRef: Ref<HTMLDivElement>;
  triggerRef: Ref<HTMLButtonElement>;
  className?: string;
  size: SelectSize;
  variant: SelectVariant;
  open: boolean;
  multiple: boolean;
  disabled: boolean;
  invalid: boolean;
  loading: boolean;
  allowClear: boolean;
  placeholder: string;
  leadingIcon?: ReactNode;
  selectedOptions: SelectOption[];
  maxTagCount?: number;
  maxTagPlaceholder?: (omittedOptions: SelectOption[]) => ReactNode;
  renderValue?: (selected: SelectOption) => ReactNode;
  locale: Locale;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  onRemoveTag: (value: string) => void;
  onClear: () => void;
}

export function SelectTrigger({
  anchorRef,
  triggerRef,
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
  renderValue,
  locale,
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  onRemoveTag,
  onClear,
}: SelectTriggerProps) {
  const localTriggerRef = useRef<HTMLButtonElement>(null);
  const hasValue = selectedOptions.length > 0;
  const showClear = allowClear && hasValue && !disabled && !loading;
  const singleOption = !multiple ? selectedOptions[0] : undefined;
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

  const handleRootClick = (event: MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest("button")) return;
    localTriggerRef.current?.click();
  };

  return (
    <motion.div
      ref={anchorRef}
      data-slot="select"
      data-size={size}
      data-variant={variant}
      data-state={open ? "open" : "closed"}
      data-open={open ? "" : undefined}
      data-popup-open={open ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      data-invalid={invalid ? "" : undefined}
      data-loading={loading ? "" : undefined}
      style={multiple ? { height: chipRowsHeight } : undefined}
      className={cn(
        selectTriggerVariants({ variant, size }),
        multiple && MULTI_FIELD[size],
        className
      )}
      onClick={handleRootClick}
    >
      {leadingIcon ? (
        <span
          aria-hidden="true"
          className={cn(
            "inline-flex shrink-0 items-center text-icon [&>svg]:size-4",
            multiple && CHIP_ROW_H[size]
          )}
        >
          {leadingIcon}
        </span>
      ) : null}

      <div className="flex min-w-0 flex-1 items-start">
        {multiple && hasValue ? (
          <div
            ref={measureChipRows}
            className={cn(
              "flex min-w-0 flex-1 flex-wrap items-center",
              MULTI_GAP,
              !leadingIcon && "-ml-1"
            )}
          >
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
              locale={locale}
              onRemoveTag={onRemoveTag}
            />
          </div>
        ) : null}

        <Combobox.Trigger
          ref={(node) => {
            localTriggerRef.current = node;
            assignRef(triggerRef, node);
          }}
          id={id}
          disabled={disabled}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          aria-invalid={ariaInvalid ?? (invalid ? true : undefined)}
          data-slot="select-trigger"
          className={cn(
            "cursor-pointer bg-transparent text-left outline-none disabled:cursor-not-allowed",
            multiple && hasValue
              ? "sr-only"
              : cn(
                  "flex min-w-0 flex-1 items-center",
                  multiple && CHIP_ROW_H[size]
                )
          )}
        >
          {!multiple && singleOption ? (
            <span className="truncate text-main group-data-disabled:text-disable">
              {renderValue ? renderValue(singleOption) : singleOption.label}
            </span>
          ) : !hasValue ? (
            <span className="truncate text-assist group-data-disabled:text-disable">
              {placeholder}
            </span>
          ) : (
            <span>{selectedOptions.map((option) => option.label).join(", ")}</span>
          )}
        </Combobox.Trigger>
      </div>

      <span
        className={cn(
          "inline-flex shrink-0 items-center gap-1",
          multiple && CHIP_ROW_H[size]
        )}
      >
        {loading ? <SpinnerIcon /> : null}
        {showClear ? (
          <button
            type="button"
            aria-label={locale.common.clear}
            onClick={(event) => {
              event.stopPropagation();
              onClear();
            }}
            className="inline-flex cursor-pointer items-center justify-center text-assist transition-colors duration-100 hover:text-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            <ClearIcon />
          </button>
        ) : null}
        <ChevronIcon open={open} />
      </span>
    </motion.div>
  );
}
