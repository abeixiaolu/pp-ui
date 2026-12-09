import type { ReactNode } from "react";

export type SelectSize = "lg" | "md" | "sm";
export type SelectVariant = "outline" | "borderless";
export type SelectValue = string | string[] | null;

export interface SelectOption {
  /**
   * Unique value submitted and stored when this option is selected.
   * @zh 选项的唯一值，选中时提交并存储。
   */
  value: string;
  /**
   * Primary display text for the option.
   * @zh 选项主文案。
   */
  label: string;
  /**
   * Optional secondary description shown below the label.
   * @zh 选项副标题描述，显示在主文案下方。
   */
  description?: string;
  /**
   * Prevents selecting or highlighting this option.
   * @zh 是否禁用该选项。
   * @default false
   */
  disabled?: boolean;
  /**
   * Optional leading icon rendered before the label.
   * @zh 选项左侧的前缀图标。
   */
  icon?: ReactNode;
  /**
   * Optional trailing metadata rendered before the checkmark.
   * @zh 选项右侧的辅助信息（显示在勾选图标左侧）。
   */
  meta?: ReactNode;
}

export interface SelectOptionGroup {
  /**
   * Group heading displayed above its options.
   * @zh 选项分组标题。
   */
  label: string;
  /**
   * Options belonging to this group.
   * @zh 该分组下的选项列表。
   */
  options: SelectOption[];
}

export type SelectOptionItem = SelectOption | SelectOptionGroup;

export interface SelectOptionRenderState {
  selected: boolean;
  highlighted: boolean;
  disabled: boolean;
}

