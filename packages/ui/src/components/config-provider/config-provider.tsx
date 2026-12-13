"use client";

import { createContext, useContext, useMemo, type CSSProperties, type ReactNode } from "react";
import { MotionConfig } from "../../lib/motion";
import { IconProvider, type IconSlotMap } from "../../config/icon-context";
import { zhCN, type Locale } from "../../config/locales";
import { isThemePreset, resolveThemeCss, type ThemeColor } from "../../config/theme";

export type ConfigShape = "default" | "sharp" | "pill";
/** Backwards-compatible alias for the shape union. */
export type ComponentShape = ConfigShape;
export type ConfigSize = "sm" | "md" | "lg";
/** Appearance preset applied via `data-theme` / `.light` / `.dark`. */
export type ConfigAppearance = "light" | "dark";
/**
 * `theme` accepts either an appearance (`"light" | "dark"`) or a brand accent
 * (preset name / CSS color / `{ light, dark }` pair). Brand values render a
 * scoped `data-pp-theme` / `--primary` override; appearance values toggle the
 * `data-theme` / `.light` / `.dark` scheme. Preset names never collide with
 * `"light"` / `"dark"`, so the two usages can safely share the prop.
 */
export type ConfigTheme = ConfigAppearance | ThemeColor;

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
  locale: Locale;
  /** 微前端 / 全屏浮层挂载容器。 */
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
}

const ConfigContext = createContext<ConfigPreferences>({
  size: "md",
  disabled: false,
  locale: zhCN,
});

export interface ConfigProviderProps {
  /**
   * 外观（`light` / `dark`）或品牌主色（预设名 / CSS 颜色 / `{ light, dark }`）。
   * 品牌值以内联 `--primary` + `data-pp-theme` 作用于本作用域；外观值切换 `data-theme`。
   */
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
  locale?: Locale;
  /** 微前端 / 全屏浮层挂载容器。 */
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement;
  /** 局部图标槽覆写，合并到继承的图标集。 */
  icons?: Partial<IconSlotMap>;
  children: ReactNode;
}

/**
 * 全局配置组件（唯一实现）。
 *
 * - 视觉层（`theme` / `primaryColor` / `shape` / `reducedMotion`）用 `display: contents`
 *   作用域容器承载，既隔离样式又不破坏外层 Flex/Grid 布局；未传视觉 prop 时不额外包裹 DOM。
 * - 逻辑层（`size` / `disabled` / `locale` / `getPopupContainer`）经 Context 下发，
 *   内层自动读取并合并外层值，仅覆写显式传入的字段。
 * - 语言包经同一 Context 暴露给 `useLocale()`；图标覆写经 `IconProvider` 下发。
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
  icons,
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

  const appearance: ConfigAppearance | undefined =
    theme === "light" || theme === "dark" ? theme : undefined;
  const brandTheme = theme !== undefined && appearance === undefined ? theme : undefined;
  const presetName = brandTheme !== undefined && isThemePreset(brandTheme) ? brandTheme : undefined;
  const brandCss =
    brandTheme !== undefined && presetName === undefined ? resolveThemeCss(brandTheme) : undefined;

  const hasVisual =
    theme !== undefined ||
    primaryColor !== undefined ||
    shape !== undefined ||
    reducedMotion !== undefined;

  const style: CSSProperties = { display: "contents" };
  if (primaryColor !== undefined) {
    (style as Record<string, string>)["--primary"] = primaryColor;
  } else if (brandCss !== undefined) {
    (style as Record<string, string>)["--primary"] = brandCss;
  }

  const content = (
    <MotionConfig reducedMotion="user">
      {icons ? <IconProvider icons={icons}>{children}</IconProvider> : children}
    </MotionConfig>
  );

  return (
    <ConfigContext.Provider value={value}>
      {hasVisual ? (
        <div
          data-theme={appearance}
          className={appearance}
          data-pp-theme={presetName}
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

/** 读取当前生效的语言包（默认 `zhCN`）。 */
export function useLocale(): Locale {
  return useContext(ConfigContext).locale;
}
