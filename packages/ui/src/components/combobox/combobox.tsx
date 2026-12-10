import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useDensity, useLocale } from "../../config/config-provider";
import { useItemPressClose } from "../../hooks/use-item-press-close";
import { PopupShield } from "../../lib/popup";
import {
  CREATE_VALUE,
  ComboboxContext,
  ComboboxHighlightContext,
  isCreateItem,
  itemLabel,
  itemValue,
  toValues,
  type ComboboxHighlight,
  type ComboboxItemData,
  type ComboboxValue,
} from "./context";
import type { ComboboxSize } from "./theme";

const ALWAYS_HIGHLIGHT = "always" as unknown as boolean;

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export interface ComboboxProps<
  T extends ComboboxItemData = ComboboxItemData,
  Multiple extends boolean = false,
> {
  /**
   * Compound children such as `ComboboxInput` / `ComboboxChips` and `ComboboxContent`.
   * @zh 子组件内容，通常包含 `ComboboxInput` 或 `ComboboxChips` 与 `ComboboxContent`。
   */
  children: ReactNode;
  /**
   * Options dataset passed to the combobox. Accepts strings or `{ value, label }` objects.
   * @zh 选项数据集，支持字符串数组或 `{ value, label }` 对象数组。
   */
  items: readonly T[];
  /**
   * Enables multiple selection when true; pair with `ComboboxChips`.
   * @zh 是否开启多选模式；开启后值类型为 `string[]`，推荐配合 `ComboboxChips` 使用。
   * @default false
   */
  multiple?: Multiple;
  /**
   * Controlled selected value (`string` in single mode, `string[]` in multiple mode).
   * @zh 受控选中值（单选为 `string`，多选为 `string[]`）。
   */
  value?: ComboboxValue<Multiple>;
  /**
   * Initial selected value in uncontrolled mode.
   * @zh 非受控模式下的默认选中值。
   */
  defaultValue?: ComboboxValue<Multiple>;
  /**
   * Callback fired when the selected value changes.
   * @zh 选中值变化时的回调函数。
   */
  onValueChange?: (value: ComboboxValue<Multiple>) => void;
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
   * Custom filter predicate matching an item against the typed query.
   * @zh 自定义过滤函数，默认按选项标签做不区分大小写的包含匹配。
   */
  filter?: (item: T, query: string) => boolean;
  /**
   * Enables a trailing create option whenever the typed query does not exactly match any item.
   * @zh 当输入内容未精确匹配任何已有选项时提供“创建新选项”入口；返回新选项即可自动选中。
   */
  onCreate?: (query: string) => T | void;
  /**
   * Custom label renderer for the create option row.
   * @zh 自定义“创建新选项”行的展示文案。
   */
  createLabel?: (query: string) => ReactNode;
  /**
   * In multiple mode, hides already-selected items from the dropdown list.
   * @zh 多选模式下是否在下拉列表中隐藏已选中的选项。
   * @default false
   */
  hideSelected?: boolean;
  /**
   * Whether the combobox is disabled.
   * @zh 是否禁用组合框。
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
   * Size preset applied to both field and popup. Follows `ConfigProvider` density when omitted.
   * @zh 输入框与浮层列表的尺寸预设；未指定时自动跟随 `ConfigProvider` 的全局密度配置。
   * @default "md"
   */
  size?: ComboboxSize;
}

export function Combobox<
  T extends ComboboxItemData = ComboboxItemData,
  Multiple extends boolean = false,
