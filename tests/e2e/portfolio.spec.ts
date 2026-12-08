import { execSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { hobbies, person, projects, roles, stack } from "../../src/content/site";

const FEATURED = ["Software Factory", "KeyMuse", "CalmCove", "Taronishé", "Dogear", "Thriftshop"];

/** The Goodreads snapshot the Off duty terminal lists. */
const books: {
  read: { title: string; author: string; cover: string }[];
  toRead: unknown[];
} = JSON.parse(readFileSync("src/data/books.json", "utf8"));
const tidy = (s: string) => s.replace(/\s+/g, " ").trim();

/** A new Gmail message addressed to `to`, as the site links it. */
const gmailTo = (to: string) => `https://mail.google.com/mail/?${new URLSearchParams({ view: "cm", fs: "1", to })}`;

/** Collects console errors and failed same-origin requests while a test runs. */
function watchForErrors(page: Page, baseURL: string) {
  const origin = new URL(baseURL).origin;
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
  });
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("response", (res) => {
    const url = new URL(res.url());
    if (url.origin === origin && res.status() >= 400) {
      errors.push(`${res.status()} ${url.pathname}`);
    }
  });
  return errors;
}

/** Scrolls the whole page so lazy images get requested. */
async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
}

test.describe("page shell", () => {
  test("loads without console errors or broken requests", async ({ page, baseURL }) => {
    const errors = watchForErrors(page, baseURL!);
    await page.goto("/");
    await scrollThrough(page);
    await page.waitForLoadState("load");
    await page.waitForTimeout(1000);
    expect(errors).toEqual([]);
  });

  test("has the right title, metadata and a single h1", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("Ashwaq Khazi — Forward Deployed Engineer");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /software engineer at Inspera/,
    );
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Ashwaq Khazi");

    const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
    expect(JSON.parse(jsonLd ?? "{}")).toMatchObject({ "@type": "Person", name: person.name });
  });

  test("keeps the old mountaineering theme out", async ({ page }) => {
    await page.goto("/");
    const text = (await page.locator("body").innerText()).toLowerCase();
    for (const word of ["almanac", "ascent", "summit", "altitude", "elev.", "base camp"]) {
      expect(text, `found "${word}"`).not.toContain(word);
    }
  });

  test("has no horizontal overflow", async ({ page }) => {
    await page.goto("/");
    await scrollThrough(page);
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
  });
});

test.describe("hero", () => {
  test("introduces him as a forward deployed engineer", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator("#top");
    await expect(hero.getByRole("heading", { level: 1 })).toHaveText("Ashwaq Khazi");
    await expect(hero.getByRole("heading", { level: 1 })).toBeInViewport();
    await expect(hero.getByText(/Forward\s*deployed\s*engineer/i)).toBeVisible();
    await expect(
      hero.getByText(/I bring software, AI, and product thinking together to build things that work in the\s*real world\./),
    ).toBeVisible();
  });

  test("the résumé is reachable from the first viewport", async ({ page }) => {
    await page.goto("/");
    // The header's résumé button is always on screen; the hero's sits beside the pitch.
    await expect(
      page.getByRole("banner").getByRole("link", { name: /(Résumé|CV) \(PDF\)/ }),
    ).toBeInViewport();
  });

  test("hero actions point to the résumé, email and GitHub", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator("#top");
    const resume = hero.getByRole("link", { name: /Download résumé/ });
    await expect(resume).toHaveAttribute("href", "/Ashwaq_Khazi.pdf");
    // Email opens a new Gmail message in a new tab, already addressed.
    const email = hero.getByRole("link", { name: /^Email me in Gmail/ });
    await expect(email).toHaveAttribute("href", gmailTo(person.email));
    await expect(email).toHaveAttribute("target", "_blank");
    await expect(hero.getByRole("link", { name: /GitHub/ })).toHaveAttribute(
      "href",
      person.links.github,
    );
  });

  test("shows me.svg as drawn: not pixelated, nothing behind it", async ({ page }) => {
    await page.goto("/");
    const portrait = page.locator("#top").getByRole("img", { name: /^Portrait of Ashwaq/ });
    await expect(portrait).toBeInViewport();
    await expect(portrait).toHaveAttribute("src", "/me.svg"); // the original file, unprocessed
    await expect.poll(() => portrait.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
    await expect(portrait).toHaveCSS("image-rendering", "auto");
    expect(await page.locator("#top canvas").count()).toBe(0);
    // No disc: neither the image nor its wrapper paints a background or clips to a circle.
    for (const el of [portrait, portrait.locator("..")]) {
      await expect(el).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      await expect(el).toHaveCSS("border-top-left-radius", "0px");
    }
    // Drawn at its own aspect ratio (159 × 155.6), not squeezed into a square.
    const box = (await portrait.boundingBox())!;
    expect(Math.abs(box.width / box.height - 159 / 155.6)).toBeLessThan(0.03);
  });

  test("below lg the portrait and the title sit side by side, the name plate under them", async ({ browser }) => {
    test.slow();
    for (const width of [360, 412, 768]) {
      // Reduced motion: the pieces are measured where they settle, not mid-flight.
      const ctx = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: "reduce" });
      const page = await ctx.newPage();
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);
      const hero = page.locator("#top");
      const portrait = (await hero.getByRole("img", { name: /^Portrait of Ashwaq/ }).boundingBox())!;
      const heading = hero.getByText(/^Forward\s*deployed\s*engineer$/i);
      const title = (await heading.boundingBox())!;
      const underline = (await heading.locator("span > span").boundingBox())!; // its lowest ink
      const plate = (await page.locator("#hero-title").locator("..").boundingBox())!;
      const at = `${width}px`;
      // Same row: the title is right of the portrait and within its height.
      expect(title.x, at).toBeGreaterThanOrEqual(portrait.x + portrait.width - 1);
      expect(title.y, at).toBeGreaterThanOrEqual(portrait.y - 1);
      expect(title.y + title.height, at).toBeLessThanOrEqual(portrait.y + portrait.height + 1);
      expect(title.x + title.width, at).toBeLessThanOrEqual(width);
      // The name plate overlaps the portrait's foot, clear of the title's underline.
      expect(plate.y, at).toBeGreaterThan(underline.y + underline.height);
      expect(plate.y, at).toBeLessThan(portrait.y + portrait.height);
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(scrollWidth, at).toBeLessThanOrEqual(clientWidth);
      await ctx.close();
    }
  });

  test("shows the live time in Pune", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#top time")).toHaveText(/^\d{2}:\d{2}$/);
  });
});

