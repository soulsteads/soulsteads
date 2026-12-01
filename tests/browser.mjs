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
const browser = await chromium.launch({ headless: true, executablePath: process.env.SITE_QA_BROWSER || undefined });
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
  const canvas = "rgb(245, 247, 251)";
  const white = "rgb(255, 255, 255)";
  assert.equal(await page.locator("body").evaluate(el => getComputedStyle(el).backgroundColor), canvas, "Homepage canvas stays bright in dark OS mode");
  assert.equal(await page.locator(".product-card").first().evaluate(el => getComputedStyle(el).backgroundColor), white, "Raised product surface");
  assert.equal(await page.locator('meta[name="theme-color"]').getAttribute("content"), "#f5f7fb");
  await page.getByRole("link", { name: "The lineup", exact: true }).focus();
  assert.deepEqual(
    await page.evaluate(() => {
      const style = getComputedStyle(document.activeElement);
      return [style.outlineWidth, style.outlineStyle, style.outlineColor, style.outlineOffset];
    }),
    ["3px", "solid", "rgb(67, 56, 202)", "3px"],
    "Keyboard focus ring",
  );
  for (const asset of ["lineup-map.svg", "agent-connections.svg", "agent-connections-compact.svg", "social.svg", "social.png"]) {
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
  const missing = await context.newPage();
  const missingResponse = await missing.goto(new URL("missing-from-browser-coverage/", base).href);
  assert.equal(missingResponse?.status(), 404, "Unknown project-subpath URL returns Pages 404");
  assert.equal(await missing.locator("body").evaluate(el => getComputedStyle(el).backgroundColor), canvas, "404 canvas");
  assert.equal(await missing.locator('meta[name="theme-color"]').getAttribute("content"), "#f5f7fb");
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
  await page.getByRole('button', { name: /Source previews/ }).click();
  assert.equal(await page.locator(".product-card:visible").count(), 1);
  assert.equal(await page.locator("#agent-harness").isVisible(), true);
  assert.match(await page.locator("#agent-harness").innerText(), /No prebuilt packages/);
  await page.locator('[data-filter="all"]').click();
  assert.equal(await page.locator("#agent-skillstore").isVisible(), true);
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
      .locator(".orbit-two")
      .evaluate((el) => getComputedStyle(el).animationName),
    "none",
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
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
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
      assert.equal(await menu.getAttribute("aria-expanded"), "false");
      const chatFilter = discovery.getByRole("button", { name: "Chat", exact: true });
      await chatFilter.focus();
      await chatFilter.press("Enter");
      assert.equal(await chatFilter.getAttribute("aria-pressed"), "true");
      assert.equal(await discovery.locator(".capability-card:visible").count(), 1);
      await discovery.getByRole("button", { name: "All tasks", exact: true }).press("Enter");
    }
    await page.locator('#start').scrollIntoViewIfNeeded();
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      `Setup has no horizontal overflow at ${width}`,
    );
    assert.equal(await page.locator("#agent-setup-prompt").isVisible(), true);
    results.push(`Responsive layout, including setup: ${width}px`);
  }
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
  await nojs.close();
  results.push(
    "Task-filtered browser capabilities with public guides and view/manage/CLI boundaries, product filters and setup links, clipboard success/fallback, keyboard FAQ, mobile menu/Escape, reduced motion, no-JS setup and diagrams, no external requests, zero WCAG AA axe violations",
  );
  await writeFile(
    `${output}/results.json`,
    JSON.stringify({ base, results, passed: true }, null, 2),
  );
  console.log(JSON.stringify({ passed: true, results }, null, 2));
} finally {
  await browser.close();
}
