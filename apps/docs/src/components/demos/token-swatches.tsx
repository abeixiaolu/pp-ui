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
  { cssVar: "--primary", twClass: "bg-primary", labelZh: "主色", labelEn: "Primary" },
  { cssVar: "--primary-hover", twClass: "bg-primary-hover", labelZh: "悬浮", labelEn: "Hover" },
  { cssVar: "--primary-active", twClass: "bg-primary-active", labelZh: "按压", labelEn: "Active" },
  {
    cssVar: "--primary-subtle",
    twClass: "bg-primary-subtle",
    labelZh: "浅底",
    labelEn: "Subtle",
    stroke: true,
  },
];

const SURFACE_TOKENS: ColorToken[] = [
  {
    cssVar: "--background",
    twClass: "bg-background",
    labelZh: "页面底",
    labelEn: "Background",
    stroke: true,
  },
  { cssVar: "--card", twClass: "bg-card", labelZh: "卡片", labelEn: "Card", stroke: true },
  {
    cssVar: "--popover",
    twClass: "bg-popover",
    labelZh: "浮层",
    labelEn: "Popover",
    stroke: true,
  },
  { cssVar: "--muted", twClass: "bg-muted", labelZh: "弱填充", labelEn: "Muted" },
  { cssVar: "--secondary", twClass: "bg-secondary", labelZh: "次要面", labelEn: "Secondary" },
  { cssVar: "--accent", twClass: "bg-accent", labelZh: "强调面", labelEn: "Accent" },
  { cssVar: "--sidebar", twClass: "bg-sidebar", labelZh: "侧栏", labelEn: "Sidebar", stroke: true },
];

const TEXT_TOKENS: ColorToken[] = [
  {
    cssVar: "--foreground",
    twClass: "text-foreground",
    labelZh: "主文字",
    labelEn: "Foreground",
  },
  {
    cssVar: "--muted-foreground",
    twClass: "text-muted-foreground",
    labelZh: "次要文字",
    labelEn: "Muted",
  },
  {
    cssVar: "--card-foreground",
    twClass: "text-card-foreground",
    labelZh: "卡片文字",
    labelEn: "Card text",
  },
  {
    cssVar: "--popover-foreground",
    twClass: "text-popover-foreground",
    labelZh: "浮层文字",
    labelEn: "Popover text",
  },
  {
    cssVar: "--secondary-foreground",
    twClass: "text-secondary-foreground",
    labelZh: "次要面文字",
    labelEn: "Secondary text",
  },
  {
    cssVar: "--accent-foreground",
    twClass: "text-accent-foreground",
    labelZh: "强调面文字",
    labelEn: "Accent text",
  },
  {
    cssVar: "--primary-foreground",
    twClass: "text-primary-foreground",
    labelZh: "主色上文字",
    labelEn: "On primary",
  },
];

const BORDER_TOKENS: ColorToken[] = [
  { cssVar: "--border", twClass: "border-border", labelZh: "边框", labelEn: "Border" },
  { cssVar: "--input", twClass: "border-input", labelZh: "输入框边框", labelEn: "Input" },
  { cssVar: "--ring", twClass: "ring-ring", labelZh: "焦点环", labelEn: "Ring" },
  {
    cssVar: "--sidebar-border",
    twClass: "border-sidebar-border",
    labelZh: "侧栏边框",
    labelEn: "Sidebar border",
  },
];

const STATUS_PAIRS: StatusPair[] = [
  {
    id: "destructive",
    labelZh: "危险 / Destructive",
    labelEn: "Destructive",
    fg: {
      cssVar: "--destructive",
      twClass: "bg-destructive",
      labelZh: "前景",
      labelEn: "Foreground",
    },
    subtle: {
      cssVar: "--destructive-subtle",
      twClass: "bg-destructive-subtle",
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
      cssVar: "--success",
      twClass: "bg-success",
      labelZh: "前景",
      labelEn: "Foreground",
    },
    subtle: {
      cssVar: "--success-subtle",
      twClass: "bg-success-subtle",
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
      cssVar: "--warning",
      twClass: "bg-warning",
      labelZh: "前景",
      labelEn: "Foreground",
    },
    subtle: {
      cssVar: "--warning-subtle",
      twClass: "bg-warning-subtle",
      labelZh: "浅底",
      labelEn: "Subtle",
      stroke: true,
    },
  },
  {
    id: "info",
    labelZh: "信息 / Info",
    labelEn: "Info",
    fg: {
      cssVar: "--info",
      twClass: "bg-info",
      labelZh: "前景",
      labelEn: "Foreground",
    },
    subtle: {
      cssVar: "--info-subtle",
      twClass: "bg-info-subtle",
      labelZh: "浅底",
      labelEn: "Subtle",
      stroke: true,
    },
  },
];

