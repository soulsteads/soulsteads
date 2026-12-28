import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { renderDiagramMarks, renderLineup, renderReadme, renderReleases, renderSetupSkill } from "../scripts/render-lineup.mjs";
const data=JSON.parse(readFileSync(new URL("../data/products.json",import.meta.url),"utf8"));
const html=readFileSync(new URL("../docs/index.html",import.meta.url),"utf8");
const readme=readFileSync(new URL("../README.md",import.meta.url),"utf8");
const releasesDoc=readFileSync(new URL("../RELEASES.md",import.meta.url),"utf8");
const skill=readFileSync(new URL("../.agents/skills/soulsteads-setup/SKILL.md",import.meta.url),"utf8");
test("committed lineup exactly reflects public source data",()=>{
  assert.equal(renderLineup(data,html),html);
  assert.equal(renderReadme(data,readme),readme);
  assert.equal(renderReleases(data,releasesDoc),releasesDoc);
  assert.equal(renderSetupSkill(data,skill),skill);
  assert.doesNotMatch(html, /data-filter="preview"/);
  for(const product of data.products.filter(p=>p.published.implementation))assert.ok(html.includes(`id="${product.slug}"`));
  for(const item of data.faq)assert.ok(html.includes(item.q));
  assert.doesNotMatch(html,/undefined/);
});
test("diagram tiles embed the current product glyphs without changing suite or runtime marks", () => {
  const css = readFileSync(new URL("../docs/assets/style.css", import.meta.url), "utf8");
  const siteMark = /\.product-mark\s*{([^}]+)}/.exec(css)[1];
  assert.doesNotMatch(siteMark, /filter:/);
  const paths = new Set();
  for (const {slug} of data.products.filter(p => p.published.implementation)) {
    const source = readFileSync(new URL(`../docs/assets/product-marks/${slug}.svg`, import.meta.url), 'utf8');
    assert.ok(html.includes(`src="assets/product-marks/${slug}.png"`), slug);
    assert.doesNotMatch(source, /<script|href=|<foreignObject/);
    const drawing = [...source.matchAll(/<path d="([^"]+)"/g)].map(match => match[1]).join(' ');
    assert.ok(drawing && !paths.has(drawing), `distinct icon for ${slug}`);
    paths.add(drawing);
  }
  for (const name of ["agent-connections", "agent-connections-compact", "lineup-map"]) {
    const svg = readFileSync(new URL(`../docs/assets/${name}.svg`, import.meta.url), "utf8");
    assert.equal(renderDiagramMarks(name, svg), svg, `${name} product tiles are current`);
    const messaging = /<symbol id="glyph-messaging"[^>]*>([\s\S]*?)<\/symbol>/.exec(svg)[1];
    const siteGlyph = readFileSync(new URL("../docs/assets/product-marks/agent-messaging.png", import.meta.url));
    assert.doesNotMatch(messaging, /<rect|fill="#111827"/);
    assert.doesNotMatch(messaging, /filter:/);
    const embeddedGlyph = /href="data:image\/png;base64,([A-Za-z0-9+/=]+)"/.exec(messaging)[1];
    assert.deepEqual(Buffer.from(embeddedGlyph, "base64"), siteGlyph);
    for (const [id, slug] of [["home", "agent-home"], ["router", "model-router"]]) {
      const symbol = new RegExp(`<symbol id="glyph-${id}"[^>]*>([\\s\\S]*?)<\\/symbol>`).exec(svg)[1];
      assert.doesNotMatch(symbol, /<rect|filter:brightness/);
      const embedded = /href="data:image\/png;base64,([A-Za-z0-9+/=]+)"/.exec(symbol)[1];
      const glyph = readFileSync(new URL(`../docs/assets/product-marks/${slug}.png`, import.meta.url));
      assert.deepEqual(Buffer.from(embedded, "base64"), glyph);
    }
    assert.doesNotMatch(svg, /<image[^>]*href="(?!data:image\/png;base64,)/);
  }
  const wide = readFileSync(new URL("../docs/assets/agent-connections.svg", import.meta.url), "utf8");
  const compact = readFileSync(new URL("../docs/assets/agent-connections-compact.svg", import.meta.url), "utf8");
  const logo = /<image id="suite-logo"[^>]*aria-hidden="true" href="data:image\/png;base64,([A-Za-z0-9+/=]+)"/.exec(wide)[1];
  const logoAsset = readFileSync(new URL("../docs/assets/soulsteads-diagram-logo.png", import.meta.url));
  assert.deepEqual(Buffer.from(logo, "base64"), logoAsset);
  assert.equal(logoAsset.readUInt32BE(16), 144);
  assert.equal(logoAsset.readUInt32BE(20), 164);
  assert.doesNotMatch(compact, /id="suite-logo"/);
  const forgePanel = /<g id="standalone-forge">([\s\S]*?)<\/g>/.exec(wide)[1];
  assert.match(forgePanel, /fill="#fff7ed" stroke="#efd9bc"/);
  assert.match(forgePanel, /fill="#8b4b12">AUTOMATE SEPARATELY/);
  for (const id of ["harness", "gateway"]) {
    const symbol = new RegExp(`<symbol id="glyph-${id}"[^>]*>([\\s\\S]*?)<\\/symbol>`).exec(wide)[1];
    assert.doesNotMatch(symbol, /<rect|filter:brightness/);
    const bytes = /href="data:image\/png;base64,([A-Za-z0-9+/=]+)"/.exec(symbol)[1];
    assert.deepEqual(Buffer.from(bytes, 'base64'), readFileSync(new URL(`../docs/assets/product-marks/agent-${id}.png`, import.meta.url)));
  }
  assert.doesNotMatch(/<symbol id="glyph-runtime"[^>]*>([\s\S]*?)<\/symbol>/.exec(wide)[1], /<image/);
  assert.doesNotMatch(/<symbol id="glyph-harness"[^>]*>([\s\S]*?)<\/symbol>/.exec(compact)[1], /<image/);
});
test("regeneration updates counts and FAQ without publishing the catalog review date",()=>{
  const changed=structuredClone(data);
  changed.factsCheckedOn="2030-01-02";
  changed.products.find(p=>p.maturity==="early").maturity="preview";
  changed.faq[0]={q:"Updated fixture question?",a:"Updated fixture answer."};
  const rendered=renderLineup(changed,html);
  assert.ok(!rendered.includes(changed.factsCheckedOn), 'review date must not appear on the website');
  assert.match(rendered,/data-filter="available"[^>]*>[^<]*<span>08<\/span>/);
  assert.match(rendered,/data-filter="preview"[^>]*>[^<]*<span>01<\/span>/);
  assert.ok(rendered.includes("Updated fixture answer."));
  assert.equal(renderLineup(changed,rendered),rendered);
  assert.ok(!renderReadme(changed,readme).includes(changed.factsCheckedOn), 'review date must not appear in the README');
  assert.ok(!renderReleases(changed,releasesDoc).includes(changed.factsCheckedOn), 'review date must not appear in the release catalog');
});

