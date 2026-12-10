import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { optimize } from "svgo";

const currentDir = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(currentDir, "..");
const svgRoot = join(pkgRoot, "svg");
const iconsOutDir = join(pkgRoot, "src", "icons");
const indexOutPath = join(pkgRoot, "src", "index.ts");
const metaOutPath = join(pkgRoot, "src", "meta.ts");

const CATEGORIES = ["outline", "filled", "colored"];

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

const WHITE_VALUES = new Set(["#fff", "#ffffff", "white", "rgb(255,255,255)"]);

function isWhiteColor(value) {
  return WHITE_VALUES.has(String(value).trim().toLowerCase().replaceAll(" ", ""));
}

function isNoneColor(value) {
  const normalized = String(value).trim().toLowerCase();
  return normalized === "none" || normalized === "transparent" || normalized.startsWith("url(");
}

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

function collectColors(node, colors) {
  if (node.type !== "element") return;
  for (const attr of ["fill", "stroke"]) {
    const val = node.attributes?.[attr];
    if (val && !isNoneColor(val)) {
      colors.add(val.trim().toLowerCase());
    }
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      collectColors(child, colors);
    }
  }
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

function convertXastNode(node, category, preserveWhite, state) {
  if (node.type !== "element") return [];

  const attrs = {};
  for (const [rawKey, rawVal] of Object.entries(node.attributes ?? {})) {
    if (rawKey === "xmlns" || rawKey.startsWith("xmlns:")) continue;
    const key = normalizeAttrName(rawKey);
    let val = rawVal;

    if (key === "id") {
      state.hasIds = true;
    }

    if ((key === "fill" || key === "stroke") && category !== "colored") {
      if (!isNoneColor(val)) {
        if (preserveWhite && isWhiteColor(val)) {
          val = "#ffffff";
        } else {
          val = "currentColor";
        }
      }
    }

    if (key === "fill" && val === "currentColor" && category === "filled") {
      continue;
    }

    if (category === "outline") {
      if (
        (key === "fill" && val === "none") ||
        (key === "stroke" && val === "currentColor") ||
        key === "strokeWidth" ||
        (key === "strokeLinecap" && val === "round") ||
        (key === "strokeLinejoin" && val === "round")
      ) {
        continue;
      }
    }

    attrs[key] = val;
  }

  const children = (node.children ?? [])
    .flatMap((child) => convertXastNode(child, category, preserveWhite, state))
    .filter(Boolean);

  if (node.name === "g" && Object.keys(attrs).length === 0) {
    return children;
  }

  return [children.length > 0 ? [node.name, attrs, children] : [node.name, attrs]];
}

const TARGET_VIEWBOX_SIZE = 24;
const TARGET_VIEWBOX = `0 0 ${TARGET_VIEWBOX_SIZE} ${TARGET_VIEWBOX_SIZE}`;

function createNormalizeViewBoxPlugin() {
  let normalized = false;
  return {
    name: "normalizeViewBox",
    fn: () => ({
      element: {
        enter: (node) => {
          if (normalized || node.name !== "svg") return;
          normalized = true;

          const rawViewBox = node.attributes?.viewBox;
          if (!rawViewBox) {
            node.attributes = { ...node.attributes, viewBox: TARGET_VIEWBOX };
            return;
          }

          const parts = rawViewBox
            .trim()
            .split(/[\s,]+/)
            .map(Number);
          if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) {
            return;
          }

          const [minX, minY, width, height] = parts;
          if (width <= 0 || height <= 0) return;

          if (
            minX === 0 &&
            minY === 0 &&
            width === TARGET_VIEWBOX_SIZE &&
            height === TARGET_VIEWBOX_SIZE
          ) {
            return;
          }

          const scale = TARGET_VIEWBOX_SIZE / Math.max(width, height);
          const tx = (TARGET_VIEWBOX_SIZE - width * scale) / 2 - minX * scale;
          const ty = (TARGET_VIEWBOX_SIZE - height * scale) / 2 - minY * scale;

          const transforms = [];
          if (Math.abs(tx) > 1e-6 || Math.abs(ty) > 1e-6) {
            transforms.push(`translate(${Number(tx.toFixed(6))} ${Number(ty.toFixed(6))})`);
          }
          transforms.push(`scale(${Number(scale.toFixed(8))})`);

          const defsNodes = [];
          const contentNodes = [];
          for (const child of node.children ?? []) {
            if (child.type === "element" && child.name === "defs") {
              defsNodes.push(child);
            } else {
              contentNodes.push(child);
            }
          }

          node.attributes = { ...node.attributes, viewBox: TARGET_VIEWBOX };
          node.children = [
            ...defsNodes,
            {
              type: "element",
              name: "g",
              attributes: { transform: transforms.join(" ") },
              children: contentNodes,
            },
          ];
        },
      },
    }),
  };
}

function parseSvg(rawSvg, category) {
  let capturedSvg = null;

  optimize(rawSvg, {
    multipass: true,
    floatPrecision: 3,
    plugins: [
      createNormalizeViewBoxPlugin(),
      {
        name: "preset-default",
        params: {
          overrides: {
            cleanupIds: false,
            removeHiddenElems: false,
          },
        },
      },
      "removeDimensions",
      "removeXMLNS",
      {
        name: "removeAttrs",
        params: {
          attrs: ["svg:class", "svg:version", "svg:p-id", "p-id", "t"],
        },
      },
      {
        name: "captureXast",
        fn: () => ({
          element: {
            enter: (node) => {
              if (node.name === "svg" && !capturedSvg) {
                capturedSvg = node;
              }
            },
          },
        }),
      },
    ],
  });

  if (!capturedSvg) {
    throw new Error("Failed to locate root <svg> element.");
  }

  const viewBox = capturedSvg.attributes?.viewBox ?? TARGET_VIEWBOX;
  const colors = new Set();
  collectColors(capturedSvg, colors);

  const hasWhite = [...colors].some((c) => isWhiteColor(c));
  const hasNonWhite = [...colors].some((c) => !isWhiteColor(c));
  const preserveWhite = category === "filled" && hasWhite && hasNonWhite;

  const state = { hasIds: false };
  const nodes = (capturedSvg.children ?? [])
    .flatMap((child) => convertXastNode(child, category, preserveWhite, state))
    .filter(Boolean);

  return {
    viewBox,
    nodes,
    scopedIds: state.hasIds,
  };
}

function generateIconFile(entry) {
  const options = {
    name: entry.name,
    viewBox: entry.viewBox,
    category: entry.category,
    nodes: entry.nodes,
    ...(entry.scopedIds ? { scopedIds: true } : {}),
  };

  return [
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
      const parsed = parseSvg(rawSvg, category);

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
    "  DEFAULT_STROKE_WIDTH,",
    "  IconConfigProvider,",
    "  createIcon,",
    "  useIconConfig,",
    "  type CreateIconOptions,",
    "  type IconCategory,",
    "  type IconComponent,",
    "  type IconConfigProviderProps,",
    "  type IconConfigValue,",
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
