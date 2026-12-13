"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CheckIcon, CopyIcon, MonitorIcon, MoonIcon, SunIcon } from "@palmpay/icons";
import { copyToClipboard } from "@/lib/clipboard";
import { useDocsSettings } from "@/lib/docs-settings";
import { useDocTheme } from "@/lib/theme-store";

type PreviewTheme = "auto" | "light" | "dark";
type TokenSection = "colors" | "foundations" | "all";

interface ColorToken {
  cssVar: string;
  twClass: string;
  labelZh: string;
  labelEn: string;
  /** 浅色表面需要细描边，避免与卡片底融在一起 */
  stroke?: boolean;
}

interface StatusPair {
  id: string;
  labelZh: string;
  labelEn: string;
  fg: ColorToken;
  subtle: ColorToken;
}

function channelToHex(value: number): string {
  return Math.max(0, Math.min(255, Math.round(value)))
    .toString(16)
    .padStart(2, "0");
}

/** 把 getComputedStyle 得到的颜色尽量收成 #RRGGBB / #RRGGBBAA（含 oklab / oklch） */
function cssColorToHex(color: string): string {
  const normalized = color.trim();
  if (!normalized || normalized === "transparent") return "transparent";

  const rgb =
    /rgba?\(\s*([\d.]+)[%]?\s*[,\s/]\s*([\d.]+)[%]?\s*[,\s/]\s*([\d.]+)[%]?(?:\s*[,\s/]\s*([\d.]+%?))?\s*\)/i.exec(
      normalized
    );
  if (rgb) {
    const hex = `#${channelToHex(Number(rgb[1]))}${channelToHex(Number(rgb[2]))}${channelToHex(Number(rgb[3]))}`;
    if (rgb[4] !== undefined) {
      const alphaRaw = rgb[4];
      const alpha = alphaRaw.endsWith("%")
        ? Number.parseFloat(alphaRaw) / 100
        : Number.parseFloat(alphaRaw);
      if (!Number.isNaN(alpha) && alpha < 1) {
        return `${hex}${channelToHex(alpha * 255)}`.toUpperCase();
      }
    }
    return hex.toUpperCase();
  }

  if (typeof document === "undefined") return normalized;

  // color-mix / light-dark 常以 oklab/oklch 返回；用 canvas 采样落到 sRGB
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return normalized;
  ctx.clearRect(0, 0, 1, 1);
  try {
    ctx.fillStyle = normalized;
  } catch {
    return normalized;
  }
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  const hex = `#${channelToHex(r)}${channelToHex(g)}${channelToHex(b)}`;
  if (a < 255) {
    return `${hex}${channelToHex(a)}`.toUpperCase();
  }
  return hex.toUpperCase();
}

function readVarColor(scope: HTMLElement, cssVar: string): string {
  const probe = document.createElement("span");
  probe.style.cssText =
    "position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;background-color:var(" +
    cssVar +
    ")";
  scope.appendChild(probe);
  const value = getComputedStyle(probe).backgroundColor;
  scope.removeChild(probe);
  return cssColorToHex(value);
}

function readVarLength(scope: HTMLElement, cssVar: string): string {
  const raw = getComputedStyle(scope).getPropertyValue(cssVar).trim();
  if (!raw) return "—";
  // 把 rem 解析成 px，方便对照
  const probe = document.createElement("div");
  probe.style.cssText = `position:absolute;width:var(${cssVar});height:0;opacity:0;pointer-events:none`;
  scope.appendChild(probe);
  const px = getComputedStyle(probe).width;
  scope.removeChild(probe);
  if (px && px !== "0px") {
    const n = Number.parseFloat(px);
    if (!Number.isNaN(n)) {
      const pretty = Number.isInteger(n) ? `${n}px` : `${Math.round(n * 100) / 100}px`;
      return raw === pretty ? pretty : `${pretty} · ${raw}`;
    }
  }
  return raw;
}

