export {
  Button,
  buttonVariants,
  type ButtonProps,
  type ButtonSize,
  type ButtonVariant,
} from "./components/button";

export {
  ConfigProvider,
  useConfig,
  useDensity,
  useLocale,
  useTheme,
  type ComponentDensity,
  type ConfigContextValue,
  type ConfigProviderProps,
} from "./config/config-provider";

export { enUS, zhCN, type Locale } from "./config/locales";

export {
  DEFAULT_THEME_PRESET,
  THEME_PRESET_ORDER,
  THEME_PRESETS,
  isThemePreset,
  resolveThemeCss,
  type ThemeAccentPair,
  type ThemeColor,
  type ThemePreset,
  type ThemePresetConfig,
} from "./config/theme";

export { cn } from "./lib/cn";
