"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon, MonitorIcon, MoonIcon, PlayIcon, SunIcon } from "@palmpay/icons";
import { copyToClipboard } from "@/lib/clipboard";
import { useDocsSettings } from "@/lib/docs-settings";

interface TokenItem {
  cssVar: string;
  twName?: string;
  lightValue: string;
  darkValue: string;
  labelZh: string;
  labelEn: string;
  previewType?: "bg" | "text" | "border";
}

interface TokenGroup {
  id: string;
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
  items: TokenItem[];
}

const TOKEN_GROUPS: TokenGroup[] = [
  {
    id: "brand",
    titleZh: "品牌主色 Brand / Primary",
    titleEn: "Brand / Primary",
    descZh: "核心品牌色与交互衍生色，基于 --pp-accent 动态派生。",
    descEn: "Core brand accent and interactive states derived from --pp-accent.",
    items: [
      {
        cssVar: "--pp-primary",
        twName: "primary",
        lightValue: "#6a35ff",
        darkValue: "#6a35ff",
        labelZh: "主品牌色",
        labelEn: "Primary brand",
      },
      {
        cssVar: "--pp-primary-hover",
        twName: "primary-hover",
        lightValue: "mix 78% white",
        darkValue: "mix 82% black",
        labelZh: "悬浮态",
        labelEn: "Hover state",
      },
      {
        cssVar: "--pp-primary-active",
        twName: "primary-active",
        lightValue: "mix 72% black",
        darkValue: "mix 68% black",
        labelZh: "按压态",
        labelEn: "Active state",
      },
      {
        cssVar: "--pp-primary-bg",
        twName: "primary-bg",
        lightValue: "14% tint",
        darkValue: "14% tint",
        labelZh: "浅主色背景",
        labelEn: "Primary tint surface",
      },
      {
        cssVar: "--pp-text-on-primary",
        twName: "on-primary",
        lightValue: "#ffffff",
        darkValue: "#ffffff",
        labelZh: "主色上文字",
        labelEn: "Text on primary",
      },
    ],
  },
  {
    id: "text",
    titleZh: "文字层级 Text",
    titleEn: "Text",
    descZh: "用于标题、正文、辅助说明与禁用态的语义文本色。",
    descEn: "Semantic text hierarchy for headings, body copy, captions, and disabled labels.",
    items: [
      {
        cssVar: "--pp-text-main",
        twName: "main",
        lightValue: "#1d2129",
        darkValue: "#f5f4f7",
        labelZh: "主要文字",
        labelEn: "Primary text",
        previewType: "text",
      },
      {
        cssVar: "--pp-text-normal",
        twName: "normal",
        lightValue: "#4e5969",
        darkValue: "#c7c5ce",
        labelZh: "常规文字",
        labelEn: "Regular text",
        previewType: "text",
      },
      {
        cssVar: "--pp-text-assist",
        twName: "assist",
        lightValue: "#86909c",
        darkValue: "#aaa8b2",
        labelZh: "辅助说明",
        labelEn: "Secondary / muted text",
        previewType: "text",
      },
      {
        cssVar: "--pp-text-disable",
        twName: "disable",
        lightValue: "#c9cdd4",
        darkValue: "#7f7d88",
        labelZh: "禁用文字",
        labelEn: "Disabled text",
        previewType: "text",
      },
      {
        cssVar: "--pp-text-white",
        twName: "inverse",
        lightValue: "#ffffff",
        darkValue: "#17171b",
        labelZh: "反色文字",
        labelEn: "Inverse text",
      },
    ],
  },
  {
    id: "border",
    titleZh: "边框 Border",
    titleEn: "Border",
    descZh: "用于控件轮廓、卡片描边和弱分割线。",
    descEn: "Control outlines, container borders, and subtle dividers.",
    items: [
      {
        cssVar: "--pp-border-main",
        twName: "edge",
        lightValue: "#86909c",
        darkValue: "#5d5b67",
        labelZh: "强调边框",
        labelEn: "Strong border",
        previewType: "border",
      },
      {
        cssVar: "--pp-border-normal",
        twName: "edge-normal",
        lightValue: "#cfd5de",
        darkValue: "#45444d",
        labelZh: "常规边框",
        labelEn: "Default border",
        previewType: "border",
      },
      {
        cssVar: "--pp-border-disable",
        twName: "edge-disable",
        lightValue: "#e5e6eb",
        darkValue: "#34333a",
        labelZh: "禁用/弱边框",
        labelEn: "Subtle / disabled border",
        previewType: "border",
      },
    ],
  },
  {
    id: "fill",
    titleZh: "填充 Fill",
    titleEn: "Fill",
    descZh: "用于按钮、输入框与交互项的浅填充背景。",
    descEn: "Subtle fill surfaces for controls and interactive hover/active states.",
    items: [
      {
        cssVar: "--pp-fill-active",
        twName: "fill-active",
        lightValue: "#cfd5de",
        darkValue: "#35353b",
        labelZh: "按压填充",
        labelEn: "Active fill",
      },
      {
        cssVar: "--pp-fill-hover",
        twName: "fill-hover",
        lightValue: "#e5e6eb",
        darkValue: "#2e2e35",
        labelZh: "悬浮填充",
        labelEn: "Hover fill",
      },
      {
        cssVar: "--pp-fill-normal",
        twName: "fill-normal",
        lightValue: "#f2f3f7",
        darkValue: "#27272c",
        labelZh: "常规填充",
        labelEn: "Default fill",
      },
      {
        cssVar: "--pp-fill-disable",
        twName: "fill-disable",
        lightValue: "#f7f8fa",
        darkValue: "#25252a",
        labelZh: "禁用填充",
        labelEn: "Disabled fill",
      },
    ],
  },
  {
    id: "background",
    titleZh: "背景表面 Background",
    titleEn: "Background",
    descZh: "页面底色、容器卡片、浮层与遮罩背景。",
    descEn: "Page canvas, card containers, elevated surfaces, and modal masks.",
    items: [
      {
        cssVar: "--pp-bg-layout",
        twName: "layout",
        lightValue: "#f6f6f9",
        darkValue: "#09090b",
        labelZh: "页面底色",
        labelEn: "Layout canvas",
      },
      {
        cssVar: "--pp-bg-container",
        twName: "container",
        lightValue: "#ffffff",
        darkValue: "#1c1c20",
        labelZh: "容器背景",
        labelEn: "Container surface",
      },
      {
        cssVar: "--pp-bg-elevated",
        twName: "elevated",
        lightValue: "#ffffff",
        darkValue: "#1c1c20",
        labelZh: "浮层背景",
        labelEn: "Elevated surface",
      },
      {
        cssVar: "--pp-bg-spotlight",
        lightValue: "#1d2129e5",
        darkValue: "#2f2f2f",
        labelZh: "提示浮层",
        labelEn: "Tooltip / spotlight",
      },
      {
        cssVar: "--pp-bg-mask",
        lightValue: "#00000099",
        darkValue: "#00000099",
        labelZh: "遮罩层",
        labelEn: "Backdrop mask",
      },
    ],
  },
  {
    id: "status",
    titleZh: "状态语义 Status",
    titleEn: "Status",
    descZh: "成功、警告、错误与信息反馈的前景色与浅背景色。",
    descEn: "Foreground and tinted background pairs for success, warning, error, and info.",
    items: [
      {
        cssVar: "--pp-success",
        twName: "success",
        lightValue: "#1bc286",
        darkValue: "#18cc8d",
        labelZh: "成功",
        labelEn: "Success",
      },
      {
        cssVar: "--pp-success-bg",
        twName: "success-bg",
        lightValue: "#e4f7f0",
        darkValue: "#183b31",
        labelZh: "成功浅底",
        labelEn: "Success surface",
      },
      {
        cssVar: "--pp-warning",
        twName: "warning",
        lightValue: "#ff8107",
        darkValue: "#e69500",
        labelZh: "警告",
        labelEn: "Warning",
      },
      {
        cssVar: "--pp-warning-bg",
        twName: "warning-bg",
        lightValue: "#fff4e5",
        darkValue: "#49371c",
        labelZh: "警告浅底",
        labelEn: "Warning surface",
      },
      {
        cssVar: "--pp-error",
        twName: "error",
        lightValue: "#ff4d4f",
        darkValue: "#f93636",
        labelZh: "错误/危险",
        labelEn: "Error / destructive",
      },
      {
        cssVar: "--pp-error-bg",
        twName: "error-bg",
        lightValue: "#fff0f0",
        darkValue: "#48252b",
        labelZh: "错误浅底",
        labelEn: "Error surface",
      },
      {
        cssVar: "--pp-info",
        twName: "info",
        lightValue: "#2d7ffb",
        darkValue: "#3988ff",
        labelZh: "信息",
        labelEn: "Info",
      },
      {
        cssVar: "--pp-info-bg",
        twName: "info-bg",
        lightValue: "#edf3ff",
        darkValue: "#25334c",
        labelZh: "信息浅底",
        labelEn: "Info surface",
      },
    ],
  },
  {
    id: "link",
    titleZh: "链接、分割线与图标 Link / Divider / Icon",
    titleEn: "Link, Divider & Icon",
    descZh: "文本链接状态、分割线、默认图标色与焦点环。",
    descEn: "Link interaction states, separator lines, default icon color, and focus ring.",
    items: [
      {
        cssVar: "--pp-link",
        twName: "link",
        lightValue: "#3c4abc",
        darkValue: "#667bdc",
        labelZh: "链接默认",
        labelEn: "Link default",
      },
      {
        cssVar: "--pp-link-hover",
        twName: "link-hover",
        lightValue: "#8997d6",
        darkValue: "#8aa0f2",
        labelZh: "链接悬浮",
        labelEn: "Link hover",
      },
      {
        cssVar: "--pp-link-active",
        twName: "link-active",
        lightValue: "#293296",
        darkValue: "#313ba6",
        labelZh: "链接按压",
        labelEn: "Link active",
      },
      {
        cssVar: "--pp-separate-line",
        twName: "separate-line",
        lightValue: "#e5e6eb",
        darkValue: "#34333a",
        labelZh: "分割线",
        labelEn: "Separator line",
      },
      {
        cssVar: "--pp-icon",
        twName: "icon",
        lightValue: "#718096",
        darkValue: "#aaa8b2",
        labelZh: "默认图标",
        labelEn: "Default icon",
      },
      {
        cssVar: "--pp-focus-ring",
        lightValue: "var(--pp-primary)",
        darkValue: "var(--pp-primary)",
        labelZh: "焦点环",
        labelEn: "Focus ring",
      },
    ],
  },
];

