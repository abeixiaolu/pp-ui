import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { FileText, Hash, Search, X } from "lucide-react";
import { searchDocs, type DocLocale } from "@/lib/docs-source";
import { useDocsSettings } from "@/lib/docs-settings";

function SearchDialogContent({ locale, onClose }: { locale: DocLocale; onClose: () => void }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const hits = useMemo(() => searchDocs(query, locale), [query, locale]);

  useEffect(() => {
    inputRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const goToHit = (url: string) => {
    onClose();
    const [pathPart, hashPart] = url.split("#");
    void navigate({ to: pathPart as never, hash: hashPart });
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (hits.length > 0 ? (prev + 1) % hits.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (hits.length > 0 ? (prev - 1 + hits.length) % hits.length : 0));
    } else if (e.key === "Enter" && hits[activeIndex]) {
      e.preventDefault();
      goToHit(hits[activeIndex].url);
    }
  };

  return (
    <dialog
      open
      aria-modal="true"
      aria-label={locale === "zh" ? "搜索文档" : "Search documentation"}
      className="fixed inset-0 z-50 m-0 flex h-dvh w-full max-w-none items-start justify-center border-0 bg-transparent px-4 pt-[14vh] p-0"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
      />
      <div className="relative z-10 w-full max-w-[540px] overflow-hidden rounded-[var(--ff-radius)] border border-[var(--ff-hairline-strong)] bg-[var(--ff-surface-2)] shadow-[var(--ff-shadow-card)]">
        <div className="flex h-11 items-center gap-2.5 border-b border-[var(--ff-hairline)] px-3.5">
          <Search className="size-4 shrink-0 text-[var(--ff-subtle)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onKeyDown={handleInputKeyDown}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder={
              locale === "zh"
                ? "搜索组件、Token、文档标题..."
                : "Search components, tokens, docs..."
            }
            className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-[var(--ff-fg)] placeholder:text-[var(--ff-subtle)] outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="ff-btn ff-btn-ghost size-6 p-0"
          >
            <span aria-hidden="true" className="ff-btn-bg" />
            <X className="size-3.5" />
          </button>
        </div>

        <div className="max-h-[340px] overflow-y-auto p-1.5">
          {hits.length === 0 ? (
            <div className="py-10 text-center text-[12.5px] text-[var(--ff-subtle)]">
              {locale === "zh" ? "未找到匹配的文档内容" : "No matching documentation found"}
            </div>
          ) : (
            <ul className="flex flex-col gap-0.5">
              {hits.map((hit, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li key={`${hit.url}-${idx}`}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => goToHit(hit.url)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-[var(--ff-radius)] px-2.5 py-2 text-left transition-colors duration-75 ${
                        isActive
                          ? "bg-[var(--ff-hover)] text-[var(--ff-fg)]"
                          : "text-[var(--ff-muted)]"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {hit.section ? (
                          <Hash className="size-3.5 shrink-0 text-[var(--ff-subtle)]" />
                        ) : (
                          <FileText className="size-3.5 shrink-0 text-[var(--ff-subtle)]" />
                        )}
                        <div className="min-w-0">
                          <div className="truncate text-[13px] text-[var(--ff-fg)]">
                            {hit.title}
                          </div>
                          {hit.description && (
                            <div className="truncate text-[11.5px] text-[var(--ff-subtle)]">
                              {hit.description}
                            </div>
                          )}
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-[10px] text-[var(--ff-subtle)]">
                        {hit.section ? "§" : "↵"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-3.5 py-2 text-[11px] text-[var(--ff-subtle)]">
          <div className="flex items-center gap-3">
            <span>↑↓ {locale === "zh" ? "切换" : "Navigate"}</span>
            <span>↵ {locale === "zh" ? "打开" : "Open"}</span>
          </div>
          <span>ESC</span>
        </div>
      </div>
    </dialog>
  );
}

export function SearchDialog({ locale }: { locale: DocLocale }) {
  const { searchOpen, setSearchOpen } = useDocsSettings();
  if (!searchOpen) return null;
  return <SearchDialogContent locale={locale} onClose={() => setSearchOpen(false)} />;
}