test('the connection diagram is accompanied by all declared notes and limits', () => {
  const changed = structuredClone(data);
  changed.composition.notes.push('Second connection note.');
  changed.composition.limits.push('Second connection limit.');
  const rendered = renderLineup(changed, html);
  const section = rendered.match(/<!-- optional-combination -->([\s\S]+?)<!-- end-optional-combination -->/)[1];
  for (const item of [...changed.composition.notes, ...changed.composition.limits]) {
    assert.ok(section.includes(item), item);
  }
});

test('README and public site point to a separate release catalog', () => {
  assert.doesNotMatch(readme, /^## Released on GitHub$/m, 'the full release catalog stays out of the README');
  assert.match(readme, /\]\(RELEASES\.md\)/);
  assert.match(readme, /<a name="released-on-github"><\/a>/, 'preserve old catalog bookmarks');
  assert.doesNotMatch(readme, /\/releases\/tag\//);

  const catalogUrl = `${data.organization}/soulsteads/blob/main/RELEASES.md`;
  const siteCatalogLinks = [...html.matchAll(/href="([^"]+)">release catalog<\/a>/g)].map(([, href]) => href);
  assert.ok(siteCatalogLinks.length > 0, 'the website offers the release catalog');
  assert.ok(siteCatalogLinks.every(href => href === catalogUrl));
  const llms = readFileSync(new URL('../docs/llms.txt', import.meta.url), 'utf8');
  assert.ok(llms.includes(`](${catalogUrl})`));
});

test('Tools at a glance links each product name to its GitHub repository', () => {
  const lineup = readme.split('<!-- readme-lineup -->')[1]?.split('<!-- end-readme-lineup -->')[0];
  assert.ok(lineup, 'the README keeps the product overview');
  const products = data.products.filter(p => p.published.implementation);
  const [header, divider, ...rows] = lineup.trim().split('\n');
  assert.equal(header, '|  | Tool | What it does |');
  assert.equal(divider, '|---|---|---|');
  assert.deepEqual(rows, products.map(p => {
    const icon = `<img src="docs/assets/product-marks/${p.slug}.png" alt="" width="28" height="28">`;
    const name = `[${p.name}](${data.organization}/${p.published.repo})`;
    if (!p.published.releaseTag) return `| ${icon} | ${name} (source preview) | ${p.purpose} |`;
    const suffix = p.maturity === 'preview' ? ' (source preview)' : '';
    return `| ${icon} | ${name}${suffix} | ${p.taggedSetup.summary} |`;
  }));
});

test('the separate catalog gives each tagged tool a purpose and matching links', () => {
  const text = renderReleases(data, releasesDoc);
  assert.match(text, /downloads and checksums/i);
  const releases = text.split('<!-- release-catalog -->')[1]?.split('<!-- end-release-catalog -->')[0];
  assert.ok(releases, 'the catalog has a generated release section');
  const [tagged, preview] = releases.split('\n## Public source preview\n');
  const entries = tagged.split('\n## ').slice(1);
  const products = data.products.filter(p => p.published.implementation && p.published.releaseTag);
  assert.deepEqual(entries.map(entry => entry.split('\n')[0]), products.map(p => p.name));
  assert.doesNotMatch(text, /No release to install|\[Agent Voice\]/);
  for (const [i, p] of products.entries()) {
    const { repo, releaseTag } = p.published;
    const repoUrl = `${data.organization}/${repo}`;
    const [, purpose, links, requirements] = entries[i].trim().split('\n\n');
    assert.equal(purpose, p.purpose, `${p.name} explains its value before setup details`);
    assert.ok(links?.includes(`${repoUrl}/releases/tag/${releaseTag}`), p.name);
    assert.ok(links?.includes(`${repoUrl}/blob/${releaseTag}/${p.taggedSetup.guide}`), `${p.name} setup must match the release`);
    assert.ok(requirements?.includes(p.taggedSetup.requirements), `${p.name} keeps its prerequisites`);
  }
  assert.match(releases, /Linux x86-64, Linux ARM64, macOS Apple Silicon, macOS Intel archives/);
  assert.match(releases, /Python packages/);
  const sourceOnly = structuredClone(data);
  sourceOnly.products.find(p => p.slug === 'agent-home').published.assets = [];
  assert.match(renderReleases(sourceOnly, releasesDoc), /## Agent Home\n\n[^\n]+\n\n[^\n]+ · Source only/);
  assert.match(releases, /nonempty sender allowlist/);
  assert.match(releases, /Tailnet IPv4/);
  assert.equal(preview, undefined);
  const untagged = structuredClone(data);
  const skillstore = untagged.products.find(p => p.slug === "agent-skillstore");
  skillstore.published.releaseTag = null;
  const previewText = renderReleases(untagged, releasesDoc);
  assert.doesNotMatch(previewText, /^## Agent Skillstore$/m);
  assert.match(previewText, /## Public source preview\n\n- \*\*\[Agent Skillstore\][^\n]*No tagged release/);
});

test('Messaging connector, card and quickstart guides follow the Bash release commit', () => {
  const changed = structuredClone(data);
  const messaging = changed.products.find(p => p.slug === 'agent-messaging');
  const old = messaging.published.commit;
  messaging.published.commit = 'c'.repeat(40);
  messaging.published.releaseTag = 'v9.8.7';
  const rendered = renderLineup(changed, html);
  const segment = rendered.split('<!-- messaging-connectors -->')[1].split('<!-- end-messaging-connectors -->')[0];
  const range = name => rendered.split(`<!-- ${name} -->`)[1].split(`<!-- end-${name} -->`)[0];
  const card = rendered.match(/<article\b[^>]*id="agent-messaging"[\s\S]*?<\/article>/)[0];
  const expected = `${changed.organization}/${messaging.published.repo}/blob/${messaging.published.commit}/`;
  assert.equal((segment.match(/<a href=/g) || []).length, messaging.connectors.length);
  for (const entry of messaging.connectors) assert.ok(segment.includes(expected + entry.releasePath), entry.name);
  for (const part of [segment, card, range('setup-links'), range('start-here')]) {
    assert.ok(part.includes(expected), part);
    assert.ok(!part.includes(`/${messaging.published.repo}/blob/${old}/`));
    assert.ok(!part.includes(`/${messaging.published.repo}/blob/main/docs/SETUP.md`));
  }
  assert.ok(card.includes('/releases/tag/v9.8.7'), 'the release badge follows the generated version');
  assert.ok(!card.includes(`/blob/v9.8.7/`), 'setup guides remain pinned to the resolved commit');
});
test("Agent Manager portal offers service setup first and preserves the CLI-only path", () => {
  const card = html.match(/<article\b[^>]*id="agent-manager"[\s\S]*?<\/article>/)?.[0];
  assert.ok(card, "Manager needs a portal card");
  const primary = "Install and start the private console";
  const primaryHref = "https://github.com/soulsteads/soulsteads#install-agent-manager";
  assert.ok(card.split("<details")[0].includes(`href="${primaryHref}">${primary}`), "Expose the service path before collapsed CLI details");
  const links = html.split("<!-- setup-links -->")[1].split("<!-- end-setup-links -->")[0];
  assert.ok(links.includes(`href="${primaryHref}">${primary}`), "Setup links lead to the service path as well");
  const serviceMarkdown = readme.split("### Install Agent Manager\n")[1].split("### Install Agent Messaging\n")[0];
  const readmeCommand = serviceMarkdown.match(/```bash\n([\s\S]*?)\n```/)?.[1];
  assert.ok(readmeCommand);
  const serviceCommand = readmeCommand.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
  assert.ok(card.includes(`<code>${serviceCommand}</code>`), "Show the same service installer as the README");
  assert.ok(card.indexOf(serviceCommand) < card.indexOf("Alternatively: install the CLI only (no service)"), "Distinguish and order the service and CLI-only paths");
  assert.ok(html.includes('class="button primary" href="#agent-manager">Start with Manager'), "Manager-first portal entry");
  const serviceCheck = '<code>&quot;$HOME/.soulsteads/bin/soulsteads-agent-manager&quot; --version\n'
    + '&quot;$HOME/.soulsteads/bin/soulsteads-agent-manager&quot; --help</code>';
  assert.ok(card.indexOf(serviceCheck) > card.indexOf(serviceCommand) && card.indexOf(serviceCheck) < card.indexOf("Alternatively: install the CLI only (no service)"), "Check standalone binary at its current installer path, before the shared CLI path");
  assert.ok(card.includes("local → console"), "Describe first console success, not merely version");
  assert.match(card, /docs\/service\.md#first-sign-in/);
  const install = [
    "curl -fsSL https://github.com/soulsteads/soulsteads/raw/main/install.sh -o soulsteads-install.sh",
    "bash soulsteads-install.sh manager",
  ];
  assert.ok(card.includes(`${install[0]} &amp;&amp; ${install[1]}`), "Show the complete shared Bash install");
  assert.ok(card.includes('<code>&quot;$HOME/.soulsteads/bin/soulsteads-agent-manager&quot; --version\n'
    + '&quot;$HOME/.soulsteads/bin/soulsteads-agent-manager&quot; --help</code>'), "Show both CLI checks");
  const guide = readFileSync(new URL("../docs/INSTALLERS.md", import.meta.url), "utf8");
  assert.ok(guide.includes(install.join(" && ")), "The guide and portal use the same installer command");
  const manager = data.products.find(product => product.slug === "agent-manager");
  for (const link of manager.journey.guides) {
    assert.ok(card.includes(`/blob/${manager.published.commit}/${link.releasePath}`));
  }
});
