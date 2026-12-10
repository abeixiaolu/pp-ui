import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import {
  forwardRef,
  memo,
  useCallback,
  useContext,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { useLocale } from "../../config/config-provider";
import { useRegisterFluidHoverItem } from "../../hooks/use-fluid-hover";
import { cn } from "../../lib/cn";
import {
  ComboboxContentContext,
  ComboboxItemIndexContext,
  useComboboxContext,
} from "./context";
import { comboboxPopupVariants } from "./theme";

export interface ComboboxItemProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /**
   * Value string identifying this item.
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

export const ComboboxItem = memo(
  forwardRef<HTMLDivElement, ComboboxItemProps>(function ComboboxItem(
    { className, children, leadingIcon, value, disabled = false, ...props },
    ref
  ) {
    const comboboxCtx = useComboboxContext();
    const contentCtx = useContext(ComboboxContentContext);
    const index = useContext(ComboboxItemIndexContext);
    const internalRef = useRef<HTMLDivElement>(null);
    const styles = comboboxPopupVariants({ size: comboboxCtx.size });

    useRegisterFluidHoverItem(contentCtx?.registerItem, index, internalRef);

    const item = comboboxCtx.itemsByValue.get(value) ?? value;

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
      <ComboboxPrimitive.Item
        ref={setRefs}
        value={item}
        index={index}
        disabled={disabled}
        data-slot="combobox-item"
        data-value={value}
        className={cn(contentCtx?.itemShapeClass ?? "rounded-pp-xs", styles.item(), className)}
        {...props}
      >
        {leadingIcon ? (
          <span className="inline-flex size-4 shrink-0 items-center justify-center text-icon">
            {leadingIcon}
          </span>
        ) : null}
        <span className="grid min-w-0 flex-1 items-center">
          <span className="col-start-1 row-start-1 truncate in-data-selected:font-medium">
            {children}
          </span>
          <span
            aria-hidden="true"
            className="invisible col-start-1 row-start-1 truncate font-medium"
          >
            {children}
          </span>
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "inline-flex shrink-0 items-center justify-center text-primary",
            comboboxCtx.size === "sm" ? "size-3.5" : "size-4"
          )}
        >
          <ComboboxPrimitive.ItemIndicator keepMounted={false}>
            <svg
              viewBox="0 0 16 16"
              fill="none"
              className="size-full stroke-current stroke-2"
              aria-hidden="true"
            >
              <path
                d="M3.5 8.5L6.5 11.5L12.5 4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray={1}
                className="pp-check-draw"
              />
            </svg>
          </ComboboxPrimitive.ItemIndicator>
        </span>
      </ComboboxPrimitive.Item>
    );
  })
);

ComboboxItem.displayName = "ComboboxItem";

export interface ComboboxEmptyProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Message shown when `hideSelected` empties the list because all items are selected.
   * @zh 开启 `hideSelected` 且所有选项均已选中时展示的自定义文案。
   */
  allSelected?: ReactNode;
}

export const ComboboxEmpty = forwardRef<HTMLDivElement, ComboboxEmptyProps>(function ComboboxEmpty(
  { className, children, allSelected, ...props },
  ref
) {
  const { allSelected: isAllSelected, size } = useComboboxContext();
  const locale = useLocale();
  const styles = comboboxPopupVariants({ size });
  const content = isAllSelected
    ? (allSelected ?? locale.select.allSelected)
    : (children ?? locale.common.empty);

  return (
    <ComboboxPrimitive.Empty
      ref={ref}
      data-slot="combobox-empty"
      className={cn(styles.empty(), className)}
      {...props}
    >
      {content}
    </ComboboxPrimitive.Empty>
  );
});

ComboboxEmpty.displayName = "ComboboxEmpty";
