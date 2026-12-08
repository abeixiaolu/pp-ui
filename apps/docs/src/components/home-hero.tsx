"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Button,
  THEME_PRESETS,
  THEME_PRESET_ORDER,
  resolveThemeCss,
  type ThemePreset,
} from "@palmpay/ui";
import {
  ArrowRight,
  Check,
  Layers,
  Package,
  Palette,
  Plus,
  Sparkles,
  SunMoon,
  Zap,
} from "lucide-react";
import { useDocTheme } from "@/lib/theme-store";

export interface HomeHeroProps {
  lang?: string;
}

const COPY = {
  zh: {
    badge: "Palm UI · Base UI + Tailwind v4",
    titlePrefix: "面向中后台的",
    titleAccent: "轻量现代组件库",
    subtitle:
      "基于 Base UI 无样式原语与 Tailwind CSS v4 构建，内置 PalmPay 语义设计 Token、六大业务线主题色与亮暗双模，开箱即用。",
    ctaStart: "快速开始",
    ctaComponents: "浏览组件",
    previewLabel: "实时交互预览",
    themeLabel: "业务线主题联动",
    tryLoading: "点击体验加载",
    loadingText: "提交中...",
    createOrder: "新建订单",
    features: [
      {
        icon: Zap,
        title: "极致轻量化",
        desc: "基于 Base UI 无样式原语与 Tailwind CSS v4，支持按需 Tree-shaking，彻底告别样式覆盖难题。",
      },
      {
        icon: Palette,
        title: "PalmPay 语义色体系",
        desc: "原生内置 --pp-* 语义 Design Tokens，一键切换 6 套业务线预设色，或按需传入任意自定义品牌色。",
      },
      {
        icon: SunMoon,
        title: "亮暗双色主题",
        desc: "依托原生 CSS light-dark() 与 oklab 混色算法，自动派生 hover / active / 浅底色，暗色模式同样通透。",
      },
      {
        icon: Package,
        title: "标准化 npm 分发",
        desc: "通过 @palmpay/ui 统一语义化版本发布，搭配 ConfigProvider 接管全局主题、紧凑密度与国际化语言包。",
      },
    ],
  },
  en: {
    badge: "Palm UI · Base UI + Tailwind v4",
    titlePrefix: "Lightweight UI for",
    titleAccent: "PalmPay Admin Consoles",
    subtitle:
      "Built on headless Base UI primitives and Tailwind CSS v4, with PalmPay semantic design tokens, 6 business-line themes, and native light & dark mode.",
    ctaStart: "Get Started",
    ctaComponents: "Browse Components",
    previewLabel: "Interactive Preview",
    themeLabel: "Live Business-Line Themes",
    tryLoading: "Try loading",
    loadingText: "Saving...",
    createOrder: "New Order",
    features: [
      {
        icon: Zap,
        title: "Lightweight by Design",
        desc: "Headless Base UI primitives paired with Tailwind CSS v4 for clean tree-shaking and zero style-override friction.",
      },
      {
        icon: Palette,
        title: "PalmPay Semantic Tokens",
        desc: "Built-in --pp-* design tokens with 6 business-line accent presets plus custom single or dual-tone brand colors.",
      },
      {
        icon: SunMoon,
        title: "Native Light & Dark Mode",
        desc: "Powered by CSS light-dark() and oklab color mixing to derive crisp hover, active, and subtle surface tints automatically.",
      },
      {
        icon: Package,
        title: "Standard npm Distribution",
        desc: "Published as @palmpay/ui with semver upgrades and a top-level ConfigProvider for theme, compact density, and i18n.",
      },
    ],
  },
} as const;

