import {
  forwardRef,
  useContext,
  useRef,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { cn } from "../../lib/cn";
import { KbdGroup, formatShortcutKeys } from "../kbd";
import {
  TooltipAmbientContext,
  captureTooltipGroupFlip,
  useTooltipGroupStore,
} from "./tooltip-group";

export type TooltipSide = "top" | "bottom" | "left" | "right";
export type TooltipAlign = "start" | "center" | "end";

const DEFAULT_DELAY = 200;
const DEFAULT_TIMEOUT = 300;

const tooltipMotionClass = [
  "origin-(--transform-origin)",
  "[--tooltip-enter-x:0px] [--tooltip-enter-y:4px]",
  "data-[side=bottom]:[--tooltip-enter-x:0px] data-[side=bottom]:[--tooltip-enter-y:-4px]",
  "in-data-[side=bottom]:[--tooltip-enter-x:0px] in-data-[side=bottom]:[--tooltip-enter-y:-4px]",
  "data-[side=top]:[--tooltip-enter-x:0px] data-[side=top]:[--tooltip-enter-y:4px]",
  "in-data-[side=top]:[--tooltip-enter-x:0px] in-data-[side=top]:[--tooltip-enter-y:4px]",
  "data-[side=left]:[--tooltip-enter-x:4px] data-[side=left]:[--tooltip-enter-y:0px]",
  "in-data-[side=left]:[--tooltip-enter-x:4px] in-data-[side=left]:[--tooltip-enter-y:0px]",
  "data-[side=right]:[--tooltip-enter-x:-4px] data-[side=right]:[--tooltip-enter-y:0px]",
  "in-data-[side=right]:[--tooltip-enter-x:-4px] in-data-[side=right]:[--tooltip-enter-y:0px]",
  "transition-[opacity,translate] duration-(--pp-duration-enter-fast,120ms) ease-pp-spring-fast",
  "data-starting-style:translate-x-(--tooltip-enter-x) data-starting-style:translate-y-(--tooltip-enter-y) data-starting-style:opacity-0",
  "data-ending-style:translate-x-(--tooltip-enter-x) data-ending-style:translate-y-(--tooltip-enter-y) data-ending-style:opacity-0 data-ending-style:duration-(--pp-duration-exit-fast,80ms)",
  "motion-reduce:transition-opacity motion-reduce:data-starting-style:translate-x-0 motion-reduce:data-starting-style:translate-y-0 motion-reduce:data-ending-style:translate-x-0 motion-reduce:data-ending-style:translate-y-0",
].join(" ");

export interface TooltipProviderProps {
  /**
   * Tooltip triggers and content sharing the same hover delay group.
   * @zh 共享悬停延迟分组的提示组件子树。
   */
  children?: ReactNode;
  /**
   * Wait time in milliseconds before opening the first tooltip on hover.
   * @zh 悬停后打开首个提示气泡的延迟时间（毫秒）。
   * @default 200
   */
  delay?: number;
  /**
   * Wait time in milliseconds before closing a tooltip after leaving.
   * @zh 移出后关闭提示气泡的延迟时间（毫秒）。
   * @default 0
   */
  closeDelay?: number;
  /**
   * Window in milliseconds during which moving to an adjacent tooltip opens it instantly.
   * @zh 切换至相邻提示气泡时跳过延迟的时间窗口（毫秒）。
   * @default 300
   */
  timeout?: number;
}

export interface TooltipProps {
  /**
   * Content rendered inside the tooltip popup.
   * @zh 提示气泡内部展示的内容。
   */
  content: ReactNode;
  /**
   * Trigger element that opens the tooltip on hover or focus.
   * @zh 触发提示气泡的元素（悬停或聚焦时展示）。
   */
  children: ReactElement;
  /**
   * Optional keyboard shortcut hint rendered as keycaps next to the content.
   * A combo string ("⇧⌘O") is split into one cap per key.
   * @zh 可选快捷键提示；组合字符串会按键拆成多个键帽，在文案右侧展示。
   */
  shortcut?: string | readonly string[];
  /**
   * Preferred side of the trigger to place the tooltip.
   * @zh 提示气泡相对触发器的首选弹出方向。
   * @default "top"
   */
  side?: TooltipSide;
  /**
   * Alignment of the tooltip along the trigger axis.
   * @zh 提示气泡沿触发器主轴的对齐方式。
   * @default "center"
   */
  align?: TooltipAlign;
  /**
   * Distance in pixels between the trigger and the tooltip popup.
   * @zh 提示气泡与触发器之间的间距（像素）。
   * @default 8
   */
  sideOffset?: number;
  /**
   * Hover delay before this tooltip opens, in ms. Overrides the ambient provider delay when set.
   * @zh 该提示气泡的悬停打开延迟（毫秒）；设置后覆盖外层 Provider 的延迟。
   */
  delay?: number;
  /**
   * Controlled open state of the tooltip.
   * @zh 受控打开状态。
   */
  open?: boolean;
  /**
   * Initial open state when uncontrolled.
   * @zh 非受控模式下的初始打开状态。
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * Callback fired when the tooltip open state changes.
   * @zh 提示气泡打开状态变化时触发的回调。
   */
  onOpenChange?: TooltipPrimitive.Root.Props["onOpenChange"];
  /**
   * Disables the tooltip without disabling the trigger element.
   * @zh 禁用提示气泡展示，不影响触发元素自身交互。
   * @default false
   */
  disabled?: boolean;
  /**
   * When false, pointer events pass through the bubble so it never blocks nearby targets.
   * @zh 为 false 时气泡不拦截指针，避免遮挡相邻可点击目标。
   * @default true
   */
  hoverable?: boolean;
  /**
   * Additional CSS classes merged onto the tooltip popup element.
   * @zh 合并到提示气泡浮层元素的自定义 CSS 类名。
   */
  className?: string;
}

function TooltipProvider({
  delay = DEFAULT_DELAY,
  closeDelay = 0,
  timeout = DEFAULT_TIMEOUT,
  children,
}: TooltipProviderProps) {
  return (
    <TooltipAmbientContext.Provider value={true}>
      <TooltipPrimitive.Provider delay={delay} closeDelay={closeDelay} timeout={timeout}>
        {children}
      </TooltipPrimitive.Provider>
    </TooltipAmbientContext.Provider>
  );
}

TooltipProvider.displayName = "TooltipProvider";

function resolveShortcutKeys(shortcut: string | readonly string[] | undefined): string[] {
  if (shortcut === undefined) return [];
  return formatShortcutKeys(shortcut, "mac").filter(Boolean);
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(
  (
    {
      content,
      children,
      shortcut,
      side = "top",
      align = "center",
      sideOffset = 8,
      delay,
      open,
      defaultOpen,
      onOpenChange,
      disabled = false,
      hoverable = true,
      className,
    },
    ref
  ) => {
    const hasAmbientProvider = useContext(TooltipAmbientContext);
    const groupStore = useTooltipGroupStore();
    const inGroup = groupStore !== null;
    const passThrough = inGroup || !hoverable;
    const shortcutKeys = resolveShortcutKeys(shortcut);
    const popupRef = useRef<HTMLDivElement | null>(null);
    const flipRafRef = useRef<number | null>(null);

    const tooltip = (
      <TooltipPrimitive.Root
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        disabled={disabled}
        disableHoverablePopup={passThrough ? true : undefined}
      >
        <TooltipPrimitive.Trigger render={children} delay={delay} />
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Positioner
            side={side}
            align={align}
            sideOffset={sideOffset}
            className={cn("z-(--pp-z-tooltip) outline-none", passThrough && "pointer-events-none")}
          >
            <TooltipPrimitive.Popup
              ref={(node) => {
                popupRef.current = node;
                assignRef(ref, node);
                if (flipRafRef.current !== null) {
                  cancelAnimationFrame(flipRafRef.current);
                  flipRafRef.current = null;
                }
                if (node && groupStore) {
                  flipRafRef.current = requestAnimationFrame(() => {
                    flipRafRef.current = null;
                    if (popupRef.current === node) {
                      captureTooltipGroupFlip(node, groupStore);
                    }
                  });
                }
              }}
              data-slot="tooltip-popup"
              className={cn(
                tooltipMotionClass,
                "max-w-72 rounded-pp-sm bg-(--pp-bg-spotlight) px-2 py-1 text-pp-body-compact text-inverse shadow-pp-md outline-none",
                "data-instant:transition-none",
                className
              )}
            >
              {shortcutKeys.length > 0 ? (
                <span className="inline-flex items-center gap-2">
                  <span>{content}</span>
                  <KbdGroup
                    keys={shortcutKeys}
                    size="sm"
                    variant="inverse"
                    platform="mac"
                    data-slot="tooltip-shortcut"
                    aria-hidden="true"
                    className="-my-1"
                  />
                </span>
              ) : (
                content
              )}
            </TooltipPrimitive.Popup>
          </TooltipPrimitive.Positioner>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    );

    if (hasAmbientProvider) return tooltip;

    return (
      <TooltipPrimitive.Provider delay={delay ?? DEFAULT_DELAY} timeout={DEFAULT_TIMEOUT}>
        {tooltip}
      </TooltipPrimitive.Provider>
    );
  }
);

Tooltip.displayName = "Tooltip";

const TooltipRoot = TooltipPrimitive.Root;
const TooltipTrigger = TooltipPrimitive.Trigger;
const TooltipPopup = TooltipPrimitive.Popup;

export { Tooltip, TooltipProvider, TooltipRoot, TooltipTrigger, TooltipPopup };
