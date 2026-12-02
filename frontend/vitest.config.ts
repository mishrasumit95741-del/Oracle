import { defineConfig, configDefaults } from "vitest/config";
import react from "@vitejs/plugin-react";
import { readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

// The scaffold ships many empty `.test.tsx` stubs. Vitest fails a run with
// "No test suite found in file" for any included file that contains no tests.
// Discover empty test files at config load time and exclude only those, so all
// real tests (existing and future) run without maintaining a manual list.
const testsDir = resolve(process.cwd(), "tests");

function findEmptyTestFiles(dir: string): string[] {
  const found: string[] = [];
  let entries: ReturnType<typeof readdirSync>;
  try {
    entries = readdirSync(dir, { withFileTypes: true }) as unknown as ReturnType<
      typeof readdirSync
    >;
  } catch {
    return found;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      found.push(...findEmptyTestFiles(full));
    } else if (/\.test\.(ts|tsx)$/.test(entry.name) && statSync(full).size === 0) {
      found.push(full);
    }
  }
  return found;
}

const emptyTestFiles = findEmptyTestFiles(testsDir);

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    css: false,
    include: ["tests/**/*.test.{ts,tsx}"],
    exclude: [...configDefaults.exclude, ...emptyTestFiles],
    passWithNoTests: true,
  },
});