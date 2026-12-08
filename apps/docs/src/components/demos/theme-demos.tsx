"use client";

import { useState } from "react";
import {
  Button,
  ConfigProvider,
  THEME_PRESETS,
  THEME_PRESET_ORDER,
  resolveThemeCss,
} from "@palmpay/ui";
import { Moon, Sun } from "lucide-react";

export function ThemeShowcase({ locale = "zh" }: { locale?: "zh" | "en" }) {
  const isZh = locale === "zh";
  const [previewMode, setPreviewMode] = useState<"light" | "dark">("light");

  return (
    <div className="not-prose my-6 space-y-6">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {THEME_PRESET_ORDER.map((preset) => {
          const config = THEME_PRESETS[preset];
          const isDual = config.light !== config.dark;
          return (
            <ConfigProvider
              key={preset}
              theme={preset}
              scoped
              className="flex flex-col justify-between gap-3 rounded-[1px] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="size-3 shrink-0 rounded-[1px] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.14)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16)]"
                    style={{ backgroundColor: resolveThemeCss(preset) }}
                  />
                  <span className="text-sm font-semibold text-main">{config.label}</span>
                </div>
                <code className="rounded-[2px] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-1.5 py-0.5 font-mono text-[10px] text-assist">
                  {preset}
                </code>
              </div>

              <div className="pp-tabular-nums font-mono text-[11px] text-assist">
                {isDual ? `L ${config.light} · D ${config.dark}` : config.light}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" variant="primary">
                  {isZh ? "主按钮" : "Primary"}
                </Button>
                <Button size="sm" variant="secondary">
                  {isZh ? "次按钮" : "Secondary"}
                </Button>
                <Button size="sm" variant="text">
                  {isZh ? "文字" : "Text"}
                </Button>
              </div>
            </ConfigProvider>
          );
        })}
      </div>

      <div className="rounded-[1px] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-sm font-semibold text-main">
              {isZh ? "亮暗双色对比预览（Scoped）" : "Light / Dark Dual-Color Preview (Scoped)"}
            </div>
            <p className="text-xs text-assist">
              {isZh
                ? "切换下方局部明暗模式，观察双色主题如何通过 light-dark() 自动适配。"
                : "Toggle the local mode below to see how a dual-color theme adapts via light-dark()."}
            </p>
          </div>
          <div className="inline-flex items-center gap-0.5 rounded-[2px] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] p-0.5">
            {(
              [
                { key: "light", icon: Sun, zh: "浅色", en: "Light" },
                { key: "dark", icon: Moon, zh: "深色", en: "Dark" },
              ] as const
            ).map(({ key, icon: Icon, zh, en }) => (
              <button
                key={key}
                type="button"
                onClick={() => setPreviewMode(key)}
                className={`inline-flex h-[26px] cursor-pointer items-center gap-1.5 rounded-[1px] px-2.5 text-[11.5px] font-medium transition-colors duration-75 ${
                  previewMode === key
                    ? "bg-[var(--ff-surface-2)] text-[var(--ff-fg)] shadow-[0_0_0_1px_var(--ff-hairline)]"
                    : "text-assist hover:text-[var(--ff-fg)]"
                }`}
              >
                <Icon className="size-3.5" />
                <span>{isZh ? zh : en}</span>
              </button>
            ))}
          </div>
        </div>

        <div
          className={`${previewMode} grid grid-cols-1 gap-3 rounded-[2px] border border-[var(--ff-hairline)] bg-layout p-4 sm:grid-cols-2`}
        >
          <ConfigProvider
            theme={{ light: "#1ACB2D", dark: "#40E252" }}
            scoped
            className="space-y-2.5 rounded-[2px] border border-edge-disable bg-container p-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-main">
                {isZh ? "亮暗双色" : "Light / Dark Pair"}
              </span>
              <code className="pp-tabular-nums font-mono text-[10px] text-assist">
                {previewMode === "light" ? "#1ACB2D" : "#40E252"}
              </code>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="primary">
                {isZh ? "立即兑换" : "Convert Now"}
              </Button>
              <Button size="sm" variant="secondary">
                {isZh ? "查看汇率" : "View Rates"}
              </Button>
            </div>
          </ConfigProvider>

          <ConfigProvider
            theme="#FF5A00"
            scoped
            className="space-y-2.5 rounded-[2px] border border-edge-disable bg-container p-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-main">
                {isZh ? "自定义单色" : "Custom Single Color"}
              </span>
              <code className="pp-tabular-nums font-mono text-[10px] text-assist">#FF5A00</code>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="primary">
                {isZh ? "确认提交" : "Submit"}
              </Button>
              <Button size="sm" variant="secondary">
                {isZh ? "取消" : "Cancel"}
              </Button>
            </div>
          </ConfigProvider>
        </div>
      </div>
    </div>
  );
}
