import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(SCRIPT_DIR, "..");

const KEBAB_CASE_RE = /^[a-z][a-z0-9-]*$/;

function printUsage() {
  console.log(
    [
      "Usage:",
      '  pnpm new:component <kebab-name> [--zh "中文名"] [--dry-run]',
      "",
      "Examples:",
      '  pnpm new:component alert --zh "警告提示"',
      '  pnpm new:component date-picker --zh "日期选择器" --dry-run',
    ].join("\n")
  );
}

function parseArgs(argv) {
  let slug = "";
  let zhName = "";
  let dryRun = false;
  let help = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      help = true;
    } else if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--zh") {
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        throw new Error('Option "--zh" requires a value, e.g. --zh "警告提示".');
      }
      zhName = next.trim();
      i += 1;
    } else if (arg.startsWith("--zh=")) {
      zhName = arg.slice("--zh=".length).trim();
      if (!zhName) {
        throw new Error('Option "--zh=" requires a non-empty value.');
      }
    } else if (arg.startsWith("-")) {
      throw new Error(`Unknown option: ${arg}`);
    } else if (!slug) {
      slug = arg.trim();
    } else {
      throw new Error(`Unexpected extra argument: ${arg}`);
    }
  }

  return { slug, zhName, dryRun, help };
}

function toPascalCase(slug) {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function toCamelCase(pascal) {
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

function relPath(absPath) {
  return path.relative(ROOT_DIR, absPath).split(path.sep).join("/");
}

function buildComponentTheme({ camel }) {
  const variantsName = `${camel}Variants`;
  return `import { tv, type VariantProps } from "../../lib/tv";

export const ${variantsName} = tv({
  base: [
    "inline-flex items-center rounded-pp-md border border-solid transition-colors duration-100 ease-pp-standard motion-reduce:transform-none outline-none",
    "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-container",
  ],
  variants: {
    variant: {
      default: "border-edge-normal bg-container text-main",
      subtle: "border-transparent bg-fill-normal text-main",
    },
    size: {
      lg: "px-4 py-2.5 text-pp-lg gap-2",
      md: "px-3.5 py-2 text-pp-md gap-2",
      sm: "px-2.5 py-1 text-pp-sm gap-1.5",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "md",
  },
});

export type ${camel.charAt(0).toUpperCase() + camel.slice(1)}Variants = VariantProps<typeof ${variantsName}>;
`;
}

function buildComponentSource({ slug, pascal, camel, zhLabel }) {
  const variantsName = `${camel}Variants`;
  return `import { forwardRef, type HTMLAttributes } from "react";
import { useDensity } from "../../config/config-provider";
import { cn } from "../../lib/cn";
import { ${variantsName}, type ${pascal}Variants } from "./theme";

export type ${pascal}Variant = NonNullable<${pascal}Variants["variant"]>;

export type ${pascal}Size = "lg" | "md" | "sm";

export interface ${pascal}Props extends HTMLAttributes<HTMLDivElement> {
  /**
   * Additional CSS classes merged onto the root element.
   * @zh 合并到${zhLabel}根元素的自定义 CSS 类名。
   */
  className?: string;
  /**
   * Visual variant of the ${slug} component.
   * @zh ${zhLabel}的视觉语义变体。
   * @default "default"
   */
  variant?: ${pascal}Variant;
  /**
   * Size preset. Follows \`ConfigProvider\` density when omitted.
   * @zh ${zhLabel}尺寸预设；未指定时自动跟随 \`ConfigProvider\` 的全局密度配置。
   * @default "md"
   */
  size?: ${pascal}Size;
}

const ${pascal} = forwardRef<HTMLDivElement, ${pascal}Props>(
  ({ className, variant = "default", size, children, ...rest }, ref) => {
    const density = useDensity();
    const resolvedSize: ${pascal}Size = size ?? (density === "compact" ? "sm" : "md");

    return (
      <div
        ref={ref}
        data-variant={variant}
        data-size={resolvedSize}
        className={cn(${variantsName}({ variant, size: resolvedSize }), className)}
        {...rest}
      >
        {children}
      </div>
    );
  }
);

${pascal}.displayName = "${pascal}";

export { ${pascal}, ${variantsName} };
`;
}

function buildComponentIndex({ slug, pascal, camel }) {
  const variantsName = `${camel}Variants`;
  return `export {
  ${pascal},
  ${variantsName},
  type ${pascal}Props,
  type ${pascal}Size,
  type ${pascal}Variant,
} from "./${slug}";
`;
}

function buildComponentTest({ slug, pascal }) {
  return `import { createRef } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { expectNoA11yViolations } from "../../test/a11y";
import { ${pascal} } from "./${slug}";

afterEach(() => {
  cleanup();
});

describe("${pascal}", () => {
  it("renders children with default variant and size data attributes", () => {
    render(<${pascal} className="custom-class">Hello ${pascal}</${pascal}>);

    const el = screen.getByText("Hello ${pascal}");
    expect(el.dataset.variant).toBe("default");
    expect(el.dataset.size).toBe("md");
    expect(el.className).toContain("custom-class");
  });

  it("inherits compact density from ConfigProvider", () => {
    render(
      <ConfigProvider density="compact">
        <${pascal}>Compact ${pascal}</${pascal}>
      </ConfigProvider>
    );

    expect(screen.getByText("Compact ${pascal}").dataset.size).toBe("sm");
  });

  it("forwards ref to the root DOM element", () => {
    const ref = createRef<HTMLDivElement>();
    render(<${pascal} ref={ref}>Ref ${pascal}</${pascal}>);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current?.textContent).toBe("Ref ${pascal}");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <${pascal} role="region" aria-label="${pascal} region">
        Accessible
      </${pascal}>
    );

    const region = screen.getByRole("region", { name: "${pascal} region" });
    expect(region.textContent).toBe("Accessible");
    await expectNoA11yViolations(container);
  });
});
`;
}

function buildDemoSource({ pascal }) {
  return `"use client";

import { ${pascal} } from "@palmpay/ui";
import { DemoBox } from "../demo-box";

const BASIC_CODE = \`import { ${pascal} } from "@palmpay/ui";

export function ${pascal}BasicDemo() {
  return (
    <>
      <${pascal}>Default ${pascal}</${pascal}>
      <${pascal} variant="subtle">Subtle ${pascal}</${pascal}>
    </>
  );
}\`;

export function ${pascal}BasicDemo() {
  return (
    <DemoBox code={BASIC_CODE}>
      <${pascal}>Default ${pascal}</${pascal}>
      <${pascal} variant="subtle">Subtle ${pascal}</${pascal}>
    </DemoBox>
  );
}
`;
}

function buildZhDoc({ slug, pascal, zhName }) {
  const title = zhName ? `${pascal} ${zhName}` : pascal;
  const desc = zhName ? `${zhName}组件。` : `${pascal} 组件。`;
  return `---
title: ${title}
description: ${desc}
---

## 基础用法

<${pascal}BasicDemo />

## API 参考

<ApiTable path="../../packages/ui/src/components/${slug}/${slug}.tsx" name="${pascal}Props" />
`;
}

function buildEnDoc({ slug, pascal }) {
  return `---
title: ${pascal}
description: ${pascal} component.
---

## Basic Usage

<${pascal}BasicDemo />

## API Reference

<ApiTable path="../../packages/ui/src/components/${slug}/${slug}.tsx" name="${pascal}Props" />
`;
}

function updateUiIndexContent(existing, { slug, pascal, camel }) {
  const exportFrom = `./components/${slug}`;
  if (existing.includes(`"${exportFrom}"`) || existing.includes(`'${exportFrom}'`)) {
    return existing;
  }

  const variantsName = `${camel}Variants`;
  const block = `export {
  ${pascal},
  ${variantsName},
  type ${pascal}Props,
  type ${pascal}Size,
  type ${pascal}Variant,
} from "${exportFrom}";`;

  const trimmed = existing.trimEnd();
  return `${trimmed}\n\n${block}\n`;
}

function updateDemosIndexContent(existing, { slug }) {
  const line = `export * from "./${slug}-demos";`;
  if (existing.includes(line)) {
    return existing;
  }
  const trimmed = existing.trimEnd();
  return `${trimmed}\n${line}\n`;
}

function updateMetaJsonContent(existing, slug) {
  const meta = JSON.parse(existing);
  const pages = Array.isArray(meta.pages) ? [...meta.pages] : [];
  if (!pages.includes(slug)) {
    pages.push(slug);
  }
  const updated = { ...meta, pages };
  const pagesInline = `[${updated.pages.map((p) => JSON.stringify(p)).join(", ")}]`;
  const pagesLine = `  "pages": ${pagesInline}`;
  if (pagesLine.length <= 100) {
    return `{\n  "title": ${JSON.stringify(updated.title)},\n${pagesLine}\n}\n`;
  }
  return `${JSON.stringify(updated, null, 2)}\n`;
}

function main() {
  let parsed;
  try {
    parsed = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`Error: ${error.message}\n`);
    printUsage();
    process.exit(1);
  }

  if (parsed.help || !parsed.slug) {
    printUsage();
    process.exit(parsed.help ? 0 : 1);
  }

  const { slug, zhName, dryRun } = parsed;

  if (!KEBAB_CASE_RE.test(slug) || slug.endsWith("-") || slug.includes("--")) {
    console.error(
      `Error: Invalid component name "${slug}". Must be kebab-case matching /^[a-z][a-z0-9-]*$/ without leading/trailing or consecutive hyphens (e.g. "alert", "date-picker").`
    );
    process.exit(1);
  }

  const pascal = toPascalCase(slug);
  const camel = toCamelCase(pascal);
  const zhLabel = zhName || pascal;

  const uiComponentDir = path.join(ROOT_DIR, "packages/ui/src/components", slug);
  const filesToCreate = [
    {
      path: path.join(uiComponentDir, "theme.ts"),
      content: buildComponentTheme({ camel }),
    },
    {
      path: path.join(uiComponentDir, `${slug}.tsx`),
      content: buildComponentSource({ slug, pascal, camel, zhLabel }),
    },
    {
      path: path.join(uiComponentDir, "index.ts"),
      content: buildComponentIndex({ slug, pascal, camel }),
    },
    {
      path: path.join(uiComponentDir, `${slug}.test.tsx`),
      content: buildComponentTest({ slug, pascal }),
    },
    {
      path: path.join(ROOT_DIR, "apps/docs/src/components/demos", `${slug}-demos.tsx`),
      content: buildDemoSource({ pascal }),
    },
    {
      path: path.join(ROOT_DIR, "apps/docs/content/docs/components", `${slug}.mdx`),
      content: buildZhDoc({ slug, pascal, zhName }),
    },
    {
      path: path.join(ROOT_DIR, "apps/docs/content/docs/components", `${slug}.en.mdx`),
      content: buildEnDoc({ slug, pascal }),
    },
  ];

  const existingPaths = [];
  if (fs.existsSync(uiComponentDir)) {
    existingPaths.push(relPath(uiComponentDir));
  }
  for (const file of filesToCreate) {
    if (fs.existsSync(file.path)) {
      existingPaths.push(relPath(file.path));
    }
  }

  if (existingPaths.length > 0) {
    console.error(`Error: Component "${slug}" already exists. Refusing to overwrite:`);
    for (const p of existingPaths) {
      console.error(`  - ${p}`);
    }
    process.exit(1);
  }

  const uiIndexPath = path.join(ROOT_DIR, "packages/ui/src/index.ts");
  const demosIndexPath = path.join(ROOT_DIR, "apps/docs/src/components/demos/index.ts");
  const metaZhPath = path.join(ROOT_DIR, "apps/docs/content/docs/components/meta.json");
  const metaEnPath = path.join(ROOT_DIR, "apps/docs/content/docs/components/meta.en.json");

  const filesToUpdate = [
    {
      path: uiIndexPath,
      content: updateUiIndexContent(fs.readFileSync(uiIndexPath, "utf8"), { slug, pascal, camel }),
    },
    {
      path: demosIndexPath,
      content: updateDemosIndexContent(fs.readFileSync(demosIndexPath, "utf8"), { slug }),
    },
    {
      path: metaZhPath,
      content: updateMetaJsonContent(fs.readFileSync(metaZhPath, "utf8"), slug),
    },
    {
      path: metaEnPath,
      content: updateMetaJsonContent(fs.readFileSync(metaEnPath, "utf8"), slug),
    },
  ];

  if (dryRun) {
    console.log(`[dry-run] Component "${pascal}" (${slug}${zhName ? `, ${zhName}` : ""})\n`);
    console.log("Files to create:");
    for (const file of filesToCreate) {
      console.log(`  + ${relPath(file.path)}`);
    }
    console.log("\nFiles to update:");
    for (const file of filesToUpdate) {
      console.log(`  ~ ${relPath(file.path)}`);
    }
    console.log("\nNo files were written (--dry-run).");
    return;
  }

  for (const file of filesToCreate) {
    fs.mkdirSync(path.dirname(file.path), { recursive: true });
    fs.writeFileSync(file.path, file.content, "utf8");
  }

  for (const file of filesToUpdate) {
    fs.writeFileSync(file.path, file.content, "utf8");
  }

  console.log(`Created component "${pascal}" (${slug}${zhName ? `, ${zhName}` : ""}):\n`);
  console.log("Created files:");
  for (const file of filesToCreate) {
    console.log(`  + ${relPath(file.path)}`);
  }
  console.log("\nUpdated files:");
  for (const file of filesToUpdate) {
    console.log(`  ~ ${relPath(file.path)}`);
  }
  console.log("\nNext steps:");
  console.log("  1. Implement the component, unit tests, and docs demos.");
  console.log("  2. Run `pnpm check` to verify lint, format, types, tests, and build.");
  console.log("  3. Run `pnpm dev:docs` to preview the component in the docs site.");
  console.log(
    "  4. Motion tokens: use --pp-duration-enter-*/exit-* & ease-pp-spring-* (exit faster than enter; keep color/opacity in motion-reduce:)."
  );
  console.log(
    "  5. Interaction primitives: use IconSwap (icon toggle), useFluidHover/FluidHoverHighlight (lists), popupMotionClass/PopupShield/Elevated (popups)."
  );
  console.log(
    "  6. Press & layout hygiene: avoid active:scale-* (use 1px inset press feedback) and use ghost-span for bold-on-active items."
  );
}

main();
