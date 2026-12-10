import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Button, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@palmpay/ui";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, CopyIcon, FileTextIcon, SearchIcon } from "@palmpay/icons";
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
import { recordRecentDoc, useIsMac } from "@/lib/platform";
import { useDocTheme } from "@/lib/theme-store";
import { createMdxComponents } from "@/mdx/mdx-components";

const FONT_BOLD = "'wght' 700, 'opsz' 25";
const FONT_SEMIBOLD = "'wght' 550, 'opsz' 18";

export function DocPageView({ locale, slug }: { locale: DocLocale; slug: string }) {
  const navigate = useNavigate();
  const { settings, setSearchOpen, searchOpen, shortcutsOpen, showToast } = useDocsSettings();
  const { themeState } = useDocTheme();
  const isMac = useIsMac();
  const isZh = locale === "zh";

  const [copiedInstall, setCopiedInstall] = useState(false);

  const page = getDocPage(locale, slug);
  const groups = useMemo(() => getNavGroups(locale), [locale]);
  const { prev, next } = useMemo(() => getPrevNextPages(locale, slug), [locale, slug]);
  const mdxComponents = useMemo(() => createMdxComponents(locale), [locale]);

  const componentName = useMemo(
    () => (page ? extractComponentNameFromPath(page.url) : undefined),
    [page]
  );

  const iconSize = "md" as const;

  useEffect(() => {
    if (!page) return;
    recordRecentDoc({
      url: page.url,
      title: page.frontmatter.title,
      locale,
    });
  }, [locale, page]);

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
      <FluidDocsShell locale={locale} groups={groups}>
        <div className="relative z-10 mx-auto flex w-full max-w-[680px] flex-1 flex-col items-center justify-center px-6 py-24 text-center">
          <span className="text-site-micro text-(--ff-subtle)">404 · {attemptedPath}</span>
          <h1
            className="text-site-display mt-3 leading-none text-(--ff-fg)"
            style={{ fontVariationSettings: FONT_BOLD }}
          >
            {isZh ? "未找到该文档页面" : "Documentation page not found"}
          </h1>
          <p className="text-site-body mt-2 text-(--ff-muted)">
            {isZh
              ? "该路径可能已移动或拼写有误。你可以直接跳转下方推荐页面，或按下快捷键搜索。"
              : "This path may have moved or been mistyped. Jump to a suggested page below or open search."}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            <Button
              variant="default"
              nativeButton={false}
              render={<Link to="/$lang/docs" params={{ lang: locale }} />}
            >
              {isZh ? "返回文档首页" : "Back to Docs"}
            </Button>
            <Button
              variant="secondary"
              onClick={() => setSearchOpen(true)}
            >
              <SearchIcon className="size-3.5" />
              {isZh ? "搜索文档" : "Search docs"}
            </Button>
          </div>

          {suggestedPages.length > 0 && (
            <div className="mt-8 w-full text-left">
              <div className="text-site-caption mb-2 text-(--ff-subtle)">
                {isZh ? "你可能在找" : "Suggested pages"}
              </div>
              <div className="flex flex-col gap-0.5">
                {suggestedPages.map((item) => (
                  <Link
                    key={item.url}
                    to={item.url as never}
                    className="group flex items-center gap-2 rounded-[min(var(--ff-radius),8px)] px-2 py-1.5 transition-colors hover:bg-(--ff-hover)"
                  >
                    <FileTextIcon className="size-3.5 shrink-0 text-(--ff-subtle)" />
                    <span className="text-site-body text-(--ff-fg)">{item.frontmatter.title}</span>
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

  const handleCopyInstall = async () => {
    const prompt = buildInstallPrompt({
      settings,
      themeState,
      componentName,
    });
    const ok = await copyToClipboard(prompt);
    if (!ok) return;
    setCopiedInstall(true);
    showToast({
      label: isZh ? "已复制安装提示词" : "Copied install prompt",
      tone: "success",
      durationMs: 1600,
    });
    window.setTimeout(() => setCopiedInstall(false), 1800);
  };

  return (
    <FluidDocsShell locale={locale} groups={groups}>
      <article
        key={page.url}
        data-fluid-doc-article=""
        className="relative z-10 mx-auto w-full max-w-[680px] flex-1 py-20 sm:py-28 lg:mt-0 mt-12"
      >
        <div className="flex flex-col gap-8 px-6">
          <div>
            <div className="flex items-center justify-between gap-4">
              <h1
                className="text-site-display leading-none text-(--ff-fg)"
                style={{ fontVariationSettings: FONT_BOLD }}
              >
                {page.frontmatter.title}
              </h1>
              <TooltipProvider>
                <div className="-my-2 flex shrink-0 items-center gap-1">
                  {prev ? (
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <Button
                            variant="ghost"
                            size={iconSize}
                            nativeButton={false}
                            render={
                              <Link
                                to={prev.url as never}
                                aria-label={
                                  isZh
                                    ? `上一篇：${prev.frontmatter.title}`
                                    : `Previous: ${prev.frontmatter.title}`
                                }
                              />
                            }
                          />
                        }
                      >
                        <ArrowLeftIcon />
                      </TooltipTrigger>
                      <TooltipContent>
                        {prev.frontmatter.title} ({isMac ? "⌥←" : "Alt+←"})
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    <Button
                      variant="ghost"
                      size={iconSize}
                      disabled
                      aria-label={isZh ? "没有上一篇" : "No previous page"}
                    >
                      <ArrowLeftIcon />
                    </Button>
                  )}
                  {next ? (
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <Button
                            variant="ghost"
                            size={iconSize}
                            nativeButton={false}
                            render={
                              <Link
                                to={next.url as never}
                                aria-label={
                                  isZh
                                    ? `下一篇：${next.frontmatter.title}`
                                    : `Next: ${next.frontmatter.title}`
                                }
                              />
                            }
                          />
                        }
                      >
                        <ArrowRightIcon />
                      </TooltipTrigger>
                      <TooltipContent>
                        {next.frontmatter.title} ({isMac ? "⌥→" : "Alt+→"})
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    <Button
                      variant="ghost"
                      size={iconSize}
                      disabled
                      aria-label={isZh ? "没有下一篇" : "No next page"}
                    >
                      <ArrowRightIcon />
                    </Button>
                  )}
                </div>
              </TooltipProvider>
            </div>
            {page.frontmatter.description && (
              <p className="text-site-body mt-2 text-(--ff-muted)">
                {page.frontmatter.description}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 flex-col gap-2">
              <h2
                className="text-site-title leading-none text-(--ff-fg)"
                style={{ fontVariationSettings: FONT_SEMIBOLD }}
              >
                Installation
              </h2>
              <p className="text-site-body text-(--ff-muted)">
                {componentName
                  ? isZh
                    ? `一条提示词：安装、用法与 ${componentName} 相关说明。`
                    : `One prompt for your coding agent: install, usage, and ${componentName}.`
                  : isZh
                    ? "一条提示词：安装命令、用法与当前主题配置。"
                    : "One prompt for your coding agent: install command, usage, settings."}
              </p>
            </div>
            <Button
              variant="default"
              className="w-fit shrink-0"
              onClick={() => void handleCopyInstall()}
            >
              <span
                className="t-icon-swap"
                data-icon="inline-start"
                data-state={copiedInstall ? "b" : "a"}
              >
                <span className="t-icon" data-icon="a" aria-hidden={copiedInstall || undefined}>
                  <CopyIcon className="size-3.5" />
                </span>
                <span className="t-icon" data-icon="b" aria-hidden={!copiedInstall || undefined}>
                  <CheckIcon className="size-3.5" />
                </span>
              </span>
              {isZh ? "复制提示词" : "Copy prompt"}
            </Button>
          </div>

          <div className="ff-prose">
            <Content components={mdxComponents} />
          </div>
        </div>
      </article>
    </FluidDocsShell>
  );
}
