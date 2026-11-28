import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globalSetup: ["./src/test/global-setup.ts"],
    // DB test files share one database, so they run one after another.
    fileParallelism: false,
  },
});
