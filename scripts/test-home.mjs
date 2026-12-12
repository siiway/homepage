// Start bun run dev first, or pass a preview URL as the first argument.
// Uses an installed Chromium browser; set BROWSER_CHANNEL=chrome for Chrome.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const baseURL = process.argv[2] ?? "http://127.0.0.1:5179";
const browser = await chromium.launch({
  channel:
    process.env.BROWSER_CHANNEL ??
    (process.platform === "win32" ? "msedge" : "chrome"),
  args: ["--enable-unsafe-swiftshader"],
});

try {
  for (const lang of ["zh", "en"]) {
    const mobile = lang === "en";
    const errors = [];
    const page = await browser.newPage({
      baseURL,
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1440, height: 900 },
      colorScheme: mobile ? "dark" : "light",
      reducedMotion: mobile ? "reduce" : "no-preference",
    });
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`/${lang}/`);
    const actions = page.locator(".tide__actions");
    const sweep = page.locator(".nav-sweep button");
    await actions.locator("button").waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator(".tide__title").innerText(), "SiiWay Team");
    assert.equal(await sweep.innerText(), "");
    assert.equal(
      await sweep.getAttribute("aria-label"),
      mobile ? "Toggle clarity" : "通透一下",
    );
    assert.deepEqual(
      await actions
        .locator("a")
        .evaluateAll((links) => links.map((a) => a.getAttribute("href"))),
      ["https://github.com/siiway", `/${lang}/about/contact`],
    );
    assert.ok(
      await page.locator(".tide__mark").evaluate((img) => img.naturalWidth > 0),
    );
    // The glass canvas extends beyond the card to draw its rim. Check actual content.
    assert.ok(
      await page.locator(".tide__copy").evaluate((card) => {
        const frame = card.getBoundingClientRect();
        return [...card.querySelectorAll("h1 span, p, a, button")].every(
          (el) => {
            const rect = el.getBoundingClientRect();
            return rect.left >= frame.left && rect.right <= frame.right;
          },
        );
      }),
    );
    const wave = page.locator("canvas[data-sweep-band]");
    async function press(button) {
      await button.click();
      if (!mobile) await wave.waitFor({ state: "attached", timeout: 5000 });
      await wave.waitFor({ state: "detached", timeout: 8000 });
    }
    const language = page.locator(".mast__language button");
    const other = mobile ? "zh" : "en";
    await press(language);
    await page.waitForURL(`**/${other}/`);
    await page
      .locator(`html[lang="${other}"] .mast__language button`)
      .waitFor();
    await press(language);
    await page.waitForURL(`**/${lang}/`);
    await page.locator(`html[lang="${lang}"] .mast__language button`).waitFor();
    await press(sweep);
    await page
      .locator("html[data-clear] .nav-sweep [aria-pressed=true]")
      .waitFor();
    await press(sweep);
    await page
      .locator("html:not([data-clear]) .nav-sweep [aria-pressed=false]")
      .waitFor();
    await press(actions.locator("button"));
    await page.locator(".member-card").first().waitFor();
    assert.equal(new URL(page.url()).pathname, `/${lang}/members/`);
    await page.goBack();
    await actions.locator("button").waitFor();
    await actions.locator('a[href*="/about/contact"]').click();
    await page.waitForURL(`**/${lang}/about/contact`);
    await page.locator(".vp-doc h1").first().waitFor();
    assert.equal(
      await page.locator(".channel-grid .channel").count(),
      mobile ? 6 : 11,
    );
    assert.equal(await page.locator('.channel[href$="/gh"]').count(), 1);
    assert.equal(
      await page
        .locator(".VPSidebar, .VPNavBar, .VPLocalSearchBox, .DocSearch")
        .count(),
      0,
    );
    await page
      .locator(".channel .tile__surface [data-glass-host]")
      .first()
      .waitFor();
    const menuButton = page.locator(
      mobile ? ".mast__menu button" : ".mast__social button",
    );
    await menuButton.click();
    await page.getByRole("menuitem", { name: "GitHub" }).waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("menu").waitFor({ state: "hidden" });
    if (mobile) {
      await menuButton.click();
      await page.getByRole("menuitem", { name: "Dev", exact: true }).click();
    } else {
      await page.getByRole("radio", { name: "开发" }).click();
    }
    await page.locator('.paper li a[href$="/ts-style"]').click();
    await page.waitForURL(`**/${lang}/dev/ts-style`);
    const sections = page.locator(".reader__sections a");
    await sections.nth(1).click();
    await page.waitForFunction(() => window.scrollY > 0 && location.hash);
    await page.locator(".reader__top").click();
    await page.waitForFunction(() => window.scrollY < 2);
    await page.locator(".reader__switcher").click();
    await page.getByRole("menuitem", { name: /Git / }).click();
    await page.waitForURL(`**/${lang}/dev/git`);
    await page
      .getByRole("heading", { level: 1, name: /^Git / })
      .first()
      .waitFor();
    await page.keyboard.press("Control+k");
    const finder = page.locator(".finder input");
    await finder.fill("TypeScript");
    const results = page.locator(".finder").getByRole("option");
    await results
      .filter({
        hasText: mobile ? "TypeScript Coding Standards" : "TypeScript 编码规范",
      })
      .first()
      .waitFor();
    await page.keyboard.press("Escape");
    await finder.waitFor({ state: "detached" });
    await page.locator(".mast__search button").click();
    await finder.fill("TypeScript");
    await results.first().click();
    await page.waitForURL(`**/${lang}/dev/ts-style`);
    if (!mobile) {
      await page.getByRole("radio", { name: "开发", checked: true }).click();
      await page.waitForURL("**/zh/dev/");
    }
    await page.goto(`/${lang}/members/`);
    const filter = page.locator(".directory-filter input");
    await page.locator(".nav-sweep button").waitFor();
    await filter.fill("not-a-member-1234");
    await page.locator('.paper [role="status"]').waitFor();
    await filter.fill("WYF9");
    await page.locator('.member-card[href="/zh/members/wyf9"]').click();
    await page.locator(".identity__card").waitFor();
    assert.equal(
      await page.locator(".identity__card strong").innerText(),
      "wyf9",
    );
    assert.equal(await page.locator(".ee-overlay").count(), 0);
    await page.locator(".journey__next").click();
    await page.waitForURL("**/zh/members/Dobastickrn");
    assert.deepEqual(errors, []);
    console.log(lang, "homepage and interior pages passed");
    await page.close();
  }
} finally {
  await browser.close();
}
