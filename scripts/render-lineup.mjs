// Maintainer-only generation. README and docs are committed; no runtime build.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { catalogEntries, formatFormula, renderAdditionalRows } from './install-catalog.mjs';
import { loadInstallerCommon } from './platform-installer-common.mjs';
import { renderDemo, renderProductPage, renderProductSitemap } from './product-pages.mjs';

const root = new URL('../', import.meta.url);
const escape = (x) => String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const prose = (x) => escape(x).replace(/`([^`]+)`/g, '<code>$1</code>');
const list = (items) => `<ul class="feature-list">${items.map((x) => `<li>${prose(x)}</li>`).join('')}</ul>`;
const link = ({ href, label }) => `<a class="text-link" href="${escape(href)}">${escape(label)} <span aria-hidden="true">↗</span></a>`;
const links = (items) => items.map(link).join(' · ');
const state = (p) => p.maturity === 'early' ? 'available' : p.maturity;
const publicProducts = (data) => data.products.filter((p) => p.published.implementation);
const productSummary = (p) => p.published.releaseTag ? p.taggedSetup.summary : p.purpose;

function setupGuideRef(p, fallback) {
  const ref = p.taggedSetup?.guideRef;
  if (ref !== undefined && (typeof ref !== "string" || !/^[a-f0-9]{40}$/.test(ref))) throw Error(`Invalid setup guide revision for ${p.name}`);
  return ref ?? fallback;
}
const websiteSetupRef = (p) => setupGuideRef(p, p.taggedSetup?.pinWebsiteGuides ? p.published.commit : p.published.ref);
function websiteGuide(data, p, entry) {
  if (entry.releasePath === undefined) return entry;
  if (!p.published.releaseTag || !/^[a-f0-9]{40}$/.test(p.published.commit)) {
    throw Error(`Missing released commit for ${p.name}`);
  }
  return { ...entry, href: `${data.organization}/${p.published.repo}/blob/${setupGuideRef(p, p.published.commit)}/${entry.releasePath}` };
}
function renderMessagingConnectors(data) {
  const messaging = data.products.find((p) => p.slug === 'agent-messaging');
  const connectors = messaging?.connectors ?? [];
  if (!connectors.length) throw Error('Missing Agent Messaging connector guides');
  return connectors.map((connector) => {
    const { href, name, mode } = websiteGuide(data, messaging, connector);
    return `<a href="${escape(href)}">${escape(name)} <span>${escape(mode.toUpperCase())}</span></a>`;
  }).join('\n');
}

function journeyContext(data, journey, { website = false } = {}) {
  const product = data.products.find((p) => p.slug === journey.product);
  if (!product?.published?.repo) throw Error(`Journey ${journey.id} references an unknown published product`);
  const ref = journey.source === 'tagged' ? (website ? websiteSetupRef(product) : product.published.releaseTag)
    : journey.source === 'preview' ? product.published.commit : null;
  if (!ref) throw Error(`Journey ${journey.id} has no reviewed source reference`);
  if (!Array.isArray(journey.guides) || !journey.guides.length || journey.guides.some((guide) => !guide?.path || !guide?.label)) {
    throw Error(`Journey ${journey.id} requires at least one guide with a path and label`);
  }
  return {
    product,
    guides: journey.guides.map(({ path, label, note }) => ({
      href: `${data.organization}/${product.published.repo}/blob/${ref}/${path}`,
      label,
      note,
    })),
    sourceLabel: journey.source === 'tagged' ? 'Source guide' : 'Source preview',
  };
}

function renderStartHereHtml(data) {
  const cards = data.journeys.map((journey) => {
    const { product, guides, sourceLabel } = journeyContext(data, journey, { website: true });
    return `<article class="start-here-card" data-journey="${escape(journey.id)}" data-source="${escape(journey.source)}">
      <h3>${escape(journey.title)}</h3>
      <p class="journey-source">${escape(product.name)} · ${escape(sourceLabel)}</p>
      <p>${prose(journey.summary)}</p>
      <ul class="journey-guides">${guides.map(guide => `<li>${link(guide)}${guide.note ? `<div>${prose(guide.note)}</div>` : ''}</li>`).join('')}</ul>
    </article>`;
  }).join('\n');
  return `<section class="section wrap start-here-section" id="start-here" aria-labelledby="start-here-title">
    <div class="section-heading">
      <h2 id="start-here-title">Try a quickstart</h2>
      <p>New to Soulsteads? Try Workboard without setting up a model or database server. For downloads and guides that match each release, see the <a href="${escape(data.organization)}/soulsteads/blob/main/RELEASES.md">release catalog</a>.</p>
    </div>
    <div class="start-here-grid">${cards}</div>
  </section>`;
}

function renderStartHereReadme(data) {
  const cards = data.journeys.map((journey) => {
    const { product, guides, sourceLabel } = journeyContext(data, journey);
    return [
      `### ${journey.title}`,
      '',
      ...(journey.source === 'preview' ? [`*${product.name} · ${sourceLabel}*`, ''] : []),
      journey.summary,
      '',
      ...guides.map(({ href, label, note }) => `- [${label}](${href})${note ? ` — ${note}` : ''}`),
      '',
    ].join('\n');
  });
  return [
    '## Start here',
    '',
    data.journeyIntro,
    '',
    ...cards,
  ].join('\n');
}