test.describe("résumé", () => {
  test("the PDF is served", async ({ request }) => {
    const res = await request.get("/Ashwaq_Khazi.pdf");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("application/pdf");
    expect((await res.body()).subarray(0, 4).toString()).toBe("%PDF");
  });

  test("clicking the résumé link downloads it", async ({ page }) => {
    await page.goto("/");
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.locator("#top").getByRole("link", { name: /Download résumé/ }).click(),
    ]);
    expect(download.suggestedFilename()).toBe("Ashwaq_Khazi.pdf");
  });
});

test.describe("navigation", () => {
  // Below xl the tabs get shorter labels, so each tab is matched on either.
  for (const [label, id] of [
    [/^(Field work|Work)$/, "work"],
    [/^(Deployments|Roles)$/, "experience"],
    [/^(Toolkit|Kit)$/, "stack"],
    [/^(Off duty|Life)$/, "off-duty"],
    [/^(Contact|Mail)$/, "contact"],
  ] as const) {
    test(`the ${id} tab jumps to its section and is marked current`, async ({ page }) => {
      await page.goto("/");
      const link = page.getByRole("navigation", { name: "Sections" }).getByRole("link", {
        name: label,
      });
      await expect(link).toBeInViewport();
      await link.click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator(`#${id}`)).toBeInViewport();
      await expect(link).toHaveAttribute("aria-current", "location");
    });
  }

  test("the skip link is the first tab stop and moves focus to main", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard-only check");
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });
});

test.describe("work", () => {
  test("features six projects: five with loaded media, one drawn from its graph", async ({ page }) => {
    await page.goto("/");
    const work = page.locator("#work");
    for (const name of FEATURED) {
      await expect(work.getByRole("heading", { level: 3, name })).toBeVisible();
    }

    await scrollThrough(page);
    const images = work.locator("img");
    await expect(images).toHaveCount(5);
    for (const img of await images.all()) {
      await img.scrollIntoViewIfNeeded();
      await expect(img).toHaveAttribute("alt", /.{20,}/);
      // First request for each size makes the optimizer encode the PNG, so allow a moment.
      await expect
        .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0), {
          timeout: 20_000,
        })
        .toBe(true);
    }
  });

  test("lists every other project on the index card", async ({ page }) => {
    await page.goto("/");
    const card = page.locator("#work").getByRole("heading", { name: "Also built" }).locator("..");
    const others = projects.filter((p) => !p.media && !p.flow);
    for (const p of others) {
      await expect(card.getByText(p.name, { exact: true })).toBeVisible();
    }
  });

  test("Software Factory's print is its workflow graph, one picture with its alt text", async ({ page }) => {
    await page.goto("/");
    const sf = projects.find((p) => p.slug === "softwarefactory")!;
    const flow = sf.flow!;
    const piece = page.locator("#work article").filter({ has: page.getByRole("heading", { name: sf.name }) });
    // First in field work: the newest project, and the most forward-deployed one.
    await expect(page.locator("#work article").first()).toHaveAttribute("aria-labelledby", "work-softwarefactory");
    const graph = piece.getByRole("img", { name: flow.alt });
    await expect(graph).toBeVisible();
    await expect(graph).toContainText(flow.source);

    // Every node of every row is drawn, in order; the two human gates stand out.
    const names = flow.lanes.flat().flatMap((s) => (typeof s === "string" ? [s] : "gate" in s ? [s.gate] : s.parallel));
    const drawn = await graph.locator("ol li").evaluateAll((lis) =>
      lis.flatMap((li) => [...li.querySelectorAll(":scope > span")].flatMap((s) => {
        const inner = [...s.querySelectorAll(":scope > span")];
        return inner.length ? inner.map((i) => i.textContent!.trim()) : [s.textContent!.trim()];
      })),
    );
    expect(drawn).toEqual(names);
    await expect(graph.locator("ol")).toHaveCount(flow.lanes.length);
    // It fits its frame: nothing is cut off at any width.
    const fits = await graph.evaluate((el) => {
      const canvas = el.querySelector("[data-canvas]") as HTMLElement;
      const lanes = canvas.firstElementChild as HTMLElement;
      return el.scrollHeight <= el.clientHeight + 1 && lanes.offsetWidth <= canvas.clientWidth && lanes.offsetHeight <= canvas.clientHeight;
    });
    expect(fits).toBe(true);
    for (const gate of ["authorize", "publish_gate"]) {
      await expect(graph.getByText(gate, { exact: true })).toHaveCSS("color", "rgb(233, 184, 36)");
    }
    // Dark in both themes, as the off-duty terminal is.
    for (const theme of ["dark", "light"]) {
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await expect(graph).toHaveCSS("background-color", "rgb(13, 14, 12)");
    }
  });

  test("project links open in a new tab and point where site.ts says", async ({ page }) => {
    await page.goto("/");
    for (const p of projects) {
      for (const href of [p.live, p.github, p.paper].filter(Boolean) as string[]) {
        const link = page.locator(`#work a[href="${href}"]`);
        await expect(link, `${p.name} → ${href}`).toHaveCount(1);
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAttribute("rel", /noreferrer/);
      }
    }
  });

  test("two projects to a row, every print in the same 16:9 frame", async ({ page }) => {
    await page.goto("/");
    const frames = page.locator("#work article [data-frame]");
    await expect(frames).toHaveCount(FEATURED.length);
    // Layout sizes, untouched by the tilt.
    const boxes = await frames.evaluateAll((els) =>
      els.map((el) => {
        const f = el as HTMLElement;
        return { w: f.offsetWidth, h: f.offsetHeight, top: f.closest("article")!.offsetTop };
      }),
    );
    for (const b of boxes) {
      expect(Math.abs(b.w - boxes[0].w)).toBeLessThanOrEqual(1);
      expect(Math.abs(b.h - boxes[0].h)).toBeLessThanOrEqual(1);
      expect(Math.abs(b.w / b.h - 16 / 9)).toBeLessThan(0.02);
    }
    const width = page.viewportSize()!.width;
    if (width >= 768) {
      for (let i = 0; i < boxes.length; i += 2) expect(boxes[i + 1].top).toBe(boxes[i].top);
    }
    // Taronishé is a capture of its live landing page now, not a phone recording.
    await expect(page.locator("#work video")).toHaveCount(0);
    await expect(page.locator('#work img[src*="taronishe"]')).toHaveCount(1);
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("nothing animates in", async ({ page }) => {
    await page.goto("/");
    const names = await page
      .locator(".settle, .swing")
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).animationName));
    expect(names.length).toBeGreaterThan(0);
    expect(new Set(names)).toEqual(new Set(["none"]));
  });
});

