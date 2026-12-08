import { createFileRoute } from "@tanstack/react-router";
import { generateLlmsTxt } from "@/lib/docs-source";

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(generateLlmsTxt(), {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
          },
        }),
    },
  },
});
