import type { ComponentType } from "react";
import type { CompiledMdxModule, DocFrontmatter, MdxComponentProps, TocItem } from "@/mdx/types";

export type DocLocale = "zh" | "en";

export interface DocPage {
  locale: DocLocale;
  slug: string;
  url: string;
  frontmatter: DocFrontmatter;
  toc: TocItem[];
  rawText: string;
  rawMarkdown: string;
  Component: ComponentType<MdxComponentProps>;
}

export interface NavItem {
  title: string;
  url: string;
  slug: string;
  /** 侧栏角标文案，例如 New */
  badge?: string;
}

/** 有实质文档（Demo / AutoTypeTable），而非仅 ComponentPlayground 占位 */
function hasDocumentedContent(page: DocPage): boolean {
  const source = page.rawMarkdown || page.rawText || "";
  return source.includes("<Demo ") || source.includes("<AutoTypeTable");
}

function resolveNavBadge(page: DocPage): string | undefined {
  const fromFrontmatter = page.frontmatter.badge;
  if (typeof fromFrontmatter === "string" && fromFrontmatter.trim()) {
    return fromFrontmatter.trim();
  }
  if (page.slug.startsWith("components/") && hasDocumentedContent(page)) {
    return "New";
  }
  return undefined;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

interface MetaJson {
  title?: string;
  pages?: string[];
}

const mdxModules = import.meta.glob<CompiledMdxModule>("../../content/docs/**/*.mdx", {
  eager: true,
});

const metaModules = import.meta.glob<MetaJson>("../../content/docs/**/meta*.json", {
  eager: true,
  import: "default",
});

function parseMdxPath(filePath: string): { locale: DocLocale; slug: string } | null {
  const match = filePath.match(/content\/docs\/(.+)\.mdx$/);
  if (!match) return null;
  let rel = match[1];
  let locale: DocLocale = "zh";
  if (rel.endsWith(".en")) {
    locale = "en";
    rel = rel.slice(0, -3);
  }
  const slug = rel === "index" ? "" : rel.replace(/\/index$/, "");
  return { locale, slug };
}

function buildUrl(locale: DocLocale, slug: string): string {
  return slug ? `/${locale}/docs/${slug}` : `/${locale}/docs`;
}

const pageMap: Record<DocLocale, Map<string, DocPage>> = {
  zh: new Map(),
  en: new Map(),
};

for (const [filePath, mod] of Object.entries(mdxModules)) {
  const parsed = parseMdxPath(filePath);
  if (!parsed) continue;
  const page: DocPage = {
    locale: parsed.locale,
    slug: parsed.slug,
    url: buildUrl(parsed.locale, parsed.slug),
    frontmatter: mod.frontmatter ?? { title: parsed.slug || "Docs" },
    toc: mod.toc ?? [],
    rawText: mod.rawText ?? "",
    rawMarkdown: mod.rawMarkdown ?? "",
    Component: mod.default,
  };
  pageMap[parsed.locale].set(parsed.slug, page);
}

function getMeta(folder: string, locale: DocLocale): MetaJson | undefined {
  const suffix = locale === "en" ? "meta.en.json" : "meta.json";
  const prefix = folder ? `../../content/docs/${folder}/${suffix}` : `../../content/docs/${suffix}`;
  return (
    metaModules[prefix] ??
    (locale === "en" ? metaModules[prefix.replace("meta.en.json", "meta.json")] : undefined)
  );
}

export function getNavGroups(locale: DocLocale): NavGroup[] {
  const rootMeta = getMeta("", locale);
  const rootPages = rootMeta?.pages ?? ["index", "getting-started", "tokens", "components"];
  const pages = pageMap[locale];

  const groups: NavGroup[] = [];
  const rootItems: NavItem[] = [];

  for (const entry of rootPages) {
    const slug = entry === "index" ? "" : entry;
    const directPage = pages.get(slug);
    if (directPage) {
      rootItems.push({
        title: directPage.frontmatter.title,
        url: directPage.url,
        slug: directPage.slug,
        badge: resolveNavBadge(directPage),
      });
      continue;
    }

    const folderMeta = getMeta(entry, locale);
    if (folderMeta?.pages?.length) {
      if (rootItems.length > 0) {
        groups.push({
          label: locale === "zh" ? "开始" : "Overview",
          items: [...rootItems],
        });
        rootItems.length = 0;
      }

      const folderItems: NavItem[] = [];
      for (const child of folderMeta.pages) {
        const childSlug = `${entry}/${child}`;
        const childPage = pages.get(childSlug);
        if (childPage) {
          folderItems.push({
            title: childPage.frontmatter.title,
            url: childPage.url,
            slug: childPage.slug,
            badge: resolveNavBadge(childPage),
          });
        }
      }

      if (folderItems.length > 0) {
        groups.push({
          label: folderMeta.title ?? entry,
          items: folderItems,
        });
      }
    }
  }

  if (rootItems.length > 0) {
    groups.push({
      label: locale === "zh" ? "文档" : "Documentation",
      items: rootItems,
    });
  }

  return groups;
}

export function getOrderedPages(locale: DocLocale): DocPage[] {
  const groups = getNavGroups(locale);
  const pages = pageMap[locale];
  const ordered: DocPage[] = [];
  const seen = new Set<string>();

  for (const group of groups) {
    for (const item of group.items) {
      const page = pages.get(item.slug);
      if (page && !seen.has(page.slug)) {
        ordered.push(page);
        seen.add(page.slug);
      }
    }
  }

  for (const page of pages.values()) {
    if (!seen.has(page.slug)) {
      ordered.push(page);
    }
  }

  return ordered;
}

export function getDocPage(locale: DocLocale, slug: string): DocPage | undefined {
  const normalized = slug.replace(/^\/+|\/+$/g, "");
  return pageMap[locale].get(normalized);
}

export function getPrevNextPages(
  locale: DocLocale,
  slug: string
): { prev?: DocPage; next?: DocPage } {
  const ordered = getOrderedPages(locale);
  const normalized = slug.replace(/^\/+|\/+$/g, "");
  const index = ordered.findIndex((p) => p.slug === normalized);
  if (index === -1) return {};
  return {
    prev: index > 0 ? ordered[index - 1] : undefined,
    next: index < ordered.length - 1 ? ordered[index + 1] : undefined,
  };
}

export interface SearchHit {
  url: string;
  title: string;
  description: string;
  section?: string;
  locale: DocLocale;
}

export function searchDocs(query: string, locale: DocLocale): SearchHit[] {
  const q = query.trim().toLowerCase();
  const pages = getOrderedPages(locale);

  if (!q) {
    return pages.map((p) => ({
      url: p.url,
      title: p.frontmatter.title,
      description: p.frontmatter.description ?? "",
      locale: p.locale,
    }));
  }

  const hits: Array<{ score: number; hit: SearchHit }> = [];

  for (const page of pages) {
    const title = page.frontmatter.title.toLowerCase();
    const desc = (page.frontmatter.description ?? "").toLowerCase();
    const body = page.rawText.toLowerCase();

    if (title.includes(q)) {
      hits.push({
        score: title.startsWith(q) ? 100 : 80,
        hit: {
          url: page.url,
          title: page.frontmatter.title,
          description: page.frontmatter.description ?? "",
          locale: page.locale,
        },
      });
    } else if (desc.includes(q) || body.includes(q)) {
      hits.push({
        score: desc.includes(q) ? 60 : 40,
        hit: {
          url: page.url,
          title: page.frontmatter.title,
          description: page.frontmatter.description ?? "",
          locale: page.locale,
        },
      });
    }

    for (const heading of page.toc) {
      if (heading.text.toLowerCase().includes(q)) {
        hits.push({
          score: 70,
          hit: {
            url: `${page.url}#${heading.id}`,
            title: heading.text,
            description: page.frontmatter.title,
            section: page.frontmatter.title,
            locale: page.locale,
          },
        });
      }
    }
  }

  hits.sort((a, b) => b.score - a.score);
  return hits.slice(0, 12).map((item) => item.hit);
}

function buildMarkdownUrl(locale: DocLocale, slug: string): string {
  const target = slug || "index";
  return locale === "en" ? `/llms/en/${target}.md` : `/llms/${target}.md`;
}

export function generateLlmsTxt(): string {
  const zhPages = getOrderedPages("zh");
  const enPages = getOrderedPages("en");

  const lines: string[] = [
    "# Palm UI (@palmpay/ui)",
    "",
    "> Lightweight React UI component library built on Base UI and Tailwind CSS v4 with built-in light/dark semantic tokens.",
    "",
    "## Quick Setup",
    "",
    "```bash",
    "pnpm add @palmpay/ui",
    "```",
    "",
    "```css",
    '@import "tailwindcss";',
    '@import "@palmpay/ui/tokens.css";',
    "```",
    "",
    "## Machine-Readable Markdown",
    "",
    "- [Full Docs (中文)](/llms-full.txt): All documentation pages concatenated as plain Markdown.",
    "- [Full Docs (English)](/llms-full.txt?lang=en): All English documentation pages concatenated as plain Markdown.",
    "- Single-page Markdown pattern: `/llms/<slug>.md` (中文) or `/llms/en/<slug>.md` (English), e.g. `/llms/components/button.md`.",
    "",
    "## Docs (中文)",
    "",
    ...zhPages.map((page) => {
      const desc = page.frontmatter.description ? `: ${page.frontmatter.description}` : "";
      const mdUrl = buildMarkdownUrl("zh", page.slug);
      return `- [${page.frontmatter.title}](${page.url}) ([Markdown](${mdUrl}))${desc}`;
    }),
    "",
    "## Docs (English)",
    "",
    ...enPages.map((page) => {
      const desc = page.frontmatter.description ? `: ${page.frontmatter.description}` : "";
      const mdUrl = buildMarkdownUrl("en", page.slug);
      return `- [${page.frontmatter.title}](${page.url}) ([Markdown](${mdUrl}))${desc}`;
    }),
    "",
  ];

  return lines.join("\n");
}