function block(text, name, content, marker = (label) => `<!-- ${label} -->`) {
  const begin = marker(name);
  const end = marker(`end-${name}`);
  const start = text.indexOf(begin);
  const stop = text.indexOf(end, start + begin.length);
  if (start < 0 || stop < 0) throw Error(`Missing generation markers: ${name}`);
  return text.slice(0, start + begin.length) + '\n' + content + '\n' + text.slice(stop);
}

function card(data, p) {
  const releaseGuide = p.published.releaseTag ? {
    label: p.journey?.primaryGuide ? p.journey.guides[0].label : p.maturity === 'preview' ? 'Build from source' : `Set up ${p.name}`,
    href: `${data.organization}/${p.published.repo}/blob/${websiteSetupRef(p)}/${p.taggedSetup.guide}`,
  } : p.journey?.guides[0];
  const setup = p.journey && `
    <h4>${escape(p.journey.title)}</h4>
${p.journey.steps.map((s) => `    <h5>${escape(s.title)}</h5>${s.note ? `<p>${prose(s.note)}</p>` : ''}<pre tabindex="0" role="region" aria-label="${escape(s.title)}"><code>${escape(s.code)}</code></pre>`).join('\n')}
    <p>${prose(p.journey.after)}</p><h4>Guides for this example</h4>${links(p.journey.guides.map((guide) => websiteGuide(data, p, guide)))}`;
  const sections = [
    ['Before you start', p.prerequisites],
    [p.does ? 'Published capabilities' : 'Proposed direction', p.does || p.direction],
    ['What it owns', p.owns], ['What stays separate', p.doesNotOwn], ['Current limits', p.limits],
  ];
  const details = [...sections.filter(([, items]) => items?.length).map(([title, items]) => `<h4>${title}</h4>${list(items)}`),
    setup || `<p><strong>${escape(p.notPublished.headline)}</strong> — ${prose(p.notPublished.body)}</p>`].join('\n');
  return `<article class="product-card${p.maturity === 'preview' ? ' preview-card' : ''}" data-status="${state(p)}" id="${escape(p.slug)}">
    <div class="card-top"><img class="product-mark" src="assets/product-marks/${escape(p.slug)}.png" width="40" height="40" alt="" /><h3>${escape(p.name)}</h3></div>
    <p class="card-description">${escape(productSummary(p))}</p>
    ${renderDemo(p)}
    <p class="product-status"><span class="badge">${escape(data.maturityLevels[p.maturity].badge)}</span> ${p.published.releaseTag ? link({label: p.published.releaseTag, href: `${data.organization}/${p.published.repo}/releases/tag/${p.published.releaseTag}`}) : ''}<span>${prose(p.maturityDetail)}</span></p>
${releaseGuide ? `    <p class="card-guide">${links([p.journey?.primaryGuide, releaseGuide].filter(Boolean))}</p>` : ''}
    <details class="product-details"><summary>${p.journey ? 'Setup details and limits' : 'Direction and availability'}</summary>${details}</details>
    <div class="card-bottom"><a class="text-link" href="products/${escape(p.slug)}.html">Explore ${escape(p.name)} <span aria-hidden="true">↗</span></a>${p.links.length ? ' · ' + links(p.links) : ''}</div>
  </article>`;
}

