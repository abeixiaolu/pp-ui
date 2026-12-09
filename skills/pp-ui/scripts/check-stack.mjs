#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";

const IGNORE_DIRS = new Set([
  "node_modules",
  "dist",
  "build",
  ".git",
  ".next",
  ".nuxt",
  ".output",
  ".vinxi",
  ".tanstack",
  ".turbo",
  "coverage",
]);

const targetArg = process.argv[2] ?? ".";
const targetDir = path.resolve(process.cwd(), targetArg);

function relPath(absPath) {
  const rel = path.relative(process.cwd(), absPath);
  return rel || ".";
}

function findLineNumber(content, regex) {
  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    if (regex.test(lines[i])) {
      return i + 1;
    }
  }
  return null;
}

function findDepInfo(pkgText, pkgJson, name) {
  const sections = ["dependencies", "devDependencies", "peerDependencies"];
  for (const section of sections) {
    const version = pkgJson?.[section]?.[name];
    if (typeof version === "string") {
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const line = findLineNumber(pkgText, new RegExp(`"${escaped}"\\s*:`));
      return { found: true, version, section, line };
    }
  }
  return { found: false, version: null, section: null, line: null };
}

function parseMajorVersion(spec) {
  if (!spec) return null;
  if (spec.startsWith("workspace:") || spec.startsWith("catalog:")) return null;
  const match = spec.match(/(\d+)/);
  return match ? Number(match[1]) : null;
}

function walkFiles(dir, exts, results = []) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return results;
  }

  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (IGNORE_DIRS.has(entry.name)) continue;
      walkFiles(path.join(dir, entry.name), exts, results);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (exts.has(ext)) {
        results.push(path.join(dir, entry.name));
      }
    }
  }
  return results;
}

if (!fs.existsSync(targetDir) || !fs.statSync(targetDir).isDirectory()) {
  console.error(`ERROR: target directory does not exist: ${targetArg}`);
  process.exit(1);
}

const pkgPath = path.join(targetDir, "package.json");
if (!fs.existsSync(pkgPath)) {
  console.error(`ERROR: package.json not found in ${relPath(targetDir)}`);
  process.exit(1);
}

const pkgText = fs.readFileSync(pkgPath, "utf-8");
let pkgJson;
try {
  pkgJson = JSON.parse(pkgText);
} catch (err) {
  console.error(`ERROR: failed to parse ${relPath(pkgPath)}: ${err.message}`);
  process.exit(1);
}

const pkgRel = relPath(pkgPath);
const ref = (file, line) => (line ? `${file}:${line}` : file);

const reactDep = findDepInfo(pkgText, pkgJson, "react");
const tailwindDep = findDepInfo(pkgText, pkgJson, "tailwindcss");
const tailwindViteDep = findDepInfo(pkgText, pkgJson, "@tailwindcss/vite");
const tailwindPostcssDep = findDepInfo(pkgText, pkgJson, "@tailwindcss/postcss");
const ppUiDep = findDepInfo(pkgText, pkgJson, "@palmpay/ui");
const ppIconsDep = findDepInfo(pkgText, pkgJson, "@palmpay/icons");

