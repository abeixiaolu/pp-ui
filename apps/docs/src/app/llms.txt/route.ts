import { source } from "@/lib/source";

export const revalidate = false;

export function GET() {
  const zhPages = source.getPages("zh");
  const enPages = source.getPages("en");

  const lines: string[] = [
    "# PalmPay UI (@palmpay/ui)",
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
    "## Docs (中文)",
    "",
    ...zhPages.map((page) => {
      const desc = page.data.description ? `: ${page.data.description}` : "";
      return `- [${page.data.title}](${page.url})${desc}`;
    }),
    "",
    "## Docs (English)",
    "",
    ...enPages.map((page) => {
      const desc = page.data.description ? `: ${page.data.description}` : "";
      return `- [${page.data.title}](${page.url})${desc}`;
    }),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
