import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@palmpay/ui";
import {
  WEIGHT_NAMES,
  customFontVars,
  googleFontHref,
  googleFontWeights,
  nearestGoogleFontWeight,
  type GoogleFont,
} from "@/lib/google-fonts";
import { GoogleFontPicker } from "@/components/google-font-picker";

export type DocsFont = "allo" | "geist" | "inter" | "system" | "custom";

export const DOCS_FONTS = [
  "allo",
  "geist",
  "inter",
  "system",
  "custom",
] as const satisfies readonly DocsFont[];

export const DEFAULT_DOCS_FONT: DocsFont = "allo";

export interface DocsFontState {
  font: DocsFont;
  customFamily: string | null;
  customWeight: number | null;
}

export const DEFAULT_DOCS_FONT_STATE: DocsFontState = {
  font: DEFAULT_DOCS_FONT,
  customFamily: null,
  customWeight: null,
};

const STORAGE_KEY = "palm-ui-docs-font";
const FONT_EVENT = "palm-ui-docs-font-change";
const BROWSE = "__browse__";

const BUILT_IN_LABELS = {
  allo: "Allo",
  geist: "Geist Sans",
  inter: "Inter",
  system: "System",
} as const satisfies Partial<Record<DocsFont, string>>;

let memoryFontSnapshot: string | null = null;
let catalogByName: Map<string, GoogleFont> | null = null;

async function loadCatalog(): Promise<Map<string, GoogleFont>> {
  if (catalogByName) return catalogByName;
  const mod = await import("@/lib/google-fonts.json");
  const list = mod.default as GoogleFont[];
  catalogByName = new Map(list.map((f) => [f.n, f]));
  return catalogByName;
}

export function docsFontLabel(font: DocsFont, custom: GoogleFont | null): string {
  return font === "custom" ? (custom?.n ?? "Custom") : BUILT_IN_LABELS[font];
}

function parseStoredFont(raw: string | null): DocsFontState {
  if (!raw) return DEFAULT_DOCS_FONT_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<DocsFontState>;
    const font =
      parsed.font === "allo" ||
      parsed.font === "geist" ||
      parsed.font === "inter" ||
      parsed.font === "system" ||
      parsed.font === "custom"
        ? parsed.font
        : DEFAULT_DOCS_FONT;
    const customFamily =
      typeof parsed.customFamily === "string" && parsed.customFamily.trim()
        ? parsed.customFamily
        : null;
    const customWeight =
      typeof parsed.customWeight === "number" &&
      Number.isInteger(parsed.customWeight) &&
      parsed.customWeight >= 1 &&
      parsed.customWeight <= 1000
        ? parsed.customWeight
        : null;
    return { font, customFamily, customWeight };
  } catch {
    return DEFAULT_DOCS_FONT_STATE;
  }
}

function subscribeFontStorage(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      memoryFontSnapshot = event.newValue;
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(FONT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(FONT_EVENT, callback);
  };
}

function getFontSnapshot(): string | null {
  if (memoryFontSnapshot !== null) return memoryFontSnapshot;
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return memoryFontSnapshot;
  }
}

function getServerFontSnapshot(): string | null {
  return null;
}

function applyCustomVars(font: GoogleFont, weight: number | null) {
  const root = document.documentElement;
  root.style.removeProperty("--font-custom-weight");
  for (const [name, value] of Object.entries(customFontVars(font, weight))) {
    root.style.setProperty(name, value);
  }
  if (weight === null) delete root.dataset.fontWeight;
  else root.dataset.fontWeight = String(weight);
}

function clearCustomVars() {
  const root = document.documentElement;
  root.style.removeProperty("--font-custom");
  root.style.removeProperty("--font-custom-weight");
  delete root.dataset.fontWeight;
}

function applyFontToRoot(state: DocsFontState, custom: GoogleFont | null) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const resolved = state.font === "custom" && !custom ? DEFAULT_DOCS_FONT : state.font;
  root.dataset.font = resolved;
  if (resolved === "custom" && custom) {
    applyCustomVars(custom, state.customWeight);
  } else {
    clearCustomVars();
  }
}

