"use client";

import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import type {
  DialogCloseProps as BaseDialogCloseProps,
  DialogDescriptionProps as BaseDialogDescriptionProps,
  DialogPopupProps as BaseDialogPopupProps,
  DialogPortalProps as BaseDialogPortalProps,
  DialogRootProps,
  DialogTitleProps as BaseDialogTitleProps,
  DialogTriggerProps as BaseDialogTriggerProps,
} from "@base-ui/react/dialog";
import { cva } from "class-variance-authority";
import { useLocale } from "../../config/config-provider";
import { IconSlot } from "../../config/icon-context";
import { Elevated } from "../../config/surface";
import { cn } from "../../lib/cn";

export const dialogContentVariants = cva(
  [
    "fixed top-1/2 left-1/2 z-(--pp-z-modal) w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 outline-none",
    "transition-[opacity,transform,scale] duration-(--pp-duration-enter-normal,160ms) ease-pp-spring-slow",
    "data-starting-style:opacity-0 data-starting-style:scale-96",
    "data-ending-style:opacity-0 data-ending-style:scale-96 data-ending-style:duration-(--pp-duration-exit-normal,120ms)",
    "motion-reduce:scale-100 motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:scale-100",
  ],
  {
    variants: {
      size: {
        sm: "max-w-md",
        md: "max-w-lg",
        lg: "max-w-2xl",
        xl: "max-w-4xl",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export type DialogSize = "sm" | "md" | "lg" | "xl";

export interface DialogProps extends DialogRootProps {
  /**
   * Controlled open state of the dialog.
   * @zh 对话框的受控打开状态。
   */
  open?: boolean;
  /**
   * Initial open state when uncontrolled.
   * @zh 非受控模式下的初始打开状态。
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * Callback fired when the dialog open state changes.
   * @zh 对话框打开状态变更时的回调函数。
   */
  onOpenChange?: DialogRootProps["onOpenChange"];
}

export function Dialog(props: DialogProps) {
  return <DialogPrimitive.Root {...props} />;
}

Dialog.displayName = "Dialog";

export interface DialogTriggerProps extends Omit<BaseDialogTriggerProps, "className"> {
  /**
   * Additional CSS classes merged onto the trigger element.
   * @zh 合并到触发器元素的自定义 CSS 类名。
   */
  className?: string;
}

export const DialogTrigger = forwardRef<HTMLButtonElement, DialogTriggerProps>(
  ({ className, ...props }, ref) => (
    <DialogPrimitive.Trigger
      ref={ref}
      data-slot="dialog-trigger"
      className={className}
      {...props}
    />
  )
);

DialogTrigger.displayName = "DialogTrigger";

export interface DialogContentProps extends Omit<BaseDialogPopupProps, "className"> {
  /**
   * Additional CSS classes merged onto the dialog popup container.
   * @zh 合并到对话框弹窗容器的自定义 CSS 类名。
   */
  className?: string;
  /**
   * Additional CSS classes merged onto the backdrop overlay.
   * @zh 合并到遮罩层的自定义 CSS 类名。
   */
  backdropClassName?: string;
  /**
   * Maximum width preset of the dialog.
   * @zh 对话框的最大宽度尺寸档位。
   * @default "md"
   */
  size?: DialogSize;
  /**
   * Whether to render the top-right close button.
   * @zh 是否显示右上角关闭按钮。
   * @default true
   */
  showClose?: boolean;
  /**
   * Portal mount container element.
   * @zh 弹窗 Portal 挂载的目标容器。
   */
  container?: BaseDialogPortalProps["container"];
  /**
   * Whether to keep the portal mounted while closed.
   * @zh 关闭时是否保留 Portal 节点在 DOM 中。
   * @default false
   */
  keepMounted?: BaseDialogPortalProps["keepMounted"];
}

export const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(
  (
    {
      className,
      backdropClassName,
      size = "md",
      showClose = true,
      container,
      keepMounted,
      children,
      ...props
    },
    ref
  ) => {
    const locale = useLocale();

    return (
      <DialogPrimitive.Portal container={container} keepMounted={keepMounted}>
        <DialogPrimitive.Backdrop
          data-slot="dialog-backdrop"
          className={cn(
            "fixed inset-0 z-(--pp-z-overlay) bg-(--pp-bg-mask)",
            "transition-opacity duration-(--pp-duration-enter-normal,160ms)",
            "data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-(--pp-duration-exit-normal,120ms)",
            backdropClassName
          )}
        />
        <DialogPrimitive.Popup
          ref={ref}
          data-slot="dialog-content"
          data-size={size}
          className={cn(dialogContentVariants({ size }), className)}
          {...props}
        >
          <Elevated
            offset={2}
            shadowLevel="lg"
            data-slot="dialog-surface"
            className="relative flex max-h-[calc(100vh-2rem)] flex-col overflow-hidden rounded-pp-xl border border-edge-disable text-main"
          >
            {children}
            {showClose ? (
              <DialogPrimitive.Close
                data-slot="dialog-close-button"
                aria-label={locale.common.close}
                className={cn(
                  "absolute top-4 right-4 inline-flex size-8 cursor-pointer items-center justify-center rounded-pp-md text-icon",
                  "transition-colors duration-(--pp-duration-enter-fast,120ms) ease-pp-standard",
                  "hover:bg-fill-hover hover:text-main active:bg-fill-active",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                )}
              >
                <IconSlot name="close" size={16} aria-hidden="true" />
              </DialogPrimitive.Close>
            ) : null}
          </Elevated>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    );
  }
);

DialogContent.displayName = "DialogContent";

export interface DialogHeaderProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Additional CSS classes merged onto the header container.
   * @zh 合并到对话框头部容器的自定义 CSS 类名。
   */
  className?: string;
}

export const DialogHeader = forwardRef<HTMLDivElement, DialogHeaderProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="dialog-header"
      className={cn("flex flex-col gap-1.5 px-6 pt-6 pr-12 pb-4", className)}
      {...props}
    />
  )
);

DialogHeader.displayName = "DialogHeader";

export interface DialogTitleProps extends Omit<BaseDialogTitleProps, "className"> {
  /**
   * Additional CSS classes merged onto the title heading.
   * @zh 合并到对话框标题元素的自定义 CSS 类名。
   */
  className?: string;
}

export const DialogTitle = forwardRef<HTMLHeadingElement, DialogTitleProps>(
  ({ className, ...props }, ref) => (
    <DialogPrimitive.Title
      ref={ref}
      data-slot="dialog-title"
      className={cn("text-pp-title font-semibold text-main", className)}
      {...props}
    />
  )
);

DialogTitle.displayName = "DialogTitle";

export interface DialogDescriptionProps extends Omit<BaseDialogDescriptionProps, "className"> {
  /**
   * Additional CSS classes merged onto the description paragraph.
   * @zh 合并到对话框描述文本的自定义 CSS 类名。
   */
  className?: string;
}

export const DialogDescription = forwardRef<HTMLParagraphElement, DialogDescriptionProps>(
  ({ className, ...props }, ref) => (
    <DialogPrimitive.Description
      ref={ref}
      data-slot="dialog-description"
      className={cn("text-pp-md text-assist", className)}
      {...props}
    />
  )
);

DialogDescription.displayName = "DialogDescription";

export interface DialogBodyProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Additional CSS classes merged onto the scrollable body container.
   * @zh 合并到对话框主体内容区域的自定义 CSS 类名。
   */
  className?: string;
}

