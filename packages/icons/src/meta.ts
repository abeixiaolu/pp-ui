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
    "name": "ArrowRightIcon",
    "slug": "arrow-right",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "ArrowUpIcon",
    "slug": "arrow-up",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "CardCareIcon",
    "slug": "card-care",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "CaretDownFillIcon",
    "slug": "caret-down",
    "category": "filled",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "CaretUpFillIcon",
    "slug": "caret-up",
    "category": "filled",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "CloseFillIcon",
    "slug": "close",
    "category": "filled",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "CloseIcon",
    "slug": "close",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "CompanyIcon",
    "slug": "company",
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
    "name": "CouponsFillIcon",
    "slug": "coupons",
    "category": "filled",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "CustomerServiceIcon",
    "slug": "customer-service",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "DateIcon",
    "slug": "date",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "DeleteIcon",
    "slug": "delete",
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
    "name": "DownloadIcon",
    "slug": "download",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "EditIcon",
    "slug": "edit",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "EmailFillIcon",
    "slug": "email",
    "category": "filled",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "EmailIcon",
    "slug": "email",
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
    "name": "ExchangeIcon",
    "slug": "exchange",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "ExpandIcon",
    "slug": "expand",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "FastIcon",
    "slug": "fast",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "FilterIcon",
    "slug": "filter",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "FundDeclarationIcon",
    "slug": "fund-declaration",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "FxManagementIcon",
    "slug": "fx-management",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "HideIcon",
    "slug": "hide",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "HomePageFillIcon",
    "slug": "home-page",
    "category": "filled",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "InformationIcon",
    "slug": "information",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "IphoneFillIcon",
    "slug": "iphone",
    "category": "filled",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "LoadingIcon",
    "slug": "loading",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "LockIcon",
    "slug": "lock",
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
    "name": "MonitorFillIcon",
    "slug": "monitor",
    "category": "filled",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "MonitorIcon",
    "slug": "monitor",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "MoreIcon",
    "slug": "more",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "NewsIcon",
    "slug": "news",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "ProfileIcon",
    "slug": "profile",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "ReceiptFillIcon",
    "slug": "receipt",
    "category": "filled",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "ReceiptIcon",
    "slug": "receipt",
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
    "name": "RefundedFillIcon",
    "slug": "refunded",
    "category": "filled",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "RiseIcon",
    "slug": "rise",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "ScheduleFillIcon",
    "slug": "schedule",
    "category": "filled",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "SearchIcon",
    "slug": "search",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "SecurityFillIcon",
    "slug": "security",
    "category": "filled",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "SecurityIcon",
    "slug": "security",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "SelectedFillIcon",
    "slug": "selected",
    "category": "filled",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "SelectedIcon",
    "slug": "selected",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "SetupFillIcon",
    "slug": "setup",
    "category": "filled",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "SetupIcon",
    "slug": "setup",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "ShowIcon",
    "slug": "show",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "ShrinkIcon",
    "slug": "shrink",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "SignOutIcon",
    "slug": "sign-out",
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
    "name": "TransactionHistoryFillIcon",
    "slug": "transaction-history",
    "category": "filled",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "TransfersFillIcon",
    "slug": "transfers",
    "category": "filled",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "UploadIcon",
    "slug": "upload",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "WalletShieldFillIcon",
    "slug": "wallet-shield",
    "category": "filled",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "WarningFillIcon",
    "slug": "warning",
    "category": "filled",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "WarningIcon",
    "slug": "warning",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "WithdrawIcon",
    "slug": "withdraw",
    "category": "outline",
    "viewBox": "0 0 24 24"
  },
  {
    "name": "ZoomIcon",
    "slug": "zoom",
    "category": "outline",
    "viewBox": "0 0 24 24"
  }
];
