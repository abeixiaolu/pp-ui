import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type * as PageTree from "fumadocs-core/page-tree";
import defaultMdxComponents from "fumadocs-ui/mdx";
import { ApiTable, type ApiTableProps } from "@/components/api-table";
import { DemoBox } from "@/components/demo-box";
import * as docDemos from "@/components/demos";
import { source } from "@/lib/source";

interface FlatPageLink {
  title: string;
  url: string;
}

function nodeNameToString(name: ReactNode): string {
  if (typeof name === "string") return name;
  if (typeof name === "number") return String(name);
  return "";
}

function flattenTree(nodes: PageTree.Node[]): FlatPageLink[] {
  const result: FlatPageLink[] = [];
  for (const node of nodes) {
    if (node.type === "page") {
      result.push({ title: nodeNameToString(node.name), url: node.url });
    } else if (node.type === "folder") {
      if (node.index) {
        result.push({ title: nodeNameToString(node.index.name), url: node.index.url });
      }
      result.push(...flattenTree(node.children));
    }
  }
  return result;
}

function FluidArrowIcon({ flipped }: { flipped?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeLinecap="butt"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={flipped ? "size-4 rotate-180" : "size-4"}
    >
      <path d="M3.25 12L20 12M13.47 5.47L20 12L13.47 18.53" />
    </svg>
  );
}

function ZhApiTable(props: Omit<ApiTableProps, "lang">) {
  return <ApiTable {...props} lang="zh" />;
}

function EnApiTable(props: Omit<ApiTableProps, "lang">) {
  return <ApiTable {...props} lang="en" />;
}

export default async function Page({
  params,
}: {
  params: Promise<{ lang: string; slug?: string[] }>;
}) {
  const { lang, slug } = await params;
  const locale = lang === "en" ? "en" : "zh";
  const page = source.getPage(slug, locale);
  if (!page) notFound();

  const MDX = page.data.body;
  const LocalizedApiTable = locale === "en" ? EnApiTable : ZhApiTable;

  const flatPages = flattenTree(source.getPageTree(locale).children);
  const currentIdx = flatPages.findIndex((item) => item.url === page.url);
  const prevPage: FlatPageLink | null =
    currentIdx > 0
      ? flatPages[currentIdx - 1]
      : { title: locale === "en" ? "Home" : "首页", url: `/${locale}` };
  const nextPage: FlatPageLink | null =
    currentIdx >= 0 && currentIdx < flatPages.length - 1 ? flatPages[currentIdx + 1] : null;

  return (
    <div className="mx-auto w-full max-w-[680px] flex-1 px-6 py-14 sm:py-24">
      <div className="flex flex-col gap-8">
        {/* Fluid Functionalism Page Header: 28px Display H1 + Top-Right Prev/Next Arrows */}
        <header className="ff-reveal flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-site-display leading-none text-[var(--ff-fg)]">
              {page.data.title}
            </h1>
            {page.data.description && (
              <p className="text-site-body mt-2.5 text-[var(--ff-muted)]">
                {page.data.description}
              </p>
            )}
          </div>

          <div className="-my-1 flex shrink-0 items-center gap-1">
            {prevPage ? (
              <Link
                href={prevPage.url}
                aria-label={`${locale === "en" ? "Previous" : "上一页"}: ${prevPage.title}`}
                title={prevPage.title}
                className="ff-btn ff-btn-ghost size-9 p-0"
              >
                <span aria-hidden="true" className="ff-btn-bg" />
                <FluidArrowIcon flipped />
              </Link>
            ) : (
              <button
                type="button"
                disabled
                aria-label={locale === "en" ? "No previous page" : "没有上一页"}
                className="ff-btn ff-btn-ghost size-9 p-0"
              >
                <span aria-hidden="true" className="ff-btn-bg" />
                <FluidArrowIcon flipped />
              </button>
            )}

            {nextPage ? (
              <Link
                href={nextPage.url}
                aria-label={`${locale === "en" ? "Next" : "下一页"}: ${nextPage.title}`}
                title={nextPage.title}
                className="ff-btn ff-btn-ghost size-9 p-0"
              >
                <span aria-hidden="true" className="ff-btn-bg" />
                <FluidArrowIcon />
              </Link>
            ) : (
              <button
                type="button"
                disabled
                aria-label={locale === "en" ? "No next page" : "没有下一页"}
                className="ff-btn ff-btn-ghost size-9 p-0"
              >
                <span aria-hidden="true" className="ff-btn-bg" />
                <FluidArrowIcon />
              </button>
            )}
          </div>
        </header>

        {/* Surgical 13px/20px Fluid Prose Body */}
        <article
          data-fluid-doc-article
          className="ff-prose ff-reveal min-w-0"
          style={{ animationDelay: "55ms" }}
        >
          <MDX
            components={{
              ...defaultMdxComponents,
              DemoBox,
              ...docDemos,
              ApiTable: LocalizedApiTable,
              AutoTypeTable: LocalizedApiTable,
            }}
          />
        </article>

        {/* Whisper-quiet Editorial Footer Nav */}
        <footer className="mt-6 flex items-center justify-between gap-4 border-t border-[var(--ff-hairline)] pt-6 text-[12px]">
          {prevPage ? (
            <Link
              href={prevPage.url}
              className="group inline-flex items-center gap-2 text-[var(--ff-muted)] transition-colors duration-75 hover:text-[var(--ff-fg)]"
            >
              <span className="transition-transform duration-150 group-hover:-translate-x-0.5">
                ←
              </span>
              <span>{prevPage.title}</span>
            </Link>
          ) : (
            <span />
          )}

          {nextPage ? (
            <Link
              href={nextPage.url}
              className="group inline-flex items-center gap-2 text-[var(--ff-muted)] transition-colors duration-75 hover:text-[var(--ff-fg)]"
            >
              <span>{nextPage.title}</span>
              <span className="transition-transform duration-150 group-hover:translate-x-0.5">
                →
              </span>
            </Link>
          ) : (
            <span />
          )}
        </footer>
      </div>
    </div>
  );
}

export async function generateStaticParams() {
  return source.generateParams("slug", "lang");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug?: string[] }>;
}) {
  const { lang, slug } = await params;
  const page = source.getPage(slug, lang);
  if (!page) notFound();

  return {
    title: `${page.data.title} — Palm UI`,
    description: page.data.description,
  };
}
