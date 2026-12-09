import { createFileRoute } from "@tanstack/react-router";
import { generateLlmsFullTxt } from "@/lib/docs-markdown";
import type { DocLocale } from "@/lib/docs-source";

export const Route = createFileRoute("/llms-full.txt")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const url = new URL(request.url);
        const lang: DocLocale = url.searchParams.get("lang") === "en" ? "en" : "zh";
        return new Response(generateLlmsFullTxt(lang), {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
          },
        });
      },
    },
  },
});
