import { existsSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { person } from "../../src/content/site";
import { ugc } from "../../src/content/ugc";

test.describe("/ugc", () => {
  test("loads without errors, with its own title and one h1", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    const res = await page.goto("/ugc");
    expect(res?.status()).toBe(200);
    await expect(page).toHaveTitle(ugc.meta.title);
    await expect(page.locator("h1")).toHaveText(/Tech videos by\s+a real engineer/);
    await page.waitForLoadState("load");
    expect(errors).toEqual([]);
  });

  test("each demo is a video when its file exists, a plate until then", async ({ page }) => {
    await page.goto("/ugc");
    await expect(page.locator("[data-demo]")).toHaveCount(ugc.demos.items.length);
    for (const demo of ugc.demos.items) {
      const card = page.locator(`[data-demo="${demo.id}"]`);
      const ready = existsSync(`public/ugc/${demo.id}.mp4`);
      await expect(card.getByRole("heading", { name: demo.brand })).toBeVisible();
      await expect(card.getByRole("button", { name: `Play the ${demo.brand} video` })).toHaveCount(ready ? 1 : 0);
      await expect(card.getByText(ugc.demos.pending)).toHaveCount(ready ? 0 : 1);
    }
  });

  test("the hero cover plays the intro", async ({ page }) => {
    await page.goto("/ugc");
    await page.getByRole("button", { name: "Play the intro video" }).click();
    const video = page.getByRole("dialog", { name: "intro video" }).locator("video");
    await expect(video).toHaveAttribute("src", "/ugc/intro.mp4");
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0);
  });

  test("a cover opens its video, which plays, and Escape closes it", async ({ page }) => {
    const requested: string[] = [];
    page.on("request", (r) => r.url().endsWith(".mp4") && requested.push(r.url()));
    await page.goto("/ugc");
    await page.waitForLoadState("load");
    expect(requested).toEqual([]); // nothing heavy until someone asks for it
    const cover = page.getByRole("button", { name: "Play the Wispr Flow video" });
    await cover.click();
    const video = page.getByRole("dialog", { name: "Wispr Flow video" }).locator("video");
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0);
    await page.getByRole("button", { name: "Close video" }).focus();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.locator("dialog video")).toHaveCount(0);
    await expect(cover).toBeFocused();
  });

  test("the calls to action go where they say", async ({ page }) => {
    await page.goto("/ugc");
    const emails = page.getByRole("link", { name: /^Email me in Gmail/ });
    await expect(emails).toHaveCount(2);
    for (const link of await emails.all()) {
      const url = new URL((await link.getAttribute("href"))!);
      expect(url.searchParams.get("to")).toBe(person.email);
    }
    await expect(page.getByRole("link", { name: ugc.header.cta })).toHaveAttribute("href", "#contact");
    await expect(page.getByRole("link", { name: ugc.why.proof.link })).toHaveAttribute("href", "/");
  });

  for (const width of [320, 390, 768, 1440]) {
    test(`nothing overflows at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/ugc");
      await page.evaluate(() => document.fonts.ready);
      const { page: overflow, plates } = await page.evaluate(() => ({
        page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        plates: [...document.querySelectorAll("[data-demo] .swatch")].filter(
          (el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1,
        ).length,
      }));
      expect(overflow).toBeLessThanOrEqual(0);
      expect(plates).toBe(0);
    });
  }

  for (const theme of ["dark", "light"]) {
    test(`${theme} mode has no WCAG 2.2 A/AA violations (axe)`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
      await page.goto("/ugc");
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(
        results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`),
      ).toEqual([]);
    });
  }
});
