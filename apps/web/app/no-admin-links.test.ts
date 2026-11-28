import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

// D-41: no customer screen links to the admin area.
// Customer screens live in app/(customer) and use components/bento. Admin-only parts live in components/admin.
const webRoot = join(import.meta.dirname, "..");
const customerDirs = [join(webRoot, "app", "(customer)"), join(webRoot, "components", "bento")];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(tsx?|jsx?)$/.test(name) && !name.includes(".test.") ? [path] : [];
  });
}

describe("customer screens (D-41)", () => {
  const files = customerDirs.flatMap(sourceFiles);

  it("finds the customer source files", () => {
    expect(files.length).toBeGreaterThan(5);
  });

  it("never mention /admin", () => {
    const offenders = files
      .filter((file) => /\/admin\b/.test(readFileSync(file, "utf8")))
      .map((file) => relative(webRoot, file));
    expect(offenders).toEqual([]);
  });
});
