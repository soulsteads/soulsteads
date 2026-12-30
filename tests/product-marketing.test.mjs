import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderLineup, renderReadme, readmeVersionCells } from '../scripts/render-lineup.mjs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const data = JSON.parse(read('data/products.json'));
const website = renderLineup(data, read('docs/index.html'));
const profile = renderReadme(data, read('README.md'));
const productBlock = website.split('<!-- product-cards -->')[1].split('<!-- end-product-cards -->')[0];
const cards = [...productBlock.matchAll(/<article\b[^>]*id="([^"]+)"[^>]*>[\s\S]*?<\/article>/g)];
const products = data.products.filter((p) => p.published.implementation);
const versions = readmeVersionCells(data);

for (const product of products) {
  test(`${product.name} has value-first README copy and release-scoped website copy, its own mark, and a release guide`, () => {
    const { slug, name, maturity, taggedSetup, published } = product;
    const repo = `${data.organization}/${published.repo}`;
    const card = cards.find(([, id]) => id === slug)?.[0];
    assert.ok(card, name);
    const overview = card.split('<details')[0];
    const parseText = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
    assert.ok(parseText(overview).includes(taggedSetup.summary), 'show the reviewed release-scoped website summary');
    assert.ok(profile.includes(`| [${name}](${repo})${maturity === 'preview' ? ' (source preview)' : ''} | ${versions.get(slug)} | ${product.readmeSummary} |`));
    assert.ok(overview.includes(`src="assets/product-marks/${slug}.png"`), 'give each product its own local mark');
    assert.ok(overview.includes(`href="${repo}/blob/${taggedSetup.guideRef ?? (taggedSetup.pinWebsiteGuides ? published.commit : published.ref)}/${taggedSetup.guide}"`), 'show the setup guide at the catalog’s website ref outside the details');
    if (maturity === 'preview') {
      assert.match(overview, /SOURCE PREVIEW/);
      assert.match(overview, /No prebuilt packages/);
    }
  });
}

test('the product catalog shows each public tool exactly once before the guided examples', () => {
  assert.deepEqual(cards.map(([, slug]) => slug), products.map((p) => p.slug));
  assert.ok(website.indexOf('id="products"') < website.indexOf('id="start-here"'));
});
