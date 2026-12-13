"use client";

import * as React from "react";
import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import type {
  ToastManager as BaseToastManager,
  ToastManagerAddOptions,
} from "@base-ui/react/toast";

import { cn } from "../../lib/cn";
import { usePopupContainer } from "../../hooks/use-popup-container";
import { useLocale } from "../config-provider";
import { IconSlot } from "../../config/icon-context";
import { Button } from "../button";

/** Toast 全局摆放位置，作用于整个 Toaster，不支持单条覆盖。 */
export type ToastPosition =
  | "top"
  | "top-left"
  | "top-right"
  | "bottom"
  | "bottom-left"
  | "bottom-right";

/** 语义快捷类型，固定写入 `type` 字段。 */
export type ToastSemanticType = "success" | "error" | "info" | "warning" | "loading";

type ToastAddOptions<Data extends object = object> = ToastManagerAddOptions<Data>;

/** 在 `add` 之上的语义快捷方法。 */
export interface ToastShortcuts<Data extends object = any> {
  success: (options: ToastAddOptions<Data>) => string;
  error: (options: ToastAddOptions<Data>) => string;
  info: (options: ToastAddOptions<Data>) => string;
  warning: (options: ToastAddOptions<Data>) => string;
  loading: (options: ToastAddOptions<Data>) => string;
}

/** 带语义快捷方法的 Toast 管理器。 */
export type ToastManager<Data extends object = any> = BaseToastManager<Data> & ToastShortcuts<Data>;

/** 为 Base UI manager 挂上语义快捷方法，不改变原有 add/update/close/promise。 */
function attachToastShortcuts<Data extends object = any>(
  manager: BaseToastManager<Data>
): ToastManager<Data> {
  const shortcuts = {
    success: (options: ToastAddOptions<Data>) => manager.add({ ...options, type: "success" }),
    error: (options: ToastAddOptions<Data>) => manager.add({ ...options, type: "error" }),
    info: (options: ToastAddOptions<Data>) => manager.add({ ...options, type: "info" }),
    warning: (options: ToastAddOptions<Data>) => manager.add({ ...options, type: "warning" }),
    loading: (options: ToastAddOptions<Data>) => manager.add({ ...options, type: "loading" }),
  } satisfies ToastShortcuts<Data>;
  return Object.assign(manager, shortcuts);
}

function createToastManager<Data extends object = object>(): ToastManager<Data> {
  return attachToastShortcuts(ToastPrimitive.createToastManager<Data>());
}

const toast = createToastManager();

const ToastPositionContext = React.createContext<ToastPosition>("top");

function useToastPosition() {
  return React.useContext(ToastPositionContext);
}

function isTopPosition(position: ToastPosition) {
  return position === "top" || position === "top-left" || position === "top-right";
}

function ToastProvider({ ...props }: ToastPrimitive.Provider.Props) {
  return <ToastPrimitive.Provider {...props} />;
}

function ToastPortal({ ...props }: ToastPrimitive.Portal.Props) {
  const popupContainer = usePopupContainer();
  return <ToastPrimitive.Portal data-slot="toast-portal" container={popupContainer} {...props} />;
}

function ToastViewport({ className, ...props }: ToastPrimitive.Viewport.Props) {
  const position = useToastPosition();

  return (
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      data-position={position}
      className={cn(
        "pointer-events-none fixed z-50 w-[calc(100vw-2rem)] max-w-sm outline-none",
        "data-[position=top]:top-4 data-[position=top]:left-1/2 data-[position=top]:-translate-x-1/2",
        "data-[position=top-left]:top-4 data-[position=top-left]:left-4",
        "data-[position=top-right]:top-4 data-[position=top-right]:right-4",
        "data-[position=bottom]:bottom-4 data-[position=bottom]:left-1/2 data-[position=bottom]:-translate-x-1/2",
        "data-[position=bottom-left]:bottom-4 data-[position=bottom-left]:left-4",
        "data-[position=bottom-right]:bottom-4 data-[position=bottom-right]:right-4",
        className
      )}
      {...props}
    />
  );
}

const toastStackBottomClassName = cn(
  "[--gap:0.75rem] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset-y)*-1+calc(var(--toast-index)*var(--gap)*-1)+var(--toast-swipe-movement-y))] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.1)))] [--shrink:calc(1-var(--scale))]",
  "bottom-0 origin-bottom",
  "h-(--height) [transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--peek))-(var(--shrink)*var(--height))))_scale(var(--scale))]",
  "after:absolute after:top-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']",
  "data-expanded:h-(--toast-height) data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]",
  "data-limited:opacity-0 data-starting-style:[transform:translateY(150%)]",
  "[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(150%)]",
  "data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
  "data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
  "data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
  "data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
  "data-expanded:data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
  "data-expanded:data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
  "data-expanded:data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
  "data-expanded:data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]"
);

