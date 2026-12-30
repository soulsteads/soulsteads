// Generated standalone product guides. The catalog owns availability and setup
// pointers; the caller supplies the same versioned links as the homepage.
const escape = x => String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const prose = x => escape(x).replace(/`([^`]+)`/g, '<code>$1</code>');
const link = (href, label) => `<a href="${escape(href)}">${escape(label)}</a>`;
const list = items => `<ul class="feature-list">${items.map(x => `<li>${prose(x)}</li>`).join('')}</ul>`;
const group = (heading, items) => items?.length ? `<section class="product-guide-section"><h2>${heading}</h2>${list(items)}</section>` : '';

const historicalDemos = {
  'agent-home': ['agent-home-change-the-default-harness-keep-the-same-identity', 'Home v0.3.0: native files and launch previews, not a live session.'],
  'agent-workboard': ['agent-workboard-claim-submit-review-close', 'Workboard v0.3.0: two scripted workers and a separate reviewer.'],
  'model-router': ['model-router-route-two-requests-through-one-alias', 'Router v0.3.0: two scripted local endpoints, not loaded models.'],
  'agent-forge': ['agent-forge-check-a-real-scheduled-workflow', 'Forge v0.2.0: a real scheduled workflow with disposable PostgreSQL, no model.'],
  'agent-skillstore': ['agent-skillstore-approve-preview-install-restore', 'Skillstore v0.2.0: a reviewed skill and offline restore, no execution.'],
  'agent-harness': ['agent-harness-read-a-file-and-write-a-session-journal', 'Harness v0.1.0 source preview: real file tool and journal with a scripted model.'],
};

// Native popovers let the lineup and script-free guides share one player.
export function renderDemo({ slug, name, demo }, prefix = '') {
  const path = prefix + 'assets/demos/' + escape(slug);
  const id = 'demo-' + escape(slug);
  return `<button type="button" class="demo-preview" popovertarget="${id}" aria-label="Watch ${escape(name)} demo — ${escape(demo.title)}, ${demo.seconds} seconds">
      <img src="${path}.webp" loading="lazy" alt="" />
      <span class="demo-label"><span aria-hidden="true">▶</span> ${escape(demo.title)} <small>${demo.seconds}s</small></span>
    </button>
    <div class="demo-player" id="${id}" popover role="dialog" aria-label="${escape(name)} demo">
      <div class="demo-toolbar"><strong>${escape(name)}</strong><a href="${path}.gif">Full size</a><button type="button" popovertarget="${id}" popovertargetaction="hide" autofocus>Close</button></div>
      <img src="${path}.gif" loading="lazy" alt="${escape(demo.title)}" />
      <p>${escape(demo.description)}<br><small>Example workflow. The interface may differ from the linked release.</small></p>
    </div>`;
}

export function renderProductPage(data, product, { summary, guideHref, guides, connectorLinks }) {
  const { slug, name, published } = product;
  if (!published.implementation || !published.releaseTag || !guideHref) {
    throw new Error(`No reviewed released product page for ${name}`);
  }
  const url = new URL(`products/${slug}.html`, data.siteUrl).href;
  const repo = `${data.organization}/${published.repo}`;
  const release = `${repo}/releases/tag/${published.releaseTag}`;
  const maturity = data.maturityLevels[product.maturity].label;
  const demo = historicalDemos[slug];
  const demoHref = demo && `${data.organization}/soulsteads/blob/main/examples/adoption/README.md#${demo[0]}`;
  // Use the existing, current suite share image. Do not label an older
  // generated share card or a historical recording as a current screenshot.
  const image = new URL('assets/social.png', data.siteUrl).href;
  const setupGuides = guides.filter(g => g.href !== guideHref);
  return `<!doctype html>
<!-- Generated from data/products.json; run node scripts/render-lineup.mjs. -->
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#f3f5f7" />
    <title>${escape(name)} | Soulsteads</title>
    <meta name="description" content="${escape(summary)}" />
    <link rel="canonical" href="${escape(url)}" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${escape(name)} | Soulsteads" />
    <meta property="og:description" content="${escape(summary)}" />
    <meta property="og:url" content="${escape(url)}" />
    <meta property="og:image" content="${escape(image)}" />
    <meta property="og:image:alt" content="Soulsteads team agent infrastructure" />
    <link rel="icon" href="../assets/favicon.png" type="image/png" sizes="64x64" />
    <link rel="stylesheet" href="../assets/style.css" />
    <link rel="describedby" href="../llms.txt" />
  </head>
  <body>
    <a class="skip" href="#main">Skip to content</a>
    <main class="wrap product-guide-page" id="main">
      <nav aria-label="Breadcrumb">${link('../', 'Soulsteads')} / ${link('../#products', 'The lineup')}</nav>
      <header class="product-guide-intro">
        <div class="product-guide-heading">
          <img src="../assets/product-marks/${escape(slug)}.png" width="64" height="64" alt="" />
          <div>
            <p class="product-status"><span class="badge">${escape(maturity)}</span> ${link(release, published.releaseTag)}</p>
            <h1>${escape(name)}</h1>
          </div>
        </div>
        <p class="product-guide-tagline">${escape(product.tagline || product.need || name)}</p>
        <p>${prose(summary)}</p>
        <p>${prose(product.maturityDetail)}</p>
        <p class="product-guide-actions"><a class="button primary" href="${escape(guideHref)}">Set up ${escape(name)}</a> ${link(repo, 'GitHub repository')} · ${link(release, 'Release downloads')}</p>
      </header>
      ${renderDemo(product, '../')}${connectorLinks ? `
      <section class="product-guide-section" aria-labelledby="chat-apps">
        <h2 id="chat-apps">Choose a connector</h2>
        <p>Start with the built-in web interface or open a setup guide for your chat app. These guides match ${escape(published.releaseTag)}.</p>
        <div class="chat-list">${connectorLinks}</div>
        <p class="fine-print">* Guided Telegram setup supports Claude Code or Codex on Linux and macOS.</p>
      </section>` : ''}
      ${group('Published capabilities', product.does)}
      ${group('Before you start', product.prerequisites)}
      ${group('What it owns', product.owns)}
      ${group('What stays separate', product.doesNotOwn)}
      ${group('Current limits', product.limits)}
      ${setupGuides.length ? `<section class="product-guide-section"><h2>Setup and usage guides</h2><ul class="feature-list">${setupGuides.map(g => `<li>${link(g.href, g.label)}</li>`).join('')}</ul></section>` : ''}

      ${demo ? `<section class="product-guide-section"><h2>Historical example</h2><p>Recorded 2 December 2026 (UTC). ${escape(demo[1])} This is not current-release qualification.</p><p>${link(demoHref, 'Read the historical demonstration')}</p></section>` : ''}
      <footer class="product-guide-footer">
        <p>Start with one independently usable tool. Follow the version-matched setup guide before connecting it to another product.</p>
        <p>${link('../#' + slug, 'Return to ' + name + ' in the lineup')} · ${link(`${data.organization}/soulsteads/blob/main/RELEASES.md`, 'Release catalog')} · ${link('../llms.txt', 'Guide for AI agents')}</p>
      </footer>
    </main>
  </body>
</html>
`.replace(/^[ \t]+$/gm, '');
}

export function renderProductSitemap(data, products) {
  const urls = [data.siteUrl, ...products.map(p => new URL(`products/${p.slug}.html`, data.siteUrl).href)];
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map(url => `  <url><loc>${escape(url)}</loc></url>`).join('\n') + '\n</urlset>\n';
}
