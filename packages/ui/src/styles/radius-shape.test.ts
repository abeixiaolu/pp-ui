import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";

/*
 * 样式契约：三档 shape 必须覆盖组件实际消费的 --radius-* 变量，
 * 且 rounded-* 工具类不能把值内联死，否则运行时切换不会生效。
 */
const tokensCss = readFileSync(resolve(process.cwd(), "src/styles/tokens.css"), "utf8");
const themeCss = readFileSync(resolve(process.cwd(), "src/styles/theme.css"), "utf8");

const RADIUS_VARS = [
  "--radius",
  "--radius-sm",
  "--radius-md",
  "--radius-lg",
  "--radius-xl",
  "--radius-2xl",
  "--radius-3xl",
  "--radius-4xl",
] as const;

type RadiusVar = (typeof RADIUS_VARS)[number];

function readDeclarations(css: string, selector: string): Map<string, string> {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = css.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`));

  if (!match) {
    throw new Error(`Missing selector: ${selector}`);
  }

  const declarations = new Map<string, string>();

  for (const chunk of match[1].split(";")) {
    const [rawName, rawValue] = chunk.split(":");
    if (!rawName || rawValue === undefined) {
      continue;
    }
    const name = rawName.trim();
    if (name.startsWith("--")) {
      declarations.set(name, rawValue.trim());
    }
  }

  return declarations;
}

function toPx(value: string): number {
  const numeric = Number.parseFloat(value);
  if (Number.isNaN(numeric)) {
    throw new Error(`Unsupported radius value: ${value}`);
  }
  return value.includes("rem") ? numeric * 16 : numeric;
}

function shapeValues(shape: string): Record<RadiusVar, string> {
  const declarations = readDeclarations(tokensCss, `[data-pp-shape="${shape}"]`);
  const entries = RADIUS_VARS.map((name) => {
    const value = declarations.get(name);
    if (value === undefined) {
      throw new Error(`[data-pp-shape="${shape}"] does not declare ${name}`);
    }
    return [name, value] as const;
  });
  return Object.fromEntries(entries) as Record<RadiusVar, string>;
}

describe("radius shape contract", () => {
  it.each(["sharp", "default", "pill"])(
    "declares every component radius variable for %s",
    (shape) => {
      const values = shapeValues(shape);
      expect(Object.keys(values)).toHaveLength(RADIUS_VARS.length);
    }
  );

  it("sharp zeroes every radius", () => {
    for (const value of Object.values(shapeValues("sharp"))) {
      expect(toPx(value)).toBe(0);
    }
  });

  it("default keeps the current component radii", () => {
    const defaults = shapeValues("default");
    expect(Object.fromEntries(Object.entries(defaults).map(([k, v]) => [k, toPx(v)]))).toEqual({
      "--radius": 10,
      "--radius-sm": 6,
      "--radius-md": 8,
      "--radius-lg": 10,
      "--radius-xl": 14,
      "--radius-2xl": 18,
      "--radius-3xl": 22,
      "--radius-4xl": 26,
    });
  });

  it("pill grows the scale monotonically", () => {
    const pill = shapeValues("pill");
    const scale = [
      "--radius-sm",
      "--radius-md",
      "--radius-lg",
      "--radius-xl",
      "--radius-2xl",
      "--radius-3xl",
      "--radius-4xl",
    ] as const;
    const values = scale.map((name) => toPx(pill[name]));

    values.slice(1).forEach((value, index) => {
      expect(value).toBeGreaterThan(values[index]);
    });
  });

  it("binds rounded-* utilities to the overridable variables instead of inlining values", () => {
    const themeBlock = themeCss.match(/@theme(?:\s+static)?\s*\{([\s\S]*?)\n\}/);
    const inlineBlock = themeCss.match(/@theme\s+inline\s*\{([\s\S]*?)\n\}/);

    expect(themeBlock?.[1]).toBeDefined();
    expect(inlineBlock?.[1]).toBeDefined();

    for (const radiusVar of RADIUS_VARS.filter((name) => name !== "--radius")) {
      expect(themeBlock?.[1]).toContain(`${radiusVar}:`);
      expect(inlineBlock?.[1]).not.toContain(`${radiusVar}:`);
    }
  });
});
