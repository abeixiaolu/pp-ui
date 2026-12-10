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

export const ICONS_META: readonly IconMeta[] = [];
