import { useRef, type ReactNode } from "react";
import { Combobox } from "@base-ui/react/combobox";
import { cn } from "../../lib/cn";
import { useRegisterFluidHoverItem } from "../../hooks/use-fluid-hover";
import type { PickerOption, PickerOptionRenderState, PickerSize } from "./types";
import { pickerOptionVariants } from "./variants";

function CheckIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-primary"
    >
      <path
        d="M3.5 8.2L6.6 11.3L12.5 5"
        pathLength={1}
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="pp-check-draw"
      />
    </svg>
  );
}

export interface PickerOptionRowProps {
  option: PickerOption;
  index: number;
  size: PickerSize;
  disabled: boolean;
  fitContent?: boolean;
  registerItem: (index: number, element: HTMLElement | null) => void;
  renderOption?: (option: PickerOption, state: PickerOptionRenderState) => ReactNode;
}

export function PickerOptionRow({
  option,
  index,
  size,
  disabled,
  fitContent = false,
  registerItem,
  renderOption,
}: PickerOptionRowProps) {
  const itemRef = useRef<HTMLDivElement>(null);
  useRegisterFluidHoverItem(registerItem, index, itemRef);

  return (
    <Combobox.Item
      ref={itemRef}
      value={option.value}
      disabled={disabled}
      data-slot="picker-option"
      className={cn(pickerOptionVariants({ size }), fitContent && "w-max min-w-full")}
      render={(props, state) => (
        <div {...props}>
          {renderOption ? (
            renderOption(option, {
              selected: state.selected,
              highlighted: state.highlighted,
              disabled: state.disabled,
            })
          ) : (
            <>
              <span
                className={
                  fitContent
                    ? "flex shrink-0 items-center gap-2"
                    : "flex min-w-0 flex-1 items-center gap-2"
                }
              >
                {option.icon ? (
                  <span
                    aria-hidden="true"
                    className="inline-flex shrink-0 items-center [&>svg]:size-4"
                  >
                    {option.icon}
                  </span>
                ) : null}
                <span
                  className={
                    fitContent ? "flex shrink-0 flex-col" : "flex min-w-0 flex-1 flex-col"
                  }
                >
                  <span className={fitContent ? "whitespace-nowrap" : "truncate"}>
                    {option.label}
                  </span>
                  {option.description ? (
                    <span
                      className={
                        fitContent
                          ? "whitespace-nowrap text-pp-sm font-normal text-assist"
                          : "truncate text-pp-sm font-normal text-assist"
                      }
                    >
                      {option.description}
                    </span>
                  ) : null}
                </span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-2">
                {option.meta ? (
                  <span className="text-pp-sm font-normal text-assist tabular-nums">
                    {option.meta}
                  </span>
                ) : null}
                <Combobox.ItemIndicator className="inline-flex items-center">
                  <CheckIcon />
                </Combobox.ItemIndicator>
              </span>
            </>
          )}
        </div>
      )}
    />
  );
}
