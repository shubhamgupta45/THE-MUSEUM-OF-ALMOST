import { test, expect } from "@playwright/test";
import { worlds } from "../lib/catalog";
import { readFileSync } from "node:fs";
test("same-origin guard and invalid input", async ({ request, baseURL }) => {
  expect((await request.post("/api/generate", { data: {} })).status()).toBe(
    403,
  );
  expect(
    (
      await request.post("/api/generate", {
        headers: { origin: baseURL! },
        data: { idea: "short" },
      })
    ).status(),
  ).toBe(400);
});
test("private exhibition persists, resumes and deletes", async ({ page }) => {
  const w = worlds[0];
  const world = {
    title: w.title,
    summary: w.premise,
    style: "silver",
    landscape: "lunar city",
    rules: w.rules,
    divergence: w.divergence,
    events: w.events.map((e) => ({ ...e, history: e.description })),
    artifacts: w.items
      .filter((x) => x.type === "Artifact")
      .map((x) => ({ ...x, appearance: "silver object" })),
    documents: w.items.filter((x) => x.type === "Document"),
  };
  let attempts = 0;
  await page.route("**/api/generate", (route) => {
    if (route.request().postDataJSON().idea)
      return route.fulfill({ json: { world } });
    if (++attempts === 2)
      return route.fulfill({ status: 502, json: { error: "image failed" } });
    return route.fulfill({
      json: {
        image:
          "data:image/webp;base64," + readFileSync("public/key.webp", "base64"),
      },
    });
  });
  await page.goto("/create");
  await page.getByText(/What if oceans/).click();
  await page.getByRole("button", { name: "Create reality" }).click();
  await expect(page.getByText(/Illustration paused/)).toBeVisible();
  await page.getByText(/Saved on this browser →/).click();
  await expect(page.locator(".personal .card")).toHaveCount(1);
  await page.reload();
  await page.locator(".personal .card").click();
  await page.getByText("Resume illustrations").click();
  await expect(page.getByText("Create another →")).toBeVisible();
  expect(attempts).toBe(5);
  await page.reload();
  await expect(page.locator("article")).toHaveCount(5);
  await expect(page.locator(".studio img")).toHaveCount(4);
  await page.locator("summary").nth(1).click();
  await expect(page.locator(".paper").first()).toBeVisible();
  await page.goto("/saved");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByText("Delete reality").click();
  await expect(page.getByText(/Your creations will/)).toBeVisible();
});
