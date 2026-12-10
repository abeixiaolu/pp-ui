import {
  createContext,
  createElement,
  useContext,
  useMemo,
  type ComponentType,
  type ReactNode,
  type SVGProps,
} from "react";
import {
  createIcon,
  IconConfigProvider,
  useIconConfig,
  type IconComponent as PalmIconComponent,
} from "@palmpay/icons";
import { cn } from "../lib/cn";

export type IconName =
  | "search"
  | "check"
  | "chevron-down"
  | "close"
  | "spinner"
  | "info"
  | "success"
  | "warning"
  | "error";

export interface IconComponentProps extends Omit<SVGProps<SVGSVGElement>, "width" | "height"> {
  /** Icon width and height in pixels or CSS length. @default 16 */
  size?: number | string;
  /** Stroke width forwarded to outline icons. */
  strokeWidth?: number | string;
  /** Keep stroke width constant in CSS pixels regardless of `size`. */
  absoluteStrokeWidth?: boolean;
}

export type IconComponent = ComponentType<IconComponentProps>;

export type IconSlotMap = Record<IconName, IconComponent>;

/** 图标库清空后的占位组件，避免默认槽位引用缺失导出。 */
function createPlaceholderIcon(name: string): PalmIconComponent {
  return createIcon({
    name,
    viewBox: "0 0 24 24",
    category: "outline",
    nodes: [],
  });
}

const SearchIcon = createPlaceholderIcon("SearchIcon");
const SelectedIcon = createPlaceholderIcon("SelectedIcon");
const ArrowDownIcon = createPlaceholderIcon("ArrowDownIcon");
const CloseIcon = createPlaceholderIcon("CloseIcon");
const LoadingIcon = createPlaceholderIcon("LoadingIcon");
const InformationIcon = createPlaceholderIcon("InformationIcon");
const SuccessIcon = createPlaceholderIcon("SuccessIcon");
const WarningIcon = createPlaceholderIcon("WarningIcon");
const ErrorIcon = createPlaceholderIcon("ErrorIcon");

function SpinnerIcon({ size = 16, className, ...props }: IconComponentProps) {
  return (
    <LoadingIcon
      size={size}
      className={cn("animate-spin motion-reduce:animate-[spin_2s_linear_infinite]", className)}
      {...props}
    />
  );
}

export const defaultIcons: IconSlotMap = {
  search: SearchIcon,
  check: SelectedIcon,
  "chevron-down": ArrowDownIcon,
  close: CloseIcon,
  spinner: SpinnerIcon,
  info: InformationIcon,
  success: SuccessIcon,
  warning: WarningIcon,
  error: ErrorIcon,
};

const IconContext = createContext<IconSlotMap>(defaultIcons);

export interface IconProviderProps {
  /** Partial icon overrides merged on top of the inherited icon set. */
  icons?: Partial<IconSlotMap>;
  /** Default stroke width applied to outline icons within this provider. */
  strokeWidth?: number | string;
  /** Keep outline icon stroke width constant in CSS pixels regardless of `size`. */
  absoluteStrokeWidth?: boolean;
  children: ReactNode;
}

export function IconProvider({
  icons,
  strokeWidth,
  absoluteStrokeWidth,
  children,
}: IconProviderProps) {
  const parentIcons = useContext(IconContext);
  const value = useMemo<IconSlotMap>(
    () => (icons ? { ...parentIcons, ...icons } : parentIcons),
    [parentIcons, icons]
  );

  return (
    <IconConfigProvider strokeWidth={strokeWidth} absoluteStrokeWidth={absoluteStrokeWidth}>
      <IconContext.Provider value={value}>{children}</IconContext.Provider>
    </IconConfigProvider>
  );
}

export function useIcons(): IconSlotMap {
  return useContext(IconContext);
}

export function useIcon(name: IconName): IconComponent {
  return useContext(IconContext)[name];
}

export interface IconSlotProps extends IconComponentProps {
  /** Named icon slot resolved from the nearest `IconProvider` or `ConfigProvider`. */
  name: IconName;
}

export function IconSlot({
  name,
  size = 16,
  strokeWidth,
  absoluteStrokeWidth,
  ...props
}: IconSlotProps) {
  const Icon = useIcon(name);
  const iconConfig = useIconConfig();
  const resolvedStrokeWidth = strokeWidth ?? iconConfig.strokeWidth;
  const resolvedAbsolute = absoluteStrokeWidth ?? iconConfig.absoluteStrokeWidth;
  return createElement(Icon, {
    size,
    ...(resolvedStrokeWidth !== undefined ? { strokeWidth: resolvedStrokeWidth } : {}),
    ...(resolvedAbsolute !== undefined ? { absoluteStrokeWidth: resolvedAbsolute } : {}),
    ...props,
  });
}
