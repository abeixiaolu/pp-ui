import { useEffect, useMemo } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, FileText, Search } from "lucide-react";
import { FluidDocsShell } from "@/components/fluid-docs-shell";
import { useDocsSettings } from "@/lib/docs-settings";
import {
  getDocPage,
  getNavGroups,
  getOrderedPages,
  getPrevNextPages,
  type DocLocale,
} from "@/lib/docs-source";
import { formatModKey, recordRecentDoc, useIsMac } from "@/lib/platform";
import { createMdxComponents } from "@/mdx/mdx-components";

export function DocPageView({ locale, slug }: { locale: DocLocale; slug: string }) {
  const navigate = useNavigate();
  const { setSearchOpen, searchOpen, shortcutsOpen } = useDocsSettings();
  const isMac = useIsMac();
  const isZh = locale === "zh";

  const page = getDocPage(locale, slug);
  const groups = useMemo(() => getNavGroups(locale), [locale]);
  const { prev, next } = useMemo(() => getPrevNextPages(locale, slug), [locale, slug]);
  const mdxComponents = useMemo(() => createMdxComponents(locale), [locale]);

  // Record visited doc for context-aware "Recently visited" in Command Palette
  useEffect(() => {
    if (!page) return;
    recordRecentDoc({
      url: page.url,
      title: page.frontmatter.title,
      locale,
    });
  }, [locale, page]);

  // Keyboard Prev/Next doc navigation (Alt+Left / Alt+Right)
  useEffect(() => {
    if (!page) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (searchOpen || shortcutsOpen) return;
      if (!e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "ArrowLeft" && prev) {
        e.preventDefault();
        void navigate({ to: prev.url as never });
      } else if (e.key === "ArrowRight" && next) {
        e.preventDefault();
        void navigate({ to: next.url as never });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigate, next, page, prev, searchOpen, shortcutsOpen]);

  // Suggested pages for 404 edge state (fuzzy match slug tokens, fallback to top docs)
  const suggestedPages = useMemo(() => {
    if (page) return [];
    const all = getOrderedPages(locale);
    const tokens = slug
      .toLowerCase()
      .split(/[/\-_\s]+/)
      .filter(Boolean);

    if (tokens.length === 0) return all.slice(0, 4);

    const scored = all
      .map((candidate) => {
        const hay =
          `${candidate.slug} ${candidate.frontmatter.title} ${candidate.frontmatter.description ?? ""}`.toLowerCase();
        const hits = tokens.reduce((acc, tok) => acc + (hay.includes(tok) ? 1 : 0), 0);
        return { candidate, hits };
      })
      .toSorted((a, b) => b.hits - a.hits);

    return scored.slice(0, 4).map((entry) => entry.candidate);
  }, [locale, page, slug]);

  if (!page) {
    const attemptedPath = `/${locale}/docs/${slug}`;
    return (
      <FluidDocsShell locale={locale} groups={groups} toc={[]}>
        <div className="mx-auto flex w-full max-w-[560px] flex-1 flex-col items-center justify-center px-6 py-24 text-center">
          <span className="rounded-[4px] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-2 py-0.5 font-mono text-[11px] text-[var(--ff-subtle)]">
            404 · {attemptedPath}
          </span>
          <h1 className="text-site-display mt-3 text-[var(--ff-fg)]">
            {isZh ? "未找到该文档页面" : "Documentation page not found"}
          </h1>
          <p className="mt-2 text-[13px] text-[var(--ff-muted)]">
            {isZh
              ? "该路径可能已移动或拼写有误。你可以直接跳转下方推荐页面，或按下快捷键搜索。"
              : "This path may have moved or been mistyped. Jump to a suggested page below or open search."}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            <Link to="/$lang/docs" params={{ lang: locale }} className="ff-btn ff-btn-primary">
              <span aria-hidden="true" className="ff-btn-bg" />
              <span>{isZh ? "返回文档首页" : "Back to Docs"}</span>
            </Link>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="ff-btn ff-btn-tint"
            >
              <span aria-hidden="true" className="ff-btn-bg" />
              <Search className="size-3.5" />
              <span>{isZh ? "搜索文档" : "Search docs"}</span>
              <kbd className="ml-0.5 inline-flex h-4 items-center rounded-[3px] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] px-1 font-mono text-[9.5px] text-[var(--ff-subtle)]">
                {formatModKey(isMac, "K")}
              </kbd>
            </button>
          </div>

          {suggestedPages.length > 0 && (
            <div className="mt-8 w-full text-left">
              <div className="mb-2 text-[11.5px] font-medium text-[var(--ff-subtle)]">
                {isZh ? "你可能在找" : "Suggested pages"}
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {suggestedPages.map((item) => (
                  <Link
                    key={item.url}
                    to={item.url as never}
                    className="group flex items-start gap-2.5 rounded-[var(--ff-radius)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] p-3 transition-colors duration-75 hover:border-[var(--ff-hairline-strong)] hover:bg-[var(--ff-hover)]"
                  >
                    <FileText className="mt-0.5 size-3.5 shrink-0 text-[var(--ff-subtle)] group-hover:text-[var(--ff-fg)]" />
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-medium text-[var(--ff-fg)]">
                        {item.frontmatter.title}
                      </div>
                      {item.frontmatter.description && (
                        <div className="mt-0.5 truncate text-[11.5px] text-[var(--ff-subtle)]">
                          {item.frontmatter.description}
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </FluidDocsShell>
    );
  }

  const Content = page.Component;
  const altKey = isMac ? "⌥" : "Alt+";

  return (
    <FluidDocsShell locale={locale} groups={groups} toc={page.toc}>
      <article
        key={page.url}
        data-fluid-doc-article=""
        className="ff-reveal mx-auto w-full max-w-[680px] flex-1 px-6 py-16 sm:py-24"
      >
        {/* Editorial Page Header */}
        <header className="mb-10">
          <h1 className="text-site-display text-[var(--ff-fg)]">{page.frontmatter.title}</h1>
          {page.frontmatter.description && (
            <p className="mt-3 text-[15px] leading-[24px] text-[var(--ff-muted)]">
              {page.frontmatter.description}
            </p>
          )}
        </header>

        {/* Compiled MDX Body */}
        <div className="ff-prose">
          <Content components={mdxComponents} />
        </div>

        {/* Prev / Next Footer Navigation with keyboard hints */}
        {(prev || next) && (
          <nav
            aria-label={isZh ? "上下篇导航" : "Pagination"}
            className="mt-16 grid grid-cols-1 gap-3 border-t border-[var(--ff-hairline)] pt-6 sm:grid-cols-2"
          >
            {prev ? (
              <Link
                to={prev.url as never}
                className="group flex flex-col gap-1 rounded-[var(--ff-radius)] p-3 outline-none transition-colors duration-75 hover:bg-[var(--ff-hover)] focus-visible:ring-1 focus-visible:ring-primary"
              >
                <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[var(--ff-subtle)]">
                  <ArrowLeft className="size-3 transition-transform duration-150 group-hover:-translate-x-0.5" />
                  <span>{isZh ? "上一篇" : "Previous"}</span>
                  <kbd className="hidden font-mono text-[10px] opacity-60 sm:inline">{altKey}←</kbd>
                </span>
                <span className="text-[13px] font-medium text-[var(--ff-fg)]">
                  {prev.frontmatter.title}
                </span>
              </Link>
            ) : (
              <div />
            )}

            {next ? (
              <Link
                to={next.url as never}
                className="group flex flex-col items-end gap-1 rounded-[var(--ff-radius)] p-3 text-right outline-none transition-colors duration-75 hover:bg-[var(--ff-hover)] focus-visible:ring-1 focus-visible:ring-primary"
              >
                <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[var(--ff-subtle)]">
                  <kbd className="hidden font-mono text-[10px] opacity-60 sm:inline">{altKey}→</kbd>
                  <span>{isZh ? "下一篇" : "Next"}</span>
                  <ArrowRight className="size-3 transition-transform duration-150 group-hover:translate-x-0.5" />
                </span>
                <span className="text-[13px] font-medium text-[var(--ff-fg)]">
                  {next.frontmatter.title}
                </span>
              </Link>
            ) : (
              <div />
            )}
          </nav>
        )}
      </article>
    </FluidDocsShell>
  );
}