const toastStackTopClassName = cn(
  "[--gap:0.75rem] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset-y)+(var(--toast-index)*var(--gap))+var(--toast-swipe-movement-y))] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.1)))] [--shrink:calc(1-var(--scale))]",
  "top-0 origin-top",
  "h-(--height) [transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)+(var(--toast-index)*var(--peek))+(var(--shrink)*var(--height))))_scale(var(--scale))]",
  "after:absolute after:bottom-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']",
  "data-expanded:h-(--toast-height) data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]",
  "data-limited:opacity-0 data-starting-style:[transform:translateY(-150%)]",
  "[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(-150%)]",
  "data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
  "data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
  "data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
  "data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
  "data-expanded:data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
  "data-expanded:data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
  "data-expanded:data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
  "data-expanded:data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]"
);

function Toast({ className, swipeDirection, ...props }: ToastPrimitive.Root.Props) {
  const position = useToastPosition();
  const top = isTopPosition(position);
  const defaultSwipeDirection: ToastPrimitive.Root.Props["swipeDirection"] = top
    ? ["up", "left", "right"]
    : ["down", "left", "right"];

  return (
    <ToastPrimitive.Root
      data-slot="toast"
      data-position={position}
      data-edge={top ? "top" : "bottom"}
      swipeDirection={swipeDirection ?? defaultSwipeDirection}
      className={cn(
        "group/toast pointer-events-auto absolute z-[calc(1000-var(--toast-index))] bg-elevated text-default shadow-popover will-change-transform outline-none select-none focus-visible:ring-[3px] focus-visible:ring-primary/50",
        "rounded-lg",
        "[transition:transform_500ms_cubic-bezier(0.22,1,0.36,1),opacity_500ms,height_150ms]",
        "motion-reduce:transition-none motion-reduce:data-starting-style:transform-none motion-reduce:data-ending-style:transform-none",
        "data-[position=top]:left-0 data-[position=top]:right-0 data-[position=top]:mx-auto",
        "data-[position=bottom]:left-0 data-[position=bottom]:right-0 data-[position=bottom]:mx-auto",
        "data-[position=top-left]:left-0 data-[position=bottom-left]:left-0",
        "data-[position=top-right]:right-0 data-[position=bottom-right]:right-0",
        "data-[toast-variant=message]:w-max data-[toast-variant=message]:max-w-full",
        "data-[toast-variant=notification]:w-full",
        top ? toastStackTopClassName : toastStackBottomClassName,
        className
      )}
      {...props}
    />
  );
}

function ToastContent({ className, ...props }: ToastPrimitive.Content.Props) {
  return (
    <ToastPrimitive.Content
      data-slot="toast-content"
      className={cn(
        "flex overflow-hidden p-4 transition-opacity duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] data-behind:opacity-0 data-expanded:opacity-100 motion-reduce:transition-none",
        className
      )}
      {...props}
    />
  );
}

function ToastTitle({ className, ...props }: ToastPrimitive.Title.Props) {
  return (
    <ToastPrimitive.Title
      data-slot="toast-title"
      className={cn("text-sm font-medium text-default", className)}
      {...props}
    />
  );
}

function ToastDescription({ className, ...props }: ToastPrimitive.Description.Props) {
  return (
    <ToastPrimitive.Description
      data-slot="toast-description"
      className={cn("text-sm text-default", className)}
      {...props}
    />
  );
}

function ToastAction({
  className,
  render = <Button variant="outline" size="sm" />,
  ...props
}: ToastPrimitive.Action.Props) {
  return (
    <ToastPrimitive.Action
      data-slot="toast-action"
      render={render}
      className={cn("shrink-0", className)}
      {...props}
    />
  );
}

function ToastClose({
  className,
  render = <Button variant="ghost" size="sm" />,
  ...props
}: Omit<ToastPrimitive.Close.Props, "children">) {
  const locale = useLocale();

  return (
    <ToastPrimitive.Close
      data-slot="toast-close"
      aria-label={locale.common.close}
      render={render}
      className={cn(
        "shrink-0 text-tertiary transition-colors duration-fast ease-out hover:bg-fill-secondary hover:text-default focus-visible:ring-2 focus-visible:ring-primary/50 motion-reduce:transition-none",
        className
      )}
      {...props}
    >
      <IconSlot name="close" aria-hidden="true" />
    </ToastPrimitive.Close>
  );
}

