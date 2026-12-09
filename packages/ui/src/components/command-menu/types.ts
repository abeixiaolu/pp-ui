import type { ComponentPropsWithoutRef, KeyboardEvent, MutableRefObject, ReactNode } from "react";
import type { DialogContentProps, DialogProps, DialogSize } from "../dialog";
import type { InputProps } from "../input";

export interface CommandMenuDialogProps extends Omit<DialogProps, "children"> {
  /**
   * Dialog body content, typically a `CommandMenu` instance.
   * @zh 对话框内部渲染的内容，通常为 `CommandMenu` 组件。
   */
  children?: ReactNode;
  /**
   * Maximum width preset of the dialog container.
   * @zh 弹窗容器的最大宽度尺寸档位。
   * @default "lg"
   */
  size?: DialogSize;
  /**
   * Accessible label applied to the dialog surface. Defaults to the localized search placeholder.
   * @zh 对话框的无障碍名称；未指定时默认使用当前语言的搜索占位文案。
   */
  label?: string;
  /**
   * Additional CSS classes merged onto the dialog content container.
   * @zh 合并到对话框弹窗容器的自定义 CSS 类名。
   */
  contentClassName?: string;
  /**
   * Additional CSS classes merged onto the backdrop overlay.
   * @zh 合并到遮罩层的自定义 CSS 类名。
   */
  backdropClassName?: string;
  /**
   * Portal mount container element.
   * @zh 弹窗 Portal 挂载的目标容器。
   */
  container?: DialogContentProps["container"];
  /**
   * Whether to keep the portal mounted while closed.
   * @zh 关闭时是否保留 Portal 节点在 DOM 中。
   * @default false
   */
  keepMounted?: DialogContentProps["keepMounted"];
}

export interface CommandMenuProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Whether keyboard navigation wraps around when reaching the start or end of the list.
   * @zh 键盘上下导航到达列表首尾时是否循环跳转。
   * @default true
   */
  loop?: boolean;
}

export interface CommandMenuInputProps extends Omit<InputProps, "variant" | "size" | "allowClear"> {
  /**
   * Additional CSS classes merged onto the outer input bar wrapper.
   * @zh 合并到输入栏外层容器的自定义 CSS 类名。
   */
  wrapperClassName?: string;
  /**
   * Optional trailing slot rendered on the right side of the input bar, such as a mode badge or clear/close button.
   * @zh 渲染在输入栏右侧的可选扩展槽位，可用于放置模式徽标、清空或关闭按钮。
   */
  trailing?: ReactNode;
}

export interface CommandMenuListProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Additional CSS classes merged onto the inner scroll viewport.
   * @zh 合并到内层滚动视口的自定义 CSS 类名。
   */
  viewportClassName?: string;
  /**
   * Accessible label for the command list region. Defaults to the localized search placeholder.
   * @zh 命令列表区域的无障碍名称；未指定时默认使用当前语言的搜索占位文案。
   */
  label?: string;
}

export interface CommandMenuGroupProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Optional group heading rendered above the grouped items.
   * @zh 分组顶部的可选标题内容。
   */
  heading?: ReactNode;
}

export interface CommandMenuItemProps extends Omit<ComponentPropsWithoutRef<"button">, "onSelect"> {
  /**
   * Leading icon displayed before the item label.
   * @zh 命令项左侧的前置图标。
   */
  icon?: ReactNode;
  /**
   * Secondary description text displayed after the item label on the same baseline.
   * @zh 与主文案同行展示的辅助描述信息。
   */
  description?: ReactNode;
  /**
   * Keyboard shortcut displayed on the right side using `KbdGroup`.
   * @zh 右侧展示的快捷键定义，内部使用 `KbdGroup` 渲染。
   */
  shortcut?: string | readonly string[];
  /**
   * Optional badge or status indicator displayed before the shortcut.
   * @zh 渲染在快捷键左侧的可选徽标或状态标签。
   */
  badge?: ReactNode;
  /**
   * Overrides the highlighted active state of the item.
   * @zh 显式覆盖当前命令项的激活高亮状态。
   */
  active?: boolean;
  /**
   * Prevents the item from being focused via keyboard navigation or selected.
   * @zh 是否禁用该命令项；禁用后键盘导航将自动跳过且无法触发选择。
   * @default false
   */
  disabled?: boolean;
  /**
   * Renders the row in the destructive (error) color.
   * @zh 是否以危险操作样式展示该命令项。
   * @default false
   */
  destructive?: boolean;
  /**
   * Callback fired when the item is clicked or confirmed via `Enter`.
   * @zh 点击命令项或按 `Enter` 确认时触发的回调函数。
   */
  onSelect?: () => void;
  /**
   * Footer action label while this item is highlighted. Defaults to the item children text.
   * @zh 该项高亮时页脚展示的动作文案；默认回退为命令项主文案。
   */
  action?: string;
}

export interface CommandMenuEmptyProps extends ComponentPropsWithoutRef<"div"> {}

export interface CommandMenuHint {
  /**
   * Visible label rendered before the keycaps.
   * @zh 展示在按键帽前方的提示文案。
   */
  label: string;
  /**
   * Shortcut keys shown as compact keycaps.
   * @zh 以紧凑键帽展示的快捷键。
   */
  keys: string | readonly string[];
}

export interface CommandMenuFooterProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Replaces the default navigation hints.
   * @zh 覆盖底部默认导航提示项。
   */
  hints?: readonly CommandMenuHint[];
  /**
   * Trailing action label for the highlighted row (e.g. "打开日历"). Pass `null` to hide.
   * @zh 当前高亮项的尾部动作文案（如「打开日历」）；传 `null` 可隐藏。
   */
  action?: string | null;
}

export interface CommandMenuItemRecord {
  id: string;
  element: HTMLElement;
  disabled: boolean;
  action?: string;
  onSelectRef: MutableRefObject<(() => void) | undefined>;
}

export interface CommandMenuContextValue {
  listId: string;
  activeId: string | null;
  activeIndex: number;
  activeAction: string | null;
  items: readonly CommandMenuItemRecord[];
  lastListHeight: number | null;
  setLastListHeight: (height: number) => void;
  setActiveIndex: (index: number) => void;
  setActiveId: (id: string | null) => void;
  registerItem: (record: CommandMenuItemRecord) => void;
  unregisterItem: (id: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}
