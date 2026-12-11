import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(currentDir, "..");
const svgRoot = join(pkgRoot, "svg");
const iconsOutDir = join(pkgRoot, "src", "icons");
const indexOutPath = join(pkgRoot, "src", "index.ts");
const metaOutPath = join(pkgRoot, "src", "meta.ts");

const CATEGORIES = ["outline", "filled", "colored"];

/** 仅做 SVG 属性名 → React/JSX 属性名映射，不改属性值。 */
const ATTR_NAME_MAP = {
  class: "className",
  "clip-path": "clipPath",
  "clip-rule": "clipRule",
  "color-interpolation": "colorInterpolation",
  "color-interpolation-filters": "colorInterpolationFilters",
  "fill-opacity": "fillOpacity",
  "fill-rule": "fillRule",
  "flood-color": "floodColor",
  "flood-opacity": "floodOpacity",
  "font-family": "fontFamily",
  "font-size": "fontSize",
  "font-weight": "fontWeight",
  "letter-spacing": "letterSpacing",
  "marker-end": "markerEnd",
  "marker-mid": "markerMid",
  "marker-start": "markerStart",
  "paint-order": "paintOrder",
  "shape-rendering": "shapeRendering",
  "stop-color": "stopColor",
  "stop-opacity": "stopOpacity",
  "stroke-dasharray": "strokeDasharray",
  "stroke-dashoffset": "strokeDashoffset",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  "stroke-miterlimit": "strokeMiterlimit",
  "stroke-opacity": "strokeOpacity",
  "stroke-width": "strokeWidth",
  "text-anchor": "textAnchor",
  "vector-effect": "vectorEffect",
  "xlink:href": "href",
};

/** 根节点上忽略的元数据 / 显示尺寸属性（坐标系仍以 viewBox 为准）。 */
const ROOT_SKIP_ATTRS = new Set([
  "xmlns",
  "width",
  "height",
  "version",
  "class",
  "className",
  "p-id",
  "t",
]);

