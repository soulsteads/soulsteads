// Maintainer-only generation. Public installers consume only committed, verified pins.
const identifier = /^[a-z0-9][a-z0-9-]*$/;
const sha256 = /^[0-9a-f]{64}$/;
const gitOid = /^[0-9a-f]{40}$/;
const semver = /^v[0-9]+\.[0-9]+\.[0-9]+$/;
const previewTag = /^rust-v[0-9]+\.[0-9]+\.[0-9]+-beta\.[1-9][0-9]*$/;
const matches = (value, pattern) => typeof value === 'string' && pattern.test(value);
const platforms = new Map([
  ['linux-x86_64', ['on_linux', 'on_intel']],
  ['linux-aarch64', ['on_linux', 'on_arm']],
  ['macos-x86_64', ['on_macos', 'on_intel']],
  ['macos-arm64', ['on_macos', 'on_arm']],
]);

function requireValid(ok, field) {
  if (!ok) throw Error(`Invalid install catalog: ${field}`);
}

function isHarnessRelease({selector, repo, command}) {
  return selector === 'harness' && repo === 'soulsteads-agent-harness' && command === 'soulsteads-harness';
}

function safeMember(value) {
  return typeof value === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(value)
    && value.split('/').every(part => part && part !== '.' && part !== '..');
}

function isComputerRelease({selector, repo, command}) {
  return selector === 'computer' && repo === 'soulsteads-agent-computer' && command === 'agent-computer';
}

