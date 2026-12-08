import type { DocEntry } from "fumadocs-typescript";

export type ApiLocale = "zh" | "en";

/**
 * Fallback Chinese descriptions for props inherited from external libraries
 * (e.g. `@base-ui/react` or `@types/react`) that do not carry `@zh` JSDoc tags.
 */
const COMMON_ZH_DESCRIPTIONS: Record<string, string> = {
  className: "合并到组件根元素的自定义 CSS 类名。",
  style: "作用于组件根元素的内联样式对象或根据组件状态动态返回样式的函数。",
  disabled: "是否禁用组件交互，禁用后不可点击且呈现置灰状态。",
  render:
    "自定义底层渲染元素或渲染函数，可用于将按钮渲染为链接（如 `<a>` 或 `<Link>`）等其他标签。",
  nativeButton:
    "指示底层渲染元素是否为原生 `<button>`；当通过 `render` 替换为非原生按钮元素（如 `<a>`）时应设为 `false`。",
  focusableWhenDisabled:
    "禁用状态下是否仍允许通过键盘聚焦（默认在 `loading` 加载态下自动开启以保障无障碍体验）。",
  children: "组件内部渲染的子元素内容。",
};

/**
 * Fallback English descriptions for inherited DOM props whose `@types/react`
 * declarations have empty JSDoc comments.
 */
const COMMON_EN_DESCRIPTIONS: Record<string, string> = {
  disabled: "Prevents user interaction and applies the disabled visual state.",
  style: "Inline CSS styles applied to the root element, or a function receiving component state.",
  className: "Additional CSS classes merged onto the root element.",
};

/**
 * Component-specific Chinese overrides keyed by `<TypeName>.<propName>`.
 */
const SCOPED_ZH_DESCRIPTIONS: Record<string, string> = {};

function getTagText(entry: DocEntry, tagName: string): string | undefined {
  const tag = entry.tags.find((item) => item.name === tagName);
  const text = tag?.text?.trim();
  return text && text.length > 0 ? text : undefined;
}

export function resolvePropDescription(
  entry: DocEntry,
  locale: ApiLocale,
  typeName?: string
): string {
  if (locale === "zh") {
    const zhTag = getTagText(entry, "zh");
    if (zhTag) {
      return zhTag;
    }
    if (typeName) {
      const scoped = SCOPED_ZH_DESCRIPTIONS[`${typeName}.${entry.name}`];
      if (scoped) {
        return scoped;
      }
    }
    const common = COMMON_ZH_DESCRIPTIONS[entry.name];
    if (common) {
      return common;
    }
    return entry.description.trim();
  }

  const desc = entry.description.trim();
  if (desc) {
    return desc;
  }
  return COMMON_EN_DESCRIPTIONS[entry.name] ?? "";
}

export function resolvePropDefault(entry: DocEntry): string | undefined {
  return getTagText(entry, "default") ?? getTagText(entry, "defaultValue");
}

export const API_TABLE_HEADERS: Record<
  ApiLocale,
  {
    prop: string;
    type: string;
    defaultValue: string;
    description: string;
    required: string;
    deprecated: string;
    empty: string;
  }
> = {
  zh: {
    prop: "属性",
    type: "类型",
    defaultValue: "默认值",
    description: "说明",
    required: "必填",
    deprecated: "已废弃",
    empty: "暂无可展示的属性。",
  },
  en: {
    prop: "Prop",
    type: "Type",
    defaultValue: "Default",
    description: "Description",
    required: "Required",
    deprecated: "Deprecated",
    empty: "No properties found.",
  },
};
