import { createHighlighterCore, type HighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

let clientHighlighterPromise: Promise<HighlighterCore> | null = null;

function getClientHighlighter(): Promise<HighlighterCore> {
  if (!clientHighlighterPromise) {
    clientHighlighterPromise = createHighlighterCore({
      themes: [import("shiki/themes/github-light.mjs"), import("shiki/themes/github-dark.mjs")],
      langs: [
        import("shiki/langs/tsx.mjs"),
        import("shiki/langs/typescript.mjs"),
        import("shiki/langs/css.mjs"),
        import("shiki/langs/bash.mjs"),
        import("shiki/langs/html.mjs"),
        import("shiki/langs/json.mjs"),
      ],
      engine: createJavaScriptRegexEngine(),
    });
  }
  return clientHighlighterPromise;
}

const LANG_ALIAS: Record<string, string> = {
  tsx: "tsx",
  jsx: "tsx",
  ts: "typescript",
  typescript: "typescript",
  js: "typescript",
  javascript: "typescript",
  css: "css",
  bash: "bash",
  sh: "bash",
  shell: "bash",
  html: "html",
  json: "json",
};

export async function highlightCodeToHtml(code: string, lang = "tsx"): Promise<string> {
  const highlighter = await getClientHighlighter();
  const normalized = LANG_ALIAS[lang.toLowerCase()] ?? "tsx";

  return highlighter.codeToHtml(code, {
    lang: normalized,
    themes: {
      light: "github-light",
      dark: "github-dark",
    },
    defaultColor: false,
  });
}
