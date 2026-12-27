import { defineConfig } from "vitest/config";

// Separate from vite.config.ts, whose server plugins keep a test run alive.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: { include: ["app/**/*.test.ts"], passWithNoTests: true },
});