const CHART_TOKENS: ColorToken[] = [
  { cssVar: "--chart-1", twClass: "bg-chart-1", labelZh: "图表 1", labelEn: "Chart 1" },
  { cssVar: "--chart-2", twClass: "bg-chart-2", labelZh: "图表 2", labelEn: "Chart 2" },
  { cssVar: "--chart-3", twClass: "bg-chart-3", labelZh: "图表 3", labelEn: "Chart 3" },
  { cssVar: "--chart-4", twClass: "bg-chart-4", labelZh: "图表 4", labelEn: "Chart 4" },
  { cssVar: "--chart-5", twClass: "bg-chart-5", labelZh: "图表 5", labelEn: "Chart 5" },
];

const RADIUS_TOKENS = [
  {
    cssVar: "--radius-sm",
    twClass: "rounded-sm",
    usageZh: "菜单项、紧凑控件",
    usageEn: "Menu items, compact controls",
  },
  {
    cssVar: "--radius-md",
    twClass: "rounded-md",
    usageZh: "按钮、输入框、浮层",
    usageEn: "Buttons, inputs, popovers",
  },
  {
    cssVar: "--radius-lg",
    twClass: "rounded-lg",
    usageZh: "Tabs、面板",
    usageEn: "Tabs lists, panels",
  },
  {
    cssVar: "--radius-xl",
    twClass: "rounded-xl",
    usageZh: "卡片、Dialog、Drawer",
    usageEn: "Cards, dialogs, drawers",
  },
  {
    cssVar: "--radius-2xl",
    twClass: "rounded-2xl",
    usageZh: "大型卡片",
    usageEn: "Large cards",
  },
  {
    cssVar: "--radius-3xl",
    twClass: "rounded-3xl",
    usageZh: "超大面板",
    usageEn: "Oversized panels",
  },
  {
    cssVar: "--radius-4xl",
    twClass: "rounded-4xl",
    usageZh: "全屏容器",
    usageEn: "Full-bleed containers",
  },
] as const;