type PreviewTheme = "auto" | "light" | "dark";
type TokenSection = "colors" | "foundations" | "all";

interface RadiusToken {
  cssVar: string;
  twClass: string;
  value: string;
  usageZh: string;
  usageEn: string;
}

const RADIUS_TOKENS: RadiusToken[] = [
  {
    cssVar: "--radius-sm",
    twClass: "rounded-sm",
    value: "6px",
    usageZh: "紧凑按钮、徽章、小标签",
    usageEn: "Compact buttons, badges, tags",
  },
  {
    cssVar: "--radius-md",
    twClass: "rounded-md",
    value: "8px",
    usageZh: "常规按钮、输入框、下拉项",
    usageEn: "Default buttons, inputs, menu items",
  },
  {
    cssVar: "--radius-lg",
    twClass: "rounded-lg",
    value: "10px",
    usageZh: "Tabs、容器面板、Dialog 模态框",
    usageEn: "Tabs, panels, dialogs",
  },
  {
    cssVar: "--radius-xl",
    twClass: "rounded-xl",
    value: "14px",
    usageZh: "卡片、Drawer、大浮层",
    usageEn: "Cards, drawers, large popovers",
  },
  {
    cssVar: "--radius-2xl",
    twClass: "rounded-2xl",
    value: "18px",
    usageZh: "大型展示卡片、引导浮窗",
    usageEn: "Feature cards, spotlight sheets",
  },
  {
    cssVar: "--radius-3xl",
    twClass: "rounded-3xl",
    value: "22px",
    usageZh: "超大面板",
    usageEn: "Oversized panels",
  },
  {
    cssVar: "--radius-4xl",
    twClass: "rounded-4xl",
    value: "26px",
    usageZh: "全屏容器",
    usageEn: "Full-bleed containers",
  },
];