>({
  children,
  items,
  multiple,
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  filter,
  onCreate,
  createLabel,
  hideSelected = false,
  disabled = false,
  name,
  required,
  size,
}: ComboboxProps<T, Multiple>) {
  const density = useDensity();
  const locale = useLocale();
  const resolvedSize: ComboboxSize = size ?? (density === "compact" ? "sm" : "md");
  const isMultiple = Boolean(multiple);

  const [internalValues, setInternalValues] = useState<string[]>(() => toValues(defaultValue));
  const [inputValue, setInputValue] = useState("");
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [highlight, setHighlight] = useState<ComboboxHighlight | null>(null);
  const anchorRef = useRef<HTMLDivElement | null>(null);

  const controlledValues = useMemo(() => toValues(value), [value]);
  const values = value !== undefined ? controlledValues : internalValues;
  const isOpen = open !== undefined ? open : internalOpen;

  const query = inputValue.trim();
  const createItem = useMemo<ComboboxItemData | null>(() => {
    if (!onCreate || query === "") return null;
    const lower = query.toLocaleLowerCase();
    const exists = items.some((item) => itemLabel(item).toLocaleLowerCase() === lower);
    return exists ? null : { value: CREATE_VALUE, label: query };
  }, [onCreate, query, items]);

  const itemsByValue = useMemo(() => {
    const map = new Map<string, ComboboxItemData>();
    for (const item of items) {
      map.set(itemValue(item), item);
    }
    if (createItem) {
      map.set(CREATE_VALUE, createItem);
    }
    return map;
  }, [items, createItem]);

  const selectedItems = useMemo(
    () =>
      values
        .map((v) => itemsByValue.get(v))
        .filter((item): item is ComboboxItemData => item !== undefined),
    [values, itemsByValue]
  );

  const hideChecked = hideSelected && isMultiple;
  const listItems = useMemo<readonly ComboboxItemData[]>(() => {
    const visible = hideChecked ? items.filter((item) => !values.includes(itemValue(item))) : items;
    return createItem ? [...visible, createItem] : visible;
  }, [items, hideChecked, values, createItem]);

  const allSelected = hideChecked && query === "" && items.length > 0 && listItems.length === 0;

  const onCreateRef = useRef(onCreate);
  useIsoLayoutEffect(() => {
    onCreateRef.current = onCreate;
  });

  const handleValueChange = useCallback(
    (next: ComboboxItemData[] | ComboboxItemData | null) => {
      const picked = Array.isArray(next) ? next : next == null ? [] : [next];
      const created = picked.find(isCreateItem);
      let nextValues = picked.filter((item) => !isCreateItem(item)).map(itemValue);

      if (created) {
        const made = onCreateRef.current?.(itemLabel(created));
        if (made == null) {
          if (!isMultiple) return;
        } else {
          nextValues = [...nextValues, itemValue(made)];
        }
      }

      if (isMultiple) {
        const pickedSet = new Set(nextValues);
        const kept = values.filter((v) => !itemsByValue.has(v) || pickedSet.has(v));
        const keptSet = new Set(kept);
        nextValues = [...kept, ...nextValues.filter((v) => !keptSet.has(v))];
      }

      if (value === undefined) {
        setInternalValues(nextValues);
      }
      onValueChange?.((isMultiple ? nextValues : (nextValues[0] ?? "")) as ComboboxValue<Multiple>);
    },
    [value, onValueChange, isMultiple, values, itemsByValue]
  );

  const applyOpen = useCallback(
    (nextOpen: boolean) => {
      if (open === undefined) {
        setInternalOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
    },
    [open, onOpenChange]
  );
  const handleOpenChange = useItemPressClose(applyOpen, !isMultiple);

  const { contains } = ComboboxPrimitive.useFilter();
  const filterFn = useMemo(() => {
    if (!filter && !createItem) return undefined;
    const match = filter
      ? (item: ComboboxItemData, q: string) => filter(item as T, q)
      : (item: ComboboxItemData, q: string) => contains(item, q, itemLabel);
    return (item: ComboboxItemData, q: string) => isCreateItem(item) || match(item, q);
  }, [filter, createItem, contains]);

  const createRow = createItem
    ? createLabel
      ? createLabel(query)
      : locale.select.create.replace("{query}", query)
    : null;

  const ctx = useMemo(
    () => ({
      values,
      multiple: isMultiple,
      inputValue,
      open: isOpen,
      size: resolvedSize,
      anchorRef,
      disabled,
      itemsByValue,
      createRow,
      allSelected,
    }),
    [
      values,
      isMultiple,
      inputValue,
      isOpen,
      resolvedSize,
      disabled,
      itemsByValue,
      createRow,
      allSelected,
    ]
  );

  return (
    <ComboboxContext.Provider value={ctx}>
      <ComboboxHighlightContext.Provider value={highlight}>
        <ComboboxPrimitive.Root<ComboboxItemData, boolean>
          items={listItems}
          multiple={isMultiple}
          value={isMultiple ? selectedItems : (selectedItems[0] ?? null)}
          onValueChange={handleValueChange}
          isItemEqualToValue={(a: ComboboxItemData, b: ComboboxItemData) =>
            itemValue(a) === itemValue(b)
          }
          itemToStringLabel={itemLabel}
          itemToStringValue={itemValue}
          filter={filterFn}
          open={isOpen}
          onOpenChange={handleOpenChange}
          onInputValueChange={(next) => setInputValue(next)}
          autoHighlight={ALWAYS_HIGHLIGHT}
          onItemHighlighted={(item, details) =>
            setHighlight(
              item === undefined
                ? null
                : {
                    index: details.index,
                    keyboard: details.reason !== "pointer",
                    auto: details.reason === "none",
                  }
            )
          }
          disabled={disabled}
          name={name}
          required={required}
          modal={false}
        >
          {children}
        </ComboboxPrimitive.Root>
        <PopupShield open={isOpen} anchor={anchorRef} />
      </ComboboxHighlightContext.Provider>
    </ComboboxContext.Provider>
  );
}

Combobox.displayName = "Combobox";