test.describe("experience", () => {
  test("lists roles newest first with their numbers", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("#experience");
    const headings = section.getByRole("heading", { level: 3 });
    const newestFirst = [...roles].reverse().map((r) => r.company);
    await expect(headings).toContainText([...newestFirst, "Education"]);

    for (const role of roles) {
      const sheet = section.getByRole("article", { name: role.company });
      await expect(sheet.getByText(role.period)).toBeVisible();
      for (const m of role.metrics) {
        await expect(sheet.getByText(m.label)).toBeVisible();
      }
    }
    await expect(section.getByText("Circle of Excellence award").first()).toBeVisible();
  });
});

test.describe("stack", () => {
  test("shows every tool from site.ts, grouped", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("#stack");
    await expect(section.getByRole("heading", { level: 2 })).toHaveText("Toolkit");
    for (const group of ["Interface", "Services", "Delivery"]) {
      await expect(section.getByRole("heading", { name: group })).toBeVisible();
    }
    await expect(section.locator("li")).toHaveCount(stack.length);
  });
});

test.describe("contact", () => {
  test("offers email, résumé and profiles", async ({ page }) => {
    await page.goto("/");
    const contact = page.locator("#contact");
    await expect(contact.getByRole("heading", { name: "Write to me" })).toBeVisible();
    await expect(contact.getByText(person.email)).toBeVisible();
    await expect(contact.getByRole("link", { name: "Use your mail app" })).toHaveAttribute(
      "href",
      `mailto:${person.email}`,
    );
    await expect(contact.getByText(/Dispatch/)).toHaveCount(0);
    // An app window now, not a postcard: no stamp, postmark or hazard edge, no tilt.
    const win = contact.locator("[data-window]");
    await expect(win).toHaveCount(1);
    await expect(win).toHaveCSS("rotate", "none");
    await expect(win.locator("[data-title-bar]")).toHaveAttribute("aria-hidden", "true");
    await expect(win.getByRole("navigation", { name: "Elsewhere" })).toBeAttached();
    await expect(contact.locator(".hazard-edge")).toHaveCount(0);
    await expect(contact.getByText(/^(India|FDE)$/)).toHaveCount(0);
    await expect(page.locator("footer").getByText(/Set in|Built with Next/)).toHaveCount(0);
    await expect(contact.getByRole("link", { name: /Résumé/ })).toHaveAttribute(
      "href",
      "/Ashwaq_Khazi.pdf",
    );
    for (const [name, href] of [
      ["GitHub", person.links.github],
      ["LinkedIn", person.links.linkedin],
      ["Medium", person.links.medium],
      ["Substack", person.links.substack],
    ]) {
      await expect(contact.getByRole("link", { name: new RegExp(name) })).toHaveAttribute("href", href);
    }
  });

  test("copies the email address", async ({ page, context, browserName }) => {
    test.skip(browserName !== "chromium", "clipboard permissions are Chromium-only here");
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");
    await page.getByRole("button", { name: "Copy email" }).click();
    await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
    await expect(page.locator("#contact").getByRole("status")).toHaveText(
      `${person.email} copied to clipboard`,
    );
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(person.email);
    await expect(page.getByRole("button", { name: "Copy email" })).toBeVisible({ timeout: 5000 });
  });

  test("back to top floats bottom-right once the hero is gone, and returns to it", async ({ page }) => {
    await page.goto("/");
    const top = page.getByRole("link", { name: "Back to top", exact: true });
    await expect(top).toBeHidden(); // still on the hero: nothing to go back to
    await page.locator("#experience").scrollIntoViewIfNeeded();
    await expect(top).toBeVisible();
    await expect(top).toHaveCSS("position", "fixed");
    const vp = page.viewportSize()!;
    const box = (await top.boundingBox())!;
    expect(vp.width - (box.x + box.width)).toBeLessThan(40);
    expect(vp.height - (box.y + box.height)).toBeLessThan(40);
    expect(box.height).toBeGreaterThanOrEqual(44);

    // At the very bottom it rides above the status bar instead of covering it.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect
      .poll(async () => {
        const bar = (await page.locator("[data-status-bar]").boundingBox())!;
        const b = (await top.boundingBox())!;
        return b.y + b.height <= bar.y + 0.5;
      })
      .toBe(true);
    // The page ends with the status bar: no blank band below it.
    const gap = await page.evaluate(() => {
      const bar = document.querySelector("[data-status-bar]")!.getBoundingClientRect();
      return document.documentElement.scrollHeight - (window.scrollY + bar.bottom);
    });
    expect(Math.abs(gap)).toBeLessThan(1);

    await top.click();
    await expect(page.locator("#hero-title")).toBeInViewport();
  });
});

