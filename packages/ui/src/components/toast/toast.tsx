"use client";

import { forwardRef, useMemo } from "react";
import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import type {
  ToastManagerAddOptions,
  ToastManagerUpdateOptions,
  ToastObject,
  ToastPortalProps as BaseToastPortalProps,
  ToastProviderProps as BaseToastProviderProps,
  ToastViewportProps as BaseToastViewportProps,
} from "@base-ui/react/toast";
import { cva } from "class-variance-authority";
import { useLocale } from "../../config/config-provider";
import { IconSlot } from "../../config/icon-context";
import { Elevated } from "../../config/surface";
import { cn } from "../../lib/cn";
import { KbdGroup } from "../kbd";

export type ToastTone = "default" | "success" | "warning" | "error" | "info";

export type ToastPosition = "bottom-center" | "bottom-right" | "top-center" | "top-right";

export interface ToastActionConfig {
  /** Button label text rendered inside the toast action. @zh 操作按钮显示的文本标签。 */
  label: string;
  /** Click handler invoked when the action button is activated. @zh 点击操作按钮时触发的回调函数。 */
  onClick: () => void;
}

export interface ToastData {
  /** Semantic tone controlling status icon and visual accent. @zh 语义色调，控制状态图标与视觉强调色。 @default "default" */
  tone?: ToastTone;
  /** Optional action button displayed alongside the toast message. @zh 可选的操作按钮配置。 */
  action?: ToastActionConfig;
  /** Optional keyboard shortcut rendered via `KbdGroup`. @zh 可选的快捷键提示，通过 `KbdGroup` 渲染。 */
  shortcut?: string | readonly string[];
  /** Whether to show a localized close button on the toast. @zh 是否在提示右侧显示带本地化无障碍标签的关闭按钮。 @default false */
  closable?: boolean;
}

export interface ToastAddOptions
  extends
    ToastData,
    Pick<
      ToastManagerAddOptions<ToastData>,
      "id" | "title" | "description" | "timeout" | "priority" | "onClose" | "onRemove"
    > {}

export interface ToastPromiseOptions<Value> {
  /** Content shown while pending. @zh Promise 进行中时显示的提示内容。 */
  loading: string | ToastAddOptions;
  /** Content or builder shown on resolve. @zh Promise 成功时显示的提示内容或构建函数。 */
  success: string | ToastAddOptions | ((value: Value) => string | ToastAddOptions);
  /** Content or builder shown on reject. @zh Promise 失败时显示的提示内容或构建函数。 */
  error: string | ToastAddOptions | ((error: unknown) => string | ToastAddOptions);
}

export interface ToastProviderProps extends BaseToastProviderProps {
  /** Default auto-dismiss duration in ms (`0` disables). @zh 默认自动关闭延迟（毫秒，`0` 为不自动关闭）。 @default 5000 */
  timeout?: number;
  /** Maximum number of visible toasts at once. @zh 同时展示的最大提示数量。 @default 3 */
  limit?: number;
  /** External toast manager created by `createToastManager`. @zh 由 `createToastManager` 创建的外部管理器。 */
  toastManager?: BaseToastProviderProps["toastManager"];
}

export interface ToastViewportProps extends Omit<BaseToastViewportProps, "className"> {
  /** Screen corner or edge where toasts are anchored. @zh 提示容器在视口中的停靠位置。 @default "bottom-center" */
  position?: ToastPosition;
  /** Additional CSS classes merged onto the viewport container. @zh 合并到提示视口容器的自定义 CSS 类名。 */
  className?: string;
}

export interface ToasterProps extends ToastProviderProps {
  /**
   * Screen corner or edge where toasts are anchored.
   * @zh 提示容器在视口中的停靠位置。
   * @default "bottom-center"
   */
  position?: ToastPosition;
  /**
   * Whether toasts show a close button by default when not specified per toast.
   * @zh 未单独指定时，提示是否默认显示关闭按钮。
   * @default false
   */
  closable?: boolean;
  /**
   * Portal mount target container.
   * @zh 提示 Portal 挂载的目标容器。
   */
  container?: BaseToastPortalProps["container"];
  /**
   * Additional CSS classes merged onto the toast viewport container.
   * @zh 合并到提示视口容器的自定义 CSS 类名。
   */
  className?: string;
}