interface ShadowToken {
  cssVar: string;
  twClass: string;
  level: string;
  usageZh: string;
  usageEn: string;
}

const SHADOW_TOKENS: ShadowToken[] = [
  {
    cssVar: "--pp-shadow-xs",
    twClass: "shadow-pp-xs",
    level: "XS",
    usageZh: "卡片微阴影、静止容器层级",
    usageEn: "Subtle card lift & resting containers",
  },
  {
    cssVar: "--pp-shadow-sm",
    twClass: "shadow-pp-sm",
    level: "SM",
    usageZh: "悬浮卡片、按钮与输入反馈",
    usageEn: "Hovered controls & subtle feedback",
  },
  {
    cssVar: "--pp-shadow-md",
    twClass: "shadow-pp-md",
    level: "MD",
    usageZh: "下拉菜单、Popover、日期选择器",
    usageEn: "Dropdowns, popovers, pickers",
  },
  {
    cssVar: "--pp-shadow-lg",
    twClass: "shadow-pp-lg",
    level: "LG",
    usageZh: "Dialog 弹窗、Drawer 抽屉模态层",
    usageEn: "Dialogs, drawers, modal overlays",
  },
];

interface MotionToken {
  cssVar: string;
  value: string;
  kind: "duration" | "ease";
  twClass?: string;
  usageZh: string;
  usageEn: string;
  demoDuration: string;
  demoEase: string;
}

