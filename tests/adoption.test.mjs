import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const data = JSON.parse(read('data/products.json'));
const home = read('docs/index.html');
const sitemap = read('docs/sitemap.xml');

test('standalone page navigation and images resolve under the Pages project prefix', () => {
  const slugs = [...data.products.filter(p => p.published.implementation), data.planned].map(p => p.slug);
  for (const slug of slugs) {
    const url = new URL(`products/${slug}.html`, data.siteUrl);
    const page = read(`docs/products/${slug}.html`);
    for (const [, href] of page.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const target = new URL(href, url);
      if (!target.href.startsWith(data.siteUrl)) continue;
      const path = target.pathname.slice(new URL(data.siteUrl).pathname.length);
      const file = path.endsWith('/') || path === '' ? `${path}index.html` : path;
      const contents = read(`docs/${file}`);
      if (target.hash) assert.ok(contents.includes(`id="${target.hash.slice(1)}"`), target.href);
    }
  }
});

test('social cards are lightweight 1280 × 640 PNG previews', () => {
  for (const file of ['social.png', ...[...data.products, data.planned].map(p => `social/${p.slug}.png`)]) {
    const png = Buffer.from(readFileSync(new URL(`../docs/assets/${file}`, import.meta.url)));
    assert.equal(png.toString('ascii', 12, 16), 'IHDR', file);
    assert.equal(png.readUInt32BE(16), 1280, file);
    assert.equal(png.readUInt32BE(20), 640, file);
    assert.ok(png.length < 1_000_000, file);
  }
});

test('homepage states the ownership promise and offers task and documentation links', () => {
  const hero = home.match(/<section class="hero wrap"[\s\S]*?<\/section>/)?.[0] ?? '';
  assert.match(hero, /Your agents\. <span>Your infrastructure\.<\/span> <em>Your rules\.<\/em>/);
  assert.match(hero, /href="#start-here">Get Started/);
  assert.match(hero, /href="#products">Explore the Ecosystem/);
  assert.match(hero, /href="[^"]+RELEASES\.md">Documentation/);
  assert.match(home, /<link rel="canonical" href="https:\/\/soulsteads\.github\.io\/soulsteads\/"/);
});

test('every released or preview product has a reachable standalone page with release-scoped setup and sharing metadata', () => {
  for (const product of data.products.filter(p => p.published.implementation)) {
    const { slug, published, taggedSetup } = product;
    const route = `products/${slug}.html`;
    const page = read(`docs/${route}`);
    assert.ok(home.includes(`href="${route}"`), route);
    assert.ok(page.includes(`<link rel="canonical" href="${data.siteUrl}${route}"`), route);
    assert.ok(page.includes(`<meta property="og:url" content="${data.siteUrl}${route}"`), route);
    assert.ok(sitemap.includes(`<loc>${data.siteUrl}${route}</loc>`), route);
    assert.ok(page.includes(`${data.organization}/${published.repo}/blob/${published.releaseTag}/${taggedSetup.guide}`), route);
    assert.match(page, /Who it’s for[\s\S]*How it fits[\s\S]*Current limits/);
    assert.match(page, /<h1 id="product-title">/);
  }
});

test('planned Continuity is discoverable without looking installable', () => {
  const route = 'products/agent-continuity.html';
  const page = read(`docs/${route}`);
  assert.match(page, /Planned · not released/);
  assert.match(page, /No public installation or migration path/);
  assert.doesNotMatch(page, /\/releases|\/soulsteads-agent-continuity|data-status=/);
  assert.ok(home.includes(`href="${route}"`));
  assert.ok(sitemap.includes(`<loc>${data.siteUrl}${route}</loc>`));
  assert.doesNotMatch(read('install.sh'), /^continuity\|/m);
});

test('product pages link to scoped recordings or label the unrecorded Telegram path', () => {
  for (const product of data.products.filter(p => p.published.implementation)) {
    const page = read(`docs/products/${product.slug}.html`);
    assert.match(page, /<h2>Try it with disposable data<\/h2>/, product.slug);
    assert.ok(page.includes(`examples/adoption/README.md#${product.slug}-`), product.slug);
    if (product.slug === 'agent-messaging') {
      assert.match(page, /not a live recording/);
      assert.doesNotMatch(page, /\/recordings\//);
    } else {
      assert.match(page, /\/recordings\/[a-z]+\.cast/);
    }
  }
  assert.doesNotMatch(read('docs/products/agent-continuity.html'), /Try it with disposable data/);
});

test('the Workboard capture leads to the recorded coordination run', () => {
  const demo = home.match(/<section id="demo"[\s\S]*?<\/section>/)?.[0] ?? '';
  assert.match(demo, /examples\/adoption\/README\.md#agent-workboard-claim-submit-review-close/);
  assert.match(demo, /scripted workers/);
});
