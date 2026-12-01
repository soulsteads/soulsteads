import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
const root = new URL("../", import.meta.url);
const html = readFileSync(new URL("docs/index.html", root), "utf8");
test("the official logo appears once in the page", () => {
  assert.match(html, /<header\b[^>]*>[\s\S]*?src="assets\/soulsteads-logo\.png"[\s\S]*?<\/header>/);
  assert.equal([...html.matchAll(/src="assets\/soulsteads-logo\.png"/g)].length, 1);
});
test("home and 404 use the same square PNG favicon", () => {
  const notFound = readFileSync(new URL("docs/404.html", root), "utf8");
  assert.match(html, /rel="icon"[^>]+href="assets\/favicon\.png"/);
  assert.match(notFound, /rel="icon"[^>]+href="\/soulsteads\/assets\/favicon\.png"/);
  const png = readFileSync(new URL("docs/assets/favicon.png", root));
  assert.equal(png.toString("ascii", 12, 16), "IHDR");
  assert.equal(png.readUInt32BE(16), 64);
  assert.equal(png.readUInt32BE(20), 64);
});
test("published textual files contain no personal email or private address literals", () => {
  function visit(path) {
    for (const f of readdirSync(path, { withFileTypes: true })) {
      const file = new URL(f.name + (f.isDirectory() ? "/" : ""), path);
      if (f.isDirectory()) visit(file);
      else if (!f.name.endsWith(".png")) {
        const text = readFileSync(file, "utf8");
        assert.ok(
          !/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(text),
          `Email in ${file}`,
        );
        assert.ok(
          !/\b(?:192\.168\.\d+\.\d+|100\.64\.\d+\.\d+)\b/.test(text),
          `Private address in ${file}`,
        );
        assert.ok(
          !/\/(?:home|Users)\/[a-zA-Z0-9_-]+\//.test(text),
          `Personal path in ${file}`,
        );
      }
    }
  }
  visit(new URL("docs/", root));
});
