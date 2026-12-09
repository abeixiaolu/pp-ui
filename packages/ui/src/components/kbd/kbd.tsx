import {
  forwardRef,
  Fragment,
  useEffect,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

const kbdVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center rounded-pp-xs font-mono font-normal leading-none",
    "select-none whitespace-nowrap align-middle",
  ],
  {
    variants: {
      variant: {
        default: "bg-fill-normal text-normal",
        subtle: "bg-main/8 text-assist",
        inverse: "bg-on-primary/15 text-on-primary",
      },
      size: {
        sm: "h-4.5 min-w-4.5 px-1 text-pp-body-compact",
        md: "h-5.5 min-w-5.5 px-1.5 text-pp-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "sm",
    },
  }
);

function isGlyphKey(key: ReactNode): boolean {
  return typeof key === "string" && !/[a-z0-9]/i.test(key);
}

function isWordKey(key: ReactNode): boolean {
  return typeof key === "string" && key.length > 1 && /[a-z]/i.test(key);
}

export type KbdVariant = NonNullable<VariantProps<typeof kbdVariants>["variant"]>;

export type KbdSize = NonNullable<VariantProps<typeof kbdVariants>["size"]>;

export type KbdPlatform = "auto" | "mac" | "other";

export interface KbdProps extends HTMLAttributes<HTMLElement> {
  /**
   * Visual style preset of the keycap. Use `inverse` on dark surfaces such as primary buttons or tooltips.
   * @zh 按键帽的视觉变体；在主按钮、Tooltip 等深色背景上请使用 `inverse`。
   * @default "default"
   */
  variant?: KbdVariant;
  /**
   * Height and horizontal padding preset of the keycap.
   * @zh 按键帽尺寸预设。
   * @default "sm"
   */
  size?: KbdSize;
}

export interface KbdGroupProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /**
   * Shortcut keys as a combined string (e.g. `"⌘K"`, `"Mod+Shift+P"`) or an ordered list of key tokens.
   * @zh 快捷键定义，支持组合字符串（如 `"⌘K"`、`"Mod+Shift+P"`）或按键数组。
   */
  keys: string | readonly string[];
  /**
   * Visual style preset applied to every keycap in the group.
   * @zh 应用于整组按键帽的视觉变体。
   * @default "default"
   */
  variant?: KbdVariant;
  /**
   * Size preset applied to every keycap in the group.
   * @zh 应用于整组按键帽的尺寸预设。
   * @default "sm"
   */
  size?: KbdSize;
  /**
   * Target OS symbol mapping. Defaults to `"auto"`, keeping Mac symbols during SSR and adapting on non-Mac clients after mount.
   * @zh 目标平台符号映射；默认 `"auto"`，SSR 阶段保持 Mac 符号以避免水合不一致，客户端挂载后非 Mac 环境自动映射为 `Ctrl`/`Alt`。
   * @default "auto"
   */
  platform?: KbdPlatform;
  /**
   * Optional separator node rendered between adjacent keycaps.
   * @zh 相邻按键帽之间的可选分隔符节点。
   */
  separator?: ReactNode;
}

const MAC_SYMBOL_PATTERN = /([⌘⇧⌥⌃])|([^⌘⇧⌥⌃]+)/g;

function splitShortcutInput(keys: string | readonly string[]): string[] {
  if (Array.isArray(keys)) {
    return keys.map((item) => item.trim()).filter(Boolean);
  }
  const trimmed = (keys as string).trim();
  if (!trimmed) return [];
  if (trimmed === "+") return ["+"];
  if (trimmed.includes("+")) {
    return trimmed
      .split(/\s*\+\s*/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  if (/\s/.test(trimmed)) {
    return trimmed.split(/\s+/).filter(Boolean);
  }
  if (/[⌘⇧⌥⌃]/.test(trimmed)) {
    const tokens: string[] = [];
    for (const match of trimmed.matchAll(MAC_SYMBOL_PATTERN)) {
      const token = match[0]?.trim();
      if (token) tokens.push(token);
    }
    return tokens;
  }
  return [trimmed];
}

function mapKeyToken(token: string, platform: "mac" | "other"): string {
  const lower = token.toLowerCase();
  if (
    lower === "mod" ||
    lower === "cmd" ||
    lower === "command" ||
    lower === "meta" ||
    token === "⌘"
  ) {
    return platform === "mac" ? "⌘" : "Ctrl";
  }
  if (lower === "alt" || lower === "opt" || lower === "option" || token === "⌥") {
    return platform === "mac" ? "⌥" : "Alt";
  }
  if (lower === "shift" || token === "⇧") {
    return platform === "mac" ? "⇧" : "Shift";
  }
  if (lower === "ctrl" || lower === "control" || token === "⌃") {
    return platform === "mac" ? "⌃" : "Ctrl";
  }
  return token;
}

function formatShortcutKeys(
  keys: string | readonly string[],
  platform: "mac" | "other" = "mac"
): string[] {
  return splitShortcutInput(keys).map((token) => mapKeyToken(token, platform));
}

function detectIsMac(): boolean {
  if (typeof navigator === "undefined") return true;
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const raw = nav.userAgentData?.platform ?? navigator.platform ?? navigator.userAgent ?? "";
  return /mac|iphone|ipad|ipod/i.test(raw);
}

const Kbd = forwardRef<HTMLElement, KbdProps>(
  ({ className, variant = "default", size = "sm", children, ...rest }, ref) => {
    return (
      <kbd
        ref={ref}
        data-slot="kbd"
        data-variant={variant}
        data-size={size}
        className={cn(
          kbdVariants({ variant, size }),
          isGlyphKey(children) && "font-sans",
          isWordKey(children) && "tracking-tight",
          className
        )}
        {...rest}
      >
        {children}
      </kbd>
    );
  }
);

Kbd.displayName = "Kbd";

const KbdGroup = forwardRef<HTMLSpanElement, KbdGroupProps>(
  (
    { className, keys, variant = "default", size = "sm", platform = "auto", separator, ...rest },
    ref
  ) => {
    const [detectedPlatform, setDetectedPlatform] = useState<"mac" | "other">("mac");

    useEffect(() => {
      if (platform !== "auto") return;
      setDetectedPlatform(detectIsMac() ? "mac" : "other");
    }, [platform]);

    const resolvedPlatform = platform === "auto" ? detectedPlatform : platform;
    const formattedKeys = formatShortcutKeys(keys, resolvedPlatform);

    if (formattedKeys.length === 0) return null;

    return (
      <span
        ref={ref}
        data-slot="kbd-group"
        data-platform={resolvedPlatform}
        className={cn("inline-flex shrink-0 items-center gap-0.5", className)}
        {...rest}
      >
        {formattedKeys.map((key, index) => (
          <Fragment key={`${key}-${index}`}>
            {index > 0 && separator ? (
              <span aria-hidden="true" className="text-pp-body-compact text-assist">
                {separator}
              </span>
            ) : null}
            <Kbd variant={variant} size={size}>
              {key}
            </Kbd>
          </Fragment>
        ))}
      </span>
    );
  }
);

KbdGroup.displayName = "KbdGroup";

export { Kbd, KbdGroup, kbdVariants, formatShortcutKeys };