export const DialogBody = forwardRef<HTMLDivElement, DialogBodyProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="dialog-body"
      className={cn("flex-1 overflow-y-auto px-6 py-2 text-pp-md text-normal", className)}
      {...props}
    />
  )
);

DialogBody.displayName = "DialogBody";

export interface DialogFooterProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Additional CSS classes merged onto the footer actions container.
   * @zh 合并到对话框底部操作区域的自定义 CSS 类名。
   */
  className?: string;
}

export const DialogFooter = forwardRef<HTMLDivElement, DialogFooterProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="dialog-footer"
      className={cn("flex flex-wrap items-center justify-end gap-2 px-6 pt-4 pb-6", className)}
      {...props}
    />
  )
);

DialogFooter.displayName = "DialogFooter";

export interface DialogCloseProps extends Omit<BaseDialogCloseProps, "className"> {
  /**
   * Additional CSS classes merged onto the close control.
   * @zh 合并到关闭按钮元素的自定义 CSS 类名。
   */
  className?: string;
}

export const DialogClose = forwardRef<HTMLButtonElement, DialogCloseProps>(
  ({ className, ...props }, ref) => (
    <DialogPrimitive.Close ref={ref} data-slot="dialog-close" className={className} {...props} />
  )
);

DialogClose.displayName = "DialogClose";
