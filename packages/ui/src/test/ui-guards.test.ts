import { describe, expect, it } from "vite-plus/test";

interface DirentLike {
  name: string;
  isDirectory: () => boolean;
}

interface FsModule {
  readFileSync: (path: string, encoding: "utf8") => string;
  readdirSync: (path: string, options: { withFileTypes: true }) => DirentLike[];
}

interface PathModule {
  join: (...paths: string[]) => string;
  relative: (from: string, to: string) => string;
  resolve: (...paths: string[]) => string;
}

interface NodeGlobal {
  process: {
    cwd: () => string;
    getBuiltinModule: <T>(id: string) => T;
  };
}

const nodeProcess = (globalThis as unknown as NodeGlobal).process;
const { readFileSync, readdirSync } = nodeProcess.getBuiltinModule<FsModule>("node:fs");
const { join, relative, resolve } = nodeProcess.getBuiltinModule<PathModule>("node:path");
const metaDirname = (import.meta as unknown as { dirname?: string }).dirname;
const SRC_DIR = metaDirname ? resolve(metaDirname, "..") : resolve(nodeProcess.cwd(), "src");
const COMPONENTS_DIR = join(SRC_DIR, "components");
const LIB_DIR = join(SRC_DIR, "lib");
const TOKENS_CSS_PATH = join(SRC_DIR, "styles/tokens.css");
const THEME_CSS_PATH = join(SRC_DIR, "styles/theme.css");
const CN_TS_PATH = join(SRC_DIR, "lib/cn.ts");

function walkFiles(dir: string, predicate: (filePath: string) => boolean): string[] {
  return readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) return walkFiles(fullPath, predicate);
      return predicate(fullPath) ? [fullPath] : [];
    })
    .toSorted();
}

function toRelPath(filePath: string): string {
  return relative(SRC_DIR, filePath);
}

function getLines(content: string): string[] {
  const normalized = content.endsWith("\n") ? content.slice(0, -1) : content;
  return normalized.length === 0 ? [] : normalized.split("\n");
}

function findControlCharCode(line: string): number | null {
  for (let i = 0; i < line.length; i += 1) {
    const code = line.charCodeAt(i);
    if (
      code <= 0x08 ||
      code === 0x0b ||
      code === 0x0c ||
      (code >= 0x0e && code <= 0x1f) ||
      code === 0x7f
    ) {
      return code;
    }
  }
  return null;
}

function extractThemeTokens(css: string, prefix: "text" | "radius" | "shadow"): string[] {
  const regex = new RegExp(`--${prefix}-(pp-[^:\\s]+):`, "g");
  const tokens = new Set<string>();
  for (const match of css.matchAll(regex)) {
    const token = match[1];
    if (token && !token.includes("--")) {
      tokens.add(token);
    }
  }
  return [...tokens].toSorted();
}

function extractCnGroupTokens(source: string, key: "text" | "rounded" | "shadow"): string[] {
  const groupRegex = new RegExp(`${key}:\\s*\\[([\\s\\S]*?)\\]`);
  const match = source.match(groupRegex);
  if (!match?.[1]) return [];
  return [...match[1].matchAll(/["']([^"']+)["']/g)].map((m) => m[1]).toSorted();
}

const componentSourceFiles = walkFiles(
  COMPONENTS_DIR,
  (filePath) =>
    /\.(ts|tsx)$/.test(filePath) &&
    !filePath.endsWith(".test.tsx") &&
    !filePath.endsWith(".test.ts")
);

const libSourceFiles = walkFiles(
  LIB_DIR,
  (filePath) =>
    /\.(ts|tsx)$/.test(filePath) &&
    !filePath.endsWith(".test.tsx") &&
    !filePath.endsWith(".test.ts")
);

const componentTsxFiles = walkFiles(
  COMPONENTS_DIR,
  (filePath) => filePath.endsWith(".tsx") && !filePath.endsWith(".test.tsx")
);

const allSourceFiles = walkFiles(SRC_DIR, (filePath) => /\.(ts|tsx)$/.test(filePath));

const FORBIDDEN_V3_SYNTAX = [
  "data-[",
  "has-[",
  "!bg-",
  "!text-",
  "!border-",
  "h-[var(",
  "w-[var(",
  "ring-[color:var(",
  "z-[1]",
] as const;