export function HomeHero({ lang = "zh" }: HomeHeroProps) {
  const locale = lang === "en" ? "en" : "zh";
  const t = COPY[locale];
  const { themeState, commitTheme } = useDocTheme();
  const [demoLoading, setDemoLoading] = useState(false);

  const handleSelectPreset = (preset: ThemePreset) => {
    commitTheme({ type: "preset", value: preset });
  };

  const handleTriggerLoading = () => {
    if (demoLoading) return;
    setDemoLoading(true);
    window.setTimeout(() => setDemoLoading(false), 1400);
  };

  const activePresetLabel =
    themeState.type === "preset"
      ? THEME_PRESETS[themeState.value].label
      : locale === "zh"
        ? "自定义"
        : "Custom";

  return (
    <div className="not-prose space-y-10 pb-4">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-edge-disable bg-container p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full opacity-[0.12] blur-3xl transition-colors duration-300"
          style={{ background: "var(--pp-primary)" }}
        />

        <div className="relative flex flex-col gap-6">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary-bg/70 px-3 py-1 text-xs font-medium text-primary">
            <Sparkles className="size-3.5" />
            <span>{t.badge}</span>
          </div>

          <div className="max-w-2xl space-y-3">
            <h1 className="text-3xl font-bold tracking-tight text-main sm:text-4xl">
              {t.titlePrefix}{" "}
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    "linear-gradient(115deg, var(--pp-primary) 0%, color-mix(in oklab, var(--pp-primary) 65%, var(--pp-text-main)) 100%)",
                }}
              >
                {t.titleAccent}
              </span>
            </h1>
            <p className="text-[15px] leading-relaxed text-normal">{t.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              size="lg"
              trailingIcon={<ArrowRight />}
              nativeButton={false}
              render={<Link href={`/${locale}/docs/getting-started`} />}
            >
              {t.ctaStart}
            </Button>
            <Button
              size="lg"
              variant="secondary"
              leadingIcon={<Layers />}
              nativeButton={false}
              render={<Link href={`/${locale}/docs/components/button`} />}
            >
              {t.ctaComponents}
            </Button>
          </div>

          {/* Interactive Live Preview Card */}
          <div className="mt-2 overflow-hidden rounded-xl border border-edge-disable bg-container">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-edge-disable bg-fill-disable/75 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-primary" />
                <span className="text-xs font-medium text-main">{t.previewLabel}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] text-assist">
                  {t.themeLabel}:{" "}
                  <strong className="font-mono font-medium text-main">{activePresetLabel}</strong>
                </span>
                <div className="flex items-center gap-1.5">
                  {THEME_PRESET_ORDER.map((preset) => {
                    const config = THEME_PRESETS[preset];
                    const isSelected = themeState.type === "preset" && themeState.value === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        title={config.label}
                        aria-label={config.label}
                        aria-pressed={isSelected}
                        onClick={() => handleSelectPreset(preset)}
                        className={`flex size-5 cursor-pointer items-center justify-center rounded-full border transition-transform hover:scale-110 ${
                          isSelected
                            ? "border-main ring-2 ring-primary/40 ring-offset-1 ring-offset-container"
                            : "border-black/10 dark:border-white/15"
                        }`}
                        style={{ backgroundColor: resolveThemeCss(preset) }}
                      >
                        {isSelected && (
                          <Check className="size-2.5 stroke-[3] text-white drop-shadow-xs" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pp-demo-stage flex flex-wrap items-center gap-3 px-5 py-7">
              <Button leadingIcon={<Plus />}>{t.createOrder}</Button>
              <Button variant="secondary" loading={demoLoading} onClick={handleTriggerLoading}>
                {demoLoading ? t.loadingText : t.tryLoading}
              </Button>
              <Button variant="filled">Filled</Button>
              <Button variant="dashed">Dashed</Button>
              <Button variant="text">Text</Button>
              <Button variant="destructive">Destructive</Button>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {t.features.map((feature) => {
          const Icon = feature.icon;
          return (
            <div
              key={feature.title}
              className="group rounded-xl border border-edge-disable bg-container p-5 transition-all hover:border-primary/35 hover:shadow-[0_4px_16px_rgba(15,23,42,0.06)]"
            >
              <div className="mb-3 inline-flex size-9 items-center justify-center rounded-lg border border-primary/15 bg-primary-bg/75 text-primary">
                <Icon className="size-4.5" />
              </div>
              <h2 className="mb-1.5 text-[15px] font-semibold text-main">{feature.title}</h2>
              <p className="text-[13.5px] leading-relaxed text-normal">{feature.desc}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
