"use client";

import { useState } from "react";
import { Check, Copy, Monitor, Moon, Sun } from "lucide-react";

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

export function TokenSwatches({ locale = "zh" }: { locale?: "zh" | "en" }) {
  const [previewTheme, setPreviewTheme] = useState<PreviewTheme>("auto");
  const [copiedVar, setCopiedVar] = useState<string | null>(null);

  const isZh = locale === "zh";

  const handleCopy = async (cssVar: string) => {
    try {
      await navigator.clipboard.writeText(`var(${cssVar})`);
      setCopiedVar(cssVar);
      window.setTimeout(() => {
        setCopiedVar((prev) => (prev === cssVar ? null : prev));
      }, 1600);
    } catch {
      // Clipboard API unavailable
    }
  };

  const themeClass =
    previewTheme === "light"
      ? "light"
      : previewTheme === "dark"
        ? "dark"
        : "";

  return (
    <div className="not-prose my-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-edge-normal bg-container px-4 py-3">
        <div className="text-xs text-assist">
          {isZh
            ? "点击任意色卡即可复制对应 CSS 变量（var(--pp-*)），支持切换明暗预览。"
            : "Click any swatch to copy its CSS variable (var(--pp-*)). Toggle theme preview below."}
        </div>
        <div className="inline-flex items-center gap-1 rounded-lg bg-fill-normal p-1">
          {(
            [
              { key: "auto", icon: Monitor, zh: "跟随页面", en: "Auto" },
              { key: "light", icon: Sun, zh: "浅色", en: "Light" },
              { key: "dark", icon: Moon, zh: "深色", en: "Dark" },
            ] as const
          ).map(({ key, icon: Icon, zh, en }) => (
            <button
              key={key}
              type="button"
              onClick={() => setPreviewTheme(key)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                previewTheme === key
                  ? "bg-container text-main shadow-xs"
                  : "text-assist hover:text-main"
              }`}
            >
              <Icon className="size-3.5" />
              <span>{isZh ? zh : en}</span>
            </button>
          ))}
        </div>
      </div>

      <div
        className={`${themeClass} space-y-8 rounded-2xl border border-edge-normal bg-layout p-5 transition-colors`}
      >
        {TOKEN_GROUPS.map((group) => (
          <section key={group.id} className="space-y-3">
            <div>
              <h3 className="text-base font-semibold text-main">
                {isZh ? group.titleZh : group.titleEn}
              </h3>
              <p className="mt-0.5 text-xs text-assist">
                {isZh ? group.descZh : group.descEn}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map((item) => {
                const isCopied = copiedVar === item.cssVar;
                return (
                  <button
                    key={item.cssVar}
                    type="button"
                    onClick={() => handleCopy(item.cssVar)}
                    className="group flex cursor-pointer items-center gap-3 rounded-xl border border-edge-disable bg-container p-3 text-left transition-colors hover:border-edge-normal"
                  >
                    {item.previewType === "text" ? (
                      <div
                        className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-edge-disable bg-layout text-base font-bold"
                        style={{ color: `var(${item.cssVar})` }}
                      >
                        Aa
                      </div>
                    ) : item.previewType === "border" ? (
                      <div
                        className="size-11 shrink-0 rounded-lg bg-container"
                        style={{ border: `2px solid var(${item.cssVar})` }}
                      />
                    ) : (
                      <div
                        className="size-11 shrink-0 rounded-lg border border-edge-disable"
                        style={{ backgroundColor: `var(${item.cssVar})` }}
                      />
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate font-mono text-xs font-medium text-main">
                          {item.cssVar}
                        </span>
                        {isCopied ? (
                          <Check className="size-3.5 shrink-0 text-success" />
                        ) : (
                          <Copy className="size-3.5 shrink-0 text-assist opacity-0 transition-opacity group-hover:opacity-100" />
                        )}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-assist">
                        <span>{isZh ? item.labelZh : item.labelEn}</span>
                        {item.twName && (
                          <span className="rounded bg-fill-normal px-1.5 py-0.5 font-mono text-[10px] text-normal">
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
    </div>
  );
}
