import { test, expect } from "@playwright/test";
test("layout", async ({ page }, info) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: info.outputPath("home.png") });
  await expect(page.locator("h1")).toHaveText("The Last City on the Moon");
  for (const url of [
    "/",
    "/saved",
    "/realities/empire",
    "/realities/republic/items/clause",
    "/realities/luna/items/ticket",
  ]) {
    await page.goto(url);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});
test("missing and cross-world URLs", async ({ request }) => {
  for (const path of [
    "/realities/unknown",
    "/realities/luna/items/bell",
    "/nowhere",
  ]) {
    const r = await request.get(path);
    expect(r.status()).toBe(404);
    expect(await r.text()).toContain("Exhibit not found");
  }
});
test("unavailable photo", async ({ page }) => {
  await page.route("**/ticket.webp", (route) => route.abort());
  await page.goto("/realities/luna/items/ticket");
  await expect(page.getByText(/Image unavailable/)).toBeVisible();
});
test("stale saves", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("almost.saved.v1", '["unknown"]'),
  );
  await page.goto("/saved");
  await expect(page.getByText(/No saved exhibitions/)).toBeVisible();
});
test("catalog read paths, disclosure and security", async ({ request }) => {
  const { worlds, route } = await import("../lib/catalog");
  for (const w of worlds)
    for (const x of w.items) {
      const res = await request.get(route(w, x));
      expect(res.status()).toBe(200);
      expect(res.headers()["content-security-policy"]).toContain(
        "frame-ancestors 'none'",
      );
      const html = await res.text();
      expect(html).toContain("Fictional evidence");
      expect(html).toContain(x.accession);
    }
});
test("tablet and narrow layouts", async ({ page }) => {
  for (const width of [320, 820, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    for (let i = 0; i < 3; i++) {
      await page.evaluate(() => document.fonts.ready);
      const cta = await page.locator(".cta").boundingBox();
      const controls = await page.locator(".controls").boundingBox();
      expect(
        cta!.y + cta!.height < controls!.y || cta!.x + cta!.width < controls!.x,
      ).toBeTruthy();
      await page.getByLabel("Next exhibition").click();
    }
  }
});
