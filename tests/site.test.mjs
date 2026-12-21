import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const html = readFileSync(resolve(root, "docs/index.html"), "utf8");

test("complete lineup has truthful public availability", () => {
  assert.equal((html.match(/data-status="available"/g) || []).length, 7);
  assert.equal((html.match(/data-status="preview"/g) || []).length, 1);
  assert.doesNotMatch(html, /data-(?:status|filter)="planned"|id="agent-voice"|no public implementation to install/);
  for (const name of [
    "agent-home",
    "agent-messaging",
    "agent-manager",
    "agent-forge",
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

test("the tool chooser links to Gateway's separate setup without changing the release filters", () => {
  const chooser = html.match(/id="products"[\s\S]*?<!-- product-filters -->/)?.[0];
  assert.ok(chooser, "tool chooser before the release filters");
  assert.match(chooser, /href="https:\/\/github\.com\/soulsteads\/soulsteads-agent-gateway#try-it">Agent Gateway setup<\/a>/);
  assert.match(chooser, /separate from the release catalog/);
});

test("Harness is discoverable as a source preview, not a Bash installer target", () => {
  const card = html.match(/<article\b[^>]*id="agent-harness"[\s\S]*?<\/article>/)?.[0];
  assert.ok(card, "Harness has a public product card");
  assert.match(card, /data-status="preview"/);
  assert.match(card, /SOURCE PREVIEW/);
  assert.match(card, /No prebuilt packages/);
  assert.match(card, /soulsteads-agent-harness\/blob\/[a-f0-9]{40}\/README\.md#install-from-source/);

  const readme = readFileSync(resolve(root, "README.md"), "utf8");
  const releases = readFileSync(resolve(root, "RELEASES.md"), "utf8");
  const installer = readFileSync(resolve(root, "install.sh"), "utf8");
  assert.match(readme, /\[Agent Harness\][^\n]*\(source preview\)/);
  assert.match(releases, /## Agent Harness\n\n[^\n]+\n\n[^\n]+ · Source only/);
  assert.doesNotMatch(installer, /^harness\|agent-harness\|/m);
});

test("Skillstore is released with a setup guide and no model requirement", () => {
  const card = html.match(/<article\b[^>]*id="agent-skillstore"[\s\S]*?<\/article>/)?.[0];
  assert.ok(card, "Skillstore has a product card");
  assert.match(card, /data-status="available"/);
  assert.match(card, /Python wheel/);
  assert.match(card, /soulsteads-agent-skillstore\/blob\/main\/README\.md#install-from-source/);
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
  for (const guide of ["SETUP", "COMPATIBILITY"]) {
    assert.ok(html.includes(`soulsteads-model-router/blob/main/docs/${guide}.md`));
  }
  const copy = card.replace(/\s+/g, " ");
  for (const phrase of ["Tailnet IPv4", "explicit loopback", "HTTP", "4001", "does not host models"]) {
    assert.ok(copy.includes(phrase), phrase);
  }
});