const toastViewportVariants = cva(
  "pointer-events-none fixed z-(--pp-z-tooltip) flex max-w-[calc(100vw-2rem)] flex-col gap-2 outline-none",
  {
    variants: {
      position: {
        "bottom-center": "bottom-4 left-1/2 -translate-x-1/2 items-center",
        "bottom-right": "right-4 bottom-4 items-end",
        "top-center": "top-4 left-1/2 -translate-x-1/2 items-center",
        "top-right": "top-4 right-4 items-end",
      },
    },
    defaultVariants: { position: "bottom-center" },
  }
);

export const toastVariants = cva(
  [
    "pointer-events-auto relative w-full min-w-64 max-w-md rounded-pp-lg select-none",
    "transition-[opacity,transform,scale,translate] duration-(--pp-duration-enter-normal,160ms) ease-pp-spring-moderate",
    "data-starting-style:opacity-0 data-starting-style:translate-y-2 data-starting-style:scale-96",
    "data-ending-style:opacity-0 data-ending-style:translate-y-1 data-ending-style:scale-96 data-ending-style:duration-(--pp-duration-exit-normal,120ms)",
    "data-limited:pointer-events-none data-limited:opacity-0",
    "motion-reduce:translate-y-0 motion-reduce:scale-100 motion-reduce:data-starting-style:translate-y-0 motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:translate-y-0 motion-reduce:data-ending-style:scale-100",
  ],
  {
    variants: { tone: { default: "", success: "", warning: "", error: "", info: "" } },
    defaultVariants: { tone: "default" },
  }
);

const toastIconVariants = cva("mt-0.5 shrink-0", {
  variants: {
    tone: {
      success: "text-success",
      warning: "text-warning",
      error: "text-error",
      info: "text-info",
    },
  },
});

const actionBtnClass =
  "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-pp-sm border border-edge-normal bg-fill-normal px-2.5 py-1 text-pp-sm font-medium text-main transition-colors duration-(--pp-duration-enter-fast,120ms) ease-pp-standard hover:bg-fill-hover active:bg-fill-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus";

const closeBtnClass =
  "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-pp-sm text-icon transition-colors duration-(--pp-duration-enter-fast,120ms) ease-pp-standard hover:bg-fill-hover hover:text-main active:bg-fill-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus";

function buildBaseOptions(
  options: ToastAddOptions,
  prevData?: ToastData
): ToastManagerAddOptions<ToastData> {
  const { tone, action, shortcut, closable, ...rest } = options;
  const data: ToastData = { ...prevData };
  if (tone !== undefined) data.tone = tone;
  if (action !== undefined) data.action = action;
  if (shortcut !== undefined) data.shortcut = shortcut;
  if (closable !== undefined) data.closable = closable;
  return { ...rest, ...(tone !== undefined ? { type: tone } : {}), data };
}

function toBasePromiseEntry(
  entry: string | ToastAddOptions,
  defaultTone?: ToastTone
): ToastManagerUpdateOptions<ToastData> {
  return typeof entry === "string"
    ? buildBaseOptions({ title: entry, tone: defaultTone })
    : buildBaseOptions({ tone: defaultTone, ...entry });
}

export function createToastManager() {
  return ToastPrimitive.createToastManager<ToastData>();
}

export function ToastProvider(props: ToastProviderProps) {
  return <ToastPrimitive.Provider {...props} />;
}

ToastProvider.displayName = "ToastProvider";

export const ToastViewport = forwardRef<HTMLDivElement, ToastViewportProps>(
  ({ position = "bottom-center", className, ...props }, ref) => (
    <ToastPrimitive.Viewport
      ref={ref}
      data-slot="toast-viewport"
      data-position={position}
      className={cn(toastViewportVariants({ position }), className)}
      {...props}
    />
  )
);

ToastViewport.displayName = "ToastViewport";