function commitFontState(next: DocsFontState) {
  const serialized = JSON.stringify(next);
  memoryFontSnapshot = serialized;
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    memoryFontSnapshot = serialized;
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(FONT_EVENT));
  }
}

interface DocsFontContextValue {
  font: DocsFont;
  custom: GoogleFont | null;
  fonts: readonly DocsFont[];
  setFont: (font: DocsFont) => void;
  browse: () => void;
  weight: number | null;
  setWeight: (weight: number | null) => void;
  isModified: boolean;
  reset: () => void;
}

const DocsFontContext = createContext<DocsFontContextValue | null>(null);

export function DocsFontProvider({ children }: { children: ReactNode }) {
  const rawStored = useSyncExternalStore(
    subscribeFontStorage,
    getFontSnapshot,
    getServerFontSnapshot
  );
  const stored = useMemo(() => parseStoredFont(rawStored), [rawStored]);

  const [custom, setCustom] = useState<GoogleFont | null>(null);
  const [picking, setPicking] = useState(false);

  useEffect(() => {
    let live = true;
    void loadCatalog().then((map) => {
      if (!live) return;
      const family = stored.customFamily ? (map.get(stored.customFamily) ?? null) : null;
      setCustom(family);
      applyFontToRoot(stored, family);
    });
    return () => {
      live = false;
    };
  }, [stored]);

  useEffect(() => {
    applyFontToRoot(stored, custom);
  }, [stored, custom]);

  const apply = useCallback((next: DocsFontState, nextCustom: GoogleFont | null) => {
    applyFontToRoot(next, nextCustom);
    commitFontState(next);
  }, []);

  const setFont = useCallback(
    (next: DocsFont) => {
      if (next === "custom" && !custom) {
        setPicking(true);
        return;
      }
      apply(
        {
          font: next,
          customFamily: stored.customFamily,
          customWeight: stored.customWeight,
        },
        next === "custom" ? custom : null
      );
    },
    [apply, custom, stored.customFamily, stored.customWeight]
  );

  const pick = useCallback(
    (family: GoogleFont) => {
      const nextWeight =
        stored.customWeight === null ? null : nearestGoogleFontWeight(family, stored.customWeight);
      setCustom(family);
      apply(
        {
          font: "custom",
          customFamily: family.n,
          customWeight: nextWeight,
        },
        family
      );
    },
    [apply, stored.customWeight]
  );

  const setWeight = useCallback(
    (next: number | null) => {
      apply(
        {
          font: stored.font,
          customFamily: stored.customFamily,
          customWeight: next,
        },
        custom
      );
    },
    [apply, custom, stored.customFamily, stored.font]
  );

  const reset = useCallback(() => {
    setCustom(null);
    apply(DEFAULT_DOCS_FONT_STATE, null);
  }, [apply]);

  const value = useMemo<DocsFontContextValue>(
    () => ({
      font: stored.font === "custom" && !custom ? DEFAULT_DOCS_FONT : stored.font,
      custom,
      fonts: custom ? DOCS_FONTS : DOCS_FONTS.filter((f) => f !== "custom"),
      setFont,
      browse: () => setPicking(true),
      weight: stored.customWeight,
      setWeight,
      isModified:
        stored.font !== DEFAULT_DOCS_FONT ||
        stored.customFamily !== null ||
        stored.customWeight !== null,
      reset,
    }),
    [stored, custom, setFont, setWeight, reset]
  );

  return (
    <DocsFontContext.Provider value={value}>
      {value.font === "custom" && custom ? (
        <link rel="stylesheet" href={googleFontHref(custom)} />
      ) : null}
      {children}
      <GoogleFontPicker
        open={picking}
        onOpenChange={setPicking}
        current={custom?.n ?? null}
        onPick={pick}
      />
    </DocsFontContext.Provider>
  );
}