function ToastIcon({ type, className }: { type: string | undefined; className?: string }) {
  let icon: React.ReactNode = null;

  if (type === "success") {
    icon = <IconSlot name="success" className="text-success" aria-hidden="true" />;
  }

  if (type === "info") {
    icon = <IconSlot name="info" className="text-primary" aria-hidden="true" />;
  }

  if (type === "warning") {
    icon = <IconSlot name="warning" className="text-warning" aria-hidden="true" />;
  }

  if (type === "error") {
    icon = <IconSlot name="error" className="text-error" aria-hidden="true" />;
  }

  if (type === "loading") {
    icon = <IconSlot name="spinner" className="animate-spin" aria-hidden="true" />;
  }

  if (!icon) {
    return null;
  }

  return (
    <span
      data-slot="toast-icon"
      className={cn(
        "inline-flex size-4 shrink-0 items-center justify-center leading-none [&_svg]:pointer-events-none [&_svg]:block",
        className
      )}
    >
      {icon}
    </span>
  );
}

/** 仅有标题、无描述且无操作时走 Message 形态，否则走 Notification 形态。 */
function isNotificationToast(toastItem: ToastPrimitive.Root.ToastObject) {
  return Boolean(toastItem.description) || Boolean(toastItem.actionProps);
}

function ToastList({ variant }: { variant: "message" | "notification" }) {
  const { toasts } = ToastPrimitive.useToastManager();
  const items = toasts.filter(
    (toastItem) => isNotificationToast(toastItem) === (variant === "notification")
  );

  let visibleIndex = 0;
  let offsetY = 0;
  const stack = new Map<string, { index: number; offsetY: number }>();
  for (const toastItem of items) {
    stack.set(toastItem.id, { index: visibleIndex, offsetY });
    if (toastItem.transitionStatus !== "ending") {
      offsetY += toastItem.height ?? 0;
      visibleIndex += 1;
    }
  }

  return items.map((toastItem) => {
    const notification = variant === "notification";
    const meta = stack.get(toastItem.id);

    return (
      <Toast
        key={toastItem.id}
        toast={toastItem}
        data-toast-variant={notification ? "notification" : "message"}
        style={
          {
            "--toast-index": meta?.index ?? 0,
            "--toast-offset-y": `${meta?.offsetY ?? 0}px`,
          } as React.CSSProperties
        }
      >
        {notification ? (
          <ToastContent className="relative items-start gap-3">
            <ToastIcon type={toastItem.type} className="h-6" />
            <div className="flex min-w-0 flex-1 flex-col gap-1 pr-8">
              <ToastTitle className="text-base leading-6 font-medium text-default" />
              <ToastDescription />
              {toastItem.actionProps ? (
                <div className="mt-2 flex justify-end">
                  <ToastAction />
                </div>
              ) : null}
            </div>
            <ToastClose className="absolute top-4 right-4 size-6 rounded-md" />
          </ToastContent>
        ) : (
          <ToastContent className="items-center gap-2 px-3 py-2">
            <ToastIcon type={toastItem.type} />
            <ToastTitle className="font-normal" />
          </ToastContent>
        )}
      </Toast>
    );
  });
}

export interface ToasterProps extends ToastPrimitive.Provider.Props {
  /**
   * 两种形态共用的摆放位置。
   * 不传时 Message 为顶部居中，Notification 为右上。
   */
  position?: ToastPosition;
}

function ToastRegion({
  position,
  variant,
}: {
  position: ToastPosition;
  variant: "message" | "notification";
}) {
  const { toasts } = ToastPrimitive.useToastManager();
  const frontmost = toasts.find(
    (toastItem) =>
      isNotificationToast(toastItem) === (variant === "notification") &&
      toastItem.transitionStatus !== "ending" &&
      toastItem.height
  );

  return (
    <ToastPositionContext.Provider value={position}>
      <ToastViewport
        style={
          frontmost?.height
            ? ({
                "--toast-frontmost-height": `${frontmost.height}px`,
              } as React.CSSProperties)
            : undefined
        }
      >
        <ToastList variant={variant} />
      </ToastViewport>
    </ToastPositionContext.Provider>
  );
}

function Toaster({ children, toastManager = toast, position, ...props }: ToasterProps) {
  const messagePosition = position ?? "top";
  const notificationPosition = position ?? "top-right";

  return (
    <ToastProvider toastManager={toastManager} {...props}>
      {children}
      <ToastPortal>
        <ToastRegion position={messagePosition} variant="message" />
        <ToastRegion position={notificationPosition} variant="notification" />
      </ToastPortal>
    </ToastProvider>
  );
}

const useToastManager = ToastPrimitive.useToastManager;

export {
  Toaster,
  Toast,
  ToastAction,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastPortal,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  createToastManager,
  toast,
  useToastManager,
};
