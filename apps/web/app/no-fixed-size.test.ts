import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

// The menu has many products and sizes now: no customer screen may claim one size, or a diet,
// for every product. Each product's own size comes from cakes.size_label (cake page, checkout, order page).
const webRoot = join(import.meta.dirname, "..");
const customerFiles = [
  join(webRoot, "app", "(customer)"),
  join(webRoot, "components", "bento"),
  join(webRoot, "app", "layout.tsx"),
].flatMap(sourceFiles);

function sourceFiles(path: string): string[] {
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path).flatMap((name) => {
    const child = join(path, name);
    if (statSync(child).isDirectory()) return sourceFiles(child);
    return /\.(tsx?|jsx?)$/.test(name) && !name.includes(".test.") ? [child] : [];
  });
}

const FIXED_CLAIMS = [/10 ס"מ/, /10 ס״מ/, /cakeDiameter/, /ללא גלוטן/, /טבעונ/, /בנטו אישי/];

describe("customer screens: no size or diet claimed for every product", () => {
  it("finds the customer source files", () => {
    expect(customerFiles.length).toBeGreaterThan(5);
  });

  it.each(FIXED_CLAIMS.map((re) => [re.source, re] as const))("never say %s", (_name, re) => {
    const offenders = customerFiles.filter((file) => re.test(readFileSync(file, "utf8"))).map((f) => relative(webRoot, f));
    expect(offenders).toEqual([]);
  });
});
