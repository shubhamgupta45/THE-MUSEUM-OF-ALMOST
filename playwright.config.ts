import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 3,
  use: { baseURL: "http://127.0.0.1:3220" },
  webServer: {
    env: { OPENAI_API_KEY: "playwright-only" },
    command: "npm start -- -H 127.0.0.1 -p 3220",
    url: "http://127.0.0.1:3220",
  },
  projects: ["chromium", "webkit", "firefox"].map((browserName, i) => ({
    name: browserName,
    use: {
      browserName: browserName as "chromium" | "webkit" | "firefox",
      viewport: { width: [1440, 390, 320][i], height: 900 },
    },
  })),
});