test.describe("header name selection", () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(isMobile, "the name is hidden below the md breakpoint");
  });

  const positions = (page: Page) =>
    page.evaluate(() =>
      ["header a.brand-select", "header a.brand-select > span", 'nav[aria-label="Sections"] a'].map(
        (sel) => {
          const r = document.querySelector(sel)!.getBoundingClientRect();
          return [r.x, r.y, r.width, r.height];
        },
      ),
    );

  test("appears on hover, fitted to the name, and goes when the pointer leaves", async ({
    page,
  }) => {
    await page.goto("/");
    const link = page.locator("header a.brand-select");
    const box = link.locator(".selection-box");
    await expect(box).toHaveCSS("opacity", "0");
    await expect(box).toHaveAttribute("aria-hidden", "true");
    await expect(box.locator(".selection-handle")).toHaveCount(4);
    await expect(box.locator(".selection-tag")).toHaveText("TEXT · A · top-bar.tsx");

    const before = await positions(page);
    await link.hover();
    await expect(box).toHaveCSS("opacity", "1");
    expect(await positions(page)).toEqual(before); // no layout shift

    // Hugs "Ashwaq": only a few pixels larger than the text box, and whole-pixel edges.
    const name = (await link.locator("> span").first().boundingBox())!;
    const sel = (await box.boundingBox())!;
    expect(sel.x).toBeGreaterThan(name.x - 4);
    expect(sel.x + sel.width).toBeLessThan(name.x + name.width + 6);
    expect(sel.height).toBeLessThanOrEqual(name.height + 2);
    for (const v of [sel.x, sel.y, sel.width, sel.height]) expect(Number.isInteger(v)).toBe(true);
    await expect(box).toHaveCSS("border-top-width", "1px");

    await page.mouse.move(700, 600);
    await expect(box).toHaveCSS("opacity", "0");
  });

  test("fades in 180ms, and instantly with reduced motion", async ({ page, browser }) => {
    await page.goto("/");
    await expect(page.locator("header .selection-box")).toHaveCSS("transition-duration", "0.18s");
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const reduced = await ctx.newPage();
    await reduced.goto(page.url());
    await expect(reduced.locator("header .selection-box")).toHaveCSS("transition-duration", "0s");
    await ctx.close();
  });
});

