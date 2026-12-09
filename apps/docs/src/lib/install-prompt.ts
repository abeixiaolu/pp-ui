import { DEFAULT_THEME_PRESET, THEME_PRESETS, type ComponentDensity } from "@palmpay/ui";
import type { DocsSettingsState } from "@/lib/docs-settings";
import type { StoredTheme } from "@/lib/theme-store";

export interface PromptContext {
  settings?: DocsSettingsState;
  themeState?: StoredTheme;
  componentName?: string;
}

export function buildConfigProviderSnippet(
  settings: DocsSettingsState,
  themeState: StoredTheme
): string {
  const props: string[] = [];

  if (themeState.type === "preset") {
    if (themeState.value !== DEFAULT_THEME_PRESET) {
      props.push(`theme="${themeState.value}"`);
    }
  } else if (themeState.dual) {
    props.push(`theme={{ light: "${themeState.light}", dark: "${themeState.dark}" }}`);
  } else {
    props.push(`theme="${themeState.light}"`);
  }

  if (settings.density !== "default") {
    props.push(`density="${settings.density}"`);
  }

  const propStr = props.length > 0 ? ` ${props.join(" ")}` : "";
  return `import { ConfigProvider } from "@palmpay/ui";\n\n<ConfigProvider${propStr}>\n  <App />\n</ConfigProvider>`;
}

export function buildInstallPrompt(ctx?: PromptContext): string {
  const lines = [
    "Install and configure Palm UI (@palmpay/ui) in this project:",
    "1. Run `pnpm add @palmpay/ui`.",
    '2. Import `@palmpay/ui/tokens.css` right after `@import "tailwindcss";` in the global CSS entry.',
  ];

  const themeState = ctx?.themeState;
  const density: ComponentDensity | undefined = ctx?.settings?.density;
  const appearance = ctx?.settings?.appearance;
  const shape = ctx?.settings?.shape;

  const providerProps: string[] = [];
  if (themeState?.type === "preset" && themeState.value !== DEFAULT_THEME_PRESET) {
    const presetLabel = THEME_PRESETS[themeState.value].label;
    providerProps.push(`theme="${themeState.value}" /* ${presetLabel} */`);
  } else if (themeState?.type === "custom") {
    providerProps.push(
      themeState.dual
        ? `theme={{ light: "${themeState.light}", dark: "${themeState.dark}" }}`
        : `theme="${themeState.light}"`
    );
  }

  if (density && density !== "default") {
    providerProps.push(`density="${density}"`);
  }

  if (providerProps.length > 0) {
    lines.push(
      `3. Wrap the app root with \`<ConfigProvider ${providerProps.join(" ")}>\` from \`@palmpay/ui\` and read \`/llms.txt\` for available components and \`--pp-*\` semantic tokens.`
    );
  } else {
    lines.push(
      "3. Wrap the app root with `<ConfigProvider>` from `@palmpay/ui` and read `/llms.txt` for available components and `--pp-*` semantic tokens."
    );
  }

  const extras: string[] = [];
  if (appearance && appearance !== "system") {
    extras.push(`default color scheme: ${appearance}`);
  }
  if (shape && shape !== "default") {
    extras.push(`preferred radius preset: ${shape}`);
  }
  if (ctx?.componentName) {
    extras.push(`start by using \`<${ctx.componentName}>\` from \`@palmpay/ui\``);
  }

  if (extras.length > 0) {
    lines.push(`4. Context preferences: ${extras.join("; ")}.`);
  }

  return lines.join("\n");
}

export function extractComponentNameFromPath(pathname: string): string | undefined {
  const match = pathname.match(/\/docs\/components\/([a-z0-9-]+)/i);
  if (!match) return undefined;
  return match[1]
    .split("-")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
    .join("");
}