function ToastList({ position, closable }: { position: ToastPosition; closable: boolean }) {
  const locale = useLocale();
  const { toasts } = ToastPrimitive.useToastManager<ToastData>();
  const swipeDirection: ("up" | "down" | "right")[] = position.startsWith("top")
    ? ["up", "right"]
    : ["down", "right"];

  return (
    <>
      {toasts.map((toast: ToastObject<ToastData>) => {
        const data = toast.data;
        const tone: ToastTone = data?.tone ?? "default";
        const isClosable = data?.closable ?? closable;

        return (
          <ToastPrimitive.Root
            key={toast.id}
            toast={toast}
            swipeDirection={swipeDirection}
            data-slot="toast"
            data-tone={tone}
            className={toastVariants({ tone })}
          >
            <Elevated
              offset={2}
              shadowLevel="lg"
              data-slot="toast-surface"
              className="rounded-pp-lg border border-edge-normal px-3.5 py-2.5 text-main"
            >
              <ToastPrimitive.Content
                data-slot="toast-content"
                className="flex items-start gap-2.5"
              >
                {tone !== "default" ? (
                  <IconSlot
                    name={tone}
                    size={16}
                    aria-hidden="true"
                    data-slot="toast-icon"
                    className={toastIconVariants({ tone })}
                  />
                ) : null}
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  {toast.title ? (
                    <ToastPrimitive.Title
                      data-slot="toast-title"
                      className="text-pp-md font-medium text-main"
                    >
                      {toast.title}
                    </ToastPrimitive.Title>
                  ) : null}
                  {toast.description ? (
                    <ToastPrimitive.Description
                      data-slot="toast-description"
                      className="text-pp-sm text-assist"
                    >
                      {toast.description}
                    </ToastPrimitive.Description>
                  ) : null}
                </div>
                {data?.action ? (
                  <ToastPrimitive.Action
                    data-slot="toast-action"
                    onClick={data.action.onClick}
                    className={actionBtnClass}
                  >
                    <span>{data.action.label}</span>
                    {data.shortcut ? (
                      <KbdGroup keys={data.shortcut} variant="subtle" size="sm" />
                    ) : null}
                  </ToastPrimitive.Action>
                ) : data?.shortcut ? (
                  <KbdGroup
                    keys={data.shortcut}
                    variant="subtle"
                    size="sm"
                    className="mt-0.5 shrink-0"
                  />
                ) : null}
                {isClosable ? (
                  <ToastPrimitive.Close
                    data-slot="toast-close"
                    aria-hidden={false}
                    aria-label={locale.common.close}
                    className={closeBtnClass}
                  >
                    <IconSlot name="close" size={14} aria-hidden="true" />
                  </ToastPrimitive.Close>
                ) : null}
              </ToastPrimitive.Content>
            </Elevated>
          </ToastPrimitive.Root>
        );
      })}
    </>
  );
}

export function Toaster({
  position = "bottom-center",
  closable = false,
  container,
  className,
  timeout,
  limit,
  toastManager,
  children,
}: ToasterProps) {
  return (
    <ToastProvider timeout={timeout} limit={limit} toastManager={toastManager}>
      {children}
      <ToastPrimitive.Portal container={container}>
        <ToastViewport position={position} className={className}>
          <ToastList position={position} closable={closable} />
        </ToastViewport>
      </ToastPrimitive.Portal>
    </ToastProvider>
  );
}

Toaster.displayName = "Toaster";

export function useToast() {
  const manager = ToastPrimitive.useToastManager<ToastData>();

  return useMemo(
    () => ({
      toasts: manager.toasts,
      add: (options: ToastAddOptions) => manager.add(buildBaseOptions(options)),
      close: (toastId?: string) => manager.close(toastId),
      update: (toastId: string, options: ToastAddOptions) =>
        manager.update(toastId, (prev) => buildBaseOptions(options, prev.data)),
      promise: <Value,>(promiseValue: Promise<Value>, options: ToastPromiseOptions<Value>) => {
        const { loading, success, error } = options;
        return manager.promise(promiseValue, {
          loading: toBasePromiseEntry(loading),
          success:
            typeof success === "function"
              ? (value: Value) => toBasePromiseEntry(success(value), "success")
              : toBasePromiseEntry(success, "success"),
          error:
            typeof error === "function"
              ? (err: unknown) => toBasePromiseEntry(error(err), "error")
              : toBasePromiseEntry(error, "error"),
        });
      },
    }),
    [manager]
  );
}
