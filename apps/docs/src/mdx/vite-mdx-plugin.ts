import { compile } from "@mdx-js/mdx";
import matter from "gray-matter";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { createHighlighter, type Highlighter } from "shiki";
import type { Plugin } from "vite-plus";
import type { TocItem } from "./types";

interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

const SUPPORTED_LANGS = [
  "tsx",
  "ts",
  "typescript",
  "jsx",
  "js",
  "javascript",
  "css",
  "html",
  "bash",
  "sh",
  "shell",
  "json",
  "md",
  "mdx",
  "text",
] as const;

let highlighterPromise: Promise<Highlighter> | null = null;

function getShikiHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ["github-light", "github-dark"],
      langs: [...SUPPORTED_LANGS],
    });
  }
  return highlighterPromise;
}

function extractText(node: HastNode): string {
  if (node.type === "text" && typeof node.value === "string") {
    return node.value;
  }
  if (!Array.isArray(node.children)) {
    return "";
  }
  return node.children.map(extractText).join("");
}

function walkHast(
  node: HastNode,
  visitor: (n: HastNode, parent: HastNode | null, index: number) => void,
  parent: HastNode | null = null,
  index = 0
) {
  visitor(node, parent, index);
  if (Array.isArray(node.children)) {
    for (let i = 0; i < node.children.length; i++) {
      walkHast(node.children[i], visitor, node, i);
    }
  }
}

function rehypeCollectToc(toc: TocItem[]) {
  return () => (tree: HastNode) => {
    walkHast(tree, (node) => {
      if (node.type !== "element") return;
      if (node.tagName !== "h2" && node.tagName !== "h3") return;
      const id = typeof node.properties?.id === "string" ? node.properties.id : "";
      const text = extractText(node).trim();
      if (!id || !text) return;
      toc.push({
        id,
        text,
        level: node.tagName === "h3" ? 3 : 2,
      });
    });
  };
}

function resolveLang(codeNode: HastNode): string {
  const className = codeNode.properties?.className;
  const classes = Array.isArray(className)
    ? className.map(String)
    : typeof className === "string"
      ? className.split(/\s+/)
      : [];
  for (const cls of classes) {
    if (cls.startsWith("language-")) {
      const lang = cls.slice("language-".length).toLowerCase();
      if ((SUPPORTED_LANGS as readonly string[]).includes(lang)) {
        return lang;
      }
      return "text";
    }
  }
  return "text";
}

function rehypeShikiHighlight() {
  return () => async (tree: HastNode) => {
    const codeBlocks: Array<{
      preNode: HastNode;
      parent: HastNode;
      index: number;
      lang: string;
      code: string;
    }> = [];

    walkHast(tree, (node, parent, index) => {
      if (
        node.type === "element" &&
        node.tagName === "pre" &&
        parent &&
        Array.isArray(node.children) &&
        node.children.length === 1 &&
        node.children[0]?.type === "element" &&
        node.children[0]?.tagName === "code"
      ) {
        const codeNode = node.children[0];
        const lang = resolveLang(codeNode);
        const code = extractText(codeNode).replace(/\n$/, "");
        codeBlocks.push({ preNode: node, parent, index, lang, code });
      }
    });

    if (codeBlocks.length === 0) return;

    const highlighter = await getShikiHighlighter();

    for (const block of codeBlocks) {
      const hast = highlighter.codeToHast(block.code, {
        lang: block.lang,
        themes: {
          light: "github-light",
          dark: "github-dark",
        },
        defaultColor: false,
      }) as unknown as HastNode;

      const shikiPre = hast.children?.[0];
      if (shikiPre && shikiPre.type === "element" && shikiPre.tagName === "pre") {
        shikiPre.properties = {
          ...shikiPre.properties,
          "data-lang": block.lang,
          "data-code": block.code,
        };
        if (block.parent.children) {
          block.parent.children[block.index] = shikiPre;
        }
      }
    }
  };
}

function stripMarkdownForSearch(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[A-Z][A-Za-z0-9]*[^>]*\/>/g, " ")
    .replace(/<\/?[A-Za-z][^>]*>/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_~>|#-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Custom self-contained MDX Vite plugin for Palm UI Docs.
 * Handles YAML frontmatter, GFM tables, heading slugs, compile-time TOC extraction,
 * compile-time Shiki dual-theme syntax highlighting, and search text extraction.
 */
export function palmMdxPlugin(): Plugin {
  return {
    name: "palm-mdx-engine",
    enforce: "pre",
    async transform(code, id) {
      const cleanId = id.split("?")[0];
      if (!cleanId.endsWith(".mdx")) {
        return null;
      }

      const { data: frontmatter, content } = matter(code);
      const toc: TocItem[] = [];

      const compiled = await compile(content, {
        jsx: false,
        development: false,
        remarkPlugins: [remarkGfm],
        rehypePlugins: [rehypeSlug, rehypeCollectToc(toc), rehypeShikiHighlight()],
      });

      const rawText = stripMarkdownForSearch(content);

      const output = [
        `export const frontmatter = ${JSON.stringify(frontmatter)};`,
        `export const toc = ${JSON.stringify(toc)};`,
        `export const rawText = ${JSON.stringify(rawText)};`,
        `export const rawMarkdown = ${JSON.stringify(content)};`,
        String(compiled.value),
      ].join("\n\n");

      return {
        code: output,
        map: null,
      };
    },
  };
}
