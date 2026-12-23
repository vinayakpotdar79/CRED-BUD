import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { globalSetup: "./test/database.ts", include: ["src/**/*.test.ts"] },
});
