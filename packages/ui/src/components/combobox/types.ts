import type { ReactNode } from "react";
import type {
  PickerAlign,
  PickerOption,
  PickerOptionGroup,
  PickerOptionItem,
  PickerOptionRenderState,
  PickerSide,
  PickerSize,
} from "../picker";

export type ComboboxSize = PickerSize;
export type ComboboxSide = PickerSide;
export type ComboboxAlign = PickerAlign;
export type ComboboxVariant = "outline" | "borderless";
export type ComboboxValue = string | string[] | null;
export type ComboboxOption = PickerOption;
export type ComboboxOptionGroup = PickerOptionGroup;
export type ComboboxOptionItem = PickerOptionItem;
export type ComboboxOptionRenderState = PickerOptionRenderState;

export interface ComboboxProps {
  /**
   * Additional CSS classes merged onto the field container.
   * @zh 合并到输入字段根元素的自定义 CSS 类名。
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
  options: ComboboxOptionItem[];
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
  value?: ComboboxValue;
  /**
   * Initial selected value for uncontrolled usage.
   * @zh 非受控模式下的默认选中值。
   */
  defaultValue?: ComboboxValue;
  /**
   * Called when the selected value changes.
   * @zh 选中值变化时触发的回调。
   */
  onValueChange?: (value: ComboboxValue) => void;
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
   * Placeholder text shown when the field is empty. Defaults to locale text.
   * @zh 字段为空时的占位提示文案，默认跟随当前语言包。
   */
  placeholder?: string;
  /**
   * Height and padding preset. Follows `ConfigProvider` density when omitted.
   * @zh 尺寸预设；未指定时自动跟随 `ConfigProvider` 全局密度。
   * @default "md"
   */
  size?: ComboboxSize;
  /**
   * Visual style variant of the field surface.
   * @zh 输入字段的视觉变体。
   * @default "outline"
   */
  variant?: ComboboxVariant;
  /**
   * Disables interaction and applies disabled styling.
   * @zh 是否禁用。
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
   * Controlled input / search query string.
   * @zh 受控输入与搜索关键词。
   */
  searchValue?: string;
  /**
   * Called when the input value changes. Use with `filterOption={false}` for remote search.
   * @zh 输入内容变化时触发；配合 `filterOption={false}` 做远程搜索。
   */
  onSearchChange?: (query: string) => void;
  /**
   * Custom filter predicate, or `false` to disable client-side filtering for remote search.
   * @zh 自定义筛选函数；传入 `false` 可关闭本地筛选以配合远程搜索。
   */
  filterOption?: false | ((option: ComboboxOption, query: string) => boolean);
  /**
   * Shows a loading indicator in the field and dropdown.
   * @zh 是否处于加载中状态。
   * @default false
   */
  loading?: boolean;
  /**
   * Custom content rendered when no options match.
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
  maxTagPlaceholder?: (omittedOptions: ComboboxOption[]) => ReactNode;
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
   * Icon rendered before the input text.
   * @zh 输入框左侧的前缀图标。
   */
  leadingIcon?: ReactNode;
  /**
   * Custom renderer for each dropdown option row.
   * @zh 自定义下拉选项行的渲染内容。
   */
  renderOption?: (option: ComboboxOption, state: ComboboxOptionRenderState) => ReactNode;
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
   * Matches the dropdown width to the field width when true.
   * @zh 下拉面板宽度是否与字段保持一致。
   * @default true
   */
  dropdownMatchTriggerWidth?: boolean;
  /**
   * Called when the input matches no option label exactly; selecting the create row invokes this.
   * @zh 输入未能精确匹配任一选项 label 时，可展示创建项。
   */
  onCreate?: (query: string) => ComboboxOption | string | void;
  /**
   * Custom label for the create row.
   * @zh 自定义创建项文案。
   */
  createLabel?: (query: string) => ReactNode;
  /**
   * In multiple mode, hide already-selected options from the dropdown list.
   * @zh 多选时是否从下拉列表中隐藏已选项。
   * @default false
   */
  hideSelected?: boolean;
  /**
   * Whether more remote options can be loaded by scrolling the list.
   * @zh 是否还有更多远程选项可通过滚动列表加载。
   * @default false
   */
  hasMore?: boolean;
  /**
   * Shows a loading indicator at the bottom of the list while fetching the next page.
   * @zh 加载下一页时在列表底部展示加载指示。
   * @default false
   */
  loadingMore?: boolean;
  /**
   * Called when the user scrolls near the bottom of the option list and `hasMore` is true.
   * @zh 用户滚动接近列表底部且 `hasMore` 为 true 时触发。
   */
  onLoadMore?: () => void;
  /**
   * Preferred side of the field to place the dropdown.
   * @zh 下拉面板相对字段的首选方位。
   * @default "bottom"
   */
  side?: ComboboxSide;
  /**
   * Alignment of the dropdown along the chosen side.
   * @zh 下拉面板在所选方位上的对齐方式。
   * @default "start"
   */
  align?: ComboboxAlign;
  /**
   * Distance in pixels between the field and the dropdown.
   * @zh 字段与下拉面板之间的间距（像素）。
   * @default 4
   */
  sideOffset?: number;
  /**
   * Element or clipping context that confines dropdown positioning.
   * @zh 限制下拉面板定位边界的元素或裁剪上下文。
   */
  collisionBoundary?: "clipping-ancestors" | Element | Element[] | null;
  /**
   * Extra space maintained from the collision boundary edges.
   * @zh 与碰撞边界边缘保持的额外间距。
   */
  collisionPadding?: number | Partial<Record<ComboboxSide, number>>;
  /**
   * Form field name used for hidden input submission.
   * @zh 表单提交时使用的字段名。
   */
  name?: string;
  /**
   * Accessible label for the combobox input.
   * @zh 供无障碍辅助技术读取的标签。
   */
  "aria-label"?: string;
  /**
   * ID of the element that labels the combobox input.
   * @zh 关联外部标签元素的 ID。
   */
  "aria-labelledby"?: string;
  /**
   * ID of the element that describes the combobox input.
   * @zh 关联外部描述元素的 ID。
   */
  "aria-describedby"?: string;
  /**
   * Marks the combobox as invalid for assistive technologies.
   * @zh 供无障碍辅助技术读取的校验错误标识。
   */
  "aria-invalid"?: boolean;
  /**
   * Element ID assigned to the combobox input.
   * @zh 输入元素的 ID。
   */
  id?: string;
}
