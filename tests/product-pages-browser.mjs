// Optional actual static, local-only browser qualification. Playwright and
// Chromium are supplied by the operator; never disable Chromium sandboxing.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { once } from 'node:events';

const modules = process.env.SITE_QA_MODULES;
if (!modules) throw new Error('Set SITE_QA_MODULES to the external Playwright node_modules directory');
const { chromium } = await import(pathToFileURL(`${modules}/playwright/index.mjs`));
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const docs = await realpath(resolve(root, 'docs'));
const catalog = JSON.parse(await readFile(resolve(root, 'data/products.json'), 'utf8'));
const products = catalog.products.filter(p => p.published.implementation);
const mime = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.webp':'image/webp', '.gif':'image/gif',
  '.js':'application/javascript', '.txt':'text/plain; charset=utf-8' };
const prefix = '/soulsteads/';
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, 'http://127.0.0.1').pathname;
    if (!path.startsWith(prefix) || !['GET','HEAD'].includes(req.method)) throw Error('outside static site');
    let file = resolve(docs, decodeURIComponent(path.slice(prefix.length)));
    if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html');
    file = await realpath(file);
    if (!file.startsWith(docs + sep) || !mime[extname(file)]) throw Error('outside static site');
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': mime[extname(file)] });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch { res.writeHead(404); res.end(); }
});
server.listen(0, '127.0.0.1'); await once(server, 'listening');
const origin = `http://127.0.0.1:${server.address().port}`;
const base = origin + prefix;
let browser;
try {
  browser = await chromium.launch({ headless:true, chromiumSandbox:true, executablePath:process.env.SITE_QA_BROWSER || undefined });
  const sizes = [{width:1280,height:800}, {width:390,height:844}, {width:411,height:814}, {width:749,height:654}];
  let navigations = 0;
  for (const viewport of sizes) {
    const context = await browser.newContext({viewport, javaScriptEnabled:false, colorScheme:'dark', reducedMotion:'reduce'});
    try {
      const errors = [], outside = [];
      await context.route('**/*', route => {
        if (new URL(route.request().url()).origin === origin) return route.continue();
        outside.push(route.request().url()); return route.abort();
      });
      const page = await context.newPage();
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => { if (response.status() >= 400) errors.push(`HTTP ${response.status()}: ${response.url()}`); });
      for (const product of products) {
        await page.goto(base);
        const card = page.locator(`#${product.slug}`);
        const open = card.getByRole('link', {name:`Explore ${product.name}`,exact:true});
        await open.focus();
        assert.ok(await open.evaluate(el => el === document.activeElement));
        const pageUrl = base + 'products/' + product.slug + '.html';
        await Promise.all([page.waitForURL(pageUrl), page.keyboard.press('Enter')]);
        assert.equal(await page.getByRole('heading', {level:1,name:product.name,exact:true}).count(), 1);
        const heading = page.getByRole('heading', {level:1,name:product.name,exact:true});
        assert.ok(await heading.isVisible());
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${product.slug}: horizontal overflow at ${viewport.width}`);
        assert.equal(await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(243, 245, 247)');
        assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), new URL('products/' + product.slug + '.html', catalog.siteUrl).href);
        assert.ok(await page.locator('.product-guide-heading img').evaluate(async img => { await img.decode(); return img.naturalWidth > 0; }));
        const preview = page.locator('.demo-preview');
        await preview.focus();
        await page.keyboard.press('Enter');
        const demo = page.getByRole('dialog', { name: product.name + ' demo' });
        await demo.waitFor({ state: 'visible' });
        await demo.locator('img').evaluate(img => img.decode());
        assert.ok(await demo.getByText('Example workflow. The interface may differ from the linked release.', {exact:true}).isVisible(), product.slug);
        assert.ok(await demo.evaluate(el => el.scrollWidth <= el.clientWidth), product.slug);
        await page.keyboard.press('Escape');
        assert.ok(await demo.isHidden());
        assert.ok(await preview.evaluate(el => el === document.activeElement));
        const setup = page.getByRole('link',{name:`Set up ${product.name}`,exact:true});
        assert.ok(await setup.isVisible());
        assert.ok((await setup.boundingBox()).height >= 44);
        await setup.focus();
        assert.ok(await setup.evaluate(el => el === document.activeElement && getComputedStyle(el).outlineStyle !== 'none'));
        if (product.connectors?.length) {
          const connectors = page.getByRole('region', {name:'Choose a connector'}).getByRole('link');
          assert.equal(await connectors.count(), product.connectors.length);
          for (const [i, item] of product.connectors.entries()) {
            const link = connectors.nth(i);
            assert.equal(await link.getAttribute('href'), `${catalog.organization}/${product.published.repo}/blob/${product.published.commit}/${item.releasePath}`);
            await link.focus();
            assert.ok(await link.evaluate(el => el === document.activeElement && getComputedStyle(el).outlineStyle !== 'none'));
            assert.ok((await link.boundingBox()).height >= 44);
          }
        }
        const back = page.getByRole('link',{name:`Return to ${product.name} in the lineup`,exact:true});
        await back.focus();
        assert.ok(await back.evaluate(el=>el===document.activeElement));
        await Promise.all([page.waitForURL(base + '#' + product.slug), page.keyboard.press('Enter')]);
        assert.ok(await page.locator(`#${product.slug}`).isVisible());
        navigations++;
      }
      assert.deepEqual(errors, []); assert.deepEqual(outside, []);
    } finally { await context.close(); }
  }
  assert.equal(navigations, 36);
  console.log('PASS: 9 catalog guides × 4 desktop/mobile/fold proxy viewports, JS-disabled keyboard navigation, setup targets, local assets, no horizontal overflow or remote requests.');
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