const BRAND_TOKENS: ColorToken[] = [
  { cssVar: "--color-primary", twClass: "bg-primary", labelZh: "主色", labelEn: "Primary" },
  {
    cssVar: "--color-primary-hover",
    twClass: "bg-primary-hover",
    labelZh: "悬浮",
    labelEn: "Hover",
  },
  {
    cssVar: "--color-primary-active",
    twClass: "bg-primary-active",
    labelZh: "按压",
    labelEn: "Active",
  },
  {
    cssVar: "--color-primary-bg",
    twClass: "bg-primary-bg",
    labelZh: "浅底",
    labelEn: "Subtle",
    stroke: true,
  },
  {
    cssVar: "--color-on-primary",
    twClass: "text-on-primary",
    labelZh: "主色上文字",
    labelEn: "On primary",
  },
];

const SURFACE_TOKENS: ColorToken[] = [
  {
    cssVar: "--color-bg-layout",
    twClass: "bg-layout",
    labelZh: "页面底",
    labelEn: "Layout",
    stroke: true,
  },
  {
    cssVar: "--color-bg-container",
    twClass: "bg-container",
    labelZh: "容器",
    labelEn: "Container",
    stroke: true,
  },
  {
    cssVar: "--color-bg-elevated",
    twClass: "bg-elevated",
    labelZh: "浮层",
    labelEn: "Elevated",
    stroke: true,
  },
  {
    cssVar: "--color-bg-mask",
    twClass: "bg-mask",
    labelZh: "遮罩",
    labelEn: "Mask",
  },
  {
    cssVar: "--color-bg-spotlight",
    twClass: "bg-spotlight",
    labelZh: "深色提示",
    labelEn: "Spotlight",
  },
  {
    cssVar: "--color-fill-primary",
    twClass: "bg-fill-primary",
    labelZh: "填充 / 按压",
    labelEn: "Fill active",
  },
  {
    cssVar: "--color-fill-secondary",
    twClass: "bg-fill-secondary",
    labelZh: "填充 / 悬停",
    labelEn: "Fill hover",
  },
  {
    cssVar: "--color-fill-tertiary",
    twClass: "bg-fill-tertiary",
    labelZh: "填充 / 默认",
    labelEn: "Fill default",
  },
  {
    cssVar: "--color-fill-quaternary",
    twClass: "bg-fill-quaternary",
    labelZh: "填充 / 禁用",
    labelEn: "Fill disabled",
  },
];

const TEXT_TOKENS: ColorToken[] = [
  {
    cssVar: "--color-text-primary",
    twClass: "text-default",
    labelZh: "主文字",
    labelEn: "Text primary",
  },
  {
    cssVar: "--color-text-secondary",
    twClass: "text-secondary",
    labelZh: "次文字",
    labelEn: "Text secondary",
  },
  {
    cssVar: "--color-text-tertiary",
    twClass: "text-tertiary",
    labelZh: "弱文字",
    labelEn: "Text tertiary",
  },
  {
    cssVar: "--color-text-disabled",
    twClass: "text-disabled",
    labelZh: "禁用文字",
    labelEn: "Text disabled",
  },
  {
    cssVar: "--color-text-inverse",
    twClass: "text-inverse",
    labelZh: "反色文字",
    labelEn: "Text inverse",
  },
  {
    cssVar: "--color-icon",
    twClass: "text-icon",
    labelZh: "图标",
    labelEn: "Icon",
  },
];

const BORDER_TOKENS: ColorToken[] = [
  {
    cssVar: "--color-border-primary",
    twClass: "border-strong",
    labelZh: "强描边",
    labelEn: "Border primary",
  },
  {
    cssVar: "--color-border-secondary",
    twClass: "border-default",
    labelZh: "控件描边",
    labelEn: "Border secondary",
  },
  {
    cssVar: "--color-border-tertiary",
    twClass: "border-subtle",
    labelZh: "弱描边",
    labelEn: "Border tertiary",
  },
  {
    cssVar: "--color-border-focus",
    twClass: "ring-primary",
    labelZh: "焦点环",
    labelEn: "Border focus",
  },
  {
    cssVar: "--color-divider",
    twClass: "border-divider",
    labelZh: "分割线",
    labelEn: "Divider",
  },
];

