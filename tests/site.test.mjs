import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const html = readFileSync(resolve(root, "docs/index.html"), "utf8");

test("complete lineup has truthful public availability", () => {
  assert.equal((html.match(/data-status="available"/g) || []).length, 9);
  assert.equal((html.match(/data-status="preview"/g) || []).length, 0);
  assert.doesNotMatch(html, /data-(?:status|filter)="planned"|id="agent-voice"|no public implementation to install/);
  for (const name of [
    "agent-home",
    "agent-messaging",
    "agent-manager",
    "agent-forge",
    "agent-gateway",
    "model-router",
    "agent-workboard",
    "agent-skillstore",
    "agent-harness",
  ]) {
    assert.ok(html.includes(`id="${name}"`));
    assert.ok(
      html.includes(`https://github.com/soulsteads/soulsteads-${name}`),
    );
  }
  assert.doesNotMatch(html, /Forge is an early preview/);
});

test("Gateway appears with current release and setup links", () => {
  const card = html.match(/<article\b[^>]*id="agent-gateway"[\s\S]*?<\/article>/)?.[0];
  assert.ok(card);
  assert.match(card, /data-status="available"/);
  assert.match(card, /soulsteads-agent-gateway\/releases\/tag\/v0\.2\.0/);
  assert.match(card, /soulsteads-agent-gateway\/blob\/[a-f0-9]{40}\/docs\/native-releases\.md/);
});

test("Harness has released native installs and a matching product card", () => {
  const card = html.match(/<article\b[^>]*id="agent-harness"[\s\S]*?<\/article>/)?.[0];
  assert.ok(card);
  assert.match(card, /data-status="available"/);
  assert.match(card, /native archives/);
  assert.match(card, /soulsteads-agent-harness\/blob\/[a-f0-9]{40}\/docs\/START-HERE\.md#set-up-your-workspace/);
  const releases = readFileSync(resolve(root, "RELEASES.md"), "utf8");
  const installer = readFileSync(resolve(root, "install.sh"), "utf8");
  assert.match(releases, /## Agent Harness\n\n[^\n]+\n\n[^\n]+v0\.3\.0[^\n]+Linux x86-64/);
  assert.match(installer, /^harness\|agent-harness\|soulsteads-agent-harness\|v0\.3\.0\|/m);
});

test("Skillstore is released with a setup guide and no model requirement", () => {
  const card = html.match(/<article\b[^>]*id="agent-skillstore"[\s\S]*?<\/article>/)?.[0];
  assert.ok(card, "Skillstore has a product card");
  assert.match(card, /data-status="available"/);
  assert.match(card, /Python wheel/);
  assert.match(card, /soulsteads-agent-skillstore\/blob\/[a-f0-9]{40}\/docs\/quickstart\.md#quickstart/);
  assert.match(card, /no harness or model account/i);
});
test("local resources and anchor targets exist", () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, "unique element IDs");
  for (const [, link] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (link.startsWith("#")) {
      if (link.length > 1) assert.ok(ids.includes(link.slice(1)), link);
    } else if (!link.startsWith("https://")) {
      assert.ok(readFileSync(resolve(root, "docs", link)).length, link);
    }
  }
});
test("no third-party runtime requests or tracking", () => {
  assert.ok(!html.match(/<script[^>]+src="https?:/));
  assert.ok(!html.match(/<link[^>]+href="https?:/));
  const js = readFileSync(resolve(root, "docs/assets/site.js"), "utf8");
  assert.ok(!js.match(/\b(fetch|localStorage|document\.cookie|eval)\s*[.(]/));
  assert.ok(!js.includes("innerHTML"));
});
test("setup and safety information survive without JavaScript", () => {
  assert.match(html, /<ul class="setup-choices">/);
  assert.match(html, /<code id="agent-setup-prompt">/);
  assert.match(html, /not a kill switch/);
  assert.match(html, /do not sandbox/);
});

test("site uses the Gateway palette without remote fonts", () => {
  const css = readFileSync(resolve(root, "docs/assets/style.css"), "utf8");
  for (const token of [
    ["--ss-canvas", "#f3f5f7"],
    ["--ss-surface", "#ffffff"],
    ["--ss-ink", "#152333"],
    ["--ss-muted", "#526274"],
    ["--ss-border", "#d8e0e8"],
    ["--ss-control-border", "#8695a5"],
    ["--ss-action", "#146254"],
    ["--ss-action-hover", "#0d5146"],
    ["--ss-selected", "#e8f3ef"],
  ]) {
    assert.match(css, new RegExp(`${token[0]}:\\s*${token[1]}`, "i"), token[0]);
  }
  assert.match(css, /color-scheme:\s*light/);
  assert.match(css, /body\s*\{[^}]*background:\s*var\(--ss-canvas\)/s);
  assert.match(css, /font-family:\s*system-ui,/);
  assert.doesNotMatch(css, /font-family:\s*Inter/);
  assert.match(css, /outline:\s*3px solid var\(--ss-action\)/);
  assert.match(css, /outline-offset:\s*[23]px/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
});

test("Router is documented with setup links and release limitations", () => {
  const card = html.match(/<article\b[^>]*id="model-router"[\s\S]*?<\/article>/)[0];
  assert.match(card, /data-status="available"/);
  assert.match(card, /EARLY RELEASE/);
  assert.match(card, /capacity/i);
  assert.doesNotMatch(card, /not yet published|ON THE HORIZON/);
  const {published: {commit: routerRef}} = JSON.parse(readFileSync(new URL("../data/products.json", import.meta.url), "utf8"))
    .products.find(product => product.slug === "model-router");
  for (const guide of ["SETUP", "COMPATIBILITY"]) {
    assert.ok(card.includes(`soulsteads-model-router/blob/${routerRef}/docs/${guide}.md`));
  }
  const copy = card.replace(/\s+/g, " ");
  for (const phrase of ["Tailnet IPv4", "explicit loopback", "HTTP", "4001", "does not host models"]) {
    assert.ok(copy.includes(phrase), phrase);
  }
});