export function catalogEntries(catalog) {
  requireValid(catalog?.channels && Array.isArray(catalog.releases), 'shape');
  const selectors = new Set(), commands = new Set();
  return catalog.releases.map(release => {
    const {selector, tag, commit, guide, guideRef, command, assets, wheel, formula, aliases = [], extraCommands = []} = release;
    const definition = Object.hasOwn(catalog.channels, selector) && catalog.channels[selector];
    requireValid(definition && matches(selector, identifier) && matches(definition.repo, identifier), 'registered selector');
    const {repo, preview = false} = definition;
    requireValid(matches(tag, preview ? previewTag : semver) && matches(commit, gitOid), `${selector} tag and commit`);
    requireValid(typeof guide === 'string' && safeMember(guide.split('#')[0]) && /^[a-zA-Z0-9._/#-]+$/.test(guide)
      && guide.split('#').length <= 2 && matches(command, identifier), `${selector} guide and command`);
    requireValid(guideRef === undefined || matches(guideRef, gitOid), `${selector} guide revision`);
    const fixturePair = selector === 'chat-connector' && repo === 'soulsteads-chat-connector'
      && command === 'soulsteads-chat-web-fixture' && Array.isArray(extraCommands)
      && extraCommands.length === 1 && extraCommands[0] === 'soulsteads-chat-approval-fixture';
    requireValid(Array.isArray(extraCommands) && (wheel || extraCommands.length === 0 || fixturePair)
      && extraCommands.every(name => matches(name, identifier)), `${selector} command aliases`);
    const installedCommands = [command, ...extraCommands];
    requireValid(!selectors.has(selector) && installedCommands.every(name => !commands.has(name))
      && new Set(installedCommands).size === installedCommands.length, `${selector} selector or command collision`);
    requireValid(Array.isArray(aliases) && aliases.length <= 1
      && aliases.every(alias => matches(alias, identifier) && !selectors.has(alias) && alias !== selector), `${selector} aliases`);
    selectors.add(selector);
    aliases.forEach(alias => selectors.add(alias));
    installedCommands.forEach(name => commands.add(name));
    if (preview) {
      requireValid(selector === 'skillstore-rust' && repo === 'soulsteads-agent-skillstore'
        && command === 'soulsteads-skillstore-rust', 'Skillstore preview is a separate command');
    }
    if (wheel) {
      requireValid(!preview && assets === undefined && formula === undefined
        && /^[a-z0-9][a-z0-9_]*-[a-z0-9_.-]+\.whl$/.test(wheel.file)
        && matches(wheel.digest, sha256), `${selector} Python wheel pin`);
      return {...release, aliases, installedCommands, repo, preview};
    }
    requireValid(Array.isArray(assets) && assets.length > 0, `${selector} assets`);
    const seen = new Set();
    for (const asset of assets) {
      const {platform, file, digest, member, glibc} = asset;
      requireValid(platforms.has(platform) && !seen.has(platform), `${selector} platform`);
      seen.add(platform);
      const platformLabel = platform === 'linux-x86_64' ? 'linux-amd64'
        : platform === 'linux-aarch64' ? 'linux-arm64' : platform;
      const identity = {selector, repo, command};
      const computer = isComputerRelease(identity);
      const packageName = isHarnessRelease(identity) ? 'soulsteads-harness'
        : computer ? command : repo + (preview ? '-rust' : '');
      const version = tag.replace(/^(?:rust-)?v/, '');
      const legalNames = [platform, platformLabel].flatMap(label => [
        `${packageName}-v${version}-${label}.tar.gz`,
        `${packageName}-${version}-${label}.tar.gz`,
        ...(!preview ? [`${packageName}-${label}.tar.gz`] : []),
      ]);
      if (computer) {
        const rustTarget = ({
          'linux-x86_64': 'x86_64-unknown-linux-gnu',
          'linux-aarch64': 'aarch64-unknown-linux-gnu',
          'macos-x86_64': 'x86_64-apple-darwin',
          'macos-arm64': 'aarch64-apple-darwin',
        })[platform];
        legalNames.push(`agent-computer-v${version}-${rustTarget}.tar.gz`);
      }
      const nested = safeMember(member) && member.includes('/') && member.split('/').at(-1) === command;
      const flatArchive = (isHarnessRelease(identity) || computer) && member === command;
      requireValid(legalNames.includes(file) && matches(digest, sha256) && (nested || flatArchive),
      `${selector} archive pin and executable member`);
      requireValid(platform.startsWith('linux-') ? /^[1-9][0-9]?\.[0-9]{1,3}$/.test(glibc) : glibc === undefined,
        `${selector} ABI`);
    }
    if (formula !== undefined) {
      requireValid(formula === repo + (preview ? '-rust' : ''), `${selector} formula name`);
    }
    return {...release, aliases, installedCommands, repo, preview};
  });
}

export function renderAdditionalRows(catalog) {
  return catalogEntries(catalog).flatMap(({selector, aliases, repo, tag, guide, guideRef, installedCommands, assets, wheel}) => {
    const choices = wheel ? [{...wheel, platform: 'wheel'}] : assets;
    return choices.map(asset => [
      selector, aliases[0] ?? selector, repo, tag, asset.file, asset.digest, installedCommands.join(' '),
      guide, asset.glibc ?? '-', asset.platform, asset.member ?? '-', ...(guideRef ? [guideRef] : []),
    ].join('|'));
  });
}

export function formatFormula(entry) {
  const {formula, repo, tag, command, assets, extraCommands = [], noticeFiles = ['LICENSE', 'NOTICE']} = entry;
  requireValid(formula, 'formula name required');
  requireValid(Array.isArray(noticeFiles) && noticeFiles.length && noticeFiles.every(safeMember), 'formula notice paths');
  const klass = formula.split('-').map(part => part[0].toUpperCase() + part.slice(1)).join('');
  const presets = assets.map(({platform, file, digest, member, glibc}) => {
    const [os, cpu] = platforms.get(platform);
    // Homebrew removes a sole enclosing directory and keeps flat archives as-is.
    const flatArchive = (isHarnessRelease(entry) || isComputerRelease(entry)) && member === command;
    const path = flatArchive ? member : member.split('/').slice(1).join('/');
    requireValid(safeMember(path) && (flatArchive || member.includes('/')), 'formula archive member');
    return {os, cpu, platform, path, glibc, file, digest};
  });
  const blocks = presets.map(({os, cpu, file, digest}) => [
    `  ${os} do`, `    ${cpu} do`,
    `      url "https://github.com/soulsteads/${repo}/releases/download/${tag}/${file}"`,
    `      sha256 "${digest}"`, '    end', '  end',
  ].join('\n'));
  const selection = presets.flatMap(({platform, path, glibc}, index) => [
    `    ${index ? 'elsif' : 'if'} platform == "${platform}"`,
    ...(glibc ? [
      '      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\\Aglibc (\\d+\\.\\d+)\\s*\\z/, 1]',
      `      odie "Requires system glibc ${glibc} or newer." unless actual && Version.new(actual) >= Version.new("${glibc}")`,
    ] : []),
    `      bin.install ${[path, ...extraCommands.map(name => path.replace(/[^/]+$/, name))]
      .map(member => `"${member}"`).join(', ')}`,
  ]);
  const mac = presets.some(({os}) => os === 'on_macos');
  const linux = presets.some(({os}) => os === 'on_linux');
  const guards = [];
  if (!mac) guards.push('  depends_on :linux');
  if (!linux) guards.push('  depends_on :macos');
  if (presets.every(({cpu}) => cpu === 'on_intel')) guards.push('  depends_on arch: :x86_64');
  if (presets.every(({cpu}) => cpu === 'on_arm')) guards.push('  depends_on arch: :arm64');
  const messaging = entry.selector === 'messaging';
  const indexedNotices = messaging || entry.selector === 'workboard';
  const testArgument = entry.selector === 'gateway' ? '--version' : '--help';
  const description = entry.selector === 'chat-connector' ? 'Soulsteads Chat Connector browser and approval fixtures'
    : `Install the Soulsteads ${entry.selector} CLI`;
  return [
    `class ${klass} < Formula`, `  desc "${description}"`,
    `  homepage "https://github.com/soulsteads/${repo}"`, `  version "${tag.replace(/^(?:rust-)?v/, '')}"`,
    ...(messaging ? ['  license "Apache-2.0"'] : []),
    ...guards, '', ...blocks, '', '  def install',
    '    kernel = OS.linux? ? "linux" : "macos"',
    '    cpu = Hardware::CPU.arm? ? (OS.linux? ? "aarch64" : "arm64") : "x86_64"',
    '    platform = "#{kernel}-#{cpu}"',
    ...selection, '    else', '      odie "No prebuilt package for #{platform}."', '    end',
    `    pkgshare.install ${noticeFiles.map(file => `"${file}"`).join(', ')}`,
    '  end', '', '  test do',
    ...[command, ...extraCommands].map(name => `    system bin/"${name}", "${testArgument}"`),
    ...noticeFiles.map(file => `    assert_path_exists pkgshare/"${indexedNotices && file === "dependency-notices" ? "dependency-notices/INDEX.tsv" : file}"`),
    '  end', 'end', '',
  ].join('\n');
}
