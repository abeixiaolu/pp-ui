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
    "name": "AlertCircleIcon",
    "slug": "alert-circle",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "ArrowLeftIcon",
    "slug": "arrow-left",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "ArrowRightIcon",
    "slug": "arrow-right",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "ArrowUpRightIcon",
    "slug": "arrow-up-right",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "BoldIcon",
    "slug": "bold",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "BoltIcon",
    "slug": "bolt",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "CheckIcon",
    "slug": "check",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "ChevronDownIcon",
    "slug": "chevron-down",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "ChevronLeftIcon",
    "slug": "chevron-left",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "ChevronRightIcon",
    "slug": "chevron-right",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "ChevronUpIcon",
    "slug": "chevron-up",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "CircleCheckIcon",
    "slug": "circle-check",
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
    "name": "CodeChevronsIcon",
    "slug": "code-chevrons",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "CopyIcon",
    "slug": "copy",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "FileTextIcon",
    "slug": "file-text",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "HomeIcon",
    "slug": "home",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "InfoIcon",
    "slug": "info",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "ItalicIcon",
    "slug": "italic",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "KeyboardIcon",
    "slug": "keyboard",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "LineChartIcon",
    "slug": "line-chart",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "LoaderCircleIcon",
    "slug": "loader-circle",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "MenuIcon",
    "slug": "menu",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "MinusIcon",
    "slug": "minus",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "MonitorIcon",
    "slug": "monitor",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "MoonIcon",
    "slug": "moon",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "MoreHorizontalIcon",
    "slug": "more-horizontal",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "PaletteIcon",
    "slug": "palette",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "PlayIcon",
    "slug": "play",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "PlusIcon",
    "slug": "plus",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "RefreshIcon",
    "slug": "refresh",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "RotateCcwIcon",
    "slug": "rotate-ccw",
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
    "name": "SettingsIcon",
    "slug": "settings",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "ShieldCheckIcon",
    "slug": "shield-check",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "SidebarLeftIcon",
    "slug": "sidebar-left",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "SidebarRightIcon",
    "slug": "sidebar-right",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "SparklesIcon",
    "slug": "sparkles",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "SunIcon",
    "slug": "sun",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "TrashIcon",
    "slug": "trash",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "UnderlineIcon",
    "slug": "underline",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "XCircleIcon",
    "slug": "x-circle",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "ZoomScanIcon",
    "slug": "zoom-scan",
    "category": "outline",
    "viewBox": "0 0 24 24"
  }
];
