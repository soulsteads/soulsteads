// Maintainer tool: render 1280 × 640 preview PNGs using local Playwright.
// SITE_QA_MODULES points at node_modules containing playwright (see MAINTAIN.md).
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const modules = process.env.SITE_QA_MODULES;
if (!modules) throw new Error('Set SITE_QA_MODULES to an absolute node_modules directory containing playwright.');
const { chromium } = await import(pathToFileURL(`${modules}/playwright/index.mjs`));
const docs = new URL('../docs/', import.meta.url);
const data = JSON.parse(await readFile(new URL('../data/products.json', import.meta.url), 'utf8'));
const accents = {
  'agent-home': '#5eead4', 'agent-messaging': '#60a5fa', 'agent-workboard': '#c4b5fd',
  'model-router': '#fbbf24', 'agent-forge': '#fb923c', 'agent-skillstore': '#f472b6',
  'agent-harness': '#cbd5e1', 'agent-continuity': '#a3e635',
};
const xml = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
async function mark(path, x, y, size) {
  const png = await readFile(new URL(path, docs));
  return `<image x="${x}" y="${y}" width="${size}" height="${size}" href="data:image/png;base64,${png.toString('base64')}"/>`;
}
function wrap(text, max) {
  const lines = [''];
  for (const word of text.split(' ')) {
    if (lines.at(-1) && lines.at(-1).length + word.length + 1 > max) lines.push(word);
    else lines[lines.length - 1] = [lines.at(-1), word].filter(Boolean).join(' ');
  }
  return lines;
}
async function card(product) {
  const tint = accents[product?.slug] ?? '#a7f3df';
  const name = product?.name ?? 'Soulsteads';
  const title = product ? [name] : ['Your agents.', 'Your infrastructure.', 'Your rules.'];
  const subtitle = product ? wrap(product.tagline, 45) : ['Self-hosted infrastructure for AI agents'];
  const kind = !product ? 'SOULSTEADS' : product === data.planned ? 'SOULSTEADS  /  PLANNED · NOT RELEASED'
    : `SOULSTEADS  /  ${data.maturityLevels[product.maturity].badge}`;
  const artwork = product === data.planned ? '' : await mark(product ? `assets/product-marks/${product.slug}.png` : 'assets/soulsteads-logo.png', 90, 75, 58);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="640" viewBox="0 0 1280 640">
<title>${xml(name)} — ${xml(title.join(' '))}</title>
<rect width="1280" height="640" fill="#101832"/>
<rect width="1280" height="12" fill="${tint}"/>
<rect x="64" y="46" width="1152" height="546" rx="25" fill="none" stroke="#3a4765" stroke-width="2"/>
${artwork}
<text x="${artwork ? 169 : 90}" y="112" fill="${tint}" font-family="sans-serif" font-size="25" font-weight="bold" letter-spacing="3">${xml(kind)}</text>
${title.map((line, i) => `<text x="90" y="${product ? 281 : 238 + i * 87}" fill="${!product && i === 2 ? tint : '#ffffff'}" font-family="sans-serif" font-size="76" font-weight="bold">${xml(line)}</text>`).join('\n')}
${subtitle.map((line, i) => `<text x="92" y="${(product ? 365 : 530) + i * 53}" fill="#dce5f6" font-family="sans-serif" font-size="${product ? 42 : 38}">${xml(line)}</text>`).join('\n')}
</svg>\n`;
}

await mkdir(new URL('assets/social/', docs), { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.SITE_QA_BROWSER || undefined });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 1 });
  for (const p of [null, ...data.products.filter(p => p.published.implementation), data.planned]) {
    const path = p ? `assets/social/${p.slug}` : 'assets/social';
    const svg = await card(p);
    if (!p) await writeFile(new URL(`${path}.svg`, docs), svg);
    await page.goto(`data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`);
    if (!await page.locator('text').evaluateAll(nodes => nodes.every(node => {
      const box = node.getBBox();
      return box.x >= 90 && box.x + box.width <= 1190 && box.y + box.height <= 590;
    }))) throw new Error(`${path}: text exceeds the preview safe area`);
    await writeFile(new URL(`${path}.png`, docs), await page.screenshot());
  }
} finally {
  await browser.close();
}