const cssFiles = walkFiles(targetDir, new Set([".css"]));
const cssFindings = [];
for (const file of cssFiles) {
  const text = fs.readFileSync(file, "utf-8");
  const twLine = findLineNumber(text, /@import\s+["']tailwindcss["']\s*;?/);
  const tokensLine = findLineNumber(text, /@import\s+["']@palmpay\/ui\/tokens\.css["']\s*;?/);
  if (twLine !== null || tokensLine !== null) {
    cssFindings.push({
      file: relPath(file),
      twLine,
      tokensLine,
    });
  }
}

const sourceFiles = walkFiles(targetDir, new Set([".tsx", ".jsx", ".ts", ".js"]));
const providerFindings = [];
for (const file of sourceFiles) {
  const text = fs.readFileSync(file, "utf-8");
  if (!text.includes("ConfigProvider")) continue;
  const hasImport = /import\s*\{[^}]*\bConfigProvider\b[^}]*\}\s*from\s*["']@palmpay\/ui["']/s.test(
    text
  );
  if (!hasImport) continue;
  const jsxLine = findLineNumber(text, /<ConfigProvider\b/);
  if (jsxLine !== null) {
    const lineText = text.split(/\r?\n/)[jsxLine - 1] ?? "";
    const props = [];
    if (/\btheme=/.test(lineText)) props.push("theme");
    if (/\bdensity=/.test(lineText)) props.push("density");
    if (/\blocale=/.test(lineText)) props.push("locale");
    if (/\bscoped\b/.test(lineText)) props.push("scoped");
    providerFindings.push({
      file: relPath(file),
      jsxLine,
      props,
    });
  }
}

console.log(`PP-UI STACK CHECK (${relPath(targetDir)})`);
console.log(`PACKAGE  ${pkgJson.name ?? "(unnamed)"} (${pkgRel})`);

if (reactDep.found) {
  const major = parseMajorVersion(reactDep.version);
  const status = major !== null && major < 18 ? "WARN (React 18+ required)" : "OK";
  console.log(`REACT    ${status} — react@${reactDep.version} (${ref(pkgRel, reactDep.line)})`);
} else {
  console.log(`REACT    MISSING — react not listed in ${pkgRel}`);
}

if (tailwindDep.found) {
  const major = parseMajorVersion(tailwindDep.version);
  const status = major !== null && major < 4 ? "WARN (Tailwind CSS v4 required)" : "OK";
  const plugins = [];
  if (tailwindViteDep.found) {
    plugins.push(
      `@tailwindcss/vite@${tailwindViteDep.version} (${ref(pkgRel, tailwindViteDep.line)})`
    );
  }
  if (tailwindPostcssDep.found) {
    plugins.push(
      `@tailwindcss/postcss@${tailwindPostcssDep.version} (${ref(pkgRel, tailwindPostcssDep.line)})`
    );
  }
  const pluginNote = plugins.length > 0 ? `; ${plugins.join(", ")}` : "";
  console.log(
    `TAILWIND ${status} — tailwindcss@${tailwindDep.version} (${ref(pkgRel, tailwindDep.line)})${pluginNote}`
  );
} else {
  console.log(`TAILWIND MISSING — tailwindcss v4 not listed in ${pkgRel}`);
}

if (ppUiDep.found) {
  console.log(`PP_UI    OK — @palmpay/ui@${ppUiDep.version} (${ref(pkgRel, ppUiDep.line)})`);
} else {
  console.log(`PP_UI    MISSING — run \`pnpm add @palmpay/ui\` (${pkgRel})`);
}

if (ppIconsDep.found) {
  console.log(
    `PP_ICONS OK — @palmpay/icons@${ppIconsDep.version} (${ref(pkgRel, ppIconsDep.line)})`
  );
} else {
  console.log(`PP_ICONS OPTIONAL — @palmpay/icons not installed (${pkgRel})`);
}

const orderedCss = cssFindings.find((f) => f.twLine !== null && f.tokensLine !== null);
if (orderedCss) {
  if (orderedCss.tokensLine > orderedCss.twLine) {
    console.log(
      `TOKENS   OK — @palmpay/ui/tokens.css (${ref(orderedCss.file, orderedCss.tokensLine)}) is after tailwindcss (${ref(orderedCss.file, orderedCss.twLine)})`
    );
  } else {
    console.log(
      `TOKENS   ERROR — @palmpay/ui/tokens.css (${ref(orderedCss.file, orderedCss.tokensLine)}) must appear AFTER @import "tailwindcss" (${ref(orderedCss.file, orderedCss.twLine)})`
    );
  }
} else {
  const onlyTw = cssFindings.find((f) => f.twLine !== null);
  const onlyTokens = cssFindings.find((f) => f.tokensLine !== null);
  if (onlyTw && !onlyTokens) {
    console.log(
      `TOKENS   MISSING — found @import "tailwindcss" at ${ref(onlyTw.file, onlyTw.twLine)}, but missing @import "@palmpay/ui/tokens.css";`
    );
  } else if (onlyTokens && !onlyTw) {
    console.log(
      `TOKENS   WARN — found @palmpay/ui/tokens.css at ${ref(onlyTokens.file, onlyTokens.tokensLine)}, but no @import "tailwindcss" in the same file`
    );
  } else {
    console.log(
      `TOKENS   MISSING — no CSS entry with @import "tailwindcss" and @import "@palmpay/ui/tokens.css" found under ${relPath(targetDir)}`
    );
  }
}

if (providerFindings.length > 0) {
  const summary = providerFindings
    .map((p) => {
      const propNote = p.props.length > 0 ? ` [${p.props.join(", ")}]` : "";
      return `${ref(p.file, p.jsxLine)}${propNote}`;
    })
    .join(", ");
  console.log(`PROVIDER OK — <ConfigProvider> found at ${summary}`);
} else {
  console.log(
    `PROVIDER MISSING — wrap app root with <ConfigProvider> from "@palmpay/ui" (${relPath(targetDir)})`
  );
}
