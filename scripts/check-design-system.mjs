#!/usr/bin/env node
/**
 * 设计系统红线扫描（零依赖）。
 *
 * 用法：
 *   node scripts/check-design-system.mjs            # 默认扫描 packages/ui/src
 *   node scripts/check-design-system.mjs <dir>      # 自定义源码根
 *
 * 命中以下红线时打印「文件:行:列 + 规则 + 片段」，并以退出码 1 结束，
 * 便于接进 CI / `pnpm check` 做硬拦截。
 *
 *   1. Tailwind 任意值硬编码：bg-[#..] / text-[#..] / border-[#..] /
 *      rounded-[..] / duration-[..] / scale-[..]（允许引用 var(--..) 的动态值）
 *   2. transition-all（必须显式声明过渡属性）
 *   3. 旧命名回潮：bg-bg- / text-text- / border-border- / scrollbar-hide / danger*
 *   4. 重型动画库：framer-motion、motion/react（唯一白名单：src/lib/motion.ts）
 */
import { readdirSync, readFileSync } from "node:fs";
import { basename, join, relative, resolve } from "node:path";

const ROOT = process.cwd();
const DEFAULT_TARGET = "packages/ui/src";
const targetArg =
  process.argv[2] && !process.argv[2].startsWith("-") ? process.argv[2] : DEFAULT_TARGET;
const TARGET = resolve(ROOT, targetArg);

/** 不扫描的文件：Token 源本身（定义侧允许），以及测试文件（会引用契约字符串）。 */
const EXCLUDED_BASENAMES = new Set(["tokens.css", "theme.css"]);
const EXCLUDED_FILE_RE = /\.(test|spec)\.(ts|tsx)$/;
/** 唯一允许 import 第三方动画库的适配层。 */
const MOTION_ADAPTER = "packages/ui/src/lib/motion.ts";
const SCAN_EXT = /\.(ts|tsx|css)$/;

const violations = [];

function push(file, lineNo, col, rule, detail, snippet) {
  violations.push({ file, lineNo, col, rule, detail, snippet });
}

function snippetOf(line) {
  const trimmed = line.trim();
  return trimmed.length > 160 ? `${trimmed.slice(0, 157)}…` : trimmed;
}

function scanLine(file, line, lineNo) {
  const snippet = snippetOf(line);
  const isMotionAdapter = file === MOTION_ADAPTER;

  // 1a. 颜色任意值硬编码（#hex / rgb() / hsl()）。
  const colorRe =
    /\b(?:bg|text|border|ring|fill|stroke|from|to|outline|divide|accent|caret|decoration|shadow)-\[[^\]]*(?:#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\()[^\]]*\]/g;
  for (const m of line.matchAll(colorRe)) {
    push(
      file,
      lineNo,
      m.index + 1,
      "no-arbitrary-color",
      "颜色必须使用语义 Token，禁止方括号色值",
      snippet
    );
  }

  // 1b. rounded-[...]：允许 var(--..) / inherit 的动态值，拦截字面量。
  for (const m of line.matchAll(/rounded-\[([^\]]*)\]/g)) {
    const value = m[1];
    if (value.includes("var(") || value === "inherit") continue;
    push(
      file,
      lineNo,
      m.index + 1,
      "no-arbitrary-radius",
      "圆角必须使用 rounded-control/md/lg/sm 或 Token 变量",
      snippet
    );
  }

  // 1c. duration-[...]：允许 var(--..)，拦截字面量。
  for (const m of line.matchAll(/duration-\[([^\]]*)\]/g)) {
    if (m[1].includes("var(")) continue;
    push(
      file,
      lineNo,
      m.index + 1,
      "no-arbitrary-duration",
      "时长必须使用 duration-fast/normal/slow",
      snippet
    );
  }

  // 1d. scale-[...]：拦截字面量缩放。
  for (const m of line.matchAll(/scale-\[([^\]]*)\]/g)) {
    if (m[1].includes("var(")) continue;
    push(
      file,
      lineNo,
      m.index + 1,
      "no-arbitrary-scale",
      "缩放必须使用 Tailwind 数值档位或 Token",
      snippet
    );
  }

  // 2. transition-all。
  const transitionAll = /\btransition-all\b/.exec(line);
  if (transitionAll) {
    push(
      file,
      lineNo,
      transitionAll.index + 1,
      "no-transition-all",
      "禁止 transition-all，请显式声明过渡属性",
      snippet
    );
  }

  // 3. 旧命名回潮。
  const oldNaming = /\b(bg-bg-|text-text-|border-border-)/.exec(line);
  if (oldNaming) {
    push(
      file,
      lineNo,
      oldNaming.index + 1,
      "no-legacy-namespace",
      "禁止旧的 bg-bg- / text-text- / border-border- 命名",
      snippet
    );
  }
  const scrollbarHide = /\bscrollbar-hide\b/.exec(line);
  if (scrollbarHide) {
    push(
      file,
      lineNo,
      scrollbarHide.index + 1,
      "no-scrollbar-hide",
      "禁止 scrollbar-hide，请使用 no-scrollbar 工具类",
      snippet
    );
  }
  // 命中 danger / danger-* / dangerColor 等衍生命名，但放过 `dangerouslySetInnerHTML` 等无关标识符。
  const danger = /\bdanger(?![a-z])/.exec(line);
  if (danger) {
    push(
      file,
      lineNo,
      danger.index + 1,
      "no-danger-token",
      "已废弃 danger 命名，请使用 error 语义 Token",
      snippet
    );
  }

  // 4. 重型动画库（唯一适配层除外）。
  if (!isMotionAdapter) {
    const motionImport = /\bfrom\s+["'](?:framer-motion|motion\/react)[^"']*["']/.exec(line);
    if (motionImport) {
      push(
        file,
        lineNo,
        motionImport.index + 1,
        "no-heavy-animation",
        "禁止直接引入 framer-motion / motion/react，请使用本地微动效",
        snippet
      );
    }
  }
}

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const abs = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === "dist") continue;
      walk(abs);
      continue;
    }
    if (!SCAN_EXT.test(entry.name)) continue;
    if (EXCLUDED_BASENAMES.has(basename(entry.name))) continue;
    if (EXCLUDED_FILE_RE.test(entry.name)) continue;

    const file = relative(ROOT, abs).split("\\").join("/");
    const lines = readFileSync(abs, "utf8").split(/\r?\n/);
    lines.forEach((line, index) => scanLine(file, line, index + 1));
  }
}

walk(TARGET);

if (violations.length === 0) {
  console.log(
    `✓ check-design-system: 扫描 ${relative(ROOT, TARGET) || TARGET}，未发现设计系统红线违规。`
  );
  process.exit(0);
}

violations.sort((a, b) => a.file.localeCompare(b.file) || a.lineNo - b.lineNo || a.col - b.col);
console.error(`✖ check-design-system: 发现 ${violations.length} 处设计系统红线违规：\n`);
for (const v of violations) {
  console.error(`  ${v.file}:${v.lineNo}:${v.col}  [${v.rule}] ${v.detail}`);
  console.error(`      ${v.snippet}\n`);
}
process.exit(1);
