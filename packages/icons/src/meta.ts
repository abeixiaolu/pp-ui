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
    "name": "AlertCircleFillIcon",
    "slug": "alert-circle",
    "category": "filled",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "AlertCircleIcon",
    "slug": "alert-circle",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "ArrowLeftIcon",
    "slug": "arrow-left",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "ArrowRightIcon",
    "slug": "arrow-right",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "ArrowUpRightIcon",
    "slug": "arrow-up-right",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "BoldIcon",
    "slug": "bold",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "BoltIcon",
    "slug": "bolt",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "CheckIcon",
    "slug": "check",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "ChevronDownIcon",
    "slug": "chevron-down",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "ChevronLeftIcon",
    "slug": "chevron-left",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "ChevronRightIcon",
    "slug": "chevron-right",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "ChevronUpIcon",
    "slug": "chevron-up",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "CircleCheckFillIcon",
    "slug": "circle-check",
    "category": "filled",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "CircleCheckIcon",
    "slug": "circle-check",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "CloseIcon",
    "slug": "close",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "CodeChevronsIcon",
    "slug": "code-chevrons",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "CopyIcon",
    "slug": "copy",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "FileTextIcon",
    "slug": "file-text",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "HomeIcon",
    "slug": "home",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "InfoFillIcon",
    "slug": "info",
    "category": "filled",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "InfoIcon",
    "slug": "info",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "ItalicIcon",
    "slug": "italic",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "KeyboardIcon",
    "slug": "keyboard",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "LineChartIcon",
    "slug": "line-chart",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "LoaderCircleIcon",
    "slug": "loader-circle",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "MenuIcon",
    "slug": "menu",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "MinusIcon",
    "slug": "minus",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "MonitorIcon",
    "slug": "monitor",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "MoonIcon",
    "slug": "moon",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "MoreHorizontalIcon",
    "slug": "more-horizontal",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "PaletteIcon",
    "slug": "palette",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "PlayIcon",
    "slug": "play",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "PlusIcon",
    "slug": "plus",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "RefreshIcon",
    "slug": "refresh",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "RotateCcwIcon",
    "slug": "rotate-ccw",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "SearchIcon",
    "slug": "search",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "SettingsIcon",
    "slug": "settings",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "ShieldCheckIcon",
    "slug": "shield-check",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "ShuffleIcon",
    "slug": "shuffle",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "SidebarLeftIcon",
    "slug": "sidebar-left",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "SidebarRightIcon",
    "slug": "sidebar-right",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "SparklesIcon",
    "slug": "sparkles",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "SunIcon",
    "slug": "sun",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "TrashIcon",
    "slug": "trash",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "UnderlineIcon",
    "slug": "underline",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "XCircleFillIcon",
    "slug": "x-circle",
    "category": "filled",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "XCircleIcon",
    "slug": "x-circle",
    "category": "outline",
    "viewBox": "0 0 16 16"
  },
  {
    "name": "ZoomScanIcon",
    "slug": "zoom-scan",
    "category": "outline",
    "viewBox": "0 0 16 16"
  }
];