// Use the exact guide resolver already shared by homepage cards and setup links.
export function renderStandalonePages(data) {
  const products = publicProducts(data);
  const pages = new Map(products.map(p => [
    `docs/products/${p.slug}.html`,
    renderProductPage(data, p, {
      summary: productSummary(p),
      guideHref: `${data.organization}/${p.published.repo}/blob/${websiteSetupRef(p)}/${p.taggedSetup.guide}`,
      guides: (p.journey?.guides ?? []).map(guide => websiteGuide(data, p, guide)),
      connectorLinks: p.slug === 'agent-messaging' ? renderMessagingConnectors(data) : '',
    }),
  ]));
  pages.set('docs/sitemap.xml', renderProductSitemap(data, products));
  return pages;
}

export function renderLineup(data, html) {
  const available = publicProducts(data);
  html = block(html, 'start-here', renderStartHereHtml(data));
  html = block(html, 'product-cards', available.map((p) => card(data, p)).join('\n'));
  const buttons = [['all', 'All products'], ['available', 'Early releases'], ['preview', 'Source previews']]
    .map(([filter, label]) => {
      const count = available.filter((p) => filter === 'all' || state(p) === filter).length;
      return count ? `<button data-filter="${filter}" aria-pressed="${filter === 'all'}">${label} <span>${String(count).padStart(2, '0')}</span></button>` : '';
    }).filter(Boolean);
  html = block(html, 'product-filters', buttons.join('\n'));

  html = block(html, 'optional-combination', `<div class="optional-combination"><h3>${escape(data.composition.title)}</h3><p>${escape(data.composition.intro)}</p>${list(data.composition.steps.map((s) => `${s.role}: ${s.connection}`))}${[...data.composition.notes, ...data.composition.limits].map((text) => `<p>${prose(text)}</p>`).join('')}</div>`);
  html = block(html, 'messaging-connectors', renderMessagingConnectors(data));
  html = block(html, 'setup-links', `<ul class="setup-choices">${available.map((p) => `<li><div><strong>${escape(p.name)}</strong>${p.maturity === 'preview' ? ' <span class="badge">SOURCE PREVIEW</span>' : ''}<p>${escape(p.need)}</p></div><div>${link(p.journey.primaryGuide || websiteGuide(data, p, p.journey.guides[0]))}<a href="#${escape(p.slug)}">${escape(p.name)} details</a></div></li>`).join('\n')}</ul>`);
  const names = (products) => products.map((p) => p.name).join(', ');
  const tagged = available.filter((p) => p.published.releaseTag);
  const untagged = available.filter((p) => !p.published.releaseTag);
  const packaged = tagged.filter(p => p.published.assets.length);
  const sourceOnly = tagged.filter(p => !p.published.assets.length);
  const generated = {
    availability: [`${names(available)} have public source and setup guides.`, ...available.filter((p) => p.maturity === 'preview').map((p) => `${p.name} is an early preview.`)].join(' '),
    packaging: [
      packaged.length && `${names(packaged)} publish downloads on GitHub Releases. Check the release for the platform and checksum.`,
      sourceOnly.length && `${names(sourceOnly)} ${sourceOnly.length === 1 ? 'installs' : 'install'} from tagged source.`,
      untagged.length && `${names(untagged)} ${untagged.length === 1 ? 'has' : 'have'} public source but no tagged release.`,
    ].filter(Boolean).join(' '),
    license: `${available.map((p) => `${p.name}: ${p.license}`).join('; ')}. See each repository’s license and notices.`,
  };
  const faq = data.faq.map((item) => {
    const answer = item.generated ? generated[item.generated] : item.a;
    if (!item.q || !answer) throw Error('FAQ requires a question and a known answer source');
    return `<details><summary>${escape(item.q)}<span aria-hidden="true">+</span></summary><p>${prose(answer)}</p>${item.links ? links(item.links) : ''}</details>`;
  }).join('\n');
  return block(html, 'faq-items', faq);
}