function toPascalCase(slug) {
  return slug
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function toComponentName(slug, category) {
  const pascal = toPascalCase(slug);
  if (category === "filled") {
    return `${pascal}FillIcon`;
  }
  return `${pascal}Icon`;
}

function toFileName(slug, category) {
  if (category === "filled") {
    return `${slug}-fill`;
  }
  return slug;
}

function normalizeAttrName(name) {
  if (ATTR_NAME_MAP[name]) {
    return ATTR_NAME_MAP[name];
  }
  if (name.includes("-")) {
    return name.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
  }
  return name;
}

function parseAttributes(attrText) {
  const attrs = {};
  const re = /([:\w.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let match;
  while ((match = re.exec(attrText)) !== null) {
    attrs[match[1]] = match[2] ?? match[3] ?? "";
  }
  return attrs;
}

/**
 * 轻量 SVG/XML 解析：只建树，不做清洗、不改坐标、不改颜色。
 * @returns {{ name: string, attrs: Record<string, string>, children: object[] }}
 */
function parseXmlElement(input) {
  const source = input.replace(/<\?xml[\s\S]*?\?>/i, "").trim();
  let index = 0;

  function skipWhitespace() {
    while (index < source.length && /\s/.test(source[index])) {
      index += 1;
    }
  }

  function skipComment() {
    if (source.startsWith("<!--", index)) {
      const end = source.indexOf("-->", index + 4);
      index = end === -1 ? source.length : end + 3;
      return true;
    }
    return false;
  }

  function parseNodes(stopTag) {
    const nodes = [];
    while (index < source.length) {
      skipWhitespace();
      if (index >= source.length) break;

      if (source.startsWith("<!--", index)) {
        skipComment();
        continue;
      }

      if (source.startsWith("</", index)) {
        const closeMatch = source.slice(index).match(/^<\/([:\w.-]+)\s*>/);
        if (!closeMatch) {
          throw new Error(`Malformed closing tag near index ${index}`);
        }
        if (stopTag && closeMatch[1] !== stopTag) {
          throw new Error(`Expected </${stopTag}> but found </${closeMatch[1]}>`);
        }
        index += closeMatch[0].length;
        break;
      }

      if (source[index] !== "<") {
        // 图标 SVG 不需要文本节点，跳过
        const next = source.indexOf("<", index);
        index = next === -1 ? source.length : next;
        continue;
      }

      const tagMatch = source.slice(index).match(/^<([:\w.-]+)([^<>]*?)(\/?)>/);
      if (!tagMatch) {
        throw new Error(`Malformed opening tag near index ${index}`);
      }

      const [, rawName, rawAttrs, selfClosing] = tagMatch;
      index += tagMatch[0].length;
      const attrs = parseAttributes(rawAttrs);
      const children = selfClosing ? [] : parseNodes(rawName);
      nodes.push({ name: rawName, attrs, children });
    }
    return nodes;
  }

  skipWhitespace();
  const roots = parseNodes(null);
  if (roots.length !== 1 || roots[0].name !== "svg") {
    throw new Error("Failed to locate root <svg> element.");
  }
  return roots[0];
}

function convertElement(node, state) {
  const attrs = {};
  for (const [rawKey, rawVal] of Object.entries(node.attrs ?? {})) {
    if (rawKey === "xmlns" || rawKey.startsWith("xmlns:")) continue;
    const key = normalizeAttrName(rawKey);
    if (key === "id") {
      state.hasIds = true;
    }
    attrs[key] = rawVal;
  }

  const children = (node.children ?? []).map((child) => convertElement(child, state));

  return children.length > 0 ? [node.name, attrs, children] : [node.name, attrs];
}

function parseSvg(rawSvg) {
  const root = parseXmlElement(rawSvg);
  const viewBox = root.attrs.viewBox;
  if (!viewBox) {
    throw new Error("Source SVG is missing viewBox.");
  }

  const attrs = {};
  for (const [rawKey, rawVal] of Object.entries(root.attrs)) {
    if (rawKey === "xmlns" || rawKey.startsWith("xmlns:") || rawKey === "viewBox") continue;
    const key = normalizeAttrName(rawKey);
    if (ROOT_SKIP_ATTRS.has(rawKey) || ROOT_SKIP_ATTRS.has(key)) continue;
    attrs[key] = rawVal;
  }

  const state = { hasIds: false };
  const nodes = (root.children ?? []).map((child) => convertElement(child, state));

  return {
    viewBox,
    attrs,
    nodes,
    scopedIds: state.hasIds,
  };
}

function generateIconFile(entry) {
  const options = {
    name: entry.name,
    viewBox: entry.viewBox,
    category: entry.category,
    ...(Object.keys(entry.attrs).length > 0 ? { attrs: entry.attrs } : {}),
    nodes: entry.nodes,
    ...(entry.scopedIds ? { scopedIds: true } : {}),
  };

  return [
    '"use client";',
    "",
    'import { createIcon } from "../create-icon";',
    "",
    `export const ${entry.name} = createIcon(${JSON.stringify(options)});`,
    "",
  ].join("\n");
}

function main() {
  rmSync(iconsOutDir, { recursive: true, force: true });
  mkdirSync(iconsOutDir, { recursive: true });

  const entries = [];
  const seenNames = new Map();

  for (const category of CATEGORIES) {
    const dir = join(svgRoot, category);
    let files = [];
    try {
      files = readdirSync(dir)
        .filter((f) => f.endsWith(".svg"))
        .toSorted();
    } catch {
      continue;
    }

    for (const file of files) {
      const slug = file.replace(/\.svg$/i, "");
      const name = toComponentName(slug, category);
      const fileName = toFileName(slug, category);

      if (seenNames.has(name)) {
        throw new Error(
          `Duplicate icon component name "${name}" from ${category}/${file} and ${seenNames.get(name)}`
        );
      }
      seenNames.set(name, `${category}/${file}`);

      const rawSvg = readFileSync(join(dir, file), "utf8");
      const parsed = parseSvg(rawSvg);

      entries.push({
        name,
        slug,
        fileName,
        category,
        ...parsed,
      });
    }
  }

  const sortedEntries = entries.toSorted((a, b) => a.name.localeCompare(b.name));

  for (const entry of sortedEntries) {
    writeFileSync(join(iconsOutDir, `${entry.fileName}.tsx`), generateIconFile(entry), "utf8");
  }

  const indexLines = [
    "export {",
    "  createIcon,",
    "  type CreateIconOptions,",
    "  type IconCategory,",
    "  type IconComponent,",
    "  type IconNode,",
    "  type IconProps,",
    '} from "./create-icon";',
    ...sortedEntries.map((e) => `export { ${e.name} } from "./icons/${e.fileName}";`),
    "",
  ];
  writeFileSync(indexOutPath, indexLines.join("\n"), "utf8");

  const metaItems = sortedEntries.map((e) => ({
    name: e.name,
    slug: e.slug,
    category: e.category,
    viewBox: e.viewBox,
  }));

  const metaLines = [
    'import type { IconCategory } from "./create-icon";',
    "",
    "export interface IconMeta {",
    "  /**",
    "   * Exported React component name.",
    "   * @zh 导出的 React 组件名。",
    "   */",
    "  name: string;",
    "  /**",
    "   * Source SVG slug without extension.",
    "   * @zh 源 SVG 文件名（不含扩展名）。",
    "   */",
    "  slug: string;",
    "  /**",
    "   * Icon visual category.",
    "   * @zh 图标视觉分类。",
    "   */",
    "  category: IconCategory;",
    "  /**",
    "   * SVG viewBox string.",
    "   * @zh SVG viewBox 属性。",
    "   */",
    "  viewBox: string;",
    "}",
    "",
    `export const ICONS_META: readonly IconMeta[] = ${JSON.stringify(metaItems, null, 2)};`,
    "",
  ];
  writeFileSync(metaOutPath, metaLines.join("\n"), "utf8");

  console.log(`Generated ${entries.length} icons into packages/icons/src/icons`);
}

main();