export function useDocsFont(): DocsFontContextValue {
  const ctx = useContext(DocsFontContext);
  if (!ctx) throw new Error("useDocsFont must be used inside DocsFontProvider");
  return ctx;
}

const AUTO_WEIGHT = "auto";

export function DocsFontWeightSelect({
  className,
  "aria-label": ariaLabel = "Font weight",
}: {
  className?: string;
  "aria-label"?: string;
}) {
  const { font, custom, weight, setWeight } = useDocsFont();
  if (font !== "custom" || !custom) return null;

  const weights = googleFontWeights(custom);
  const value = weight === null ? AUTO_WEIGHT : String(weight);

  const weightItems = [
    { value: AUTO_WEIGHT, label: "Auto" },
    ...weights.map((w) => ({
      value: String(w),
      label: `${WEIGHT_NAMES[w] ?? "Weight"} ${w}`,
    })),
  ];

  return (
    <Select
      items={weightItems}
      value={value}
      onValueChange={(v) => {
        if (!v) return;
        setWeight(v === AUTO_WEIGHT ? null : Number(v));
      }}
    >
      <SelectTrigger
        size="sm"
        aria-label={ariaLabel}
        className={`w-auto max-w-32 text-xs ${className ?? ""}`}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end" alignItemWithTrigger={false}>
        <SelectItem value={AUTO_WEIGHT}>Auto</SelectItem>
        {weights.map((w) => (
          <SelectItem key={w} value={String(w)}>
            {`${WEIGHT_NAMES[w] ?? "Weight"} ${w}`}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function DocsFontSelect({
  className,
  "aria-label": ariaLabel = "Font",
  "aria-keyshortcuts": ariaKeyshortcuts,
  children,
}: {
  className?: string;
  "aria-label"?: string;
  "aria-keyshortcuts"?: string;
  /** 渲染在 SelectValue 与下拉箭头之间（如快捷键 Kbd） */
  children?: ReactNode;
}) {
  const { font, fonts, custom, setFont, browse } = useDocsFont();

  const fontItems = [
    ...fonts.map((f) => ({ value: f, label: docsFontLabel(f, custom) })),
    { value: BROWSE, label: "Browse Google Fonts…" },
  ];

  return (
    <Select
      items={fontItems}
      value={font}
      onValueChange={(v) => {
        const next = String(v ?? "");
        if (!next) return;
        if (next === BROWSE) {
          browse();
          return;
        }
        setFont(next as DocsFont);
      }}
    >
      <SelectTrigger
        size="sm"
        aria-label={ariaLabel}
        aria-keyshortcuts={ariaKeyshortcuts}
        className={`w-auto max-w-32 text-xs ${className ?? ""}`}
      >
        <SelectValue />
        {children}
      </SelectTrigger>
      <SelectContent align="end" alignItemWithTrigger={false}>
        {fonts.map((f) => (
          <SelectItem key={f} value={f}>
            {docsFontLabel(f, custom)}
          </SelectItem>
        ))}
        <SelectItem value={BROWSE}>Browse Google Fonts…</SelectItem>
      </SelectContent>
    </Select>
  );
}

export function getCurrentDocsFontState(): DocsFontState {
  return parseStoredFont(getFontSnapshot());
}

export function useStoredDocsFontState(): DocsFontState {
  const rawStored = useSyncExternalStore(
    subscribeFontStorage,
    getFontSnapshot,
    getServerFontSnapshot
  );
  return useMemo(() => parseStoredFont(rawStored), [rawStored]);
}

export function commitDocsFontState(next: DocsFontState) {
  commitFontState(next);
  if (typeof document !== "undefined") {
    if (
      next.font === "allo" ||
      next.font === "geist" ||
      next.font === "inter" ||
      next.font === "system"
    ) {
      applyFontToRoot(next, null);
      return;
    }
    void loadCatalog().then((map) => {
      const family = next.customFamily ? (map.get(next.customFamily) ?? null) : null;
      applyFontToRoot(next, family);
    });
  }
}