const STATUS_PAIRS: StatusPair[] = [
  {
    id: "error",
    labelZh: "危险 / Error",
    labelEn: "Error",
    fg: {
      cssVar: "--color-error",
      twClass: "bg-error",
      labelZh: "前景",
      labelEn: "Foreground",
    },
    subtle: {
      cssVar: "--color-error-bg",
      twClass: "bg-error-bg",
      labelZh: "浅底",
      labelEn: "Subtle",
      stroke: true,
    },
  },
  {
    id: "success",
    labelZh: "成功 / Success",
    labelEn: "Success",
    fg: {
      cssVar: "--color-success",
      twClass: "bg-success",
      labelZh: "前景",
      labelEn: "Foreground",
    },
    subtle: {
      cssVar: "--color-success-bg",
      twClass: "bg-success-bg",
      labelZh: "浅底",
      labelEn: "Subtle",
      stroke: true,
    },
  },
  {
    id: "warning",
    labelZh: "警告 / Warning",
    labelEn: "Warning",
    fg: {
      cssVar: "--color-warning",
      twClass: "bg-warning",
      labelZh: "前景",
      labelEn: "Foreground",
    },
    subtle: {
      cssVar: "--color-warning-bg",
      twClass: "bg-warning-bg",
      labelZh: "浅底",
      labelEn: "Subtle",
      stroke: true,
    },
  },
];

const RADIUS_TOKENS = [
  {
    cssVar: "--radius-sm",
    twClass: "rounded-sm",
    usageZh: "浮层内部选项、Checkbox",
    usageEn: "Popup items, checkbox",
  },
  {
    cssVar: "--radius-md",
    twClass: "rounded-md",
    usageZh: "块级容器、多行输入",
    usageEn: "Block containers, multiline input",
  },
  {
    cssVar: "--radius-lg",
    twClass: "rounded-lg",
    usageZh: "大容器、Dialog、Card",
    usageEn: "Large containers, dialog, card",
  },
  {
    cssVar: "--radius-control",
    twClass: "rounded-control",
    usageZh: "单行控件：按钮、输入框、Select",
    usageEn: "Single-line controls: button, input, select",
  },
  {
    cssVar: "--radius-popup",
    twClass: "rounded-popup",
    usageZh: "浮层面板（pill 下封顶）",
    usageEn: "Popup panels (capped under pill)",
  },
  {
    cssVar: "--radius-full",
    twClass: "rounded-full",
    usageZh: "胶囊、圆形控件",
    usageEn: "Pills and circular controls",
  },
] as const;

const ALL_COLOR_VARS = [
  ...BRAND_TOKENS.map((t) => t.cssVar),
  ...SURFACE_TOKENS.map((t) => t.cssVar),
  ...TEXT_TOKENS.map((t) => t.cssVar),
  ...BORDER_TOKENS.map((t) => t.cssVar),
  ...STATUS_PAIRS.flatMap((p) => [p.fg.cssVar, p.subtle.cssVar]),
];

type ResolvedMap = Record<string, { light: string; dark: string }>;

function useResolvedTokenValues(varNames: string[]) {
  const { themeState } = useDocTheme();
  const { settings } = useDocsSettings();
  const lightRef = useRef<HTMLDivElement>(null);
  const darkRef = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState<ResolvedMap>({});

  const refresh = useCallback(() => {
    const lightEl = lightRef.current;
    const darkEl = darkRef.current;
    if (!lightEl || !darkEl) return;

    const next: ResolvedMap = {};
    for (const name of varNames) {
      next[name] = {
        light: readVarColor(lightEl, name),
        dark: readVarColor(darkEl, name),
      };
    }
    setValues(next);
  }, [varNames]);

  useLayoutEffect(() => {
    refresh();
  }, [refresh, themeState, settings.shape, settings.appearance]);

  useEffect(() => {
    const onTheme = () => refresh();
    window.addEventListener("palm-ui-theme-change", onTheme);
    window.addEventListener("palm-ui-docs-settings-change", onTheme);
    return () => {
      window.removeEventListener("palm-ui-theme-change", onTheme);
      window.removeEventListener("palm-ui-docs-settings-change", onTheme);
    };
  }, [refresh]);

  return { lightRef, darkRef, values, refresh };
}

