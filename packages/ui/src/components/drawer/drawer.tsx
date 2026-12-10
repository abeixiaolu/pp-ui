import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { forwardRef, type ReactNode } from "react";
import { useConfig, useLocale } from "../../config/config-provider";
import { IconSlot } from "../../config/icon-context";
import { Elevated } from "../../config/surface";
import { cn } from "../../lib/cn";
import { resolvePopupShape } from "../../lib/shape";
import { drawerVariants, type DrawerSide, type DrawerSize, type DrawerSlot } from "./theme";

export interface DrawerProps extends BaseDialog.Root.Props {
  /**
   * Optional trigger element that opens the drawer.
   * @zh 可选的触发打开抽屉的元素。
   */
  trigger?: ReactNode;
  /**
   * Drawer heading text.
   * @zh 抽屉标题内容。
   */
  title?: ReactNode;
  /**
   * Optional supporting description.
   * @zh 可选的抽屉辅助描述文本。
   */
  description?: ReactNode;
  /**
   * Main drawer content.
   * @zh 抽屉主体内容。
   */
  children: ReactNode;
  /**
   * Optional footer actions.
   * @zh 可选的抽屉底部操作区。
   */
  footer?: ReactNode;
  /**
   * Edge of the screen from which the drawer slides in.
   * @zh 抽屉滑出的屏幕边缘方向。
   * @default "right"
   */
  side?: DrawerSide;
  /**
   * Alias for `side`.
   * @zh `side` 的别名，用于兼容旧版方向属性。
   */
  placement?: DrawerSide;
  /**
   * Size preset of the drawer panel.
   * @zh 抽屉面板的尺寸档位。
   * @default "md"
   */
  size?: DrawerSize;
  /**
   * Whether to render the top-right close button.
   * @zh 是否显示右上角关闭按钮。
   * @default true
   */
  showClose?: boolean;
  /**
   * Portal mount container element.
   * @zh 抽屉 Portal 挂载的目标容器。
   */
  container?: BaseDialog.Portal.Props["container"];
  /**
   * Whether to keep the portal mounted while closed.
   * @zh 关闭时是否保留 Portal 节点在 DOM 中。
   * @default false
   */
  keepMounted?: BaseDialog.Portal.Props["keepMounted"];
  /**
   * Additional class name for the drawer panel.
   * @zh 合并到抽屉面板的自定义 CSS 类名。
   */
  className?: string;
  /**
   * Per-slot class name overrides.
   * @zh 按插槽覆盖的自定义 CSS 类名。
   */
  classNames?: Partial<Record<DrawerSlot, string>>;
}

export const Drawer = forwardRef<HTMLDivElement, DrawerProps>(function Drawer(
  {
    trigger,
    title,
    description,
    children,
    footer,
    side,
    placement,
    size = "md",
    showClose = true,
    container,
    keepMounted,
    className,
    classNames,
    ...props
  },
  ref
) {
  const { shape } = useConfig();
  const locale = useLocale();
  const resolvedSide = side ?? placement ?? "right";
  const isSharp = resolvePopupShape(shape) === "sharp";
  const styles = drawerVariants({ side: resolvedSide, size, sharp: isSharp });

  return (
    <BaseDialog.Root {...props}>
      {trigger ? <BaseDialog.Trigger render={trigger as never} /> : null}
      <BaseDialog.Portal container={container} keepMounted={keepMounted}>
        <BaseDialog.Backdrop className={cn(styles.backdrop(), classNames?.backdrop)} />
        <BaseDialog.Popup
          ref={ref}
          data-slot="drawer-surface"
          data-side={resolvedSide}
          data-size={size}
          data-pp-popup-seal=""
          render={<Elevated offset={1} shadowLevel="lg" />}
          className={cn(styles.popup(), classNames?.popup, className)}
        >
          {title || description || showClose ? (
            <div className={cn(styles.header(), classNames?.header)}>
              {title ? (
                <BaseDialog.Title className={cn(styles.title(), classNames?.title)}>
                  {title}
                </BaseDialog.Title>
              ) : null}
              {description ? (
                <BaseDialog.Description
                  className={cn(styles.description(), classNames?.description)}
                >
                  {description}
                </BaseDialog.Description>
              ) : null}
              {showClose ? (
                <BaseDialog.Close
                  aria-label={locale.common.close}
                  data-slot="drawer-close"
                  className={cn(styles.close(), classNames?.close)}
                >
                  <IconSlot name="close" />
                </BaseDialog.Close>
              ) : null}
            </div>
          ) : null}
          <div className={cn(styles.body(), classNames?.body)}>{children}</div>
          {footer ? <div className={cn(styles.footer(), classNames?.footer)}>{footer}</div> : null}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
});

Drawer.displayName = "Drawer";