describe("UI architecture and polish guards", () => {
  it("forbids transition-all in component source files", () => {
    const violations: string[] = [];
    for (const file of componentSourceFiles) {
      const lines = getLines(readFileSync(file, "utf8"));
      lines.forEach((line, index) => {
        if (/\btransition-all\b/.test(line)) {
          violations.push(`${toRelPath(file)}:${index + 1}: ${line.trim()}`);
        }
      });
    }
    expect(violations).toEqual([]);
  });

  it("forbids hardcoded z-40 and z-50 in component source files", () => {
    const violations: string[] = [];
    for (const file of componentSourceFiles) {
      const lines = getLines(readFileSync(file, "utf8"));
      lines.forEach((line, index) => {
        if (/(?:^|["'`\s:])z-(?:40|50)(?=$|["'`\s])/.test(line)) {
          violations.push(`${toRelPath(file)}:${index + 1}: ${line.trim()}`);
        }
      });
    }
    expect(violations).toEqual([]);
  });

  it("enforces ascending CSS z-index token scale in tokens.css", () => {
    const css = readFileSync(TOKENS_CSS_PATH, "utf8");
    const readStep = (name: string): number => {
      const match = css.match(new RegExp(`--pp-z-${name}:\\s*(\\d+)`));
      return match ? Number(match[1]) : Number.NaN;
    };

    const sticky = readStep("sticky");
    const overlay = readStep("overlay");
    const modal = readStep("modal");
    const popover = readStep("popover");
    const tooltip = readStep("tooltip");

    expect(Number.isFinite(sticky)).toBe(true);
    expect(Number.isFinite(overlay)).toBe(true);
    expect(Number.isFinite(modal)).toBe(true);
    expect(Number.isFinite(popover)).toBe(true);
    expect(Number.isFinite(tooltip)).toBe(true);

    expect(sticky).toBeLessThan(overlay);
    expect(overlay).toBeLessThan(modal);
    expect(modal).toBeLessThan(popover);
    expect(popover).toBeLessThan(tooltip);
  });

  it("forbids deprecated Tailwind v3 syntax in component and lib source files", () => {
    const violations: string[] = [];
    for (const file of [...componentSourceFiles, ...libSourceFiles]) {
      const lines = getLines(readFileSync(file, "utf8"));
      lines.forEach((line, index) => {
        for (const pattern of FORBIDDEN_V3_SYNTAX) {
          if (line.includes(pattern)) {
            violations.push(`${toRelPath(file)}:${index + 1} (${pattern}): ${line.trim()}`);
          }
        }
      });
    }
    expect(violations).toEqual([]);
  });

  it("keeps every component tsx file within the 350-line limit", () => {
    const violations: string[] = [];
    for (const file of componentTsxFiles) {
      const lineCount = getLines(readFileSync(file, "utf8")).length;
      if (lineCount > 350) {
        violations.push(`${toRelPath(file)} (${lineCount} lines > 350)`);
      }
    }
    expect(violations).toEqual([]);
  });

  it("keeps theme.css pp tokens synchronized with extendTailwindMerge in cn.ts", () => {
    const themeCss = readFileSync(THEME_CSS_PATH, "utf8");
    const cnSource = readFileSync(resolve(SRC_DIR, "lib/tw-merge-config.ts"), "utf8");

    const textTokens = extractThemeTokens(themeCss, "text");
    const radiusTokens = extractThemeTokens(themeCss, "radius");
    const shadowTokens = extractThemeTokens(themeCss, "shadow");

    const cnTextTokens = extractCnGroupTokens(cnSource, "text");
    const cnRadiusTokens = extractCnGroupTokens(cnSource, "rounded");
    const cnShadowTokens = extractCnGroupTokens(cnSource, "shadow");

    expect(textTokens.length).toBeGreaterThan(0);
    expect(radiusTokens.length).toBeGreaterThan(0);
    expect(shadowTokens.length).toBeGreaterThan(0);

    expect(cnTextTokens).toEqual(expect.arrayContaining(textTokens));
    expect(cnRadiusTokens).toEqual(expect.arrayContaining(radiusTokens));
    expect(cnShadowTokens).toEqual(expect.arrayContaining(shadowTokens));
  });

  it("contains no invisible control characters in src ts/tsx files", () => {
    const violations: string[] = [];
    for (const file of allSourceFiles) {
      const lines = getLines(readFileSync(file, "utf8"));
      lines.forEach((line, index) => {
        const code = findControlCharCode(line);
        if (code !== null) {
          violations.push(
            `${toRelPath(file)}:${index + 1} (0x${code.toString(16).padStart(2, "0")})`
          );
        }
      });
    }
    expect(violations).toEqual([]);
  });

  it("forbids active:scale-* distortion in component source files", () => {
    const violations: string[] = [];
    for (const file of componentSourceFiles) {
      const lines = getLines(readFileSync(file, "utf8"));
      lines.forEach((line, index) => {
        if (/\bactive:scale-/.test(line)) {
          violations.push(`${toRelPath(file)}:${index + 1}: ${line.trim()}`);
        }
      });
    }
    expect(violations).toEqual([]);
  });

  it("defines spring easing and asymmetric enter/exit duration tokens in tokens.css", () => {
    const css = readFileSync(TOKENS_CSS_PATH, "utf8");
    const requiredTokens = [
      "--pp-ease-spring-fast",
      "--pp-ease-spring-moderate",
      "--pp-duration-enter-fast",
      "--pp-duration-enter-normal",
      "--pp-duration-exit-fast",
      "--pp-duration-exit-normal",
    ] as const;

    const missing = requiredTokens.filter((token) => !new RegExp(`${token}:\\s*[^;]+;`).test(css));
    expect(missing).toEqual([]);
  });
});