const MOTION_TOKENS: MotionToken[] = [
  {
    cssVar: "--pp-duration-fast",
    value: "80ms",
    kind: "duration",
    usageZh: "微交互、悬浮/按压色变反馈",
    usageEn: "Micro-interactions, hover/active states",
    demoDuration: "var(--pp-duration-fast)",
    demoEase: "var(--pp-ease-standard)",
  },
  {
    cssVar: "--pp-duration-normal",
    value: "180ms",
    kind: "duration",
    usageZh: "下拉展开、Tab 切换、气泡显隐",
    usageEn: "Dropdowns, tab transitions, popovers",
    demoDuration: "var(--pp-duration-normal)",
    demoEase: "var(--pp-ease-standard)",
  },
  {
    cssVar: "--pp-duration-slow",
    value: "280ms",
    kind: "duration",
    usageZh: "弹窗入场、抽屉滑出、大面积布局",
    usageEn: "Modals, drawers, larger surface moves",
    demoDuration: "var(--pp-duration-slow)",
    demoEase: "var(--pp-ease-emphasized)",
  },
  {
    cssVar: "--pp-ease-standard",
    value: "cubic-bezier(0.2, 0, 0, 1)",
    kind: "ease",
    twClass: "ease-pp-standard",
    usageZh: "常规状态切换与属性过渡",
    usageEn: "Default state changes & property transitions",
    demoDuration: "var(--pp-duration-normal)",
    demoEase: "var(--pp-ease-standard)",
  },
  {
    cssVar: "--pp-ease-emphasized",
    value: "cubic-bezier(0.23, 1, 0.32, 1)",
    kind: "ease",
    twClass: "ease-pp-emphasized",
    usageZh: "弹层入场、强调性位移动效",
    usageEn: "Emphasized entrances & overlay motion",
    demoDuration: "var(--pp-duration-slow)",
    demoEase: "var(--pp-ease-emphasized)",
  },
];