test.describe("theme", () => {
  const paperColor = (page: Page) =>
    page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);

  test("is dark by default", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.getByRole("button", { name: "Dark mode" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(await paperColor(page)).toBe("rgb(18, 19, 17)");
  });

  test("the switch flips to light and the choice survives a reload", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Dark mode" });
    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(await paperColor(page)).toBe("rgb(238, 236, 230)");

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(page.getByRole("button", { name: "Dark mode" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );

    await page.getByRole("button", { name: "Dark mode" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });

  test("a saved light choice applies before first paint", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("theme", "light"));
    // Read the theme as soon as the DOM exists, before React hydrates.
    await page.goto("/", { waitUntil: "commit" });
    await page.waitForSelector("body");
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("light");
  });

  test("light mode has no WCAG 2.2 A/AA violations (axe)", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("theme", "light"));
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await scrollThrough(page);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`),
    ).toEqual([]);
  });
});

test.describe("accessibility", () => {
  test("dark mode (default) has no WCAG 2.2 A/AA violations (axe)", async ({ page }) => {
    await page.goto("/");
    await scrollThrough(page);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const summary = results.violations.map(
      (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
    );
    expect(summary).toEqual([]);
  });

  test("every link and button has an accessible name", async ({ page }) => {
    await page.goto("/");
    const unnamed = await page.evaluate(() =>
      [...document.querySelectorAll("a, button")]
        .filter((el) => !(el.textContent?.trim() || el.getAttribute("aria-label")))
        .map((el) => el.outerHTML.slice(0, 80)),
    );
    expect(unnamed).toEqual([]);
  });

  test("keyboard focus is visible", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard-only check");
    await page.goto("/");
    await page.keyboard.press("Tab"); // skip link
    await page.keyboard.press("Tab"); // the name: its focus indicator is the selection box
    await expect(page.locator("header .selection-box")).toHaveCSS("opacity", "1");
    await page.keyboard.press("Tab"); // first section tab: the standard ring
    const outline = await page.evaluate(() => {
      const s = getComputedStyle(document.activeElement as Element);
      return `${s.outlineStyle} ${s.outlineWidth}`;
    });
    expect(outline).toMatch(/solid 2px/);
  });
});

/*
 * The FDE extras: the Figma frame stays on the header name only (tested
 * above), a command menu in the header, and the build line in the footer.
 */
test.describe("Figma frame", () => {
  test("only the header name carries one", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".selection-box")).toHaveCount(1);
    await expect(page.locator("header .selection-box")).toHaveCount(1);
    await expect(page.locator(".inspect-frame, .layout-grid")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Inspect" })).toHaveCount(0);
    await expect(page.locator("main")).not.toContainText("SECTION ·");
  });
});

test.describe("command menu", () => {
  const menu = (page: Page) => page.getByRole("dialog", { name: "Command menu" });
  const input = (page: Page) => page.getByRole("combobox", { name: "Type a command" });
  /** Ctrl+K straight after load can land before React has attached the shortcut; press until it opens. */
  const openWithKeys = (page: Page) =>
    expect(async () => {
      await page.keyboard.press("Control+k");
      await expect(menu(page)).toBeVisible({ timeout: 1000 });
    }).toPass();

  test("opens with Ctrl+K, filters, and jumps to a section with focus on its heading", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "keyboard shortcut");
    await page.goto("/");
    await expect(menu(page)).toBeHidden();
    await openWithKeys(page);
    await expect(input(page)).toBeFocused();

    // Arrow keys move the active option.
    const first = await input(page).getAttribute("aria-activedescendant");
    await page.keyboard.press("ArrowDown");
    expect(await input(page).getAttribute("aria-activedescendant")).not.toBe(first);
    await expect(page.getByRole("option", { selected: true })).toHaveText(/Field work/);

    await input(page).fill("toolkit");
    await expect(page.getByRole("option")).toHaveCount(1);
    await page.keyboard.press("Enter");
    await expect(menu(page)).toBeHidden();
    await expect(page).toHaveURL(/#stack$/);
    await expect(page.locator("#stack-title")).toBeFocused();

    // The shortcut toggles it closed too.
    await page.keyboard.press("Control+k");
    await expect(menu(page)).toBeVisible();
    await page.keyboard.press("Control+k");
    await expect(menu(page)).toBeHidden();
  });

  test("the header button opens it, and Escape hands focus back", async ({ page, isMobile }) => {
    await page.goto("/");
    const button = page.locator("header").getByRole("button", { name: /Open command menu/ });
    if (isMobile) {
      // Phones: no keyboard shortcut, and the section tabs need the room.
      await expect(button).toBeHidden();
      return;
    }
    await expect(button).toBeInViewport();
    await expect(button).toHaveAttribute("aria-keyshortcuts", /^(Control|Meta)\+K$/);
    await expect(button.locator("kbd")).toHaveText(/^(Ctrl K|⌘K)$/);
    await button.click();
    await expect(menu(page)).toBeVisible();
    await input(page).fill("nothing matches this");
    await expect(page.getByText("No matching command.")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu(page)).toBeHidden();
    await expect(button).toBeFocused();
  });

  test("switches the theme, and lists no inspect or grid commands", async ({ page }) => {
    await page.goto("/");
    await openWithKeys(page);
    await expect(page.getByRole("option", { name: /inspect|grid/i })).toHaveCount(0);
    await input(page).fill("light mode");
    await page.getByRole("option").first().click();
    // The toast only stays up for 2.2s, so check it first.
    await expect(page.getByRole("status").filter({ hasText: "Light mode" })).toHaveCount(1);
    await expect(menu(page)).toBeHidden();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe("light");
    await expect(page.getByRole("button", { name: "Dark mode" })).toHaveAttribute("aria-pressed", "false");
  });

  test("has no WCAG 2.2 A/AA violations while open (axe)", async ({ page }) => {
    await page.goto("/");
    await openWithKeys(page);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const summary = results.violations.map(
      (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
    );
    expect(summary).toEqual([]);
  });
});

test.describe("off duty", () => {
  test("is a terminal: finger prints the hobbies, ls the books read, in the owner's words", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("#off-duty");
    await expect(section.getByRole("heading", { level: 2 })).toHaveText("Off duty");
    // Between the toolkit and the contact window.
    const order = await page.evaluate(() => [...document.querySelectorAll("main > section")].map((s) => s.id));
    expect(order.indexOf("off-duty")).toBe(order.indexOf("stack") + 1);
    expect(order.indexOf("contact")).toBe(order.indexOf("off-duty") + 1);

    const term = section.locator("[data-terminal]");
    await expect(term).toHaveCount(1);
    await expect(term).toHaveCSS("rotate", "none");

    // Hobbies, under their own heading, exactly as site.ts has them.
    await expect(section.getByRole("heading", { level: 3, name: "Hobbies" })).toBeVisible();
    const terms = section.locator("dl dt");
    await expect(terms).toHaveText(hobbies.map((h) => h.name));
    await expect(section.locator("dl dd")).toHaveText(hobbies.map((h) => h.text));

    // Every book read, its cover named by title and author.
    await expect(section.getByRole("heading", { level: 3, name: "Books I've read" })).toBeAttached();
    const covers = section.getByRole("listitem").getByRole("img");
    await expect(covers).toHaveCount(books.read.length);
    expect(await covers.evaluateAll((imgs) => imgs.map((i) => i.getAttribute("alt")))).toEqual(
      books.read.map((b) => `${tidy(b.title)} by ${tidy(b.author)}`),
    );
    await expect(section.getByText(`${books.toRead.length} more books on my to-read shelf.`)).toBeAttached();

    const shelves = section.getByRole("link", { name: /My Goodreads shelves/ });
    await expect(shelves).toHaveAttribute("href", person.links.goodreads);
    await expect(shelves).toHaveAttribute("target", "_blank");

    // The typed commands are decoration; screen readers get what they print.
    for (const p of await section.locator("p:has(> span.text-run)").all()) {
      await expect(p).toHaveAttribute("aria-hidden", "true");
    }
  });

  test("stays dark in both themes, as terminals do", async ({ page }) => {
    for (const theme of ["dark", "light"]) {
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(page.locator("#off-duty .term")).toHaveCSS("background-color", "rgb(13, 14, 12)");
      await expect(page.locator("#off-duty dt").first()).toHaveCSS("color", "rgb(233, 184, 36)");
    }
  });
});

test.describe("editor tabs, screws and containers", () => {
  test("the open tab carries the accent line and joins the page; the others are plain text", async ({ page }) => {
    await page.goto("/#experience");
    const nav = page.getByRole("navigation", { name: "Sections" });
    // Wait for the scroll-spy to settle on Deployments after the jump.
    const open = nav.getByRole("link", { name: /Deployments|Roles/ });
    await expect(open).toHaveAttribute("aria-current", "location");
    await expect(nav.locator("a[aria-current=location]")).toHaveCount(1);
    const style = (sel: string, pseudo?: string) =>
      nav.locator(sel).first().evaluate(
        (el, pseudo) => {
          const cs = getComputedStyle(el, pseudo ?? null);
          return { bg: cs.backgroundColor, line: cs.height };
        },
        pseudo,
      );
    const page_bg = await page.evaluate(() => getComputedStyle(document.querySelector("header")!).backgroundColor);
    await expect(open).toHaveCSS("background-color", page_bg);
    await expect.poll(async () => (await style("a[aria-current=location]", "::before")).line).toBe("3px");
    expect((await style("a:not([aria-current])")).bg).toBe("rgba(0, 0, 0, 0)");
  });

  test("all five tabs fit without scrolling, from a 360px phone to a wide desktop", async ({ browser, baseURL }) => {
    test.slow(); // seven page loads
    for (const width of [360, 412, 640, 768, 1024, 1280, 1440]) {
      const ctx = await browser.newContext({ baseURL, viewport: { width, height: 780 }, hasTouch: width < 640, isMobile: width < 640 });
      const page = await ctx.newPage();
      await page.goto("/");
      const nav = page.getByRole("navigation", { name: "Sections" });
      await expect(nav.getByRole("link")).toHaveCount(5);
      expect(await nav.evaluate((n) => n.scrollWidth - n.clientWidth), `${width}px`).toBeLessThanOrEqual(0);
      await expect(nav.getByRole("link", { name: /^(Contact|Mail)$/ }), `${width}px`).toBeInViewport({ ratio: 1 });
      await ctx.close();
    }
  });

  test("no tape or crop marks; every paper piece is held by four decorative screws", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".tape, .crop-marks")).toHaveCount(0);
    const sets = page.locator(".screws");
    // Nameplate, 6 prints, index card, 3 role sheets.
    await expect(sets).toHaveCount(1 + FEATURED.length + 1 + roles.length);
    for (const set of await sets.all()) {
      await expect(set).toHaveAttribute("aria-hidden", "true");
      await expect(set.locator("> i")).toHaveCount(4);
    }
    // Inside their piece's corners, big enough to read as hardware.
    const print = page.locator("#work figure").first();
    await print.scrollIntoViewIfNeeded();
    const fit = await print.evaluate((fig) => {
      const f = fig.getBoundingClientRect();
      return [...fig.querySelectorAll(".screws > i")].map((s) => {
        const r = s.getBoundingClientRect();
        const inside = r.left >= f.left - 2 && r.right <= f.right + 2 && r.top >= f.top - 2 && r.bottom <= f.bottom + 2;
        return { inside, size: (s as HTMLElement).offsetWidth };
      });
    });
    for (const s of fit) {
      expect(s.inside).toBe(true);
      expect(s.size).toBeGreaterThanOrEqual(11);
    }
  });

  test("Docker: the current role runs, past roles and school have exited cleanly", async ({ page }) => {
    await page.goto("/");
    for (const role of roles) {
      const cards = page.locator(`#role-${role.id}`).locator("xpath=ancestor::article").locator("[data-container]");
      await expect(cards).toHaveCount(role.metrics.length);
      const name = role.company.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      for (const [i, card] of (await cards.all()).entries()) {
        await expect(card).toHaveAttribute("data-container", `${name}-${i + 1}`);
        await expect(card).toContainText(role.current ? "Running" : "Exited (0)");
        await expect(card).toContainText(role.metrics[i].value);
      }
    }
    const school = page.locator('#experience [data-container="pict"]');
    await expect(school).toContainText("Exited (0)");
    await expect(school.getByRole("heading", { name: "Education" })).toBeVisible();
  });

  test("Docker: the hero carries no container card", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.locator("#top [data-container]")).toHaveCount(0);
  });
});

