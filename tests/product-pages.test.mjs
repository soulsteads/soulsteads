import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderStandalonePages } from '../scripts/render-lineup.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFileSync(resolve(root, path), 'utf8');
const catalog = JSON.parse(read('data/products.json'));
const products = catalog.products.filter(p => p.published.implementation);

test('every published catalog product has exactly one deterministic standalone page', () => {
  assert.equal(products.length, 9);
  assert.deepEqual(readdirSync(resolve(root, 'docs/products')).sort(),
    products.map(p => `${p.slug}.html`).sort());
  for (const [path, rendered] of renderStandalonePages(catalog)) {
    assert.equal(read(path), rendered, path);
  }
  assert.equal(renderStandalonePages(catalog).size, products.length + 1);
});

test('standalone pages use the same exact release-guide pointer, public status and limits as their homepage card', () => {
  const homepage = read('docs/index.html');
  const sitemap = read('docs/sitemap.xml');
  for (const p of products) {
    const path = `products/${p.slug}.html`;
    const page = read('docs/' + path);
    const card = homepage.match(new RegExp(`<article[^>]*id="${p.slug}"[\\s\\S]*?</article>`))?.[0];
    assert.ok(card, p.slug);
    assert.ok(card.includes(`href="${path}"`), p.slug);
    assert.ok(page.includes(`<h1>${p.name}</h1>`));
    const ref = p.taggedSetup?.guideRef ?? (p.taggedSetup?.pinWebsiteGuides ? p.published.commit : p.published.ref);
    const expected = `${catalog.organization}/${p.published.repo}/blob/${ref}/${p.taggedSetup.guide}`;
    assert.ok(card.includes(`href="${expected}"`), expected);
    assert.ok(page.includes(`href="${expected}"`), expected);
    assert.ok(page.includes(`${catalog.organization}/${p.published.repo}/releases/tag/${p.published.releaseTag}`));
    assert.ok(page.includes('<h2>Current limits</h2>'));
    const canonical = new URL(path, catalog.siteUrl).href;
    assert.ok(page.includes(`rel="canonical" href="${canonical}"`));
    assert.ok(page.includes(`property="og:url" content="${canonical}"`));
    assert.ok(sitemap.includes(`<loc>${canonical}</loc>`));
    assert.ok(page.includes(`href="../#${p.slug}"`));
    assert.doesNotMatch(page, /agent-continuity|PLANNED · NOT RELEASED/);
  }
  assert.equal((sitemap.match(/<loc>/g)||[]).length, products.length + 1);
  assert.ok(sitemap.includes(`<loc>${catalog.siteUrl}</loc>`));
});

test('every product has a local animated demo and a still preview on both pages', () => {
  const homepage = read('docs/index.html');
  for (const { slug, demo } of products) {
    const path = `assets/demos/${slug}`;
    const gif = readFileSync(resolve(root, 'docs', path + '.gif'));
    assert.equal(gif.subarray(0, 6).toString(), 'GIF89a', slug);
    assert.ok(gif.includes('NETSCAPE2.0'), `${slug} should loop`);
    assert.ok(demo.title && demo.description && demo.seconds > 0, slug);
    for (const [page, prefix] of [[homepage, ''], [read(`docs/products/${slug}.html`), '../']]) {
      assert.ok(page.includes(`popovertarget="demo-${slug}"`));
      assert.ok(page.includes(`id="demo-${slug}" popover`));
      assert.ok(page.includes(`src="${prefix}${path}.webp"`));
      assert.ok(page.includes(`src="${prefix}${path}.gif" loading="lazy"`));
      const player = page.match(new RegExp(`id="demo-${slug}" popover[\\s\\S]*?<p>([\\s\\S]*?)</p>\\s*</div>`));
      assert.ok(player?.[1]?.includes("Example workflow. The interface may differ from the linked release."), slug);
    }
  }
});

test('each chat app has a direct version-matched setup link on both entry points', () => {
  const messaging = products.find(p => p.slug === 'agent-messaging');
  const standalone = read('docs/products/agent-messaging.html');
  const homepage = read('docs/index.html');
  assert.equal(messaging.connectors.length, 7);
  for (const {name, releasePath, mode} of messaging.connectors) {
    const url = `${catalog.organization}/${messaging.published.repo}/blob/${messaging.published.commit}/${releasePath}`;
    const link = `<a href="${url}">${name} <span>${mode.toUpperCase()}</span></a>`;
    assert.ok(standalone.includes(link), name);
    assert.ok(homepage.includes(link), name);
  }
  assert.ok(standalone.indexOf('id="chat-apps"') < standalone.indexOf('Published capabilities'));
  assert.ok(standalone.includes('Guided Telegram setup supports Claude Code or Codex'));
});

test('product guides use available local assets and navigate without JS or remote runtime dependencies', () => {
  for (const p of products) {
    const path = 'docs/products/' + p.slug + '.html';
    const page = read(path);
    assert.match(page, /<main[^>]*id="main"/);
    assert.match(page, /<a class="skip" href="#main"/);
    assert.match(page, /<meta name="theme-color" content="#f3f5f7"/);
    assert.match(page, /<meta property="og:image" content="https:\/\/soulsteads\.github\.io\/soulsteads\/assets\/social\.png"/);
    assert.doesNotMatch(page, /<script\b|<link[^>]*href="https:[^"]+"[^>]*rel="stylesheet"/);
    const ids = [...page.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(ids.length, new Set(ids).size);
    for (const [, url] of page.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (url.startsWith('https://')) continue;
      if (url.startsWith('#')) { assert.ok(ids.includes(url.slice(1)), url); continue; }
      const [target, anchor] = url.split('#');
      let absolute = resolve(root, 'docs/products', target);
      if (statSync(absolute).isDirectory()) absolute = resolve(absolute, 'index.html');
      assert.ok(statSync(absolute).isFile(), absolute);
      if (anchor) assert.ok(readFileSync(absolute, 'utf8').includes(`id="${anchor}"`), url);
    }
  }
});

test('historical demo destinations retain their qualified date and point to existing recording-guide headings', () => {
  const guide = read('examples/adoption/README.md');
  const anchors = new Set([...guide.matchAll(/^## (.+)$/gm)]
    .map(m => m[1].toLowerCase().replace(/[^a-z0-9 -]/g, '').replaceAll(' ', '-')));
  let count = 0;
  for (const p of products) {
    const page = read('docs/products/' + p.slug + '.html');
    const anchor = page.match(/examples\/adoption\/README\.md#([^"]+)/)?.[1];
    if (!anchor) continue;
    count++;
    assert.ok(anchors.has(anchor), anchor);
    assert.match(page, /Recorded 2 December 2026 \(UTC\)/);
    assert.match(page, /not current-release qualification/);
  }
  assert.equal(count, 6);
});
