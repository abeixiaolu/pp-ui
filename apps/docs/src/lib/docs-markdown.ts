import { API_TYPE_TABLES } from "virtual:palm-api-types";
import { getDocPage, getOrderedPages, type DocLocale, type DocPage } from "@/lib/docs-source";
import type { ApiPropEntry } from "@/mdx/types";

const AUTO_TYPE_TABLE_RE = /<AutoTypeTable\b([\s\S]*?)\/>/g;
const SELF_CLOSING_JSX_RE = /<([A-Z][A-Za-z0-9]*)\b[^>]*\/>/g;
const PAIRED_JSX_OPEN_CLOSE_RE = /<\/?([A-Z][A-Za-z0-9]*)\b[^>]*>/g;

function parseJsxAttr(attrs: string, name: string): string | undefined {
  const match = attrs.match(new RegExp(`${name}=["']([^"']+)["']`));
  return match?.[1];
}

function escapeTableCell(value: string): string {
  return value.replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
}

function resolvePropDescription(entry: ApiPropEntry, lang: DocLocale): string {
  if (lang === "zh") {
    const zhTag = entry.tags.find((t) => t.name === "zh");
    if (zhTag?.text) return zhTag.text;
  }
  return entry.description;
}

function resolvePropDefault(entry: ApiPropEntry): string {
  const defaultTag = entry.tags.find((t) => t.name === "default");
  return defaultTag?.text ? `\`${defaultTag.text}\`` : "—";
}

function renderApiTableMarkdown(relPath: string, name: string, lang: DocLocale): string {
  const key = `${relPath}::${name}`;
  const tables = API_TYPE_TABLES[key];
  if (!tables || tables.length === 0) {
    return lang === "zh"
      ? `_（API 类型表 \`${name}\` 请参阅源码 \`${relPath}\`）_`
      : `_(See \`${name}\` in \`${relPath}\` for full props)_`;
  }

  const sections: string[] = [];
  for (const table of tables) {
    const header =
      lang === "zh"
        ? ["| 属性 | 类型 | 默认值 | 说明 |", "| --- | --- | --- | --- |"]
        : ["| Prop | Type | Default | Description |", "| --- | --- | --- | --- |"];

    const rows = table.entries.map((entry) => {
      const propLabel = entry.required ? `\`${entry.name}\` *` : `\`${entry.name}\``;
      const typeText = `\`${escapeTableCell(entry.simplifiedType || entry.type)}\``;
      const defaultText = escapeTableCell(resolvePropDefault(entry));
      const descText = escapeTableCell(resolvePropDescription(entry, lang) || "—");
      return `| ${propLabel} | ${typeText} | ${defaultText} | ${descText} |`;
    });

    sections.push(`### ${table.name}\n\n${header.join("\n")}\n${rows.join("\n")}`);
  }

  return sections.join("\n\n");
}

function cleanMdxBody(rawMarkdown: string, lang: DocLocale): string {
  let body = rawMarkdown.replace(AUTO_TYPE_TABLE_RE, (_full, attrs: string) => {
    const relPath = parseJsxAttr(attrs, "path");
    const name = parseJsxAttr(attrs, "name");
    if (!relPath || !name) return "";
    return renderApiTableMarkdown(relPath, name, lang);
  });

  body = body.replace(SELF_CLOSING_JSX_RE, (_full, tagName: string) => {
    return lang === "zh"
      ? `_[交互示例：\`${tagName}\`，请在文档站查看实时预览]_`
      : `_[Interactive demo: \`${tagName}\` — open the docs page for live preview]_`;
  });

  body = body.replace(PAIRED_JSX_OPEN_CLOSE_RE, "");

  return body.replace(/\n{3,}/g, "\n\n").trim();
}

function normalizeDocSlug(slug: string): string {
  const cleaned = slug.replace(/^\/+|\/+$/g, "").replace(/\.md$/i, "");
  return cleaned === "index" ? "" : cleaned;
}

function toPascalName(slugSegment: string): string {
  return slugSegment
    .split("-")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
    .join("");
}

export function formatDocMarkdownPath(slug: string, lang: DocLocale = "zh"): string {
  const target = normalizeDocSlug(slug) || "index";
  return lang === "en" ? `/llms/en/${target}.md` : `/llms/${target}.md`;
}

function formatSinglePage(page: DocPage): string {
  const isZh = page.locale === "zh";
  const lines: string[] = [`# ${page.frontmatter.title}`, ""];

  if (page.frontmatter.description) {
    lines.push(`> ${page.frontmatter.description}`, "");
  }

  const mdUrl = formatDocMarkdownPath(page.slug, page.locale);
  lines.push(`- URL: ${page.url}`, `- Markdown: ${mdUrl}`);

  if (page.slug.startsWith("components/")) {
    const componentSlug = page.slug.slice("components/".length);
    const componentName = toPascalName(componentSlug);
    lines.push(
      `- Install: \`pnpm add @palmpay/ui\``,
      `- Import: \`import { ${componentName} } from "@palmpay/ui";\``
    );
  } else if (page.slug === "icons") {
    lines.push(`- Install: \`pnpm add @palmpay/icons\``);
  }

  lines.push("");

  const cleanedBody = cleanMdxBody(page.rawMarkdown, page.locale);
  if (cleanedBody) {
    lines.push(cleanedBody, "");
  } else if (page.rawText) {
    lines.push(page.rawText, "");
  }

  if (page.slug.startsWith("components/")) {
    lines.push(
      isZh
        ? "> 组合原则：优先使用组件内置语义变体与 `<ConfigProvider>`（主题 / 密度 / 语言），不要覆写组件内部 DOM 样式。"
        : "> Composition note: prefer built-in semantic variants and `<ConfigProvider>` (`theme`, `density`, `locale`) instead of overriding internal DOM styles.",
      ""
    );
  }

  return lines.join("\n");
}

export function generateDocPageMarkdown(slug: string, lang: DocLocale = "zh"): string | null {
  const normalized = normalizeDocSlug(slug);
  const page = getDocPage(lang, normalized);
  if (!page) {
    return null;
  }
  return formatSinglePage(page);
}

export function generateLlmsFullTxt(lang: DocLocale = "zh"): string {
  const pages = getOrderedPages(lang);
  const header = [
    "# Palm UI (@palmpay/ui) — Full Documentation",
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
    "## Index",
    "",
    ...pages.map((page) => {
      const mdPath = formatDocMarkdownPath(page.slug, lang);
      return `- [${page.frontmatter.title}](${mdPath})`;
    }),
    "",
    "---",
    "",
  ];

  const body = pages.map((page) => formatSinglePage(page)).join("\n---\n\n");
  return `${header.join("\n")}${body}`;
}
