import { useEffect, useMemo, useState } from "react";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@palmpay/ui";
import { POPULAR_GOOGLE_FONTS, googleFontPreviewHref, type GoogleFont } from "@/lib/google-fonts";

const LIMIT = 50;
const PREVIEW_DELAY_MS = 200;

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
      return names.map((n) => byName.get(n)).filter((f): f is GoogleFont => !!f);
    }
    const prefix: GoogleFont[] = [];
    const inner: GoogleFont[] = [];
    for (const f of catalog) {
      const name = f.n.toLowerCase();
      if (name.startsWith(q)) prefix.push(f);
      else if (name.includes(q)) inner.push(f);
    }
    return [...prefix, ...inner].slice(0, LIMIT);
  }, [catalog, byName, query, current]);

  const resultsHref = results.length > 0 ? googleFontPreviewHref(results) : null;
  const settled = query.trim() === "";
  const [previewHref, setPreviewHref] = useState<string | null>(null);

  useEffect(() => {
    if (!resultsHref) return;
    const id = window.setTimeout(() => setPreviewHref(resultsHref), settled ? 0 : PREVIEW_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [resultsHref, settled]);

  return (
    <CommandDialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) {
          setQuery("");
          setFailed(false);
        }
      }}
      title="Google Fonts"
      description="Search and pick a Google Font family"
    >
      {previewHref ? <link rel="stylesheet" href={previewHref} /> : null}
      <Command shouldFilter={false}>
        <CommandInput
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
        <CommandList>
          {results.length === 0 ? (
            <CommandEmpty>
              {catalog
                ? "No family matches."
                : failed
                  ? "The font list didn't load. Close and reopen to try again."
                  : "Loading…"}
            </CommandEmpty>
          ) : (
            <CommandGroup>
              {results.map((font) => (
                <CommandItem
                  key={font.n}
                  value={font.n}
                  onSelect={() => {
                    onPick(font);
                    onOpenChange(false);
                  }}
                >
                  <span
                    className="min-w-0 flex-1 truncate"
                    style={{ fontFamily: `"${font.n}", var(--font-sans, Geist, sans-serif)` }}
                  >
                    {font.n}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
