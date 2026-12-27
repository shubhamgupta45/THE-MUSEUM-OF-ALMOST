import { test, expect } from "@playwright/test";
test("lunar trail", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Enter exhibition").click();
  await page.getByText("Start investigation").click();
  await page.getByText(/Why was the printer/).click();
  await page.getByText(/Who sent the signal/).click();
  await expect(page).toHaveURL(/items\/log$/);
  await page.reload();
  await expect(page.getByText("Investigation resolved")).toBeVisible();
  await page.getByText(/View event/).click();
  await expect(page).toHaveURL(/#e4$/);
});
test("browse and save", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Next exhibition").click();
  await page.getByText("Enter exhibition").click();
  await expect(page).toHaveURL(/empire$/);
  await page.getByRole("button", { name: "Save exhibition" }).click();
  await page.getByRole("link", { name: "Saved", exact: true }).click();
  await expect(page).toHaveURL(/saved$/);
  await page.reload();
  await expect(page.locator(".card")).toHaveCount(1);
  await page.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByText("No saved exhibitions yet.")).toBeVisible();
});
test("blocked storage", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw Error();
      },
    }),
  );
  await page.goto("/realities/luna");
  await page.getByRole("button", { name: "Save exhibition" }).click();
  await expect(page.getByText(/Browser storage unavailable/)).toBeVisible();
  await page.getByRole("link", { name: "Saved", exact: true }).click();
  await expect(page.locator(".card")).toHaveCount(1);
});
test("all worlds and complete trails", async ({ page }) => {
  for (const slug of ["luna", "empire", "republic"]) {
    await page.goto("/");
    await page.getByRole("link", { name: "Exhibitions", exact: true }).click();
    await page.locator('a.card[href="/realities/' + slug + '"]').click();
    await expect(page.locator("article")).toHaveCount(5);
    await page.getByText("Start investigation").click();
    for (let n = 0; n < 2; n++) {
      await page.locator(".split a.line").click();
      await expect(page.locator(".paper")).toBeVisible();
      if (!n) await expect(page.locator(".split a.line")).toContainText("?");
    }
    await expect(page.getByText("Investigation resolved")).toBeVisible();
    await page.getByText(/Next exhibition/).click();
    await expect(page.locator("article")).toHaveCount(5);
  }
});