export interface SelectProps {
  /**
   * Additional CSS classes merged onto the trigger container.
   * @zh 合并到选择器触发器根元素的自定义 CSS 类名。
   */
  className?: string;
  /**
   * Additional CSS classes merged onto the dropdown popup.
   * @zh 合并到下拉面板的自定义 CSS 类名。
   */
  popupClassName?: string;
  /**
   * Flat or grouped list of selectable options.
   * @zh 选项数据列表，支持扁平选项与分组选项混用。
   */
  options: SelectOptionItem[];
  /**
   * Enables multi-selection with wrapping tags.
   * @zh 是否开启多选模式，多选时以可换行标签展示已选项。
   * @default false
   */
  multiple?: boolean;
  /**
   * Controlled selected value (`string | null` in single mode, `string[]` in multiple mode).
   * @zh 受控选中值（单选为 `string | null`，多选为 `string[]`）。
   */
  value?: SelectValue;
  /**
   * Initial selected value for uncontrolled usage.
   * @zh 非受控模式下的默认选中值。
   */
  defaultValue?: SelectValue;
  /**
   * Called when the selected value changes.
   * @zh 选中值变化时触发的回调。
   */
  onValueChange?: (value: SelectValue) => void;
  /**
   * Controlled open state of the dropdown.
   * @zh 受控下拉展开状态。
   */
  open?: boolean;
  /**
   * Initial open state for uncontrolled usage.
   * @zh 非受控模式下的默认展开状态。
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * Called when the dropdown opens or closes.
   * @zh 下拉展开状态变化时触发的回调。
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Placeholder text shown when no value is selected. Defaults to locale text.
   * @zh 未选择时的占位提示文案，默认跟随当前语言包。
   */
  placeholder?: string;
  /**
   * Height and padding preset. Follows `ConfigProvider` density when omitted.
   * @zh 选择器尺寸预设；未指定时自动跟随 `ConfigProvider` 全局密度。
   * @default "md"
   */
  size?: SelectSize;
  /**
   * Visual style variant of the trigger surface.
   * @zh 选择器触发器的视觉变体；`borderless` 适用于工具栏或嵌入式行级布局。
   * @default "outline"
   */
  variant?: SelectVariant;
  /**
   * Disables interaction and applies disabled styling.
   * @zh 是否禁用选择器。
   * @default false
   */
  disabled?: boolean;
  /**
   * Marks the field as invalid with error border styling.
   * @zh 是否处于校验错误状态。
   * @default false
   */
  invalid?: boolean;
  /**
   * Shows a clear button when a value is selected.
   * @zh 有选中值时是否显示清空按钮。
   * @default true
   */
  allowClear?: boolean;
  /**
   * Enables a search input inside the dropdown to filter options.
   * @zh 是否在下拉面板顶部启用搜索框以筛选选项。
   * @default false
   */
  searchable?: boolean;
  /**
   * Controlled search query string.
   * @zh 受控搜索关键词。
   */
  searchValue?: string;
  /**
   * Called when the search input value changes.
   * @zh 搜索关键词变化时触发的回调，可用于远程搜索。
   */
  onSearchChange?: (query: string) => void;
  /**
   * Placeholder for the dropdown search input. Defaults to locale text.
   * @zh 搜索框占位文案，默认跟随当前语言包。
   */
  searchPlaceholder?: string;
  /**
   * Custom filter predicate, or `false` to disable client-side filtering for remote search.
   * @zh 自定义筛选函数；传入 `false` 可关闭本地筛选以配合远程搜索。
   */
  filterOption?: false | ((option: SelectOption, query: string) => boolean);
  /**
   * Shows a loading indicator in the trigger and dropdown.
   * @zh 是否处于加载中状态。
   * @default false
   */
  loading?: boolean;
  /**
   * Custom content rendered when no options match. Defaults to locale empty text.
   * @zh 无选项或搜索无结果时的空状态内容。
   */
  emptyContent?: ReactNode;
  /**
   * Maximum number of tags displayed in multiple mode before collapsing into a `+N` badge.
   * @zh 多选模式下最多展示的标签数量，超出部分折叠为 `+N`。
   */
  maxTagCount?: number;
  /**
   * Custom renderer for the collapsed overflow tag badge.
   * @zh 自定义超出 `maxTagCount` 时的折叠标签内容。
   */
  maxTagPlaceholder?: (omittedOptions: SelectOption[]) => ReactNode;
  /**
   * Maximum number of options that can be selected in multiple mode.
   * @zh 多选模式下最多可选中的选项数量。
   */
  maxCount?: number;
  /**
   * Shows a select-all and clear-all action bar in multiple mode.
   * @zh 多选模式下是否在下拉顶部显示全选 / 清空已选操作栏。
   * @default false
   */
  showSelectAll?: boolean;
  /**
   * Icon rendered before the selected value in the trigger.
   * @zh 触发器左侧的前缀图标。
   */
  leadingIcon?: ReactNode;
  /**
   * Custom renderer for each dropdown option row.
   * @zh 自定义下拉选项行的渲染内容。
   */
  renderOption?: (option: SelectOption, state: SelectOptionRenderState) => ReactNode;
  /**
   * Custom renderer for the selected value display in single mode.
   * @zh 单选模式下自定义已选值的展示内容。
   */
  renderValue?: (selected: SelectOption) => ReactNode;
  /**
   * Custom header slot rendered at the top of the dropdown panel.
   * @zh 下拉面板顶部的自定义插槽。
   */
  dropdownHeader?: ReactNode;
  /**
   * Custom footer slot rendered at the bottom of the dropdown panel.
   * @zh 下拉面板底部的自定义插槽。
   */
  dropdownFooter?: ReactNode;
  /**
   * Matches the dropdown width to the trigger width when true.
   * @zh 下拉面板宽度是否与触发器保持一致。
   * @default true
   */
  dropdownMatchTriggerWidth?: boolean;
  /**
   * Form field name used for hidden input submission.
   * @zh 表单提交时使用的字段名。
   */
  name?: string;
  /**
   * Accessible label for the combobox trigger.
   * @zh 供无障碍辅助技术读取的标签。
   */
  "aria-label"?: string;
  /**
   * ID of the element that labels the combobox trigger.
   * @zh 关联外部标签元素的 ID。
   */
  "aria-labelledby"?: string;
  /**
   * ID of the element that describes the combobox trigger.
   * @zh 关联外部描述元素的 ID。
   */
  "aria-describedby"?: string;
  /**
   * Marks the combobox as invalid for assistive technologies.
   * @zh 供无障碍辅助技术读取的校验错误标识。
   */
  "aria-invalid"?: boolean;
  /**
   * Element ID assigned to the combobox trigger.
   * @zh 触发器元素的 ID。
   */
  id?: string;
}

export function isOptionGroup(item: SelectOptionItem): item is SelectOptionGroup {
  return "options" in item;
}
