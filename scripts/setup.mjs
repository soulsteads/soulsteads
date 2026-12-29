import { readFileSync } from 'node:fs';

const catalog = JSON.parse(readFileSync(new URL('../data/products.json', import.meta.url), 'utf8'));
const installers = JSON.parse(readFileSync(new URL('../data/install-channels.json', import.meta.url), 'utf8'));
const additionalTools = {
  acp: {
    slug: 'acp',
    name: 'ACP CLI',
    need: 'Connect an agent or client over ACP',
    summary: 'Serve an agent over authenticated WebSocket or opt-in Streamable HTTP with TLS, or bridge a local stdio client.',
    requirements: 'Configure credentials and choose the listener and transport in the network guide.',
  },
  computer: {
    slug: 'agent-computer',
    name: 'Agent Computer',
    need: 'Run persistent agent workspaces',
    summary: 'Install the CLI and use a Linux host to run persistent workspaces.',
    requirements: 'Running workspaces requires Linux with rootless Podman or Docker. The macOS archive supplies the portable CLI.',
  },
  'chat-connector': {
    slug: 'chat-connector',
    name: 'Chat Connector',
    need: 'Try the WebChat and approval fixtures or integrate the Rust SDK',
    summary: 'The native packages install two loopback developer fixtures. Download the separate Cargo source package from the release to integrate the SDK.',
    requirements: 'Use the fixtures on loopback with synthetic data. The source SDK requires a Rust build environment.',
  },
};
const wheelFormulas = { home: 'soulsteads-agent-home', skillstore: 'soulsteads-agent-skillstore' };
const products = catalog.products.filter(p => p.published.implementation && p.published.releaseTag).map(product => {
  const { repo, releaseTag, installer } = product.published;
  const release = installers.releases.find(entry => entry.tag === releaseTag && installers.channels[entry.selector].repo === repo);
  const selector = release?.selector ?? (installer && Object.keys(installers.channels)
    .find(key => installers.channels[key].repo === repo && !installers.channels[key].preview));
  return { ...product, installer: selector, formula: release?.formula ?? wheelFormulas[selector] };
});
for (const { selector, tag, commit, guide, assets, formula } of installers.releases) {
  const tool = additionalTools[selector];
  if (!tool || installers.channels[selector].preview) continue;
  products.push({
    ...tool,
    installer: selector,
    formula,
    maturityDetail: 'Native archives for Linux and macOS. See the release for Linux Debian packages.',
    published: {
      repo: installers.channels[selector].repo,
      releaseTag: tag,
      commit,
      assets: [...assets.map(asset => asset.file), 'SHA256SUMS'],
    },
    taggedSetup: { summary: tool.summary, requirements: tool.requirements, guide },
  });
}
const usage = 'Usage: node scripts/setup.mjs [product-slug]';
const args = process.argv.slice(2);
const [slug] = args;

if (args.length === 0 || (args.length === 1 && slug === '--help')) {
  console.log(`${usage}\n\nChoose one product:\n${products.map(p => `  ${p.slug} — ${p.need}`).join('\n')}`);
} else {
  const product = args.length === 1 && products.find(p => p.slug === slug || p.installer === slug);
  if (!product) {
    console.error(`${usage}\nRun without arguments to list products.`);
    process.exitCode = 2;
  } else {
    const { published, taggedSetup } = product;
    const { releaseTag, commit, assets } = published;
    const repo = `${catalog.organization}/${published.repo}`;
    const checksumHint = assets.some(name => name.endsWith('.sha256'))
      ? 'verify the exact filename in SHA256SUMS or its matching .sha256 file before installing'
      : 'verify SHA256SUMS before installing';
    console.log([
      `${product.name} ${releaseTag}`,
      taggedSetup.summary,
      `Requirements: ${taggedSetup.requirements.replaceAll('`', '')}`,
      `Availability: ${product.maturityDetail}`,
      `Release: ${repo}/releases/tag/${releaseTag}`,
      `Setup guide: ${repo}/blob/${taggedSetup.guideRef ?? releaseTag}/${taggedSetup.guide}`,
      `Reviewed commit: ${commit}`,
      ...(product.installer ? [
        `Preview from this directory: bash ./install.sh --dry-run ${product.installer}`,
        `Install from this directory: bash ./install.sh ${product.installer}`,
      ] : []),
      ...(product.formula ? [`Homebrew: brew install --formula soulsteads/tools/${product.formula}`] : []),
      ...(assets.length ? [`Downloads (${checksumHint}):`,
        ...assets.map(name => `  ${repo}/releases/download/${releaseTag}/${name}`)] : ['Install from the tagged source; no binary or package asset is published.']),
      ...(published.previewRelease ? [
        `Optional preview (not the default): ${repo}/releases/tag/${published.previewRelease.tag}`,
        `Preview setup and separate store: ${repo}/blob/${published.previewRelease.tag}/${published.previewRelease.guide}`,
        'Install the Rust preview from this directory: bash ./install.sh skillstore-rust',
        'Rust preview Homebrew: brew install --formula soulsteads/tools/soulsteads-agent-skillstore-rust',
      ] : []),
      'No commands were run. Follow the selected product’s guide to install, configure, and verify it.',
    ].join('\n'));
  }
}
