// Static product pages. Keep setup instructions and availability in the catalog.
const escape = (x) => String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const prose = (x) => escape(x).replace(/`([^`]+)`/g, '<code>$1</code>');
const list = (items) => `<ul class="feature-list">${items.map(x => `<li>${prose(x)}</li>`).join('')}</ul>`;
const link = (href, label) => `<a href="${escape(href)}">${escape(label)}</a>`;
const section = (name, body) => `<section><h2>${name}</h2>${body}</section>`;
const summary = (product) => product.taggedSetup?.summary ?? product.purpose;

function renderPage(data, p, products, planned = false) {
  const url = new URL(`products/${p.slug}.html`, data.siteUrl).href;
  const repo = planned ? null : `${data.organization}/${p.published.repo}`;
  const title = `${p.name} | Soulsteads`;
  const desc = planned ? p.summary : summary(p);
  const maturity = planned ? 'Planned · not released' : data.maturityLevels[p.maturity].label;
  const release = p.published?.releaseTag;
  const guide = !planned && (release ? `${repo}/blob/${release}/${p.taggedSetup.guide}` : p.journey.guides[0].href);
  const status = planned ? 'No public installation or migration path is available. The scope below is intended, not shipped.' : p.maturityDetail;
  const distinct = planned ? section('Intended scope', list(p.scope)) : section('What it does', list(p.does));
  const fit = planned
    ? '<p>Agent Home owns identity; the harness owns execution. Messaging owns communication, Model Router owns inference routing, Forge owns scheduling and workflow execution, Workboard owns task coordination, and Skillstore owns versioned skills. Continuity would own accumulated experience and learning.</p>'
    : `${list(p.owns)}<h3>What stays separate</h3>${list(p.doesNotOwn)}`;
  return `<!doctype html>
<!-- Generated from data/products.json; run node scripts/render-lineup.mjs. -->
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#f5f7fb" />
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(desc)}" />
  <link rel="canonical" href="${escape(url)}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${escape(title)}" />
  <meta property="og:description" content="${escape(desc)}" />
  <meta property="og:url" content="${escape(url)}" />
  <meta property="og:image" content="${escape(new URL(`assets/social/${p.slug}.png`, data.siteUrl).href)}" />
  <meta property="og:image:alt" content="${escape(`${p.name} — ${maturity}`)}" />
  <link rel="icon" href="../assets/favicon.png" type="image/png" sizes="64x64" />
  <link rel="stylesheet" href="../assets/style.css" />
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <main id="main" class="wrap product-page">
    <nav aria-label="Breadcrumb">${link('../', 'Soulsteads')} / ${link('../#products', 'Ecosystem')}</nav>
    <header id="${escape(p.slug)}" class="product-intro">
      <p class="product-status"><span class="badge">${escape(maturity)}</span></p>
      <h1 id="product-title">${escape(p.name)}</h1>
      <p class="product-tagline">${escape(p.tagline)}</p>
      <p>${escape(desc)}</p>
      <p>${prose(status)}</p>
      ${guide ? `<p><a class="button primary" href="${escape(guide)}">${p.maturity === 'preview' ? 'Build from source' : 'Get started'}</a></p><p>${link(repo, 'GitHub repository')}${release ? ` · ${link(`${repo}/releases/tag/${release}`, `Release ${release}`)}` : ''}</p>` : ''}
    </header>
    ${section('Who it’s for', `<p>${escape(p.audience ?? p.purpose)}</p>`)}
    ${distinct}
    ${!planned ? section('Before you start', `${list(p.prerequisites)}<p>${(p.journey?.guides ?? []).map(guide => link(guide.href, guide.label)).join(' · ')}</p>`) : ''}
    ${p.slug === 'agent-workboard' ? section('See the real dashboard', '<p><a href="../#demo">View the capture and reproduction guide</a>. The data is disposable; the dashboard is the real application.</p>') : ''}
    ${section('How it fits', fit)}
    ${section('Current limits', planned ? '<p>There is no public release, no verified compatibility matrix, and no claim of Hermes or OpenClaw replacement.</p>' : list(p.limits))}
    ${section('Explore the ecosystem', `<ul>${products.filter(other => other !== p).map(other => `<li>${link(`${other.slug}.html`, other.name)} — ${escape(summary(other))}</li>`).join('')}</ul>`)}
  </main>
  <footer class="wrap"><p>${link('../#start-here', 'Find a setup guide')} · ${link('../', 'Soulsteads home')}</p></footer>
</body>
</html>
`.replace(/^ +$/gm, '');
}

export function renderProductPages(data) {
  const products = data.products.filter(p => p.published.implementation);
  const files = Object.fromEntries([...products, data.planned].map(p => [`products/${p.slug}.html`, renderPage(data, p, products, p === data.planned)]));
  const addresses = ['', ...Object.keys(files)].map(path => `<url><loc>${escape(new URL(path, data.siteUrl).href)}</loc></url>`);
  return {
    ...files,
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${addresses.join('\n')}\n</urlset>\n`,
  };
}