function useCopyFeedback(isZh: boolean) {
  const { showToast } = useDocsSettings();
  const [copied, setCopied] = useState<string | null>(null);

  const copy = useCallback(
    async (text: string) => {
      const ok = await copyToClipboard(text);
      if (!ok) {
        showToast({
          label: isZh ? "复制失败，请手动复制" : "Copy failed — please copy manually",
          tone: "error",
        });
        return;
      }
      setCopied(text);
      showToast({
        label: isZh ? `已复制 ${text}` : `Copied ${text}`,
        tone: "success",
        durationMs: 1600,
      });
      window.setTimeout(() => {
        setCopied((prev) => (prev === text ? null : prev));
      }, 1600);
    },
    [isZh, showToast]
  );

  return { copied, copy };
}

function ThemePreviewToolbar({
  isZh,
  hint,
  previewTheme,
  onChange,
}: {
  isZh: boolean;
  hint: string;
  previewTheme: PreviewTheme;
  onChange: (theme: PreviewTheme) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-subtle bg-container px-4 py-2.5 text-default">
      <div className="text-xs text-tertiary">{hint}</div>
      <div
        className="inline-flex items-center gap-0.5 rounded-lg bg-fill-tertiary p-0.5"
        role="group"
        aria-label={isZh ? "预览明暗" : "Preview color scheme"}
      >
        {(
          [
            { key: "auto", icon: MonitorIcon, zh: "跟随", en: "Auto" },
            { key: "light", icon: SunIcon, zh: "浅色", en: "Light" },
            { key: "dark", icon: MoonIcon, zh: "深色", en: "Dark" },
          ] as const
        ).map(({ key, icon: Icon, zh, en }) => {
          const pressed = previewTheme === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={pressed}
              onClick={() => onChange(key)}
              className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-[11.5px] font-medium transition-colors ${
                pressed ? "bg-container text-default shadow-sm" : "text-tertiary hover:text-default"
              }`}
            >
              <Icon className="size-3.5" />
              <span>{isZh ? zh : en}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CopyButtons({
  cssVar,
  twClass,
  copied,
  onCopy,
  isZh,
}: {
  cssVar: string;
  twClass: string;
  copied: string | null;
  onCopy: (text: string) => void;
  isZh: boolean;
}) {
  const varText = `var(${cssVar})`;
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      <button
        type="button"
        onClick={() => onCopy(varText)}
        className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-subtle bg-container px-1.5 font-mono text-[10px] text-default hover:bg-fill-quaternary"
        title={isZh ? "复制 CSS 变量" : "Copy CSS variable"}
      >
        {copied === varText ? (
          <CheckIcon className="size-3 text-success" />
        ) : (
          <CopyIcon className="size-3" />
        )}
        <span>{varText}</span>
      </button>
      <button
        type="button"
        onClick={() => onCopy(twClass)}
        className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-subtle bg-container px-1.5 font-mono text-[10px] text-tertiary hover:bg-fill-quaternary hover:text-default"
        title={isZh ? "复制 Tailwind 类名" : "Copy Tailwind class"}
      >
        {copied === twClass ? (
          <CheckIcon className="size-3 text-success" />
        ) : (
          <CopyIcon className="size-3" />
        )}
        <span>{twClass}</span>
      </button>
    </div>
  );
}

function HexPair({ light, dark }: { light?: string; dark?: string }) {
  return (
    <div className="mt-1 space-y-0.5 font-mono text-[10px] leading-relaxed text-tertiary">
      <div className="break-all">L: {light ?? "…"}</div>
      <div className="break-all">D: {dark ?? "…"}</div>
    </div>
  );
}

function ColorBandCard({
  token,
  resolved,
  copied,
  onCopy,
  isZh,
}: {
  token: ColorToken;
  resolved?: { light: string; dark: string };
  copied: string | null;
  onCopy: (text: string) => void;
  isZh: boolean;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-subtle bg-container text-default">
      <div
        className={`h-16 w-full ${token.stroke ? "border-b border-subtle" : ""}`}
        style={{ backgroundColor: `var(${token.cssVar})` }}
      />
      <div className="p-3">
        <div className="text-sm font-medium">{isZh ? token.labelZh : token.labelEn}</div>
        <HexPair light={resolved?.light} dark={resolved?.dark} />
        <CopyButtons
          cssVar={token.cssVar}
          twClass={token.twClass}
          copied={copied}
          onCopy={onCopy}
          isZh={isZh}
        />
      </div>
    </div>
  );
}

function BrandScale({
  values,
  copied,
  onCopy,
  isZh,
}: {
  values: ResolvedMap;
  copied: string | null;
  onCopy: (text: string) => void;
  isZh: boolean;
}) {
  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-base font-semibold text-default">
          {isZh ? "品牌主色 Brand / Primary" : "Brand / Primary"}
        </h3>
        <p className="mt-0.5 text-xs text-tertiary">
          {isZh
            ? "主色与 hover / active / subtle 由当前 --primary 派生；右侧自定义主题后色阶会跟着变。"
            : "Primary and hover / active / subtle derive from the live --primary. Change the accent in Custom Theme to see them update."}
        </p>
      </div>

      <div className="overflow-hidden rounded-lg border border-subtle bg-container text-default">
        <div className="grid grid-cols-2 sm:grid-cols-4">
          {BRAND_TOKENS.map((token) => (
            <div
              key={token.cssVar}
              className="min-w-0 border-subtle sm:border-r sm:last:border-r-0"
            >
              <div
                className={`h-20 w-full ${token.stroke ? "border-b border-subtle" : ""}`}
                style={{ backgroundColor: `var(${token.cssVar})` }}
              />
              <div className="space-y-1 p-2.5">
                <div className="text-xs font-medium">{isZh ? token.labelZh : token.labelEn}</div>
                <div className="font-mono text-[10px] text-tertiary break-all">
                  {values[token.cssVar]
                    ? `L ${values[token.cssVar].light} · D ${values[token.cssVar].dark}`
                    : "…"}
                </div>
                <CopyButtons
                  cssVar={token.cssVar}
                  twClass={token.twClass}
                  copied={copied}
                  onCopy={onCopy}
                  isZh={isZh}
                />
              </div>
            </div>
          ))}
        </div>

        <div
          className="flex items-center justify-between gap-3 border-t border-subtle px-4 py-3"
          style={{ backgroundColor: "var(--primary)", color: "var(--color-on-primary)" }}
        >
          <div>
            <div className="text-sm font-semibold">
              {isZh ? "主色上的文字 On Primary" : "Text on primary"}
            </div>
            <div className="mt-0.5 font-mono text-[10px] opacity-80">
              {values["--color-on-primary"]
                ? `L ${values["--color-text-inverse"].light} · D ${values["--color-text-inverse"].dark}`
                : "…"}
            </div>
          </div>
          <CopyButtons
            cssVar="--color-on-primary"
            twClass="text-on-primary"
            copied={copied}
            onCopy={onCopy}
            isZh={isZh}
          />
        </div>
      </div>
    </section>
  );
}

function TextSpecimens({
  values,
  copied,
  onCopy,
  isZh,
}: {
  values: ResolvedMap;
  copied: string | null;
  onCopy: (text: string) => void;
  isZh: boolean;
}) {
  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-base font-semibold text-default">{isZh ? "文字层级 Text" : "Text"}</h3>
        <p className="mt-0.5 text-xs text-tertiary">
          {isZh
            ? "用真实字号样张展示语义文字色。"
            : "Real type specimens for semantic text colors."}
        </p>
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {TEXT_TOKENS.map((token) => (
          <div
            key={token.cssVar}
            className="rounded-lg border border-subtle bg-container p-3 text-default"
          >
            <div
              className="text-lg font-semibold tracking-tight"
              style={{ color: `var(${token.cssVar})` }}
            >
              {isZh ? "掌上支付 PalmPay" : "The quick brown fox"}
            </div>
            <div className="mt-1 text-xs" style={{ color: `var(${token.cssVar})` }}>
              {isZh ? token.labelZh : token.labelEn}
            </div>
            <HexPair light={values[token.cssVar]?.light} dark={values[token.cssVar]?.dark} />
            <CopyButtons
              cssVar={token.cssVar}
              twClass={token.twClass}
              copied={copied}
              onCopy={onCopy}
              isZh={isZh}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

function BorderSpecimens({
  values,
  copied,
  onCopy,
  isZh,
}: {
  values: ResolvedMap;
  copied: string | null;
  onCopy: (text: string) => void;
  isZh: boolean;
}) {
  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-base font-semibold text-default">{isZh ? "边框 Border" : "Border"}</h3>
        <p className="mt-0.5 text-xs text-tertiary">
          {isZh
            ? "用真实描边展示边框与焦点环。"
            : "Real borders for outline and focus ring tokens."}
        </p>
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {BORDER_TOKENS.map((token) => (
          <div
            key={token.cssVar}
            className="rounded-lg border border-subtle bg-container p-3 text-default"
          >
            <div
              className="flex h-16 items-center justify-center rounded-lg bg-layout"
              style={
                token.cssVar === "--color-border-focus"
                  ? { boxShadow: `0 0 0 3px var(${token.cssVar})` }
                  : { border: `2px solid var(${token.cssVar})` }
              }
            >
              <span className="font-mono text-[11px] text-tertiary">
                {isZh ? token.labelZh : token.labelEn}
              </span>
            </div>
            <HexPair light={values[token.cssVar]?.light} dark={values[token.cssVar]?.dark} />
            <CopyButtons
              cssVar={token.cssVar}
              twClass={token.twClass}
              copied={copied}
              onCopy={onCopy}
              isZh={isZh}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

function StatusPairs({
  values,
  copied,
  onCopy,
  isZh,
}: {
  values: ResolvedMap;
  copied: string | null;
  onCopy: (text: string) => void;
  isZh: boolean;
}) {
  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-base font-semibold text-default">
          {isZh ? "状态色 Status" : "Status"}
        </h3>
        <p className="mt-0.5 text-xs text-tertiary">
          {isZh
            ? "前景色与浅底成对展示，便于告警 / 成功反馈对照。"
            : "Foreground and subtle surface pairs for feedback states."}
        </p>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {STATUS_PAIRS.map((pair) => {
          const fgTw = pair.fg.twClass;
          const subtleTw = pair.subtle.twClass;
          const onFg = "text-inverse";
          return (
            <div
              key={pair.id}
              className="overflow-hidden rounded-lg border border-subtle bg-container text-default"
            >
              <div className="grid grid-cols-2">
                <div
                  className="flex h-20 flex-col justify-end p-3"
                  style={{
                    backgroundColor: `var(${pair.fg.cssVar})`,
                    color: `var(--color-text-inverse)`,
                  }}
                >
                  <span className="text-sm font-semibold">{isZh ? "前景" : "Foreground"}</span>
                  <span className="font-mono text-[10px] opacity-90">
                    {values[pair.fg.cssVar]?.light ?? "…"}
                  </span>
                </div>
                <div
                  className="flex h-20 flex-col justify-end border-l border-subtle p-3"
                  style={{
                    backgroundColor: `var(${pair.subtle.cssVar})`,
                    color: `var(${pair.fg.cssVar})`,
                  }}
                >
                  <span className="text-sm font-semibold">{isZh ? "浅底" : "Subtle"}</span>
                  <span className="font-mono text-[10px]">
                    {values[pair.subtle.cssVar]?.light ?? "…"}
                  </span>
                </div>
              </div>
              <div className="space-y-2 p-3">
                <div className="text-sm font-medium">{isZh ? pair.labelZh : pair.labelEn}</div>
                <div className="font-mono text-[10px] text-tertiary">
                  <div>
                    FG L/D: {values[pair.fg.cssVar]?.light ?? "…"} /{" "}
                    {values[pair.fg.cssVar]?.dark ?? "…"}
                  </div>
                  <div>
                    Subtle L/D: {values[pair.subtle.cssVar]?.light ?? "…"} /{" "}
                    {values[pair.subtle.cssVar]?.dark ?? "…"}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => onCopy(`var(${pair.fg.cssVar})`)}
                    className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-subtle bg-container px-1.5 font-mono text-[10px] hover:bg-fill-quaternary"
                  >
                    {copied === `var(${pair.fg.cssVar})` ? (
                      <CheckIcon className="size-3 text-success" />
                    ) : (
                      <CopyIcon className="size-3" />
                    )}
                    var({pair.fg.cssVar})
                  </button>
                  <button
                    type="button"
                    onClick={() => onCopy(fgTw)}
                    className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-subtle bg-container px-1.5 font-mono text-[10px] text-tertiary hover:bg-fill-quaternary"
                  >
                    {copied === fgTw ? (
                      <CheckIcon className="size-3 text-success" />
                    ) : (
                      <CopyIcon className="size-3" />
                    )}
                    {fgTw}
                  </button>
                  <button
                    type="button"
                    onClick={() => onCopy(`var(${pair.subtle.cssVar})`)}
                    className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-subtle bg-container px-1.5 font-mono text-[10px] hover:bg-fill-quaternary"
                  >
                    {copied === `var(${pair.subtle.cssVar})` ? (
                      <CheckIcon className="size-3 text-success" />
                    ) : (
                      <CopyIcon className="size-3" />
                    )}
                    var({pair.subtle.cssVar})
                  </button>
                  <button
                    type="button"
                    onClick={() => onCopy(subtleTw)}
                    className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-subtle bg-container px-1.5 font-mono text-[10px] text-tertiary hover:bg-fill-quaternary"
                  >
                    {copied === subtleTw ? (
                      <CheckIcon className="size-3 text-success" />
                    ) : (
                      <CopyIcon className="size-3" />
                    )}
                    {subtleTw}
                  </button>
                  <button
                    type="button"
                    onClick={() => onCopy(onFg)}
                    className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-subtle bg-container px-1.5 font-mono text-[10px] text-tertiary hover:bg-fill-quaternary"
                  >
                    {copied === onFg ? (
                      <CheckIcon className="size-3 text-success" />
                    ) : (
                      <CopyIcon className="size-3" />
                    )}
                    text-inverse
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function ColorPaletteBody({
  isZh,
  values,
  copied,
  onCopy,
}: {
  isZh: boolean;
  values: ResolvedMap;
  copied: string | null;
  onCopy: (text: string) => void;
}) {
  return (
    <div className="space-y-8">
      <BrandScale values={values} copied={copied} onCopy={onCopy} isZh={isZh} />

      <section className="space-y-3">
        <div>
          <h3 className="text-base font-semibold text-default">
            {isZh ? "表面 Surface" : "Surfaces"}
          </h3>
          <p className="mt-0.5 text-xs text-tertiary">
            {isZh
              ? "页面、卡片、浮层与填充面。浅色块带细描边。"
              : "Page, card, popover, and fill surfaces. Light swatches include a hairline stroke."}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {SURFACE_TOKENS.map((token) => (
            <ColorBandCard
              key={token.cssVar}
              token={token}
              resolved={values[token.cssVar]}
              copied={copied}
              onCopy={onCopy}
              isZh={isZh}
            />
          ))}
        </div>
      </section>

      <TextSpecimens values={values} copied={copied} onCopy={onCopy} isZh={isZh} />
      <BorderSpecimens values={values} copied={copied} onCopy={onCopy} isZh={isZh} />
      <StatusPairs values={values} copied={copied} onCopy={onCopy} isZh={isZh} />
    </div>
  );
}

function RadiusDemo({
  isZh,
  copied,
  onCopy,
}: {
  isZh: boolean;
  copied: string | null;
  onCopy: (text: string) => void;
}) {
  const { settings } = useDocsSettings();
  const rootRef = useRef<HTMLDivElement>(null);
  const [radiusValues, setRadiusValues] = useState<Record<string, string>>({});

  const refreshRadius = useCallback(() => {
    const el = rootRef.current;
    if (!el) return;
    const next: Record<string, string> = {};
    for (const item of RADIUS_TOKENS) {
      next[item.cssVar] = readVarLength(el, item.cssVar);
    }
    setRadiusValues(next);
  }, []);

  useLayoutEffect(() => {
    refreshRadius();
  }, [refreshRadius, settings.shape]);

  useEffect(() => {
    const onChange = () => refreshRadius();
    window.addEventListener("palm-ui-docs-settings-change", onChange);
    return () => window.removeEventListener("palm-ui-docs-settings-change", onChange);
  }, [refreshRadius]);

  return (
    <section ref={rootRef} className="space-y-3">
      <div>
        <h3 className="text-base font-semibold">{isZh ? "圆角阶梯 Radius" : "Radius Scale"}</h3>
        <p className="mt-0.5 text-xs text-tertiary">
          {isZh
            ? `当前形态 data-pp-shape="${settings.shape}"，圆角随右侧「自定义主题」切换。`
            : `Shape data-pp-shape="${settings.shape}"; radius follows Custom Theme.`}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {RADIUS_TOKENS.map((item) => (
          <div
            key={item.cssVar}
            className="flex items-center gap-3.5 rounded-lg border border-subtle bg-container p-3.5 text-default"
          >
            <div
              className="flex size-16 shrink-0 items-center justify-center border-2 border-primary bg-primary-bg font-mono text-[11px] font-semibold text-primary"
              style={{ borderRadius: `var(${item.cssVar})` }}
            >
              {radiusValues[item.cssVar]?.split(" · ")[0] ?? "…"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">{isZh ? item.usageZh : item.usageEn}</div>
              <div className="mt-0.5 font-mono text-[10px] break-all text-tertiary">
                {radiusValues[item.cssVar] ?? "…"}
              </div>
              <CopyButtons
                cssVar={item.cssVar}
                twClass={item.twClass}
                copied={copied}
                onCopy={onCopy}
                isZh={isZh}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** 单独嵌入 foundations 区块时仍可用；页面默认走 TokenSwatches section="all" */
export function FoundationTokens({ locale = "zh" }: { locale?: "zh" | "en" }) {
  return <TokenSwatches locale={locale} section="foundations" />;
}

export function TokenSwatches({
  locale = "zh",
  section = "all",
}: {
  locale?: "zh" | "en";
  section?: TokenSection;
}) {
  const isZh = locale === "zh";
  const { copied, copy } = useCopyFeedback(isZh);
  const [previewTheme, setPreviewTheme] = useState<PreviewTheme>("auto");
  const colorVars = useMemo(() => ALL_COLOR_VARS, []);
  const { lightRef, darkRef, values } = useResolvedTokenValues(colorVars);

  const showColors = section === "colors" || section === "all";
  const showRadius = section === "foundations" || section === "all";
  const themeClass = previewTheme === "light" ? "light" : previewTheme === "dark" ? "dark" : "";

  const hint = showColors
    ? isZh
      ? "色值来自计算后的 CSS 变量。点按钮复制 var(--*) 或 Tailwind 类名；圆角跟随右侧自定义主题。"
      : "Live computed colors. Copy var(--*) or Tailwind class; radii follow Custom Theme."
    : isZh
      ? "圆角跟随右侧「自定义主题」里的 shape；点击按钮复制变量或 Tailwind 类名。"
      : "Radii follow the shape preset in Custom Theme. Copy the CSS variable or Tailwind class.";

  return (
    <div className="not-prose my-6 space-y-4">
      {/* 隐藏探针：分别在 light/dark 作用域解析真实色值，继承根上的品牌色 */}
      {showColors && (
        <div className="pointer-events-none absolute h-0 w-0 overflow-hidden" aria-hidden="true">
          <div ref={lightRef} className="light" />
          <div ref={darkRef} className="dark" />
        </div>
      )}

      <ThemePreviewToolbar
        isZh={isZh}
        hint={hint}
        previewTheme={previewTheme}
        onChange={setPreviewTheme}
      />

      <div
        className={`${themeClass} space-y-8 rounded-lg border border-subtle bg-layout p-5 text-default`}
      >
        {showColors && (
          <ColorPaletteBody isZh={isZh} values={values} copied={copied} onCopy={copy} />
        )}
        {showRadius && <RadiusDemo isZh={isZh} copied={copied} onCopy={copy} />}
      </div>
    </div>
  );
}
