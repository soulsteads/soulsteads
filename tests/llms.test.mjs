import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const catalog = JSON.parse(read('data/products.json'));
const installs = JSON.parse(read('data/install-channels.json'));

test('the published llms.txt points to current setup guides', () => {
  const index = read('docs/llms.txt');
  assert.match(index, /^# Soulsteads\n\n> \S/);
  const urls = new Set([...index.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(([, url]) => url));
  assert.ok(urls.has(`${catalog.siteUrl}#start-here`));

  for (const product of catalog.products) {
    const { implementation, repo, releaseTag, ref, commit } = product.published;
    if (!implementation || !releaseTag) continue;
    const guideRef = product.taggedSetup.guideRef ?? (product.taggedSetup.pinWebsiteGuides ? commit : ref);
    const guideBase = `${catalog.organization}/${repo}/blob/${guideRef}/${product.taggedSetup.guide.split('#')[0]}`;
    assert.ok([...urls].some(url => url.split('#')[0] === guideBase),
      `${product.name} needs its current setup guide`);
  }

  assert.ok(urls.has(`${catalog.organization}/soulsteads#print-a-setup-plan`));
});

test('llms.txt explains the shared diagram and links to the Gateway guide', () => {
  const index = read('docs/llms.txt');
  const overview = index.split('### How the tools fit together\n')[1]?.split('\n### ')[0];
  assert.ok(overview, 'the diagram needs a text equivalent');
  assert.ok(overview.includes('https://soulsteads.github.io/soulsteads/#stack'));
  for (const name of [...catalog.products.map(p => p.name), 'Agent Gateway']) {
    assert.ok(overview.includes(name), `the text explains ${name}`);
  }
  assert.match(overview, /Forge can run workflows without an agent harness/);
  assert.ok(index.includes('https://github.com/soulsteads/soulsteads-agent-gateway/blob/main/docs/operator-console.md'));
});

test('Agent Home website guides use the same release commit as the catalog', () => {
  const { published, taggedSetup } = catalog.products.find(p => p.slug === 'agent-home');
  const repo = `${catalog.organization}/${published.repo}`;
  const guideRoot = `${repo}/blob/${published.commit}/`;
  const html = read('docs/index.html');
  const index = read('docs/llms.txt');
  const siteLinks = [...html.matchAll(/href="([^"]+)"/g)].map(([, url]) => url);
  const indexLinks = [...index.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(([, url]) => url);

  for (const { surface, urls, guides } of [
    { surface: 'website', urls: siteLinks, guides: [taggedSetup.guide, 'docs/runtimes.md', 'docs/hermes-import.md'] },
    { surface: 'llms.txt', urls: indexLinks, guides: [taggedSetup.guide, 'docs/hermes-import.md'] },
  ]) {
    for (const url of urls.filter(url => url.startsWith(`${repo}/blob/`) || url.startsWith(`${repo}#`))) {
      assert.ok(url.startsWith(guideRoot), `${surface} guide is not release-pinned: ${url}`);
    }
    for (const path of guides) {
      assert.ok(urls.includes(`${guideRoot}${path}`), `${surface} is missing ${path} at the release commit`);
    }
  }
});

test('the site only advertises catalog releases and uses matching setup guides', () => {
  const html = read('docs/index.html');
  const readme = read('README.md');
  const allowed = new Set(catalog.products.flatMap(({published}) => [published.releaseTag, published.previewRelease?.tag]
    .filter(Boolean).map(tag => `${catalog.organization}/${published.repo}/releases/tag/${tag}`)));
  const shown = new Set([...html.matchAll(/href="([^"]+\/releases\/tag\/[^"]+)"/g)].map(([, url]) => url));
  assert.deepEqual(shown, allowed);
  for (const journey of catalog.journeys.filter(({ source }) => source === 'tagged')) {
    const { published, taggedSetup } = catalog.products.find(({ slug }) => slug === journey.product);
    for (const { path, websitePath = path } of journey.guides ?? [journey.guide]) {
      const repo = `${catalog.organization}/${published.repo}`;
      assert.ok(html.includes(`${repo}/blob/${taggedSetup.pinWebsiteGuides ? published.commit : published.ref}/${websitePath}`), `${journey.id} website guide`);
      assert.ok(readme.includes(`${repo}/blob/${published.releaseTag}/${path}`), `${journey.id} README release guide`);
    }
  }
  for (const journey of catalog.journeys.filter(({ source }) => source === 'preview')) {
    const { published } = catalog.products.find(({ slug }) => slug === journey.product);
    for (const { path } of journey.guides ?? [journey.guide]) {
      assert.ok(html.includes(`${catalog.organization}/${published.repo}/blob/${published.commit}/${path}`),
        `${journey.id} website guide must stay pinned`);
    }
  }
});

test('the field guide covers every catalog release and distinguishes unavailable Voice', () => {
  const index = read('docs/llms.txt');
  const preamble = index.split(/^## /m)[0];
  const sections = preamble.split(/^### /m).slice(1);
  for (const { name, published } of catalog.products.filter(p => p.published.releaseTag)) {
    const section = sections.find(s => s.startsWith(`${name}:`));
    assert.ok(section?.includes('Choose ') && section.includes('Example:'), name);
    const root = `${catalog.organization}/${published.repo}/blob/`;
    assert.ok(section.includes(root + published.releaseTag + '/') || section.includes(root + published.commit + '/'), name);
  }
  for (const name of ['Soulsteads ACP', 'Soulsteads Chat Connector', 'Agent Computer']) {
    assert.ok(preamble.includes(`### ${name}:`), name);
  }
  assert.match(preamble, /Agent Voice has no public implementation/);
  assert.match(index, /separate command names|different command names/);
  assert.match(index, /outside action without sharing a vendor key/);
  assert.match(index, /not a sandbox/);
});

test('the guide links packaged developer tools and workspaces to the installer release', () => {
  const sections = read('docs/llms.txt').split(/^## /m);
  const packages = sections.find(section => section.startsWith('Packaged developer tools and workspaces\n'));
  assert.ok(packages, 'packaged tools must not be listed as source-only previews');
  for (const selector of ['acp', 'chat-connector', 'computer']) {
    const { commit, guide, tag } = installs.releases.find(entry => entry.selector === selector);
    const { repo } = installs.channels[selector];
    assert.ok([commit, tag].some(ref => packages.includes(`](${catalog.organization}/${repo}/blob/${ref}/${guide})`)), selector);
  }
});

test('llms.txt is discoverable and its H2 sections are structured link lists', () => {
  const index = read('docs/llms.txt');
  const html = read('docs/index.html');
  assert.match(html, /<link rel="describedby" href="\.\/llms\.txt"\s*\/>/);
  assert.match(html, /<a href="\.\/llms\.txt">Guide for AI agents<\/a>/);
  assert.match(index, /^Base URL: https:\/\/soulsteads\.github\.io\/soulsteads\/$/m);
  const [, ...lists] = index.split(/^## /m);
  assert.deepEqual(lists.map(s => s.split('\n')[0]), [
    'Getting started', 'Released product guides', 'Packaged developer tools and workspaces', 'Optional',
  ]);
  for (const list of lists) {
    const rows = list.split('\n').slice(1).filter(line => line.trim());
    assert.ok(rows.length);
    for (const row of rows) assert.match(row, /^- \[[^\]]+\]\(https:\/\/[^)]+\):/, row);
  }
  assert.equal(lists[2].split('\n').filter(line => line.startsWith('- ')).length, 3);
});

test('the agent file standard is credited separately from project guidance and releases', () => {
  const guide = read('docs/llms.txt').split('### Agent identity and workflow files\n')[1]?.split('\n### ')[0];
  assert.ok(guide);
  assert.match(guide, /emerging standard for AI agents, created by Scott Glover/);
  assert.match(guide, /AGENT\.yaml` defines one agent/);
  assert.match(guide, /AGENTS\.md` for shared project instructions/);
  assert.match(guide, /WORKFLOW\.md` or `WORKFLOW\.yaml`/);
  assert.match(guide, /credentials and permissions/);
  assert.match(guide, /Harness source guide\]\(https:\/\/github\.com\/soulsteads\/soulsteads-agent-harness\/blob\/main\/docs\/MARKDOWN-DEFINITIONS\.md\)/);
});
