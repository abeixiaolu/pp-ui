import { createFileRoute } from "@tanstack/react-router";
import { generateDocPageMarkdown } from "@/lib/docs-markdown";
import type { DocLocale } from "@/lib/docs-source";

function parseSplatTarget(
  splat: string | undefined,
  queryLang: string | null
): { slug: string; lang: DocLocale } | null {
  const trimmed = (splat ?? "").replace(/^\/+|\/+$/g, "");
  if (!trimmed) return null;

  let lang: DocLocale = queryLang === "en" ? "en" : "zh";
  let rel = trimmed;

  if (rel.startsWith("en/")) {
    lang = "en";
    rel = rel.slice(3);
  } else if (rel.startsWith("zh/")) {
    lang = "zh";
    rel = rel.slice(3);
  }

  const slug = rel.replace(/\.md$/i, "");
  return { slug, lang };
}

export const Route = createFileRoute("/llms/$")({
  server: {
    handlers: {
      GET: ({ params, request }) => {
        const url = new URL(request.url);
        const target = parseSplatTarget(params._splat, url.searchParams.get("lang"));
        if (!target) {
          return new Response("Not Found", {
            status: 404,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          });
        }

        const markdown = generateDocPageMarkdown(target.slug, target.lang);
        if (markdown === null) {
          return new Response("Not Found", {
            status: 404,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          });
        }

        return new Response(markdown, {
          headers: {
            "Content-Type": "text/markdown; charset=utf-8",
          },
        });
      },
    },
  },
});
