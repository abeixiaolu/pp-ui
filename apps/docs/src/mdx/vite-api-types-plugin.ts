import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import type { Plugin } from "vite-plus";
import type { ApiDocTable, ApiPropEntry, ApiPropTag } from "./types";

const VIRTUAL_ID = "virtual:palm-api-types";
const RESOLVED_VIRTUAL_ID = "\0" + VIRTUAL_ID;

const AUTO_TYPE_TABLE_RE = /<AutoTypeTable\b([^>]*)\/>/g;

function parseAttr(attrs: string, name: string): string | undefined {
  const match = attrs.match(new RegExp(`${name}=["']([^"']+)["']`));
  return match?.[1];
}

function collectMdxFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectMdxFiles(full));
    } else if (entry.name.endsWith(".mdx")) {
      results.push(full);
    }
  }
  return results;
}

/** 去掉嵌套泛型参数：Foo<Bar<Baz>> → Foo */
function stripGenerics(typeStr: string): string {
  let result = "";
  let depth = 0;

  for (const char of typeStr) {
    if (char === "<") {
      depth += 1;
      continue;
    }
    if (char === ">") {
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (depth === 0) result += char;
  }

  return result.replace(/\s+/g, " ").trim();
}

function simplifyTypeString(typeStr: string): string {
  // 去掉绝对路径 import(".../pkg").Type → Type，并隐藏泛型参数
  let compact = typeStr
    .replace(/\s+/g, " ")
    .trim()
    .replace(/import\("(?:[^"\\]|\\.)*"\)\./g, "");

  compact = stripGenerics(compact);

  if (compact.length <= 80) return compact;
  return compact.slice(0, 77) + "...";
}

function extractTags(symbol: ts.Symbol): ApiPropTag[] {
  return symbol.getJsDocTags().map((tag) => ({
    name: tag.name,
    text: tag.text ? ts.displayPartsToString(tag.text).trim() : undefined,
  }));
}

function extractTypeTable(docsRoot: string, relPath: string, typeName: string): ApiDocTable[] {
  const absolutePath = path.resolve(docsRoot, relPath);
  if (!fs.existsSync(absolutePath)) {
    return [];
  }

  const configPath = ts.findConfigFile(
    path.dirname(absolutePath),
    ts.sys.fileExists,
    "tsconfig.json"
  );

  let compilerOptions: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    skipLibCheck: true,
  };

  if (configPath) {
    const configFile = ts.readConfigFile(configPath, ts.sys.readFile);
    if (!configFile.error) {
      const parsed = ts.parseJsonConfigFileContent(
        configFile.config,
        ts.sys,
        path.dirname(configPath)
      );
      compilerOptions = parsed.options;
    }
  }

  const program = ts.createProgram([absolutePath], compilerOptions);
  const checker = program.getTypeChecker();
  const sourceFile = program.getSourceFile(absolutePath);
  if (!sourceFile) return [];

  let targetType: ts.Type | undefined;

  ts.forEachChild(sourceFile, (node) => {
    if (
      (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) &&
      node.name.text === typeName
    ) {
      targetType = checker.getTypeAtLocation(node);
    }
  });

  if (!targetType) return [];

  // Own declarations first, then inherited non-DOM props (skip bulky HTML/aria/on* noise)
  const ownPropNames = new Set<string>();
  ts.forEachChild(sourceFile, (node) => {
    if (ts.isInterfaceDeclaration(node) && node.name.text === typeName) {
      for (const member of node.members) {
        if (ts.isPropertySignature(member) && member.name) {
          ownPropNames.add(member.name.getText(sourceFile).replace(/^["']|["']$/g, ""));
        }
      }
    }
  });

  const ALLOWED_INHERITED = new Set([
    "disabled",
    "focusableWhenDisabled",
    "nativeButton",
    "render",
    "children",
    "className",
    "style",
  ]);

  const props = targetType.getProperties();
  const entries: ApiPropEntry[] = [];

  for (const prop of props) {
    const propName = prop.getName();
    if (!ownPropNames.has(propName) && !ALLOWED_INHERITED.has(propName)) {
      continue;
    }

    const declaration = prop.valueDeclaration ?? prop.declarations?.[0];
    if (!declaration) continue;

    const propType = checker.getTypeOfSymbolAtLocation(prop, declaration);
    const fullType = checker.typeToString(propType, declaration, ts.TypeFormatFlags.NoTruncation);
    const description = ts.displayPartsToString(prop.getDocumentationComment(checker)).trim();
    const tags = extractTags(prop);
    const deprecated = tags.some((t) => t.name === "deprecated");
    const required = (prop.flags & ts.SymbolFlags.Optional) === 0;

    let simplifiedType = simplifyTypeString(fullType);
    if (tags.some((tag) => tag.name === "expandValues")) {
      const value = checker.getNonNullableType(propType);
      const choices = checker.getBaseConstraintOfType(value) ?? value;
      if (choices.isUnion() && choices.types.every((choice) => choice.isStringLiteral())) {
        simplifiedType = choices.types.map((choice) => checker.typeToString(choice)).join(" | ");
      }
    }

    entries.push({
      name: propName,
      type: fullType,
      simplifiedType,
      required,
      deprecated,
      description,
      tags,
    });
  }

  // Sort: own props in declaration order first, then inherited
  const ownOrder = [...ownPropNames];
  entries.sort((a, b) => {
    const aOwn = ownOrder.indexOf(a.name);
    const bOwn = ownOrder.indexOf(b.name);
    if (aOwn !== -1 && bOwn !== -1) return aOwn - bOwn;
    if (aOwn !== -1) return -1;
    if (bOwn !== -1) return 1;
    return a.name.localeCompare(b.name);
  });

  return [{ name: typeName, entries }];
}

/**
 * Custom build-time TypeScript API table extractor plugin.
 * Replaces `fumadocs-typescript` with zero runtime overhead.
 */
export function palmApiTypesPlugin(docsRoot: string): Plugin {
  let cache: Record<string, ApiDocTable[]> | null = null;

  function buildAllTables(): Record<string, ApiDocTable[]> {
    const contentDir = path.join(docsRoot, "content", "docs");
    const mdxFiles = collectMdxFiles(contentDir);
    const tables: Record<string, ApiDocTable[]> = {};

    for (const file of mdxFiles) {
      const src = fs.readFileSync(file, "utf-8");
      for (const match of src.matchAll(AUTO_TYPE_TABLE_RE)) {
        const attrs = match[1] ?? "";
        const relPath = parseAttr(attrs, "path");
        const name = parseAttr(attrs, "name");
        if (!relPath || !name) continue;
        const key = `${relPath}::${name}`;
        if (!tables[key]) {
          tables[key] = extractTypeTable(docsRoot, relPath, name);
        }
      }
    }

    return tables;
  }

  return {
    name: "palm-api-types",
    resolveId(id) {
      if (id === VIRTUAL_ID) {
        return RESOLVED_VIRTUAL_ID;
      }
      return null;
    },
    load(id) {
      if (id !== RESOLVED_VIRTUAL_ID) return null;
      if (!cache) {
        cache = buildAllTables();
      }
      return `export const API_TYPE_TABLES = ${JSON.stringify(cache)};`;
    },
    handleHotUpdate({ file, server }) {
      if (file.endsWith(".mdx") || file.includes("/packages/ui/src/")) {
        cache = null;
        const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_ID);
        if (mod) {
          server.moduleGraph.invalidateModule(mod);
          return [mod];
        }
      }
      return undefined;
    },
  };
}
