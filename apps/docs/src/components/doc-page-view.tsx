import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { FluidDocsShell } from "@/components/fluid-docs-shell";
import { getDocPage, getNavGroups, getPrevNextPages, type DocLocale } from "@/lib/docs-source";
import { createMdxComponents } from "@/mdx/mdx-components";

export function DocPageView({ locale, slug }: { locale: DocLocale; slug: string }) {
  const page = getDocPage(locale, slug);
  const groups = useMemo(() => getNavGroups(locale), [locale]);
  const { prev, next } = useMemo(() => getPrevNextPages(locale, slug), [locale, slug]);
  const mdxComponents = useMemo(() => createMdxComponents(locale), [locale]);

  if (!page) {
    return (
      <FluidDocsShell locale={locale} groups={groups} toc={[]}>
        <div className="mx-auto flex w-full max-w-[780px] flex-1 flex-col items-center justify-center px-6 py-24 text-center">
          <span className="font-mono text-[11px] text-[var(--ff-subtle)]">404</span>
          <h1 className="text-site-display mt-2 text-[var(--ff-fg)]">
            {locale === "zh" ? "未找到该文档页面" : "Documentation page not found"}
          </h1>
          <p className="mt-2 text-[13px] text-[var(--ff-muted)]">
            {locale === "zh"
              ? "请检查路径是否正确，或返回文档首页继续浏览。"
              : "Check the URL or return to the documentation overview."}
          </p>
          <Link to="/$lang/docs" params={{ lang: locale }} className="ff-btn ff-btn-tint mt-6">
            <span aria-hidden="true" className="ff-btn-bg" />
            <span>{locale === "zh" ? "返回文档首页" : "Back to Docs"}</span>
          </Link>
        </div>
      </FluidDocsShell>
    );
  }

  const Content = page.Component;

  return (
    <FluidDocsShell locale={locale} groups={groups} toc={page.toc}>
      <article
        data-fluid-doc-article=""
        className="mx-auto w-full max-w-[780px] flex-1 px-6 py-10 sm:px-10 sm:py-12"
      >
        {/* Editorial Page Header */}
        <header className="mb-8 border-b border-[var(--ff-hairline)] pb-6">
          <div className="mb-2 flex items-center gap-1.5 font-mono text-[11px] text-[var(--ff-subtle)]">
            <span>{locale === "zh" ? "文档" : "Docs"}</span>
            {slug && (
              <>
                <span aria-hidden="true">/</span>
                <span className="text-[var(--ff-muted)]">{slug}</span>
              </>
            )}
          </div>
          <h1 className="text-site-display text-[var(--ff-fg)]">{page.frontmatter.title}</h1>
          {page.frontmatter.description && (
            <p className="mt-2.5 text-[14px] leading-[22px] text-[var(--ff-muted)]">
              {page.frontmatter.description}
            </p>
          )}
        </header>

        {/* Compiled MDX Body */}
        <div className="ff-prose">
          <Content components={mdxComponents} />
        </div>

        {/* Prev / Next Footer Navigation */}
        {(prev || next) && (
          <nav
            aria-label={locale === "zh" ? "上下篇导航" : "Pagination"}
            className="mt-14 grid grid-cols-1 gap-3 border-t border-[var(--ff-hairline)] pt-6 sm:grid-cols-2"
          >
            {prev ? (
              <Link
                to={prev.url as never}
                className="group flex flex-col gap-1 rounded-[var(--ff-radius)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] p-3.5 transition-colors duration-75 hover:border-[var(--ff-hairline-strong)] hover:bg-[var(--ff-hover)]"
              >
                <span className="inline-flex items-center gap-1 text-[11px] text-[var(--ff-subtle)]">
                  <ArrowLeft className="size-3" />
                  <span>{locale === "zh" ? "上一篇" : "Previous"}</span>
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
                className="group flex flex-col items-end gap-1 rounded-[var(--ff-radius)] border border-[var(--ff-hairline)] bg-[var(--ff-surface-1)] p-3.5 text-right transition-colors duration-75 hover:border-[var(--ff-hairline-strong)] hover:bg-[var(--ff-hover)]"
              >
                <span className="inline-flex items-center gap-1 text-[11px] text-[var(--ff-subtle)]">
                  <span>{locale === "zh" ? "下一篇" : "Next"}</span>
                  <ArrowRight className="size-3" />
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
