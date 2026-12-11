import { createElement, lazy, Suspense, type ComponentType } from "react";
import { DemoBox, type DemoBoxProps } from "@/components/demo-box";

const demoModules = import.meta.glob<{ default: ComponentType }>("../demos/**/*.tsx");
const demoSources = import.meta.glob<string>("../demos/**/*.tsx", {
  query: "?raw",
  import: "default",
  eager: true,
});

const lazyDemoCache = new Map<string, ComponentType>();

const CODE_START = "// demo-code-start";
const CODE_END = "// demo-code-end";

function demoPath(src: string) {
  return `../demos/${src}.tsx`;
}

function stripCommonIndent(text: string): string {
  const lines = text.split("\n");
  const indents = lines
    .filter((line) => line.trim().length > 0)
    .map((line) => line.match(/^(\s*)/)?.[1].length ?? 0);
  const minIndent = indents.length > 0 ? Math.min(...indents) : 0;
  return lines
    .map((line) => line.slice(minIndent))
    .join("\n")
    .trim();
}

function unwrapFragment(code: string): string {
  const trimmed = code.trim();
  if (!(trimmed.startsWith("<>") && trimmed.endsWith("</>"))) {
    return trimmed;
  }
  return stripCommonIndent(trimmed.slice(2, -3));
}

function extractDemoCode(source: string): string {
  const startIdx = source.indexOf(CODE_START);
  const endIdx = source.indexOf(CODE_END);

  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    return source.trim();
  }

  const between = source.slice(startIdx + CODE_START.length, endIdx);
  return unwrapFragment(stripCommonIndent(between));
}

function getLazyDemo(path: string, loader: () => Promise<{ default: ComponentType }>) {
  let Comp = lazyDemoCache.get(path);
  if (!Comp) {
    Comp = lazy(loader);
    lazyDemoCache.set(path, Comp);
  }
  return Comp;
}

export function Demo({
  src,
  padding,
  align,
}: {
  src: string;
  /** 预览区内边距，透传给 `DemoBox`，默认保持 `DemoBox` 的取值。 */
  padding?: DemoBoxProps["padding"];
  /** 预览区垂直对齐，透传给 `DemoBox`，默认保持 `DemoBox` 的取值。 */
  align?: DemoBoxProps["align"];
}) {
  const path = demoPath(src);
  const loader = demoModules[path];
  const source = demoSources[path];

  if (!loader || source === undefined) {
    return (
      <div
        role="alert"
        className="not-prose rounded-(--ff-radius-frame) border border-destructive/50 bg-destructive/5 px-4 py-3 text-sm text-destructive"
      >
        Demo not found: <code className="font-mono">{src}</code>
      </div>
    );
  }

  const code = extractDemoCode(source);

  return (
    <DemoBox code={code} padding={padding} align={align}>
      <Suspense fallback={null}>{createElement(getLazyDemo(path, loader))}</Suspense>
    </DemoBox>
  );
}
