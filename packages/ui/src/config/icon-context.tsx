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
  /** Stroke width forwarded to the SVG element. @default 1.5 */
  strokeWidth?: number | string;
}

export type IconComponent = ComponentType<IconComponentProps>;

export type IconSlotMap = Record<IconName, IconComponent>;

function SearchIcon({ size = 16, strokeWidth = 1.5, className, ...props }: IconComponentProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("shrink-0", className)}
      {...props}
    >
      <circle cx="7" cy="7" r="4.75" />
      <path d="M10.5 10.5L13.75 13.75" />
    </svg>
  );
}

function CheckIcon({ size = 16, strokeWidth = 1.5, className, ...props }: IconComponentProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("shrink-0", className)}
      {...props}
    >
      <path d="M3.25 8.25L6.5 11.5L12.75 4.75" />
    </svg>
  );
}

function ChevronDownIcon({
  size = 16,
  strokeWidth = 1.5,
  className,
  ...props
}: IconComponentProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("shrink-0", className)}
      {...props}
    >
      <path d="M4 6L8 10L12 6" />
    </svg>
  );
}

function CloseIcon({ size = 16, strokeWidth = 1.5, className, ...props }: IconComponentProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("shrink-0", className)}
      {...props}
    >
      <path d="M4 4L12 12M12 4L4 12" />
    </svg>
  );
}

function SpinnerIcon({ size = 16, strokeWidth = 1.5, className, ...props }: IconComponentProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
      {...props}
    >
      <g className="origin-center [transform-box:fill-box] animate-[pp-spinner-turn_1s_cubic-bezier(0.65,0,0.35,1)_infinite] motion-reduce:[animation-duration:2s]">
        <circle
          cx="8"
          cy="8"
          r="6.25"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          pathLength="100"
          transform="rotate(-90 8 8)"
          className="animate-[pp-spinner-breathe_1s_cubic-bezier(0.65,0,0.35,1)_infinite] motion-reduce:[animation-duration:2s]"
        />
      </g>
    </svg>
  );
}

function InfoIcon({ size = 16, strokeWidth = 1.5, className, ...props }: IconComponentProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("shrink-0", className)}
      {...props}
    >
      <circle cx="8" cy="8" r="6.25" />
      <path d="M8 7.25V11.25" />
      <circle cx="8" cy="5.25" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

function SuccessIcon({ size = 16, strokeWidth = 1.5, className, ...props }: IconComponentProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("shrink-0", className)}
      {...props}
    >
      <circle cx="8" cy="8" r="6.25" />
      <path d="M5.25 8.25L7.1 10.1L10.75 6.25" />
    </svg>
  );
}

function WarningIcon({ size = 16, strokeWidth = 1.5, className, ...props }: IconComponentProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("shrink-0", className)}
      {...props}
    >
      <path d="M7.14 2.75L1.85 11.75A1 1 0 0 0 2.71 13.25H13.29A1 1 0 0 0 14.15 11.75L8.86 2.75A1 1 0 0 0 7.14 2.75Z" />
      <path d="M8 6.25V9" />
      <circle cx="8" cy="11" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ErrorIcon({ size = 16, strokeWidth = 1.5, className, ...props }: IconComponentProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("shrink-0", className)}
      {...props}
    >
      <circle cx="8" cy="8" r="6.25" />
      <path d="M5.75 5.75L10.25 10.25M10.25 5.75L5.75 10.25" />
    </svg>
  );
}

export const defaultIcons: IconSlotMap = {
  search: SearchIcon,
  check: CheckIcon,
  "chevron-down": ChevronDownIcon,
  close: CloseIcon,
  spinner: SpinnerIcon,
  info: InfoIcon,
  success: SuccessIcon,
  warning: WarningIcon,
  error: ErrorIcon,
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

export function IconSlot({ name, ...props }: IconSlotProps) {
  const Icon = useIcon(name);
  return createElement(Icon, props);
}
