// Optional integration suite. Dependencies live outside the repository.
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
const modules = process.env.SITE_QA_MODULES;
if (!modules)
  throw new Error("Set SITE_QA_MODULES to the external node_modules directory");
const { chromium } = await import(
  pathToFileURL(`${modules}/playwright/index.mjs`)
);
const { default: AxeBuilder } = await import(
  pathToFileURL(`${modules}/@axe-core/playwright/dist/index.mjs`)
);
const output = process.env.SITE_QA_OUTPUT || "/tmp/soulsteads-site-evidence";
await mkdir(output, { recursive: true });
// Mount docs/ at /soulsteads/ to match the GitHub Pages project site.
const base = process.env.SITE_URL || "http://127.0.0.1:8096/soulsteads/";
const browser = await chromium.launch({ headless: true, chromiumSandbox: true, executablePath: process.env.SITE_QA_BROWSER || undefined });
const results = [];
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "reduce",
    colorScheme: "dark", // The site should stay light even on a dark device.
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`);
  });
  const remoteRequests = [];
  page.on("request", (r) => {
    if (!r.url().startsWith(new URL(base).origin)) remoteRequests.push(r.url());
  });
  await page.goto(base);
  const canvas = "rgb(243, 245, 247)";
  const white = "rgb(255, 255, 255)";
  assert.equal(await page.locator("body").evaluate(el => getComputedStyle(el).backgroundColor), canvas, "Homepage canvas stays bright in dark OS mode");
  assert.equal(await page.locator(".product-card").first().evaluate(el => getComputedStyle(el).backgroundColor), white, "Raised product surface");
  assert.equal(await page.locator(".hero").evaluate(el => getComputedStyle(el).backgroundColor), "rgb(16, 24, 50)", "A dark hero creates a clear focal point without changing the catalog canvas");
  assert.deepEqual(await page.locator(".product-card").evaluateAll(cards => {
    const styles = cards.map(card => getComputedStyle(card));
    return [styles.every(style => parseFloat(style.borderBlockStartWidth) >= 3), new Set(styles.map(style => style.borderBlockStartColor)).size];
  }), [true, 7], "Each product has a distinct color accent");
  assert.equal(await page.locator('meta[name="theme-color"]').getAttribute("content"), "#f3f5f7");
  await page.getByRole("link", { name: "The lineup", exact: true }).focus();
  assert.deepEqual(
    await page.evaluate(() => {
      const style = getComputedStyle(document.activeElement);
      return [style.outlineWidth, style.outlineStyle, style.outlineColor, style.outlineOffset];
    }),
    ["3px", "solid", "rgb(20, 98, 84)", "3px"],
    "Keyboard focus ring",
  );
  for (const asset of ["lineup-map.svg", "agent-connections.svg", "agent-connections-compact.svg", "social.svg"]) {
    const pixel = await page.evaluate(async (asset) => {
      const image = new Image();
      image.src = new URL(`assets/${asset}`, document.baseURI);
      await image.decode();
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      // Sample inside rounded corners, well clear of the artwork.
      ctx.drawImage(image, -40, -20);
      return [...ctx.getImageData(0, 0, 1, 1).data];
    }, asset);
    assert.deepEqual(pixel, [255, 255, 255, 255], `${asset} canvas`);
  }
  assert.deepEqual(await page.evaluate(async () => {
    const image = new Image();
    image.src = new URL("assets/social.png", document.baseURI);
    await image.decode();
    return [image.naturalWidth, image.naturalHeight];
  }), [1280, 640], "The current website share image loads at GitHub preview size");
  const missing = await context.newPage();
  const missingResponse = await missing.goto(new URL("missing-from-browser-coverage/", base).href);
  assert.equal(missingResponse?.status(), 404, "Unknown project-subpath URL returns Pages 404");
  assert.equal(await missing.locator("body").evaluate(el => getComputedStyle(el).backgroundColor), canvas, "404 canvas");
  assert.equal(await missing.locator('meta[name="theme-color"]').getAttribute("content"), "#f3f5f7");
  assert.equal(await missing.getByRole("heading", { name: /left the page/i }).isVisible(), true);
  assert.equal(await missing.getByRole("link", { name: /Back to Soulsteads/ }).getAttribute("href"), "/soulsteads/");
  await missing.close();
  const discovery = page.locator("#browser-capabilities");
  await discovery.scrollIntoViewIfNeeded();
  assert.equal(await discovery.getByRole("heading", { name: "Choose by task" }).isVisible(), true);
  assert.equal(await discovery.getByRole("group", { name: "Filter projects by task" }).isVisible(), true);
  assert.equal(await page.locator(".capability-card:visible").count(), 7);
  const expectCapabilityFilter = async (key, ids) => {
    const button = page.locator(`[data-capability-filter="${key}"]`);
    await button.click();
    assert.equal(await button.getAttribute("aria-pressed"), "true");
    assert.equal(await page.locator(".capability-card:visible").count(), ids.length);
    for (const id of ids) assert.equal(await page.locator(`#capability-${id}`).isVisible(), true);
  };
  await expectCapabilityFilter("chat", ["agent-messaging"]);
  await expectCapabilityFilter("operate", ["agent-workboard", "agent-forge", "model-router", "agent-harness"]);
  await expectCapabilityFilter("audit", ["agent-forge", "agent-harness"]);
  await expectCapabilityFilter("skills-work", ["agent-home", "agent-workboard", "agent-skillstore"]);
  await expectCapabilityFilter("all", ["agent-home", "agent-messaging", "agent-workboard", "model-router", "agent-forge", "agent-skillstore", "agent-harness"]);
  assert.match(await page.locator("#capability-agent-messaging").innerText(), /browser.*interactive chat/i);
  assert.match(await page.locator("#capability-agent-workboard").innerText(), /read-only board view/i);
  assert.match(await page.locator("#capability-agent-workboard").innerText(), /follow.*MCP.*JSON CLI.*authenticated HTTP/i);
  assert.match(await page.locator("#capability-agent-forge").innerText(), /Browser.*workflow operations/i);
  assert.match(await page.locator("#capability-agent-forge").innerText(), /build and validate workflows.*manage schedules.*inspect runs/i);
  assert.match(await page.locator("#capability-model-router").innerText(), /Browser.*read-only dashboard/i);
  assert.match(await page.locator("#capability-model-router").innerText(), /policy and key changes.*host/i);
  assert.match(await page.locator("#capability-agent-home").innerText(), /CLI \/ local files.*management/i);
  assert.match(await page.locator("#capability-agent-skillstore").innerText(), /Browser.*catalog and reviews/i);
  assert.match(await page.locator("#capability-agent-skillstore").innerText(), /reviewers.*permissions.*install.*local CLI/i);
  for (const link of await page.locator(".capability-card .public-guide").all()) {
    assert.match(await link.getAttribute("href"), /^https:\/\/github\.com\/soulsteads\//);
  }
  await page.locator(".filter-row").waitFor();
  assert.equal(await page.locator(".product-card:visible").count(), 7);
  for (const card of await page.locator(".product-card").all()) {
    await card.locator(".product-mark").evaluate(img => img.decode());
    assert.ok(await card.locator(".card-description").evaluate(el => parseFloat(getComputedStyle(el).fontSize) >= 16));
  }
  await page.getByRole('button', { name: /Source previews/ }).click();
  assert.equal(await page.locator(".product-card:visible").count(), 1);
  assert.equal(await page.locator("#agent-harness").isVisible(), true);
  assert.match(await page.locator("#agent-harness").innerText(), /No prebuilt packages/);
  await page.locator('[data-filter="all"]').click();
  assert.equal(await page.locator("#agent-skillstore").isVisible(), true);
  const shortcut = page.locator('.hero-paths a[href="#agent-home"]');
  await shortcut.click();
  await page.getByRole('button', { name: /Source previews/ }).click();
  assert.equal(await page.locator('#agent-home').isVisible(), false);
  await shortcut.click();
  assert.equal(await page.locator('#agent-home').isVisible(), true, 'Repeat shortcut reveals the filtered destination');
  await page.locator('[data-filter="available"]').click();
  assert.equal(await page.locator(".preview-card:visible").count(), 0);
  assert.equal(await page.locator("#model-router").isVisible(), true);
  assert.equal(await page.locator(".product-card:visible").count(), 6);
  assert.equal(await page.locator('[data-filter="planned"]').count(), 0);
  assert.equal(await page.locator('.setup-choices li').count(), 7);
  await page.getByRole('link', { name: 'Agent Forge details' }).click();
  assert.equal(new URL(page.url()).hash, '#agent-forge');
  assert.equal(await page.locator('#agent-forge').isVisible(), true);
  // The fragment can stay unchanged when the lineup filter hides its target.
  await page.getByRole('button', { name: /Source previews/ }).click();
  assert.equal(await page.locator('#agent-forge').isVisible(), false);
  await discovery.locator('#capability-agent-forge').getByRole('link', { name: 'Product details' }).click();
  assert.equal(new URL(page.url()).hash, '#agent-forge');
  assert.equal(await page.locator('#agent-forge').isVisible(), true);
  await page.locator('[data-filter="all"]').click();
  assert.equal(await page.locator('[data-filter="all"]').getAttribute('aria-pressed'), 'true');
  await page.locator('[data-copy="agent-setup-prompt"]').click();
  assert.match(
    await page.evaluate(() => navigator.clipboard.readText()),
    /Keep tokens private/,
  );
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error("denied")) },
    });
  });
  await page.locator('[data-copy="agent-setup-prompt"]').click();
  assert.match(
    await page.locator("#copy-status").innerText(),
    /Clipboard unavailable/,
  );
  assert.match(
    await page.evaluate(() => window.getSelection().toString()),
    /Help me set up one Soulsteads tool/,
  );
  await page.locator("#faq summary").first().focus();
  await page.keyboard.press("Enter");
  assert.equal(await page.locator("#faq details").first().getAttribute("open"), "");
  await page.keyboard.press("Enter");
  assert.equal(
    await page
      .locator(".product-card").first()
      .evaluate((el) => getComputedStyle(el).transitionDuration),
    "0s",
  );
  const axe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  await writeFile(
    `${output}/axe.json`,
    JSON.stringify(axe.violations, null, 2),
  );
  assert.deepEqual(
    axe.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      nodes: v.nodes.map((n) => n.target),
    })),
    [],
    "Accessibility violations",
  );
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `${output}/desktop.png`, fullPage: true });
  for (const width of [320, 390, 540, 541, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    // Wait for the resize listener to apply the menu state for this width.
    await page.waitForFunction(
      (hidden) => document.querySelector(".menu-toggle").hidden === hidden,
      width > 540,
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
      `No horizontal overflow at ${width}`,
    );
    await page.locator(".product-details summary").first().click();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `Expanded setup fits ${width}px`);
    await page.locator(".product-details summary").first().click();
    if (width <= 540) {
      const menu = page.locator(".menu-toggle");
      await menu.click();
      assert.equal(await menu.getAttribute("aria-expanded"), "true");
      await page.keyboard.press("Escape");
      assert.equal(await menu.getAttribute("aria-expanded"), "false");
      await menu.click();
      await page.getByRole("link", { name: "By task", exact: true }).click();
      assert.equal(new URL(page.url()).hash, "#browser-capabilities");
      assert.equal(await menu.getAttribute("aria-expanded"), "false");
    }
    await page.locator('#start').scrollIntoViewIfNeeded();
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      `Setup has no horizontal overflow at ${width}`,
    );
    assert.equal(await page.locator("#agent-setup-prompt").isVisible(), true);
    results.push(`Responsive layout, including setup: ${width}px`);
  }
  const diagram = page.getByRole("region", { name: "Agent connections diagram" });
  const fullDiagram = page.getByRole("link", { name: "Open full-size diagram" });
  const compactDiagram = page.getByRole("link", { name: "Compact diagram" });
  await fullDiagram.focus();
  await page.keyboard.press("Tab");
  assert.equal(await diagram.evaluate(el => document.activeElement === el), false, "No dead desktop tab stop");
  assert.equal(await diagram.getAttribute("tabindex"), null);

  for (const width of [959, 960]) {
    await page.setViewportSize({ width, height: 844 });
    assert.equal(await page.locator(".connection-list").isVisible(), width < 960, "Complementary diagram breakpoint");
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForFunction(() => document.querySelector(".diagram-window").getAttribute("tabindex") === "0");
  const compactBounds = await compactDiagram.boundingBox();
  const wideBounds = await diagram.boundingBox();
  assert.ok(compactBounds.y + compactBounds.height <= wideBounds.y, "Compact link appears before the wide diagram");
  await fullDiagram.focus();
  await page.keyboard.press("Tab");
  assert.equal(await diagram.evaluate(el => document.activeElement === el), true, "Scrollable diagram is in the mobile tab order");
  await page.keyboard.press("ArrowRight");
  await page.waitForFunction(() => document.querySelector(".diagram-window").scrollLeft > 0);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.waitForFunction(() => !document.querySelector(".diagram-window").hasAttribute("tabindex"));
  assert.equal(await page.getByRole("link", { name: "Chat with my agent Agent Messaging", exact: true }).count(), 1, "Decorative arrows are excluded from shortcut names");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `${output}/mobile.png`, fullPage: true });
  const mobileAxe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  await writeFile(
    `${output}/axe-mobile.json`,
    JSON.stringify(mobileAxe.violations, null, 2),
  );
  assert.deepEqual(
    mobileAxe.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => n.target),
    })),
    [],
    "Mobile accessibility violations",
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(remoteRequests, [], "No runtime third-party requests");
  await context.close();
  const short = await browser.newContext({
    viewport: { width: 390, height: 600 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  try {
    const copyPage = await short.newPage();
    await copyPage.goto(new URL("#start", base).href);
    const button = copyPage.getByRole("button", { name: "Copy prompt" });
    const status = copyPage.locator("#copy-status");
    assert.equal(await status.getAttribute("role"), "status");
    await button.evaluate(async (el) => {
      await document.fonts.ready;
      window.scrollBy({ top: el.getBoundingClientRect().top - 348, behavior: "instant" });
      el.focus({ preventScroll: true });
    });
    const buttonBounds = await button.boundingBox();
    assert.ok(buttonBounds.y >= 0 && buttonBounds.y + buttonBounds.height <= 600);
    // Finish the initial fragment movement before measuring copy feedback.
    const settledCoordinates = () => button.evaluate(async (el) => {
      let previous;
      let settled = 0;
      const deadline = performance.now() + 3000;
      while (settled < 5) {
        await new Promise(resolve => requestAnimationFrame(resolve));
        if (performance.now() > deadline) throw new Error("Copy geometry did not settle");
        const current = [scrollY, el.getBoundingClientRect().top];
        if (previous && current.every((value, index) => value === previous[index])) {
          settled += 1;
        } else {
          settled = 0;
        }
        previous = current;
      }
      return previous;
    });
    const coordinates = await settledCoordinates();
    const assertFeedback = async (text) => {
      await copyPage.waitForFunction((prefix) =>
        document.querySelector("#copy-status").textContent.startsWith(prefix), text);
      const bounds = await status.boundingBox();
      assert.ok(bounds && bounds.y >= 0 && bounds.y + bounds.height <= 600,
        `${text} feedback must be within the 390 × 600 viewport: ${JSON.stringify(bounds)}`);
      assert.deepEqual(await settledCoordinates(), coordinates, "Copy must keep the page and button in place");
    };
    assert.equal(await button.evaluate(el => el === document.activeElement), true);
    await copyPage.keyboard.press("Enter");
    await assertFeedback("Copied.");
    assert.equal(await copyPage.evaluate(() => navigator.clipboard.readText()),
      await copyPage.locator("#agent-setup-prompt").textContent());
    await copyPage.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: () => Promise.reject(new Error("denied")) },
      });
    });
    await copyPage.keyboard.press("Enter");
    await assertFeedback("Clipboard unavailable.");
    assert.equal(await copyPage.evaluate(() => window.getSelection().toString()),
      await copyPage.locator("#agent-setup-prompt").textContent());
    assert.equal(await copyPage.evaluate(() => document.activeElement?.getAttribute("data-copy")),
      "agent-setup-prompt");
  } finally {
    await short.close();
  }

  const nojs = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
    colorScheme: "dark",
  });
  const fallback = await nojs.newPage();
  await fallback.goto(base);
  assert.equal(await fallback.locator("body").evaluate(el => getComputedStyle(el).backgroundColor), canvas, "No-JS canvas stays light in dark OS mode");
  assert.equal(await fallback.locator(".product-card:visible").count(), 7);
  assert.equal(await fallback.locator(".capability-card:visible").count(), 7);
  assert.equal(await fallback.locator(".capability-filter-row").isVisible(), false);
  assert.equal(await fallback.locator('.setup-choices li:visible').count(), 7);
  assert.equal(await fallback.getByRole('link', { name: 'Agent Harness details' }).isVisible(), true);
  assert.equal(await fallback.getByRole('link', { name: 'Agent Skillstore details' }).isVisible(), true);
  assert.equal(await fallback.locator('#agent-setup-prompt').isVisible(), true);
  for (const image of await fallback.locator('figure img').all()) {
    await image.scrollIntoViewIfNeeded();
    await image.evaluate(img => img.decode());
  }
  assert.equal(await fallback.locator("#navigation").isVisible(), true);
  assert.ok(
    await fallback.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  );
  assert.equal(await fallback.locator('.connection-list:visible').count(), 1, 'Readable phone alternative to the wide diagram');
  const compactFallback = await fallback.getByRole("link", { name: "Compact diagram" }).boundingBox();
  const wideFallback = await fallback.getByRole("region", { name: "Agent connections diagram" }).boundingBox();
  assert.ok(compactFallback.y + compactFallback.height <= wideFallback.y, "Compact link is first even without JavaScript");
  const paths = fallback.locator('.hero-paths a');
  assert.equal(await paths.count(), 3);
  for (const link of await paths.all()) {
    const target = await link.getAttribute('href');
    assert.equal(await fallback.locator(target).count(), 1, `Missing destination ${target}`);
  }
  await nojs.close();
  results.push(
    "Product filters and setup links, clipboard success/fallback, keyboard FAQ, mobile menu/Escape, reduced motion, no-JS setup and diagrams, no external requests, zero WCAG AA axe violations",
  );
  await writeFile(
    `${output}/results.json`,
    JSON.stringify({ base, results, passed: true }, null, 2),
  );
  console.log(JSON.stringify({ passed: true, results }, null, 2));
} finally {
  await browser.close();
}
