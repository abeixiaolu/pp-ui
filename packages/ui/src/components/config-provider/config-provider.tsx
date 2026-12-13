"use client";

import { createContext, useContext, useMemo, type CSSProperties, type ReactNode } from "react";
import { ConfigProvider as LegacyConfigProvider } from "../../config/config-provider";
import type { Locale } from "../../config/locales";

export type ConfigShape = "default" | "sharp" | "pill";
export type ConfigSize = "sm" | "md" | "lg";
export type ConfigTheme = "light" | "dark";

/**
 * 逻辑层配置（走 React Context）。仅当消费方需要读取这些字段时才重渲染；
 * 纯视觉层（theme / primaryColor / shape / reducedMotion）走 DOM / CSS，
 * 不进 Context，避免整棵树跟着刷新。
 */
export interface ConfigPreferences {
  /** 组件默认尺寸。 */
  size: ConfigSize;
  /** 局部权限禁用。 */
  disabled: boolean;
  /** 组件内置文案对象（语言包）。 */
  locale?: Locale | Record<string, unknown>;
  /** 微前端 / 全屏浮层挂载容器。 */
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
}

const ConfigContext = createContext<ConfigPreferences>({
  size: "md",
  disabled: false,
});

export interface ConfigProviderProps {
  /** 明暗主题：挂载 `data-theme` / `.dark` 或 `.light`。 */
  theme?: ConfigTheme;
  /** 品牌主色：通过内联 `--primary` 覆写，仅作用于本作用域。 */
  primaryColor?: string;
  /** 圆角形态：挂载 `data-pp-shape`。 */
  shape?: ConfigShape;
  /** 减少动态效果：挂载 `data-pp-reduced-motion="true"`。 */
  reducedMotion?: boolean;
  /** 组件默认尺寸，默认 `md`。 */
  size?: ConfigSize;
  /** 局部权限禁用，默认 `false`。 */
  disabled?: boolean;
  /** 组件内置文案对象（语言包）。 */
  locale?: Locale | Record<string, unknown>;
  /** 微前端 / 全屏浮层挂载容器。 */
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  children: ReactNode;
}

/**
 * 全局配置组件。
 *
 * - 视觉层（`theme` / `primaryColor` / `shape` / `reducedMotion`）用 `display: contents`
 *   作用域容器承载，既隔离样式又不破坏外层 Flex/Grid 布局；未传视觉 prop 时不额外包裹 DOM。
 * - 逻辑层（`size` / `disabled` / `locale` / `getPopupContainer`）经 Context 下发，
 *   内层自动读取并合并外层值，仅覆写显式传入的字段。
 */
export function ConfigProvider({
  theme,
  primaryColor,
  shape,
  reducedMotion,
  size,
  disabled,
  locale,
  getPopupContainer,
  children,
}: ConfigProviderProps) {
  const parent = useContext(ConfigContext);

  const value = useMemo<ConfigPreferences>(
    () => ({
      size: size ?? parent.size,
      disabled: disabled ?? parent.disabled,
      locale: locale ?? parent.locale,
      getPopupContainer: getPopupContainer ?? parent.getPopupContainer,
    }),
    [
      size,
      disabled,
      locale,
      getPopupContainer,
      parent.size,
      parent.disabled,
      parent.locale,
      parent.getPopupContainer,
    ]
  );

  const hasVisual =
    theme !== undefined ||
    primaryColor !== undefined ||
    shape !== undefined ||
    reducedMotion !== undefined;

  const style: CSSProperties = { display: "contents" };
  if (primaryColor !== undefined) {
    (style as Record<string, string>)["--primary"] = primaryColor;
  }

  // 桥接旧版 ConfigProvider，让仍在用 useLocale 的内置组件也能读到新 provider 的 locale。
  const legacyLocale = value.locale as unknown as Locale | undefined;

  const content = <LegacyConfigProvider locale={legacyLocale}>{children}</LegacyConfigProvider>;

  return (
    <ConfigContext.Provider value={value}>
      {hasVisual ? (
        <div
          data-theme={theme}
          className={theme}
          data-pp-shape={shape}
          data-pp-reduced-motion={reducedMotion ? "true" : undefined}
          style={style}
        >
          {content}
        </div>
      ) : (
        content
      )}
    </ConfigContext.Provider>
  );
}

/** 读取最近的 `<ConfigProvider>` 逻辑层配置。 */
export function useConfig(): ConfigPreferences {
  return useContext(ConfigContext);
}