const ALL_COLOR_VARS = [
  ...BRAND_TOKENS.map((t) => t.cssVar),
  "--primary-foreground",
  ...SURFACE_TOKENS.map((t) => t.cssVar),
  ...TEXT_TOKENS.map((t) => t.cssVar),
  ...BORDER_TOKENS.map((t) => t.cssVar),
  ...STATUS_PAIRS.flatMap((p) => [p.fg.cssVar, p.subtle.cssVar, `--${p.id}-foreground`]),
  ...CHART_TOKENS.map((t) => t.cssVar),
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
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-2.5 text-card-foreground">
      <div className="text-xs text-muted-foreground">{hint}</div>
      <div
        className="inline-flex items-center gap-0.5 rounded-lg bg-muted p-0.5"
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
                pressed
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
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
        className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-1.5 font-mono text-[10px] text-foreground hover:bg-muted"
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
        className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-1.5 font-mono text-[10px] text-muted-foreground hover:bg-muted hover:text-foreground"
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
    <div className="mt-1 space-y-0.5 font-mono text-[10px] leading-relaxed text-muted-foreground">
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
    <div className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground">
      <div
        className={`h-16 w-full ${token.stroke ? "border-b border-border" : ""}`}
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
        <h3 className="text-base font-semibold text-foreground">
          {isZh ? "品牌主色 Brand / Primary" : "Brand / Primary"}
        </h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {isZh
            ? "主色与 hover / active / subtle 由当前 --primary 派生；右侧自定义主题后色阶会跟着变。"
            : "Primary and hover / active / subtle derive from the live --primary. Change the accent in Custom Theme to see them update."}
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground">
        <div className="grid grid-cols-2 sm:grid-cols-4">
          {BRAND_TOKENS.map((token) => (
            <div
              key={token.cssVar}
              className="min-w-0 border-border sm:border-r sm:last:border-r-0"
            >
              <div
                className={`h-20 w-full ${token.stroke ? "border-b border-border" : ""}`}
                style={{ backgroundColor: `var(${token.cssVar})` }}
              />
              <div className="space-y-1 p-2.5">
                <div className="text-xs font-medium">{isZh ? token.labelZh : token.labelEn}</div>
                <div className="font-mono text-[10px] text-muted-foreground break-all">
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
          className="flex items-center justify-between gap-3 border-t border-border px-4 py-3"
          style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
        >
          <div>
            <div className="text-sm font-semibold">
              {isZh ? "主色上的文字 On Primary" : "Text on primary"}
            </div>
            <div className="mt-0.5 font-mono text-[10px] opacity-80">
              {values["--primary-foreground"]
                ? `L ${values["--primary-foreground"].light} · D ${values["--primary-foreground"].dark}`
                : "…"}
            </div>
          </div>
          <CopyButtons
            cssVar="--primary-foreground"
            twClass="text-primary-foreground"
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
        <h3 className="text-base font-semibold text-foreground">
          {isZh ? "文字层级 Text" : "Text"}
        </h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {isZh
            ? "用真实字号样张展示语义文字色。"
            : "Real type specimens for semantic text colors."}
        </p>
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {TEXT_TOKENS.map((token) => (
          <div
            key={token.cssVar}
            className="rounded-xl border border-border bg-card p-3 text-card-foreground"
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
        <h3 className="text-base font-semibold text-foreground">
          {isZh ? "边框 Border" : "Border"}
        </h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {isZh
            ? "用真实描边展示边框与焦点环。"
            : "Real borders for outline and focus ring tokens."}
        </p>
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {BORDER_TOKENS.map((token) => (
          <div
            key={token.cssVar}
            className="rounded-xl border border-border bg-card p-3 text-card-foreground"
          >
            <div
              className="flex h-16 items-center justify-center rounded-lg bg-background"
              style={
                token.cssVar === "--ring"
                  ? { boxShadow: `0 0 0 3px var(${token.cssVar})` }
                  : { border: `2px solid var(${token.cssVar})` }
              }
            >
              <span className="font-mono text-[11px] text-muted-foreground">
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
        <h3 className="text-base font-semibold text-foreground">
          {isZh ? "状态色 Status" : "Status"}
        </h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {isZh
            ? "前景色与浅底成对展示，便于告警 / 成功反馈对照。"
            : "Foreground and subtle surface pairs for feedback states."}
        </p>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {STATUS_PAIRS.map((pair) => {
          const fgTw = pair.fg.twClass;
          const subtleTw = pair.subtle.twClass;
          const onFg = `text-${pair.id}-foreground`;
          return (
            <div
              key={pair.id}
              className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground"
            >
              <div className="grid grid-cols-2">
                <div
                  className="flex h-20 flex-col justify-end p-3"
                  style={{
                    backgroundColor: `var(${pair.fg.cssVar})`,
                    color: `var(--${pair.id}-foreground)`,
                  }}
                >
                  <span className="text-sm font-semibold">{isZh ? "前景" : "Foreground"}</span>
                  <span className="font-mono text-[10px] opacity-90">
                    {values[pair.fg.cssVar]?.light ?? "…"}
                  </span>
                </div>
                <div
                  className="flex h-20 flex-col justify-end border-l border-border p-3"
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
                <div className="font-mono text-[10px] text-muted-foreground">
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
                    className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-1.5 font-mono text-[10px] hover:bg-muted"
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
                    className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-1.5 font-mono text-[10px] text-muted-foreground hover:bg-muted"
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
                    className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-1.5 font-mono text-[10px] hover:bg-muted"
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
                    className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-1.5 font-mono text-[10px] text-muted-foreground hover:bg-muted"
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
                    className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-1.5 font-mono text-[10px] text-muted-foreground hover:bg-muted"
                  >
                    {copied === onFg ? (
                      <CheckIcon className="size-3 text-success" />
                    ) : (
                      <CopyIcon className="size-3" />
                    )}
                    {onFg}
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
          <h3 className="text-base font-semibold text-foreground">
            {isZh ? "表面 Surface" : "Surfaces"}
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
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

      <section className="space-y-3">
        <div>
          <h3 className="text-base font-semibold text-foreground">
            {isZh ? "图表 Chart" : "Charts"}
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {isZh
              ? "图表序列色，随明暗模式切换。"
              : "Chart series colors that adapt with color-scheme."}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {CHART_TOKENS.map((token) => (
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
    const next: Record<string, string> = {
      "--radius": readVarLength(el, "--radius"),
    };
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
        <p className="mt-0.5 text-xs text-muted-foreground">
          {isZh
            ? `当前基准 --radius = ${radiusValues["--radius"] ?? "…"}（data-pp-shape="${settings.shape}"）。跟随右侧「自定义主题」圆角设置。`
            : `Base --radius = ${radiusValues["--radius"] ?? "…"} (data-pp-shape="${settings.shape}"). Follows Custom Theme shape.`}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {RADIUS_TOKENS.map((item) => (
          <div
            key={item.cssVar}
            className="flex items-center gap-3.5 rounded-xl border border-border bg-card p-3.5 text-card-foreground"
          >
            <div
              className="flex size-16 shrink-0 items-center justify-center border-2 border-primary bg-primary-subtle font-mono text-[11px] font-semibold text-primary"
              style={{ borderRadius: `var(${item.cssVar})` }}
            >
              {radiusValues[item.cssVar]?.split(" · ")[0] ?? "…"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">{isZh ? item.usageZh : item.usageEn}</div>
              <div className="mt-0.5 font-mono text-[10px] break-all text-muted-foreground">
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
        className={`${themeClass} space-y-8 rounded-xl border border-border bg-background p-5 text-foreground`}
      >
        {showColors && (
          <ColorPaletteBody isZh={isZh} values={values} copied={copied} onCopy={copy} />
        )}
        {showRadius && <RadiusDemo isZh={isZh} copied={copied} onCopy={copy} />}
      </div>
    </div>
  );
}