const LEDGER_SAMPLES = [
  { id: "ORD-20261208-1111", rate: "1,511.11", amount: "₦ 1,111,111.00" },
  { id: "ORD-20261208-8888", rate: "1,588.88", amount: "₦ 8,888,888.88" },
  { id: "ORD-20261208-2450", rate: "1,542.09", amount: "₦ 245,019.45" },
];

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
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[min(var(--ff-radius),12px)] bg-[var(--ff-surface-2)] px-4 py-2.5 shadow-[var(--ff-shadow-surface-2)]">
      <div className="text-xs text-assist">{hint}</div>
      <div className="inline-flex items-center gap-0.5 rounded-[min(var(--ff-radius),8px)] bg-[var(--ff-surface-1)] p-0.5">
        {(
          [
            { key: "auto", icon: MonitorIcon, zh: "跟随页面", en: "Auto" },
            { key: "light", icon: SunIcon, zh: "浅色", en: "Light" },
            { key: "dark", icon: MoonIcon, zh: "深色", en: "Dark" },
          ] as const
        ).map(({ key, icon: Icon, zh, en }) => (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[min(var(--ff-radius),6px)] px-2.5 text-[11.5px] font-medium transition-all duration-100 ${
              previewTheme === key
                ? "bg-[var(--ff-surface-2)] text-[var(--ff-fg)] shadow-[var(--ff-shadow-surface-2)]"
                : "text-assist hover:text-[var(--ff-fg)]"
            }`}
          >
            <Icon className="size-3.5" />
            <span>{isZh ? zh : en}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function FoundationTokens({ locale = "zh" }: { locale?: "zh" | "en" }) {
  const { showToast } = useDocsSettings();
  const [previewTheme, setPreviewTheme] = useState<PreviewTheme>("auto");
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [motionMoved, setMotionMoved] = useState(false);

  const isZh = locale === "zh";

  const handleCopy = async (text: string) => {
    const ok = await copyToClipboard(text);
    if (!ok) {
      showToast({
        label: isZh ? "复制失败，请手动复制" : "Copy failed — please copy manually",
        tone: "error",
      });
      return;
    }
    setCopiedText(text);
    showToast({
      label: isZh ? `已复制 ${text}` : `Copied ${text}`,
      tone: "success",
      durationMs: 1600,
    });
    window.setTimeout(() => {
      setCopiedText((prev) => (prev === text ? null : prev));
    }, 1600);
  };

  const themeClass = previewTheme === "light" ? "light" : previewTheme === "dark" ? "dark" : "";

  return (
    <div className="not-prose my-6 space-y-6">
      <ThemePreviewToolbar
        isZh={isZh}
        hint={
          isZh
            ? "点击任意卡片复制 CSS 变量或工具类，支持切换明暗模式预览阴影层级。"
            : "Click any card to copy its CSS variable or utility class. Toggle Light/Dark to inspect elevation shadows."
        }
        previewTheme={previewTheme}
        onChange={setPreviewTheme}
      />

      <div
        className={`${themeClass} space-y-8 rounded-[min(var(--ff-radius),14px)] border border-[var(--ff-hairline)] bg-layout p-5 shadow-[var(--ff-shadow-card)] transition-colors`}
      >
        {/* Radius Scale */}
        <section className="space-y-3">
          <div>
            <h3 className="text-base font-semibold text-main">
              {isZh ? "圆角阶梯 Radius" : "Radius Scale"}
            </h3>
            <p className="mt-0.5 text-xs text-assist">
              {isZh
                ? "覆盖紧凑控件到模态弹层与胶囊标签的 6 档圆角，同步映射为 Tailwind rounded-pp-*。"
                : "6-step border radius scale mapped to Tailwind rounded-pp-* utilities without colliding with built-in classes."}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {RADIUS_TOKENS.map((item) => {
              const copyPayload = `var(${item.cssVar})`;
              const isCopied = copiedText === copyPayload;
              return (
                <button
                  key={item.cssVar}
                  type="button"
                  onClick={() => handleCopy(copyPayload)}
                  className="group flex cursor-pointer items-center gap-3.5 rounded-[min(var(--ff-radius),10px)] border border-edge-disable bg-container p-3.5 text-left shadow-pp-xs transition-all duration-100 hover:-translate-y-0.5 hover:border-edge-normal"
                >
                  <div
                    className="flex size-12 shrink-0 items-center justify-center border-2 border-primary bg-primary-bg font-mono text-[11px] font-semibold text-primary"
                    style={{ borderRadius: `var(${item.cssVar})` }}
                  >
                    {item.value === "9999px" ? "∞" : item.value}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate font-mono text-xs font-medium text-main">
                        {item.cssVar}
                      </span>
                      {isCopied ? (
                        <CheckIcon className="size-3.5 shrink-0 text-success" />
                      ) : (
                        <CopyIcon className="size-3.5 shrink-0 text-assist opacity-0 transition-opacity group-hover:opacity-100" />
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span className="rounded-[2px] bg-fill-normal px-1.5 py-0.5 font-mono text-[10px] text-normal">
                        {item.twClass}
                      </span>
                      <span className="font-mono text-[10px] text-assist">{item.value}</span>
                    </div>
                    <div className="mt-1 truncate text-[11px] text-assist">
                      {isZh ? item.usageZh : item.usageEn}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Elevation Shadows */}
        <section className="space-y-3">
          <div>
            <h3 className="text-base font-semibold text-main">
              {isZh ? "阴影层级 Elevation Shadows" : "Elevation Shadows"}
            </h3>
            <p className="mt-0.5 text-xs text-assist">
              {isZh
                ? "Light / Dark 双套调优：暗黑模式下融合顶部细微内高光与深投影，保持浮层边界清晰。"
                : "Light & Dark tuned elevation tokens. Dark mode combines a subtle top inner highlight with deeper drop shadows."}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {SHADOW_TOKENS.map((item) => {
              const copyPayload = `var(${item.cssVar})`;
              const isCopied = copiedText === copyPayload;
              return (
                <button
                  key={item.cssVar}
                  type="button"
                  onClick={() => handleCopy(copyPayload)}
                  className="group flex cursor-pointer flex-col gap-3 rounded-[min(var(--ff-radius),10px)] border border-edge-disable bg-container p-4 text-left shadow-pp-xs transition-all duration-100 hover:-translate-y-0.5 hover:border-edge-normal"
                >
                  <div
                    className="flex h-16 w-full items-center justify-center rounded-[min(var(--ff-radius),8px)] border border-edge-disable/60 bg-elevated font-mono text-xs font-semibold text-main"
                    style={{ boxShadow: `var(${item.cssVar})` }}
                  >
                    {item.level}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate font-mono text-xs font-medium text-main">
                        {item.cssVar}
                      </span>
                      {isCopied ? (
                        <CheckIcon className="size-3.5 shrink-0 text-success" />
                      ) : (
                        <CopyIcon className="size-3.5 shrink-0 text-assist opacity-0 transition-opacity group-hover:opacity-100" />
                      )}
                    </div>
                    <div className="mt-1">
                      <span className="rounded-[2px] bg-fill-normal px-1.5 py-0.5 font-mono text-[10px] text-normal">
                        {item.twClass}
                      </span>
                    </div>
                    <div className="mt-1.5 text-[11px] leading-relaxed text-assist">
                      {isZh ? item.usageZh : item.usageEn}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Motion */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-main">
                {isZh ? "动效规范 Motion" : "Motion"}
              </h3>
              <p className="mt-0.5 text-xs text-assist">
                {isZh
                  ? "统一时长与缓动曲线，点击右侧按钮实时对比不同时长与缓动节奏。"
                  : "Standardized durations and easing curves. Trigger the preview to compare motion curves live."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMotionMoved((prev) => !prev)}
              className="ff-btn ff-btn-tint h-7 px-2.5 text-xs"
            >
              <span aria-hidden="true" className="ff-btn-bg" />
              <PlayIcon className="size-3" />
              <span>{isZh ? "触发对比动效" : "Replay motion"}</span>
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {MOTION_TOKENS.map((item) => {
              const copyPayload = `var(${item.cssVar})`;
              const isCopied = copiedText === copyPayload;
              return (
                <button
                  key={item.cssVar}
                  type="button"
                  onClick={() => handleCopy(copyPayload)}
                  className="group flex cursor-pointer flex-col gap-2.5 rounded-[min(var(--ff-radius),10px)] border border-edge-disable bg-container p-3.5 text-left shadow-pp-xs transition-all duration-100 hover:-translate-y-0.5 hover:border-edge-normal"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="truncate font-mono text-xs font-medium text-main">
                        {item.cssVar}
                      </span>
                      {item.twClass && (
                        <span className="rounded-[2px] bg-fill-normal px-1.5 py-0.5 font-mono text-[10px] text-normal">
                          {item.twClass}
                        </span>
                      )}
                    </div>
                    {isCopied ? (
                      <CheckIcon className="size-3.5 shrink-0 text-success" />
                    ) : (
                      <CopyIcon className="size-3.5 shrink-0 text-assist opacity-0 transition-opacity group-hover:opacity-100" />
                    )}
                  </div>
                  <div className="relative h-6 w-full overflow-hidden rounded-full bg-fill-normal p-1">
                    <div
                      className="size-4 rounded-full bg-primary shadow-pp-xs"
                      style={{
                        transform: motionMoved ? "translateX(calc(100% * 8))" : "translateX(0)",
                        transitionProperty: "transform",
                        transitionDuration: item.demoDuration,
                        transitionTimingFunction: item.demoEase,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-assist">{isZh ? item.usageZh : item.usageEn}</span>
                    <span className="shrink-0 font-mono text-[10px] text-normal">{item.value}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Tabular Numerals */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-main">
                {isZh ? "金融等宽数字 Tabular Numerals" : "Financial Tabular Numerals"}
              </h3>
              <p className="mt-0.5 text-xs text-assist">
                {isZh
                  ? "为金额、订单号、利率与数据表格数值列添加 .pp-tabular-nums，确保纵向小数点与位数精准对齐。"
                  : "Apply .pp-tabular-nums to monetary amounts, order IDs, FX rates, and table columns for crisp vertical alignment."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy("pp-tabular-nums")}
              className="ff-btn ff-btn-tint h-7 px-2.5 font-mono text-xs"
            >
              <span aria-hidden="true" className="ff-btn-bg" />
              <span>.pp-tabular-nums</span>
              {copiedText === "pp-tabular-nums" ? (
                <CheckIcon className="size-3.5 text-primary" />
              ) : (
                <CopyIcon className="size-3.5 text-assist" />
              )}
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-[min(var(--ff-radius),10px)] border border-edge-disable bg-container p-4 shadow-pp-xs">
              <div className="mb-2.5 text-[11px] font-medium text-assist">
                {isZh ? "默认比例数字（未启用）" : "Proportional numerals (default)"}
              </div>
              <div className="space-y-1.5 text-sm text-main">
                {LEDGER_SAMPLES.map((row) => (
                  <div key={row.id} className="flex items-center justify-between gap-3">
                    <span className="text-xs text-assist">{row.id}</span>
                    <span className="text-xs text-normal">{row.rate}</span>
                    <span className="font-medium">{row.amount}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-[min(var(--ff-radius),10px)] border border-primary/45 bg-container p-4 shadow-pp-xs">
              <div className="mb-2.5 flex items-center justify-between text-[11px] font-medium text-primary">
                <span>
                  {isZh ? "启用 .pp-tabular-nums（推荐）" : "With .pp-tabular-nums (recommended)"}
                </span>
                <span className="rounded-[2px] bg-primary-bg px-1.5 py-0.5 font-mono text-[10px]">
                  tabular-nums
                </span>
              </div>
              <div className="pp-tabular-nums space-y-1.5 text-sm text-main">
                {LEDGER_SAMPLES.map((row) => (
                  <div key={row.id} className="flex items-center justify-between gap-3">
                    <span className="text-xs text-assist">{row.id}</span>
                    <span className="text-xs text-normal">{row.rate}</span>
                    <span className="font-medium">{row.amount}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export function TokenSwatches({
  locale = "zh",
  section = "colors",
}: {
  locale?: "zh" | "en";
  section?: TokenSection;
}) {
  const { showToast } = useDocsSettings();
  const [previewTheme, setPreviewTheme] = useState<PreviewTheme>("auto");
  const [copiedVar, setCopiedVar] = useState<string | null>(null);

  const isZh = locale === "zh";

  if (section === "foundations") {
    return <FoundationTokens locale={locale} />;
  }

  const handleCopy = async (item: TokenItem, shiftKey: boolean) => {
    const payload = shiftKey && item.twName ? item.twName : `var(${item.cssVar})`;
    const ok = await copyToClipboard(payload);
    if (!ok) {
      showToast({
        label: isZh ? "复制失败，请手动复制" : "Copy failed — please copy manually",
        tone: "error",
      });
      return;
    }
    setCopiedVar(item.cssVar);
    showToast({
      label: isZh ? `已复制 ${payload}` : `Copied ${payload}`,
      tone: "success",
      durationMs: 1600,
    });
    window.setTimeout(() => {
      setCopiedVar((prev) => (prev === item.cssVar ? null : prev));
    }, 1600);
  };

  const themeClass = previewTheme === "light" ? "light" : previewTheme === "dark" ? "dark" : "";

  return (
    <div className="not-prose my-6 space-y-6">
      <ThemePreviewToolbar
        isZh={isZh}
        hint={
          isZh
            ? "点击色卡复制 var(--pp-*)，按住 Shift 点击复制 Tailwind 语义名。"
            : "Click to copy var(--pp-*), or Shift+Click to copy the Tailwind token name."
        }
        previewTheme={previewTheme}
        onChange={setPreviewTheme}
      />

      <div
        className={`${themeClass} space-y-8 rounded-[min(var(--ff-radius),14px)] border border-[var(--ff-hairline)] bg-layout p-5 shadow-[var(--ff-shadow-card)] transition-colors`}
      >
        {TOKEN_GROUPS.map((group) => (
          <section key={group.id} className="space-y-3">
            <div>
              <h3 className="text-base font-semibold text-main">
                {isZh ? group.titleZh : group.titleEn}
              </h3>
              <p className="mt-0.5 text-xs text-assist">{isZh ? group.descZh : group.descEn}</p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {group.items.map((item) => {
                const isCopied = copiedVar === item.cssVar;
                return (
                  <button
                    key={item.cssVar}
                    type="button"
                    onClick={(e) => void handleCopy(item, e.shiftKey)}
                    className="group flex cursor-pointer items-center gap-3 rounded-[min(var(--ff-radius),10px)] border border-edge-disable bg-container p-3 text-left shadow-pp-xs transition-all duration-100 hover:-translate-y-0.5 hover:border-edge-normal"
                  >
                    {item.previewType === "text" ? (
                      <div
                        className="flex size-11 shrink-0 items-center justify-center rounded-[min(var(--ff-radius),8px)] border border-edge-disable bg-layout text-base font-bold"
                        style={{ color: `var(${item.cssVar})` }}
                      >
                        Aa
                      </div>
                    ) : item.previewType === "border" ? (
                      <div
                        className="size-11 shrink-0 rounded-[min(var(--ff-radius),8px)] bg-container"
                        style={{ border: `2px solid var(${item.cssVar})` }}
                      />
                    ) : (
                      <div
                        className="size-11 shrink-0 rounded-[min(var(--ff-radius),8px)] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]"
                        style={{ backgroundColor: `var(${item.cssVar})` }}
                      />
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate font-mono text-xs font-medium text-main">
                          {item.cssVar}
                        </span>
                        {isCopied ? (
                          <CheckIcon className="size-3.5 shrink-0 text-success" />
                        ) : (
                          <CopyIcon className="size-3.5 shrink-0 text-assist opacity-0 transition-opacity group-hover:opacity-100" />
                        )}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-assist">
                        <span>{isZh ? item.labelZh : item.labelEn}</span>
                        {item.twName && (
                          <span className="rounded-[2px] bg-fill-normal px-1.5 py-0.5 font-mono text-[10px] text-normal">
                            {item.twName}
                          </span>
                        )}
                      </div>
                      <div className="mt-1 truncate font-mono text-[10px] text-assist">
                        L: {item.lightValue} · D: {item.darkValue}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {section === "all" && <FoundationTokens locale={locale} />}
    </div>
  );
}