// Display-only published versions. Reviewed installer/source pins in products.json
// and install-channels.json remain independent of this README presentation.
export const readmeReleaseVersions = JSON.parse(readFileSync(new URL('data/readme-release-versions.json', root), 'utf8'));
const numericTag = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const tagTuple = tag => numericTag.exec(tag)?.slice(1).map(Number);
const newerTag = (a, b) => {
  const left = tagTuple(a), right = tagTuple(b);
  if (!left || !right) return false;
  for (let i = 0; i < 3; i++) {
    if (left[i] !== right[i]) return left[i] > right[i];
  }
  return false;
};
const releaseLabels = {
  en: ['Latest release', 'prerelease', 'native prerelease'],
  'zh-CN': ['最新版本', '预发布', '原生预发布'],
  es: ['Última versión', 'versión preliminar', 'versión nativa preliminar'],
  'pt-BR': ['Versão mais recente', 'pré-lançamento', 'pré-lançamento nativo'],
  ja: ['最新リリース', 'プレリリース', 'ネイティブプレリリース'],
  de: ['Neueste Version', 'Vorabversion', 'native Vorabversion'],
  id: ['Rilis terbaru', 'prarilis', 'prarilis native'],
  ru: ['Последний выпуск', 'предварительный выпуск', 'нативный предварительный выпуск'],
  fr: ['Dernière version', 'préversion', 'préversion native'],
};
export function readmeVersionCells(data, locale = 'en', versions = readmeReleaseVersions) {
  const products = publicProducts(data);
  const labels = releaseLabels[locale];
  if (!labels || !versions || typeof versions !== 'object' || Array.isArray(versions)) throw Error('Invalid README release display');
  const expected = products.filter(p => p.published.releaseTag).map(p => p.slug).sort();
  if (JSON.stringify(Object.keys(versions).sort()) !== JSON.stringify(expected)) throw Error('README release display does not match published product lineup');
  return new Map(products.map(p => {
    if (!p.published.releaseTag) return [p.slug, '—'];
    const entry = versions[p.slug];
    if (!entry || typeof entry.stable !== 'string' || !tagTuple(entry.stable) ||
        Object.keys(entry).some(key => !['stable', 'prerelease'].includes(key)) ||
        (entry.prerelease !== undefined && (typeof entry.prerelease !== 'string' || !newerTag(entry.prerelease, entry.stable)))) {
      throw Error(`Invalid display-only release versions for ${p.slug}`);
    }
    const url = `${data.organization}/${p.published.repo}/releases/tag/`;
    const stable = `[${entry.stable}](${url}${entry.stable})`;
    const preview = entry.prerelease ? `<br>[${entry.prerelease}](${url}${entry.prerelease}) (${p.slug === 'agent-skillstore' ? labels[2] : labels[1]})` : '';
    return [p.slug, stable + preview];
  }));
}

export function renderReadme(data, markdown, versions = readmeReleaseVersions) {
  markdown = block(markdown, 'readme-start-here', renderStartHereReadme(data));
  const cells = readmeVersionCells(data, 'en', versions);
  const entries = publicProducts(data).map(p => {
    const name = `[${p.name}](${data.organization}/${p.published.repo})`;
    const label = p.maturity === 'preview' || !p.published.releaseTag ? ' (source preview)' : '';
    return `| <img src="docs/assets/product-marks/${p.slug}.png" alt="" width="28" height="28"> | ${name}${label} | ${cells.get(p.slug)} | ${productSummary(p)} |`;
  });
  return block(markdown, 'readme-lineup', [
    '|  | Tool | Latest release | What it does |',
    '|---|---|---|---|',
    ...entries,
  ].join('\n'));
}

// Preserve each existing translated tool name, heading and purpose while synchronizing
// only the release display cells. Translations retain their own prose and links.
export function renderLocalizedReadmeVersions(data, markdown, locale, versions = readmeReleaseVersions) {
  const cells = readmeVersionCells(data, locale, versions);
  const marker = /<!-- readme-lineup -->\n([\s\S]+?)\n<!-- end-readme-lineup -->/;
  const match = marker.exec(markdown);
  if (!match) throw Error(`Missing localized lineup for ${locale}`);
  const [header, divider, ...rows] = match[1].split('\n');
  const seen = new Set();
  const result = rows.map(row => {
    const parts = row.split(' | ');
    const slug = /product-marks\/([a-z-]+)\.png/.exec(parts[0])?.[1];
    if (parts.length !== 4 || !cells.has(slug) || seen.has(slug)) throw Error(`Invalid localized lineup row: ${locale}`);
    seen.add(slug);
    parts[2] = cells.get(slug);
    return parts.join(' | ');
  });
  if (seen.size !== cells.size || !header.includes(` | ${releaseLabels[locale][0]} | `) || divider !== '|---|---|---|---|') throw Error(`Incomplete localized lineup: ${locale}`);
  return block(markdown, 'readme-lineup', [header, divider, ...result].join('\n'));
}

