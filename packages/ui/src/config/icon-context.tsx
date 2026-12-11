"use client";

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
  AlertCircleFillIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  CircleCheckFillIcon,
  CloseIcon,
  InfoFillIcon,
  LoaderCircleIcon,
  MinusIcon,
  MoreHorizontalIcon,
  SearchIcon,
  SidebarLeftIcon,
  XCircleFillIcon,
} from "@palmpay/icons";
import { cn } from "../lib/cn";

export type IconName =
  | "search"
  | "check"
  | "chevron-down"
  | "chevron-up"
  | "chevron-left"
  | "chevron-right"
  | "close"
  | "more-horizontal"
  | "minus"
  | "spinner"
  | "info"
  | "success"
  | "warning"
  | "error"
  | "sidebar-left";

export interface IconComponentProps extends Omit<
  SVGProps<SVGSVGElement>,
  "width" | "height" | "strokeWidth"
> {
  /** Icon width and height in pixels or CSS length. @default 16 */
  size?: number | string;
}

export type IconComponent = ComponentType<IconComponentProps>;

export type IconSlotMap = Record<IconName, IconComponent>;

function SpinnerIcon({ size = 16, className, ...props }: IconComponentProps) {
  return (
    <LoaderCircleIcon
      size={size}
      className={cn("animate-spin motion-reduce:animate-[spin_2s_linear_infinite]", className)}
      {...props}
    />
  );
}

export const defaultIcons: IconSlotMap = {
  search: SearchIcon,
  check: CheckIcon,
  "chevron-down": ChevronDownIcon,
  "chevron-up": ChevronUpIcon,
  "chevron-left": ChevronLeftIcon,
  "chevron-right": ChevronRightIcon,
  close: CloseIcon,
  "more-horizontal": MoreHorizontalIcon,
  minus: MinusIcon,
  spinner: SpinnerIcon,
  info: InfoFillIcon,
  success: CircleCheckFillIcon,
  warning: AlertCircleFillIcon,
  error: XCircleFillIcon,
  "sidebar-left": SidebarLeftIcon,
};

const IconContext = createContext<IconSlotMap>(defaultIcons);

export interface IconProviderProps {
  /** Partial icon overrides merged on top of the inherited icon set. */
  icons?: Partial<IconSlotMap>;
  children: ReactNode;
}

export function IconProvider({ icons, children }: IconProviderProps) {
  const parentIcons = useContext(IconContext);
  const value = useMemo<IconSlotMap>(
    () => (icons ? { ...parentIcons, ...icons } : parentIcons),
    [parentIcons, icons]
  );

  return <IconContext.Provider value={value}>{children}</IconContext.Provider>;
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

export function IconSlot({ name, size = 16, ...props }: IconSlotProps) {
  const Icon = useIcon(name);
  return createElement(Icon, {
    size,
    ...props,
  });
}
