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

/** 不展开的库类型别名：继续显示别名本身 */
const BLOCKED_TYPE_ALIASES = new Set(["ReactNode", "ReactElement", "CSSProperties"]);

/** 去掉嵌套泛型参数：Foo<Bar<Baz>> → Foo（保留 => 箭头） */
function stripGenerics(typeStr: string): string {
  let result = "";
  let depth = 0;

  for (const char of typeStr) {
    if (char === "<") {
      depth += 1;
      continue;
    }
    if (char === ">") {
      if (depth === 0) {
        // 独立的 `>`（如 `=>`）不是泛型结尾，原样保留
        result += char;
        continue;
      }
      depth -= 1;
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

function getUnionParts(type: ts.Type): ts.Type[] {
  return type.isUnion() ? type.types : [type];
}

function typeIncludesUndefined(type: ts.Type): boolean {
  return getUnionParts(type).some((part) => (part.flags & ts.TypeFlags.Undefined) !== 0);
}

function withoutUndefined(type: ts.Type): ts.Type[] {
  return getUnionParts(type).filter((part) => (part.flags & ts.TypeFlags.Undefined) === 0);
}

function isStringOrNumberLiteral(type: ts.Type): boolean {
  return (
    (type.flags & ts.TypeFlags.StringLiteral) !== 0 ||
    (type.flags & ts.TypeFlags.NumberLiteral) !== 0
  );
}

function isBooleanTypeParts(parts: ts.Type[]): boolean {
  if (parts.length === 1) {
    return (parts[0]!.flags & ts.TypeFlags.Boolean) !== 0;
  }
  // boolean 在 TS 内部是 true | false
  return (
    parts.length === 2 && parts.every((part) => (part.flags & ts.TypeFlags.BooleanLiteral) !== 0)
  );
}

function formatLiteralType(type: ts.Type, checker: ts.TypeChecker): string {
  return checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation);
}

function formatLiteralUnion(parts: ts.Type[], checker: ts.TypeChecker): string {
  return parts.map((part) => formatLiteralType(part, checker)).join(" | ");
}

function withOptionalMark(display: string, optional: boolean): string {
  if (!optional) return display;
  // 多项联合需要括号，避免 `"a" | "b"?` 歧义
  if (display.includes("|")) return `(${display})?`;
  return `${display}?`;
}

/** 按字面量在源文件中首次出现的位置排序（贴近 CVA / 对象键序） */
function sortLiteralPartsBySourceOrder(parts: ts.Type[], sourceFile: ts.SourceFile): ts.Type[] {
  const text = sourceFile.getFullText();

  const firstPos = (type: ts.Type): number => {
    const value = (type as ts.LiteralType).value;
    if (typeof value === "string") {
      const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const positions: number[] = [];
      const dq = text.indexOf(`"${value}"`);
      const sq = text.indexOf(`'${value}'`);
      if (dq >= 0) positions.push(dq);
      if (sq >= 0) positions.push(sq);
      // 对象键（CVA variants 常用 unquoted key：default: "..."）
      const keyMatch = text.match(new RegExp(`\\b${escaped}\\s*:`));
      if (keyMatch?.index != null) positions.push(keyMatch.index);
      return positions.length > 0 ? Math.min(...positions) : Number.MAX_SAFE_INTEGER;
    }
    const asNum = text.indexOf(String(value));
    return asNum >= 0 ? asNum : Number.MAX_SAFE_INTEGER;
  };

  return [...parts].toSorted((a, b) => firstPos(a) - firstPos(b));
}

/**
 * 若别名展开后全是字符串/数字字面量，返回按稳定顺序展开的文本；否则返回 null。
 * boolean（true|false）不算可展开字面量联合。
 */
function tryExpandLiteralAlias(type: ts.Type, checker: ts.TypeChecker): string | null {
  const alias = type.aliasSymbol;
  if (!alias) return null;
  if (BLOCKED_TYPE_ALIASES.has(alias.getName())) return null;

  const decl = alias.declarations?.[0];
  if (!decl || !ts.isTypeAliasDeclaration(decl) || !decl.type) {
    const parts = withoutUndefined(type);
    if (parts.length === 0 || isBooleanTypeParts(parts)) return null;
    if (!parts.every(isStringOrNumberLiteral)) return null;
    return formatLiteralUnion(parts, checker);
  }

  // 源码里直接写的字面量联合：严格按书写顺序
  if (ts.isUnionTypeNode(decl.type)) {
    const parts: ts.Type[] = [];
    for (const node of decl.type.types) {
      const part = checker.getTypeFromTypeNode(node);
      if (!isStringOrNumberLiteral(part)) return null;
      parts.push(part);
    }
    if (parts.length === 0 || isBooleanTypeParts(parts)) return null;
    return formatLiteralUnion(parts, checker);
  }

  // 计算别名（如 NonNullable<VariantProps<...>["variant"]>）：解析后按源码出现序排序
  const resolved = checker.getTypeFromTypeNode(decl.type);
  const parts = withoutUndefined(resolved);
  if (parts.length === 0 || isBooleanTypeParts(parts)) return null;
  if (!parts.every(isStringOrNumberLiteral)) return null;

  return formatLiteralUnion(sortLiteralPartsBySourceOrder(parts, decl.getSourceFile()), checker);
}

function formatCoreTypeParts(
  parts: ts.Type[],
  checker: ts.TypeChecker,
  declaration: ts.Node
): string {
  if (parts.length === 0) return "never";

  if (isBooleanTypeParts(parts)) return "boolean";

  if (parts.length > 0 && parts.every(isStringOrNumberLiteral)) {
    return formatLiteralUnion(parts, checker);
  }

  if (parts.length === 1) {
    const only = parts[0]!;
    if (only.aliasSymbol && BLOCKED_TYPE_ALIASES.has(only.aliasSymbol.getName())) {
      return only.aliasSymbol.getName();
    }
    const expanded = tryExpandLiteralAlias(only, checker);
    if (expanded) return expanded;
    return simplifyTypeString(
      checker.typeToString(only, declaration, ts.TypeFormatFlags.NoTruncation)
    );
  }

  // 多成员非字面量联合：用合成展示，避免重新构造 Type
  const joined = parts
    .map((part) => {
      if (part.aliasSymbol && BLOCKED_TYPE_ALIASES.has(part.aliasSymbol.getName())) {
        return part.aliasSymbol.getName();
      }
      let text = simplifyTypeString(
        checker.typeToString(part, declaration, ts.TypeFormatFlags.NoTruncation)
      );
      // 函数类型在联合中需要括号，避免与 | 产生歧义
      if (text.includes("=>") && !(text.startsWith("(") && text.endsWith(")"))) {
        text = `(${text})`;
      }
      return text;
    })
    .join(" | ");
  return simplifyTypeString(joined);
}

/**
 * 基于 checker 的 Type 生成 API 表展示类型：
 * - 去掉 undefined，可选属性用 `?` 标记
 * - 纯字符串/数字字面量别名展开；ReactNode 等库类型保持别名
 */
function formatPropDisplayType(
  checker: ts.TypeChecker,
  prop: ts.Symbol,
  declaration: ts.Declaration
): string {
  const propType = checker.getTypeOfSymbolAtLocation(prop, declaration);
  const optionalBySymbol = (prop.flags & ts.SymbolFlags.Optional) !== 0;
  const optionalByUndefined = typeIncludesUndefined(propType);
  const showOptional = optionalBySymbol || optionalByUndefined;

  // 整个类型就是受保护别名（如 ReactNode，自身已含 undefined）→ 原样显示别名
  if (propType.aliasSymbol && BLOCKED_TYPE_ALIASES.has(propType.aliasSymbol.getName())) {
    return propType.aliasSymbol.getName();
  }

  // 优先用声明处注解：能拿到 ButtonVariant 等别名
  if (ts.isPropertySignature(declaration) && declaration.type) {
    const annotationType = checker.getTypeFromTypeNode(declaration.type);
    if (
      annotationType.aliasSymbol &&
      BLOCKED_TYPE_ALIASES.has(annotationType.aliasSymbol.getName())
    ) {
      return withOptionalMark(annotationType.aliasSymbol.getName(), showOptional);
    }

    const expanded = tryExpandLiteralAlias(annotationType, checker);
    if (expanded) {
      return withOptionalMark(expanded, showOptional);
    }

    // 注解去掉 undefined 后格式化（注解里偶发自带 undefined）
    const annotationParts = withoutUndefined(annotationType);
    if (annotationParts.length > 0) {
      // 注解是可展开别名已在上面处理；这里处理 boolean / 普通类型
      if (isBooleanTypeParts(annotationParts) || annotationParts.length === 1) {
        return withOptionalMark(
          formatCoreTypeParts(annotationParts, checker, declaration),
          showOptional
        );
      }
    }
  }

  const parts = withoutUndefined(propType);
  return withOptionalMark(formatCoreTypeParts(parts, checker, declaration), showOptional);
}

function extractTags(symbol: ts.Symbol): ApiPropTag[] {
  return symbol.getJsDocTags().map((tag) => ({
    name: tag.name,
    text: tag.text ? ts.displayPartsToString(tag.text).trim() : undefined,
  }));
}

/** 解析组件源文件；兼容迁入子目录后的旧路径（accordion.tsx → accordion/accordion.tsx） */
function resolveSourcePath(docsRoot: string, relPath: string): string | null {
  const absolutePath = path.resolve(docsRoot, relPath);
  if (fs.existsSync(absolutePath)) return absolutePath;

  const ext = path.extname(absolutePath);
  const base = path.basename(absolutePath, ext);
  const nested = path.join(path.dirname(absolutePath), base, `${base}${ext}`);
  if (fs.existsSync(nested)) return nested;

  return null;
}

function extractTypeTable(docsRoot: string, relPath: string, typeName: string): ApiDocTable[] {
  const absolutePath = resolveSourcePath(docsRoot, relPath);
  if (!absolutePath) {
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

    entries.push({
      name: propName,
      type: fullType,
      simplifiedType: formatPropDisplayType(checker, prop, declaration),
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
