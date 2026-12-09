import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { FluidDocsShell } from "@/components/fluid-docs-shell";
import { copyToClipboard } from "@/lib/clipboard";
import { useDocsSettings } from "@/lib/docs-settings";
import {
  getDocPage,
  getNavGroups,
  getOrderedPages,
  getPrevNextPages,
  type DocLocale,
} from "@/lib/docs-source";
import { buildInstallPrompt, extractComponentNameFromPath } from "@/lib/install-prompt";
import { formatModKey, recordRecentDoc, useIsMac } from "@/lib/platform";
import { useDocTheme } from "@/lib/theme-store";
import { createMdxComponents } from "@/mdx/mdx-components";

export function DocPageView({ locale, slug }: { locale: DocLocale; slug: string }) {
  const navigate = useNavigate();
  const { settings, setSearchOpen, searchOpen, shortcutsOpen, showToast } = useDocsSettings();
  const { themeState } = useDocTheme();
  const isMac = useIsMac();
  const isZh = locale === "zh";

  const [copiedPageUrl, setCopiedPageUrl] = useState<string | null>(null);

  const page = getDocPage(locale, slug);
  const groups = useMemo(() => getNavGroups(locale), [locale]);
  const { prev, next } = useMemo(() => getPrevNextPages(locale, slug), [locale, slug]);
  const mdxComponents = useMemo(() => createMdxComponents(locale), [locale]);

  const categoryLabel = useMemo(() => {
    if (!page) return "";
    for (const g of groups) {
      if (g.items.some((item) => item.url === page.url)) {
        return g.label;
      }
    }
    return isZh ? "文档" : "Docs";
  }, [groups, isZh, page]);

  const componentName = useMemo(
    () => (page ? extractComponentNameFromPath(page.url) : undefined),
    [page]
  );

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
        <div className="relative z-10 mx-auto flex w-full max-w-[580px] flex-1 flex-col items-center justify-center px-6 py-24 text-center">
          <span className="rounded-full border border-[var(--ff-hairline)] bg-[var(--ff-surface-2)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--ff-subtle)] shadow-[var(--ff-shadow-surface-2)]">
            404 · {attemptedPath}
          </span>
          <h1 className="text-site-display mt-3 text-[var(--ff-fg)]">
            {isZh ? "未找到该文档页面" : "Documentation page not found"}
          </h1>
          <p className="mt-2 text-[13.5px] text-[var(--ff-muted)]">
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
              <kbd className="ff-kbd">{formatModKey(isMac, "K")}</kbd>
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
                    className="group flex items-start gap-2.5 rounded-[var(--ff-radius)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-2)] p-3 shadow-[var(--ff-shadow-surface-2)] transition-all duration-150 hover:border-[var(--ff-hairline-strong)] hover:-translate-y-0.5"
                  >
                    <FileText className="mt-0.5 size-3.5 shrink-0 text-[var(--ff-subtle)] group-hover:text-primary" />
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
  const headerCopied = copiedPageUrl === page.url;

  const handleHeaderActionCopy = async () => {
    const payload = componentName
      ? `import { ${componentName} } from "@palmpay/ui";`
      : buildInstallPrompt({ settings, themeState });
    const ok = await copyToClipboard(payload);
    if (!ok) return;
    const targetUrl = page.url;
    setCopiedPageUrl(targetUrl);
    showToast({
      label: componentName
        ? isZh
          ? `已复制 ${componentName} 导入语句`
          : `Copied ${componentName} import`
        : isZh
          ? "已复制 AI 安装提示词"
          : "Copied AI install prompt",
      tone: "success",
      durationMs: 1600,
    });
    window.setTimeout(() => {
      setCopiedPageUrl((prevUrl) => (prevUrl === targetUrl ? null : prevUrl));
    }, 1800);
  };

  return (
    <FluidDocsShell locale={locale} groups={groups} toc={page.toc}>
      <article
        key={page.url}
        data-fluid-doc-article=""
        className="ff-reveal relative z-10 mx-auto w-full max-w-[820px] flex-1 px-6 py-12 sm:px-10 sm:py-16"
      >
        {/* Editorial Page Header */}
        <header className="mb-10 border-b border-[var(--ff-hairline)] pb-7">
          {categoryLabel && (
            <div className="mb-2.5 inline-flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.03em] text-primary">
              <span className="size-1.5 rounded-full bg-primary" />
              <span>{categoryLabel}</span>
            </div>
          )}

          <h1 className="text-site-display text-[var(--ff-fg)]">{page.frontmatter.title}</h1>

          {page.frontmatter.description && (
            <p className="mt-2.5 max-w-[680px] text-[15px] leading-[24px] text-[var(--ff-muted)]">
              {page.frontmatter.description}
            </p>
          )}

          {/* Contextual Developer Action Strip */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleHeaderActionCopy()}
              className="ff-btn ff-btn-tint h-7.5 px-2.5 font-mono text-[11.5px]"
            >
              <span aria-hidden="true" className="ff-btn-bg" />
              <span className="t-icon-swap" data-state={headerCopied ? "b" : "a"}>
                <span className="t-icon" data-icon="a">
                  {componentName ? (
                    <Copy className="size-3 text-[var(--ff-subtle)]" />
                  ) : (
                    <Sparkles className="size-3 text-primary" />
                  )}
                </span>
                <span className="t-icon" data-icon="b">
                  <Check className="size-3 text-primary" />
                </span>
              </span>
              <span className="truncate">
                {componentName
                  ? `import { ${componentName} } from "@palmpay/ui"`
                  : isZh
                    ? "复制 AI 安装提示词"
                    : "Copy AI install prompt"}
              </span>
            </button>

            {componentName ? (
              <span className="inline-flex h-7.5 items-center gap-1.5 rounded-[min(var(--ff-radius),9999px)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)]/80 px-2.5 text-[11.5px] text-[var(--ff-subtle)]">
                <ShieldCheck className="size-3.5 text-success" />
                <span>Base UI · WAI-ARIA</span>
              </span>
            ) : (
              <a
                href="/llms.txt"
                target="_blank"
                rel="noreferrer"
                className="ff-btn ff-btn-ghost h-7.5 px-2.5 font-mono text-[11.5px]"
              >
                <span aria-hidden="true" className="ff-btn-bg" />
                <span>/llms.txt</span>
                <ArrowUpRight className="size-3" />
              </a>
            )}
          </div>
        </header>

        {/* Compiled MDX Body */}
        <div className="ff-prose">
          <Content components={mdxComponents} />
        </div>

        {/* Elevated Prev / Next Footer Navigation Cards */}
        {(prev || next) && (
          <nav
            aria-label={isZh ? "上下篇导航" : "Pagination"}
            className="mt-16 grid grid-cols-1 gap-3 border-t border-[var(--ff-hairline)] pt-8 sm:grid-cols-2"
          >
            {prev ? (
              <Link
                to={prev.url as never}
                className="group flex flex-col justify-between gap-2 rounded-[min(var(--ff-radius),12px)] bg-[var(--ff-surface-2)] p-4 shadow-[var(--ff-shadow-surface-2)] outline-none transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[var(--ff-shadow-card)] focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[var(--ff-subtle)]">
                  <ArrowLeft className="size-3.5 transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:text-primary" />
                  <span>{isZh ? "上一篇" : "Previous"}</span>
                  <kbd className="ff-kbd ml-0.5 hidden sm:inline-flex">{altKey}←</kbd>
                </span>
                <span className="text-[14px] font-semibold text-[var(--ff-fg)] transition-colors group-hover:text-primary">
                  {prev.frontmatter.title}
                </span>
              </Link>
            ) : (
              <div />
            )}

            {next ? (
              <Link
                to={next.url as never}
                className="group flex flex-col items-end justify-between gap-2 rounded-[min(var(--ff-radius),12px)] bg-[var(--ff-surface-2)] p-4 text-right shadow-[var(--ff-shadow-surface-2)] outline-none transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[var(--ff-shadow-card)] focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[var(--ff-subtle)]">
                  <kbd className="ff-kbd mr-0.5 hidden sm:inline-flex">{altKey}→</kbd>
                  <span>{isZh ? "下一篇" : "Next"}</span>
                  <ArrowRight className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary" />
                </span>
                <span className="text-[14px] font-semibold text-[var(--ff-fg)] transition-colors group-hover:text-primary">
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