/** Runs a git command; null where there is no git (e.g. a CI checkout without .git). */
function git(args: string) {
  try {
    return execSync(`git ${args}`, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return null;
  }
}

/*
 * One quiet nod per tool, each showing true data:
 * VS Code (header search box, footer status bar), Claude (status line),
 * GitHub (language bars), LangGraph (career graph), Grafana (gauges),
 * Linear (label dots and counts), Postman (email composer, résumé GET).
 */
test.describe("tool touches", () => {
  test("VS Code: the header search box names the workspace", async ({ page, isMobile }) => {
    test.skip(isMobile, "hidden on phones");
    await page.goto("/");
    const box = page.locator("header").getByRole("button", { name: /Open command menu/ });
    await expect(box).toContainText("portfolio");
    await box.click();
    await expect(page.getByRole("dialog", { name: "Command menu" })).toBeVisible();
  });

  test("Claude: a status line timing the current role, one at a time", async ({ page }) => {
    await page.goto("/");
    const current = roles.find((r) => r.current)!;
    const [, mon, year] = /^([A-Z][a-z]{2}) (\d{4})/.exec(current.period)!;
    const start = new Date(`${mon} 1, ${year}`);
    const now = new Date();
    const months = (now.getFullYear() - start.getFullYear()) * 12 + now.getMonth() - start.getMonth();

    const lines = page.locator("#top .claude-status");
    await expect(lines.filter({ visible: true })).toHaveCount(1);
    const line = lines.filter({ visible: true });
    await expect(line).toContainText("Deploying");
    await expect(line.locator("[data-elapsed-months]")).toHaveAttribute("data-elapsed-months", String(months));
    await expect(line.locator(".claude-spinner")).toHaveAttribute("aria-hidden", "true");
    expect(
      await line.locator(".claude-spinner > span").evaluate((el) => getComputedStyle(el).animationName),
    ).toBe("claude-spin");
  });

  test("Claude: the spinner rests on ✻ with reduced motion", async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ baseURL, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/");
    const strip = page.locator("#top .claude-status").filter({ visible: true }).locator(".claude-spinner > span");
    expect(await strip.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
    await expect(strip.locator("span").first()).toHaveText("✻");
    await ctx.close();
  });

  test("GitHub: language bars only for projects with a repo, from GitHub's numbers", async ({ page }) => {
    await page.goto("/");
    for (const p of projects.filter((p) => FEATURED.includes(p.name))) {
      const bar = page.locator(`[data-languages="${p.slug}"]`);
      if (!p.github) {
        await expect(bar).toHaveCount(0);
        continue;
      }
      // Built offline or rate-limited: the bar is simply left out.
      if (!(await bar.count())) continue;
      const legend = await bar.getByRole("listitem").allInnerTexts();
      const shares = legend.map((t) => Number(/([\d.]+)%/.exec(t)![1]));
      expect(Math.abs(shares.reduce((a, b) => a + b, 0) - 100)).toBeLessThan(0.3);

      // Compare with GitHub itself when it can be reached from here.
      const repo = new URL(p.github).pathname.slice(1);
      const res = await fetch(`https://api.github.com/repos/${repo}/languages`, {
        signal: AbortSignal.timeout(5000),
      }).catch(() => null);
      if (!res?.ok) continue;
      const bytes = (await res.json()) as Record<string, number>;
      const total = Object.values(bytes).reduce((a, b) => a + b, 0);
      const [topName, topBytes] = Object.entries(bytes).sort((a, b) => b[1] - a[1])[0];
      expect(legend[0]).toContain(topName);
      expect(legend[0]).toContain(`${((topBytes / total) * 100).toFixed(1)}%`);
    }
  });

  test("LangGraph: the career graph runs oldest to newest, current node marked", async ({ page }) => {
    await page.goto("/");
    const graph = page.getByRole("list", { name: /Career path/ });
    const names = roles.map((r) => r.company.toLowerCase().replace(/[^a-z0-9]+/g, "_"));
    // __start__ is drawn for sighted visitors only, so read the raw list.
    await expect(graph.locator("> li")).toHaveText(["__start__", ...names]);
    for (const r of roles) {
      const node = graph.getByRole("link", { name: r.company.toLowerCase().replace(/[^a-z0-9]+/g, "_") });
      await expect(node).toHaveAttribute("href", `#role-${r.id}`);
      await expect(page.locator(`#role-${r.id}`)).toHaveCount(1);
      if (r.current) await expect(node).toHaveAttribute("aria-current", "step");
      else await expect(node).not.toHaveAttribute("aria-current");
    }
  });

  test("Grafana: the current role's percentages are gauged to scale, and only those", async ({ page }) => {
    await page.goto("/");
    const current = roles.find((r) => r.current)!;
    const percents = current.metrics.filter((m) => /^\d+(\.\d+)?%$/.test(m.value));
    const gauges = page.locator("[data-gauge]");
    await expect(gauges).toHaveCount(percents.length);
    for (const m of percents) {
      const gauge = page.locator(`[data-gauge="${m.value}"]`).first();
      await gauge.scrollIntoViewIfNeeded();
      await expect(gauge).toHaveAttribute("aria-hidden", "true");
      const ratio = await gauge.evaluate((el) => {
        const track = el.firstElementChild as HTMLElement;
        return (track.firstElementChild as HTMLElement).offsetWidth / track.offsetWidth;
      });
      expect(Math.abs(ratio - parseFloat(m.value) / 100)).toBeLessThan(0.02);
    }
  });

  test("Linear: every toolkit chip has a label dot, and each group its real count", async ({ page }) => {
    await page.goto("/");
    for (const group of ["Interface", "Services", "Delivery"] as const) {
      const column = page.locator("#stack .grid > div").filter({ has: page.getByRole("heading", { name: group }) });
      const count = stack.filter((t) => t.group === group).length;
      await expect(column.getByRole("listitem")).toHaveCount(count);
      await expect(column.locator("li span.rounded-full[aria-hidden=true]")).toHaveCount(count);
      await expect(column.getByText(`${count} tools`)).toBeAttached();
    }
  });

  test("the command menu's Send an email opens Gmail, already addressed", async ({ page, context }) => {
    await context.route("https://mail.google.com/**", (route) =>
      route.fulfill({ status: 200, contentType: "text/html", body: "<title>Gmail</title>" }),
    );
    await page.goto("/");
    await expect(async () => {
      await page.keyboard.press("Control+k");
      await expect(page.getByRole("dialog", { name: "Command menu" })).toBeVisible({ timeout: 1000 });
    }).toPass();
    await page.getByRole("combobox", { name: "Type a command" }).fill("send an email");
    const [popup] = await Promise.all([page.waitForEvent("popup"), page.keyboard.press("Enter")]);
    await popup.waitForLoadState();
    expect(popup.url()).toBe(gmailTo(person.email));
    await popup.close();
  });

  test("Postman: the composer drafts the email in Gmail, in a new tab, already addressed", async ({ page, context }) => {
    // Answer for Gmail locally: the test checks the request, not Google.
    await context.route("https://mail.google.com/**", (route) =>
      route.fulfill({ status: 200, contentType: "text/html", body: "<title>Gmail</title>" }),
    );
    await page.goto("/");
    const form = page.getByRole("form", { name: /Write me an email/ });
    await form.scrollIntoViewIfNeeded();
    await expect(form).toContainText(person.email); // the "to" row
    await form.getByLabel(/subject/).fill("Hello from your portfolio");
    await form.getByLabel(/message/).fill("Line one & two\nsecond line");

    // The URL bar shows exactly what Send will open.
    const shown = await form.locator("[data-request-url]").textContent();
    const [popup] = await Promise.all([page.waitForEvent("popup"), form.getByRole("button", { name: "Send" }).click()]);
    await popup.waitForLoadState();
    const url = new URL(popup.url());
    expect(popup.url()).toBe(shown);
    expect(url.origin + url.pathname).toBe("https://mail.google.com/mail/");
    expect(url.searchParams.get("view")).toBe("cm");
    expect(url.searchParams.get("to")).toBe(person.email);
    expect(url.searchParams.get("su")).toBe("Hello from your portfolio");
    expect(url.searchParams.get("body")).toBe("Line one & two\r\nsecond line"); // forms send CRLF
    await popup.close();
  });

  test("Postman: the résumé is a GET with its real size", async ({ page }) => {
    await page.goto("/");
    const contact = page.locator("#contact");
    const kb = `${(statSync("public/Ashwaq_Khazi.pdf").size / 1024).toFixed(1)} KB`;
    const resume = contact.getByRole("link", { name: `Résumé (PDF, ${kb})` });
    await expect(resume).toBeVisible();
    await expect(resume.locator("[data-size]")).toHaveText(kb);
    await expect(resume.getByText("GET")).toHaveAttribute("aria-hidden", "true");
  });

  test("VS Code: the footer status bar reports this build", async ({ page }) => {
    await page.goto("/");
    const bar = page.locator("#contact footer");
    const branch = git("rev-parse --abbrev-ref HEAD");
    const head = git("rev-parse --short=7 HEAD");
    if (branch && branch !== "HEAD") await expect(bar).toContainText(branch);
    if (head) await expect(bar).toContainText(head);
    await expect(bar.getByText("TypeScript errors")).toBeAttached(); // the build this runs against type-checked
    await expect(bar).toContainText(/Loaded in \d+\.\d{2}s/);
    await expect(bar).toContainText("WCAG 2.2 AA · axe-checked");
    await expect(bar).toContainText(/Built \d{1,2} [A-Z][a-z]{2} \d{4}/);
    await expect(bar).toContainText("TypeScript JSX");
  });
});

test.describe("tab icon", () => {
  test("is the site's own: pixel AK on hazard yellow, as SVG, ICO and home-screen PNG", async ({ page, request }) => {
    await page.goto("/");
    const hrefs = await page
      .locator('head link[rel="icon"], head link[rel="apple-touch-icon"]')
      .evaluateAll((links) => links.map((l) => l.getAttribute("href") ?? ""));
    const find = (file: string) => hrefs.find((h) => h.startsWith(`/${file}`));
    for (const file of ["icon.svg", "favicon.ico", "apple-icon.png"]) {
      const href = find(file);
      expect(href, `${file} is linked`).toBeTruthy();
      expect((await request.get(href!)).status()).toBe(200);
    }
    // Same yellow as the site's --hazard token.
    const hazard = /--hazard:\s*(#[0-9a-f]{6})/i.exec(readFileSync("src/app/globals.css", "utf8"))![1];
    expect(await (await request.get(find("icon.svg")!)).text()).toContain(hazard);
    // The old almanac "AK." icon is gone.
    expect((await request.get("/favicon.svg")).status()).toBe(404);
  });
});