export function renderReleases(data, markdown) {
  const products = publicProducts(data);
  const repoUrl = (p) => `${data.organization}/${p.published.repo}`;
  const releases = products.filter((p) => p.published.releaseTag).map((p) => {
    const repo = repoUrl(p);
    const tag = p.published.releaseTag;
    const { requirements, guide } = p.taggedSetup;
    const platforms = [
      [['linux-x86_64', 'linux-amd64'], 'Linux x86-64'], [['linux-aarch64', 'linux-arm64'], 'Linux ARM64'],
      [['macos-arm64'], 'macOS Apple Silicon'], [['macos-x86_64'], 'macOS Intel'],
    ].filter(([suffixes]) => p.published.assets.some(name => suffixes.some(suffix => name.endsWith(`-${suffix}.tar.gz`))));
    const variants = [
      ...(p.published.assets.some(name => name.endsWith('.whl')) ? ['Python packages'] : []),
      ...(platforms.length ? [`${platforms.map(([, label]) => label).join(', ')} ${platforms.length === 1 ? 'archive' : 'archives'}`] : []),
      ...(p.published.assets.some(name => name.endsWith('.deb')) ? ['Debian packages'] : []),
    ];
    const format = variants.join(' · ') || (p.published.assets.length ? 'Release downloads' : 'Source only');
    return [
      `## ${p.name}`,
      p.purpose,
      `[${p.name} setup](${repo}/blob/${setupGuideRef(p, tag).slice(0, 12)}/${guide}) · [Release ${tag}](${repo}/releases/tag/${tag}) · ${format}`,
      `**Before you start:** ${requirements}`,
      ...(p.published.previewRelease ? [`**Opt-in Rust preview:** [${p.published.previewRelease.tag}](${repo}/releases/tag/${p.published.previewRelease.tag}) · [Separate setup and data](${repo}/blob/${p.published.previewRelease.tag}/${p.published.previewRelease.guide}). Does not replace stable Python.`] : []),
    ].join('\n\n');
  });
  const previews = products.filter((p) => !p.published.releaseTag).map((p) => {
    const guides = p.journey.guides.map(({ href, label }) => `[${label}](${href})`).join(' · ');
    return [
      `- **[${p.name}](${repoUrl(p)}/tree/${p.published.commit.slice(0, 12)})** — ${p.purpose} No tagged release; for evaluation.`,
      `  **What you need:** ${p.prerequisites.join(' · ')}. ${guides}`,
    ].join('\n');
  });

  return block(markdown, 'release-catalog', [
    releases.join('\n\n'),
    ...(previews.length ? ['', '## Public source preview', '', ...previews] : []),
  ].join('\n'));
}

export function renderSetupSkill(data, markdown) {
  const pins = publicProducts(data).filter(p => p.published.releaseTag).map(p => {
    const { name, published, taggedSetup } = p;
    const { repo, commit, releaseTag } = published;
    return `| ${name} | \`${data.organization}/${repo}.git\` / \`${releaseTag}\` | \`${commit.slice(0, 12)}\` | [Setup guide](${data.organization}/${repo}/blob/${setupGuideRef(p, releaseTag).slice(0, 12)}/${taggedSetup.guide}) |`;
  });
  return block(markdown, 'setup-pins', [
    '| Product | Public repository / release tag | Reviewed commit | Read first |',
    '| --- | --- | --- | --- |', ...pins,
  ].join('\n'));
}

// Build-time shared installer function inputs. The generated install.sh is
// still a complete standalone Bash program; it never sources this file.
function renderInstallerCommon(script) {
  const shared = loadInstallerCommon();
  const blocks = [
    /^install_directory\(\) \{\n[\s\S]*?^\}/gm,
    /^publish_file\(\) \(\n[\s\S]*?^\)/gm,
  ];
  const functions = blocks.map(pattern => {
    const matches = [...shared.matchAll(pattern)];
    if (matches.length !== 1) throw Error('Missing or duplicate shared installer function');
    return matches[0][0];
  });
  if (shared !== functions.join('\n\n') + '\n') throw Error('Unexpected shared installer fragment content');
  for (const [index, pattern] of blocks.entries()) {
    if ([...script.matchAll(pattern)].length !== 1) throw Error('Missing or duplicate installer function');
    script = script.replace(pattern, () => functions[index]);
  }
  return script;
}

