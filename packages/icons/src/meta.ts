import type { IconCategory } from "./create-icon";

export interface IconMeta {
  /**
   * Exported React component name.
   * @zh 导出的 React 组件名。
   */
  name: string;
  /**
   * Source SVG slug without extension.
   * @zh 源 SVG 文件名（不含扩展名）。
   */
  slug: string;
  /**
   * Icon visual category.
   * @zh 图标视觉分类。
   */
  category: IconCategory;
  /**
   * SVG viewBox string.
   * @zh SVG viewBox 属性。
   */
  viewBox: string;
}

export const ICONS_META: readonly IconMeta[] = [
  {
    "name": "AddIcon",
    "slug": "add",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "ArrowDownIcon",
    "slug": "arrow-down",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "CloseIcon",
    "slug": "close",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "DocumentIcon",
    "slug": "document",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "ErrorIcon",
    "slug": "error",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "InformationIcon",
    "slug": "information",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "LoadingIcon",
    "slug": "loading",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "SearchIcon",
    "slug": "search",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "SelectedIcon",
    "slug": "selected",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "SuccessIcon",
    "slug": "success",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "WarningIcon",
    "slug": "warning",
    "category": "outline",
    "viewBox": "0 0 24 24"
  }
];
