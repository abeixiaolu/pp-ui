import { useEffect, useMemo, useState } from "react";
import {
  CommandMenu,
  CommandMenuDialog,
  CommandMenuEmpty,
  CommandMenuFooter,
  CommandMenuInput,
  CommandMenuItem,
  CommandMenuList,
  CommandMenuTabs,
} from "@palmpay/ui";
import {
  POPULAR_GOOGLE_FONTS,
  googleFontPreviewHref,
  type GoogleFont,
} from "@/lib/google-fonts";

const LIMIT = 50;
const PREVIEW_DELAY_MS = 200;

const TABS = [
  { value: "all", label: "All" },
  { value: "s", label: "Serif" },
  { value: "a", label: "Sans" },
  { value: "h", label: "Hand" },
  { value: "m", label: "Mono" },
  { value: "other", label: "Other" },
] as const;

function inTab(font: GoogleFont, tab: string): boolean {
  if (tab === "all") return true;
  if (tab === "other") return font.c !== "s" && font.c !== "a" && font.c !== "h" && font.c !== "m";
  return font.c === tab;
}

export function GoogleFontPicker({
  open,
  onOpenChange,
  current,
  onPick,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  current: string | null;
  onPick: (font: GoogleFont) => void;
}) {
  const [catalog, setCatalog] = useState<GoogleFont[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("all");

  useEffect(() => {
    if (!open || catalog || failed) return;
    let live = true;
    import("@/lib/google-fonts.json").then(
      (m) => {
        if (live) setCatalog(m.default as GoogleFont[]);
      },
      () => {
        if (live) setFailed(true);
      }
    );
    return () => {
      live = false;
    };
  }, [open, catalog, failed]);

  const byName = useMemo(() => new Map((catalog ?? []).map((f) => [f.n, f])), [catalog]);

  const results = useMemo(() => {
    if (!catalog) return [];
    const q = query.trim().toLowerCase();
    if (!q) {
      const names = current
        ? [current, ...POPULAR_GOOGLE_FONTS.filter((n) => n !== current)]
        : [...POPULAR_GOOGLE_FONTS];
      const popular = names
        .map((n) => byName.get(n))
        .filter((f): f is GoogleFont => !!f && inTab(f, tab));
      if (tab === "all") return popular;
      const rest = catalog.filter((f) => inTab(f, tab) && !popular.includes(f));
      return [...popular, ...rest].slice(0, LIMIT);
    }
    const prefix: GoogleFont[] = [];
    const inner: GoogleFont[] = [];
    for (const f of catalog) {
      if (!inTab(f, tab)) continue;
      const name = f.n.toLowerCase();
      if (name.startsWith(q)) prefix.push(f);
      else if (name.includes(q)) inner.push(f);
    }
    return [...prefix, ...inner].slice(0, LIMIT);
  }, [catalog, byName, query, current, tab]);

  const resultsHref = results.length > 0 ? googleFontPreviewHref(results) : null;
  const settled = query.trim() === "";
  const [previewHref, setPreviewHref] = useState<string | null>(null);

  useEffect(() => {
    if (!resultsHref) return;
    const id = window.setTimeout(
      () => setPreviewHref(resultsHref),
      settled ? 0 : PREVIEW_DELAY_MS
    );
    return () => window.clearTimeout(id);
  }, [resultsHref, settled]);

  return (
    <CommandMenuDialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) {
          setQuery("");
          setTab("all");
          setFailed(false);
        }
      }}
      label="Google Fonts"
    >
      {previewHref ? <link rel="stylesheet" href={previewHref} /> : null}
      <CommandMenu>
        <CommandMenuInput
          value={query}
          onValueChange={setQuery}
          placeholder={
            catalog
              ? `Search ${catalog.length.toLocaleString("en-US")} Google Fonts…`
              : failed
                ? "Google Fonts didn't load"
                : "Loading Google Fonts…"
          }
        />
        <CommandMenuTabs tabs={[...TABS]} value={tab} onValueChange={setTab} />
        <CommandMenuList>
          {results.length === 0 ? (
            <CommandMenuEmpty>
              {catalog
                ? "No family matches."
                : failed
                  ? "The font list didn't load. Close and reopen to try again."
                  : "Loading…"}
            </CommandMenuEmpty>
          ) : (
            results.map((font) => (
              <CommandMenuItem
                key={font.n}
                onSelect={() => {
                  onPick(font);
                  onOpenChange(false);
                }}
              >
                <span
                  className="min-w-0 flex-1 truncate py-1 -my-1"
                  style={{ fontFamily: `"${font.n}", var(--font-sans, Inter, sans-serif)` }}
                >
                  {font.n}
                </span>
              </CommandMenuItem>
            ))
          )}
        </CommandMenuList>
        <CommandMenuFooter />
      </CommandMenu>
    </CommandMenuDialog>
  );
}