export function renderInstaller(data, script, catalog = {channels: {}, releases: []}) {
  const names = new Set(), activeCommands = new Set();
  const qualified = new Map(catalogEntries(catalog).map(row => [row.selector, row]));
  const rows = data.lineup.flatMap((slug) => {
    const p = publicProducts(data).find(p => p.slug === slug);
    if (!p?.published.installer) return [];
    const { repo, releaseTag, assets, installer: { asset, sha256, commands, glibc, variants = [] } } = p.published;
    const guide = p.taggedSetup?.guide;
    const matches = (value, pattern) => typeof value === 'string' && pattern.test(value);
    const selector = slug.replace(/^(?:agent|model)-/, '');
    if (qualified.has(selector)) {
      if (slug !== selector && !qualified.get(selector).aliases.includes(slug)) {
        throw Error(`Invalid install catalog: retain the ${slug} alias for ${selector}`);
      }
      return [];
    }
    // These tokens are emitted into a single-quoted Bash block with pipe separators.
    const name = /^[a-z0-9][a-z0-9-]*$/;
    const wheel = matches(asset, /^[a-z0-9][a-z0-9_]*-[a-z0-9_.-]+\.whl$/);
    const archive = asset === `${repo}-linux-x86_64.tar.gz` || asset === `${repo}-${releaseTag}-linux-x86_64.tar.gz`;
    if (!matches(slug, name) || !matches(selector, name) || !matches(repo, name) || !matches(releaseTag, /^v\d+\.\d+\.\d+$/) ||
        (!wheel && !archive) || !assets.includes(asset) || !matches(sha256, /^[0-9a-f]{64}$/) ||
        (archive ? !matches(glibc, /^[1-9][0-9]?\.[0-9]{1,3}$/) : glibc !== undefined) ||
        !Array.isArray(commands) || !commands.length || (archive && commands.length !== 1) ||
        !commands.every(command => matches(command, name)) || !matches(guide, /^[a-z0-9][a-z0-9_./#-]*$/i)) {
      throw Error(`Invalid installer metadata for ${slug}`);
    }
    for (const key of new Set([selector, slug])) {
      if (names.has(key)) throw Error(`Duplicate installer selector: ${key}`);
      names.add(key);
    }
    for (const command of commands) {
      if (activeCommands.has(command)) throw Error(`Duplicate installer command: ${command}`);
      activeCommands.add(command);
    }
    if (!Array.isArray(variants) || (wheel && variants.length)) throw Error(`Invalid installer variants for ${slug}`);
    const platforms = new Set(['linux-x86_64']);
    const additional = variants.map(variant => {
      const platform = variant?.platform;
      const isLinux = platform === 'linux-aarch64';
      if ((!isLinux && !['macos-arm64', 'macos-x86_64'].includes(platform)) || platforms.has(platform) ||
          ![`${repo}-${platform}.tar.gz`, `${repo}-${releaseTag}-${platform}.tar.gz`].includes(variant.asset) ||
          !assets.includes(variant.asset) || !matches(variant.sha256, /^[0-9a-f]{64}$/) ||
          (isLinux ? !matches(variant.glibc, /^[1-9][0-9]?\.[0-9]{1,3}$/) : variant.glibc !== undefined)) {
        throw Error(`Invalid installer variants for ${slug}`);
      }
      platforms.add(platform);
      return variant;
    });
    return [{ platform: wheel ? 'wheel' : 'linux-x86_64', asset, sha256, glibc }, ...additional].map(row =>
      [selector, slug, repo, releaseTag, row.asset, row.sha256, commands.join(' '), guide, row.glibc ?? '-', row.platform].join('|'));
  });
  for (const {selector, aliases, installedCommands} of qualified.values()) {
    for (const key of [selector, ...aliases]) {
      if (names.has(key)) throw Error(`Duplicate installer selector: ${key}`);
      names.add(key);
    }
    for (const command of installedCommands) {
      if (activeCommands.has(command)) throw Error(`Duplicate installer command: ${command}`);
      activeCommands.add(command);
    }
  }
  const extraRows = renderAdditionalRows(catalog);
  return renderInstallerCommon(block(script, 'installer-releases', [...rows, ...extraRows].join('\n'), label => `# ${label}`));
}

// Embed locally rasterized copies of the website SVGs without external subresources:
// browsers render these SVGs inside <img>, including on GitHub and offline.
const diagramMarks = {
  'agent-connections': {
    home: 'agent-home', skillstore: 'agent-skillstore', harness: 'agent-harness',
    messaging: 'agent-messaging', workboard: 'agent-workboard', router: 'model-router',
    forge: 'agent-forge', gateway: 'agent-gateway', manager: 'agent-manager',
  },
  'agent-connections-compact': {
    home: 'agent-home', messaging: 'agent-messaging', workboard: 'agent-workboard',
    router: 'model-router', forge: 'agent-forge', manager: 'agent-manager',
  },
  'lineup-map': {
    home: 'agent-home', messaging: 'agent-messaging', workboard: 'agent-workboard',
    router: 'model-router', forge: 'agent-forge',
  },
};

export function renderDiagramMarks(name, svg) {
  for (const [id, slug] of Object.entries(diagramMarks[name])) {
    const pattern = new RegExp(`(<symbol id="glyph-${id}" viewBox="0 0 48 48">)[\\s\\S]*?(</symbol>)`, 'g');
    if ([...svg.matchAll(pattern)].length !== 1) throw Error(`Missing or duplicate ${id} symbol in ${name}`);
    const href = 'data:image/png;base64,' + readFileSync(new URL(`docs/assets/product-marks/${slug}.png`, root))
      .toString('base64');
    svg = svg.replace(pattern, (_, open, close) => [
      open,
      `      <image x="4" y="4" width="40" height="40" href="${href}"/>`,
      '    ' + close,
    ].join('\n'));
  }
  if (name === 'agent-connections') {
    // The diagram logo is an RGBA, 144×164 Lanczos downsample of the canonical
    // soulsteads-logo.png. Embed it so the GitHub IMG mode needs no other files.
    const logo = readFileSync(new URL('docs/assets/soulsteads-diagram-logo.png', root)).toString('base64');
    const pattern = /(<image id="suite-logo"[^>]* href="data:image\/png;base64,)[^"]*(")/g;
    if ([...svg.matchAll(pattern)].length !== 1) throw Error('Missing or duplicate suite logo');
    svg = svg.replace(pattern, (_, open, close) => open + logo + close);
  }
  return svg;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const data = JSON.parse(readFileSync(new URL('data/products.json', root), 'utf8'));
  const catalog = JSON.parse(readFileSync(new URL('data/install-channels.json', root), 'utf8'));
  for (const [path, render] of [
    ['docs/index.html', renderLineup], ['README.md', renderReadme],
    ...Object.keys(releaseLabels).filter(locale => locale !== 'en').map(locale =>
      [`README.${locale}.md`, (site, readme) => renderLocalizedReadmeVersions(site, readme, locale)]),
    ...[...renderStandalonePages(data)].map(([path, page]) => [path, () => page]),
    ['RELEASES.md', renderReleases],
    ['.agents/skills/soulsteads-setup/SKILL.md', renderSetupSkill],
    ['install.sh', (site, script) => renderInstaller(site, script, catalog)],
    ...catalogEntries(catalog).filter(entry => entry.formula).map(entry => [
      `Formula/${entry.formula}.rb`, () => formatFormula(entry),
    ]),
    ...Object.keys(diagramMarks).map(name => [
      `docs/assets/${name}.svg`, (_data, svg) => renderDiagramMarks(name, svg),
    ]),
  ]) {
    const file = new URL(path, root);
    let current;
    try { current = readFileSync(file, 'utf8'); } catch (error) {
      if (error.code !== 'ENOENT' || !(path.startsWith('Formula/') || path.startsWith('docs/products/'))) throw error;
      current = '';
    }
    const updated = render(data, current);
    if (process.argv.includes('--check')) {
      if (updated !== current) {
        console.error(`${path} is out of date; run node scripts/render-lineup.mjs`);
        process.exitCode = 1;
      }
    } else if (updated !== current) {
      if (path.startsWith('docs/products/')) mkdirSync(new URL('docs/products/', root), {recursive: true});
      writeFileSync(file, updated);
    }
  }
}
