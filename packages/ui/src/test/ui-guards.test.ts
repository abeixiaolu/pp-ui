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

function walkFiles(dir: string, predicate: (filePath: string) => boolean): string[] {
  return readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) return walkFiles(fullPath, predicate);
      return predicate(fullPath) ? [fullPath] : [];
    })
    .toSorted();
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

describe("UI source integrity guards", () => {
  it("contains no invisible control characters in src ts/tsx files", () => {
    const allSourceFiles = walkFiles(SRC_DIR, (filePath) => /\.(ts|tsx)$/.test(filePath));
    const violations: string[] = [];
    for (const file of allSourceFiles) {
      const lines = readFileSync(file, "utf8").split("\n");
      lines.forEach((line, index) => {
        const code = findControlCharCode(line);
        if (code !== null) {
          violations.push(
            `${relative(SRC_DIR, file)}:${index + 1} (0x${code.toString(16).padStart(2, "0")})`
          );
        }
      });
    }
    expect(violations).toEqual([]);
  });
});
