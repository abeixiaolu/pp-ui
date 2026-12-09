export {
  Button,
  buttonVariants,
  type ButtonProps,
  type ButtonSize,
  type ButtonVariant,
} from "./components/button";

export { Input, inputVariants, type InputProps, type InputSize } from "./components/input";

export { Switch, switchVariants, type SwitchProps, type SwitchSize } from "./components/switch";

export {
  Radio,
  RadioGroup,
  RadioCard,
  radioControlVariants,
  radioGroupVariants,
  radioCardVariants,
  type RadioProps,
  type RadioGroupProps,
  type RadioGroupOrientation,
  type RadioGroupGap,
  type RadioCardProps,
  type RadioCardTone,
} from "./components/radio";

export { ScrollArea, ScrollBar, type ScrollAreaProps } from "./components/scroll-area";

export { IconSwap, type IconSwapProps } from "./components/icon-swap";

export {
  FluidHoverHighlight,
  type FluidHoverHighlightProps,
} from "./components/fluid-hover-highlight";

export {
  ConfigProvider,
  useConfig,
  useDensity,
  useLocale,
  useShape,
  useTheme,
  type ComponentDensity,
  type ComponentShape,
  type ConfigContextValue,
  type ConfigProviderProps,
} from "./config/config-provider";

export {
  Elevated,
  MAX_SURFACE_LEVEL,
  SurfaceProvider,
  elevatedVariants,
  useSurface,
  type ElevatedProps,
  type SurfaceLevel,
  type SurfaceProviderProps,
  type SurfaceShadowLevel,
} from "./config/surface";

export {
  IconProvider,
  IconSlot,
  defaultIcons,
  useIcon,
  useIcons,
  type IconComponent,
  type IconComponentProps,
  type IconName,
  type IconProviderProps,
  type IconSlotMap,
  type IconSlotProps,
} from "./config/icon-context";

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

export { useTouchPrimary } from "./hooks/use-touch-primary";

export {
  useFluidHover,
  useRegisterFluidHoverItem,
  type FluidHoverItemRect,
  type UseFluidHoverOptions,
  type UseFluidHoverReturn,
} from "./hooks/use-fluid-hover";

export { cn } from "./lib/cn";

export {
  PopupShield,
  isDisabledRow,
  popupMotionClass,
  popupPositionerClass,
  type PopupShieldProps,
} from "./lib/popup";

export {
  Select,
  selectTriggerVariants,
  selectTagVariants,
  selectOptionVariants,
  type SelectProps,
  type SelectOption,
  type SelectOptionGroup,
  type SelectOptionItem,
  type SelectOptionRenderState,
  type SelectSize,
  type SelectValue,
} from "./components/select";
