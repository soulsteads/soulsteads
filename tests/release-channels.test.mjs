import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { catalogEntries, formatFormula } from '../scripts/install-catalog.mjs';
import { renderInstaller } from '../scripts/render-lineup.mjs';

const load = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const pending = JSON.parse(load('../data/install-channels.json'));
const products = JSON.parse(load('../data/products.json'));
const installer = load('../install.sh');
const supported = ['linux-x86_64', 'linux-aarch64', 'macos-x86_64', 'macos-arm64'];
const hash = 'a'.repeat(64);
const artificial = {
  channels: pending.channels,
  releases: Object.entries(pending.channels).map(([selector, {repo, preview}]) => {
    const tag = preview ? 'rust-v7.1.2-beta.1' : 'v7.1.2';
    const command = `soulsteads-${selector}`;
    const formula = repo + (preview ? '-rust' : '');
    const legacy = products.products.find(product => product.published.repo === repo && product.published.installer)?.slug;
    const aliases = !preview && legacy && legacy !== selector ? [legacy] : [];
    return {
      selector, command, tag, formula, aliases, commit: 'b'.repeat(40), guide: 'docs/install.md',
      assets: supported.map(platform => {
        const packageName = selector === 'harness' ? command : formula;
        const root = `${packageName}-${tag.replace(/^(?:rust-)?v/, '')}-${platform}`;
        return {platform, file: root + '.tar.gz', digest: hash, member: `${root}/bin/${command}`,
          ...(platform.startsWith('linux') ? {glibc: '2.39'} : {})};
      }),
    };
  }),
};

test('all release channels have private four-host fixtures while public pins stay qualified', () => {
  const entries = catalogEntries(artificial);
  assert.equal(entries.length, 13);
  assert.equal(new Set(entries.map(entry => entry.repo)).size, 12);
  assert.deepEqual(pending.releases.map(entry => entry.selector), ['manager', 'router', 'harness', 'gateway', 'messaging', 'forge', 'skillstore-rust', 'chat-connector', 'computer', 'acp', 'workboard']);
  assert.equal(renderInstaller(products, installer, pending), installer);
  const fixture = renderInstaller(products, installer, artificial);
  for (const {selector, tag, assets} of entries) {
    for (const asset of assets) assert.match(fixture, new RegExp(`^${selector}\\|.*\\|${tag}\\|${asset.file}\\|`, 'm'));
  }
  assert.doesNotMatch(installer, /7\.1\.2/);
  assert.match(installer, /^skillstore\|.*\|v0\.3\.0\|/m);
  assert.match(installer, /^skillstore-rust\|skillstore-rust\|.*\|rust-v0\.2\.0-beta\.1\|/m);
});

test('Router uses the published release on all four native installer paths', () => {
  const {published} = products.products.find(product => product.slug === 'model-router');
  const router = catalogEntries(pending).find(entry => entry.selector === 'router');
  assert.equal(router.tag, published.releaseTag);
  assert.equal(router.commit, published.commit);
  assert.deepEqual(router.installedCommands, published.installer.commands);
  assert.deepEqual(new Set(router.assets.map(asset => asset.platform)), new Set(supported));
  const formula = load('../Formula/soulsteads-model-router.rb');
  assert.equal(formula, formatFormula(router));
  for (const asset of router.assets) {
    assert.ok(published.assets.includes(asset.file));
    assert.ok(installer.includes(`|${asset.file}|${asset.digest}|`));
  }
});

test('Harness and Gateway share each exact archive pin with their generated formula', () => {
  const entries = catalogEntries(pending);
  for (const selector of ['harness', 'gateway']) {
    const entry = entries.find(release => release.selector === selector);
    assert.deepEqual(new Set(entry.assets.map(asset => asset.platform)), new Set(supported));
    assert.equal(load(`../Formula/${entry.formula}.rb`), formatFormula(entry));
    for (const asset of entry.assets) {
      assert.ok(installer.includes(`|${asset.file}|${asset.digest}|`));
      if (asset.platform.startsWith('linux-')) {
        assert.equal(asset.glibc, '2.39');
      }
      assert.equal(asset.member, selector === 'harness'
        ? entry.command : `${entry.repo}-${asset.platform}/${entry.command}`);
    }
  }
});

test('flat archive members are supported only for the published Harness command', () => {
  const fixture = structuredClone(pending);
  const gateway = fixture.releases.find(entry => entry.selector === 'gateway');
  gateway.assets[0].member = gateway.command;
  assert.throws(() => catalogEntries(fixture), /gateway archive pin and executable member/);
  const harness = fixture.releases.find(entry => entry.selector === 'harness');
  gateway.assets[0].member = pending.releases.find(entry => entry.selector === 'gateway').assets[0].member;
  harness.assets[0].member = 'elsewhere';
  assert.throws(() => catalogEntries(fixture), /harness archive pin and executable member/);
});

test('release metadata rejects synthetic or misleading selectors, paths, versions and command collisions', () => {
  const mutate = callback => {
    const fixture = structuredClone(artificial);
    callback(fixture.releases.find(row => row.selector === 'skillstore-rust'), fixture);
    assert.throws(() => renderInstaller(products, installer, fixture), /Invalid install catalog/);
  };
  mutate(row => { row.command = 'soulsteads-skillstore'; });
  mutate(row => { row.tag = 'v7.1.2'; });
  mutate(row => { row.assets[0].file = row.assets[0].file.replace('7.1.2', '7.1.3'); });
  mutate(row => { row.assets[0].member = 'bundle/../soulsteads-skillstore-rust'; });
  mutate(row => { row.assets[0].digest = 'invalid'; });
  mutate(row => { row.command = undefined; });
  mutate(row => { row.guide = 'docs/../bad'; });
  mutate(row => { row.guideRef = 'main'; });
  mutate(row => { row.guideRef = null; });
  mutate(row => { row.aliases = ['skillstore']; });
});

test('fixture native Homebrew formulas preserve the asset and notice contract', () => {
  for (const entry of catalogEntries(artificial)) {
    const ruby = formatFormula({...entry, noticeFiles: ['LICENSE', 'NOTICE', 'dependency-notices']});
    for (const asset of entry.assets) assert.ok(ruby.includes(asset.file));
    assert.match(ruby, /pkgshare\.install "LICENSE", "NOTICE", "dependency-notices"/);
    const flag = entry.selector === 'gateway' ? '--version' : '--help';
    assert.ok(ruby.includes(`system bin/"${entry.command}", "${flag}"`));
    const lint = spawnSync('ruby', ['-c'], {input: ruby, encoding: 'utf8'});
    if (lint.error?.code !== 'ENOENT') assert.equal(lint.status, 0, lint.stderr);
  }
});

test('published wheel updates retain the stable Python command aliases', () => {
  const catalog = structuredClone(artificial);
  const stable = catalog.releases.find(entry => entry.selector === 'skillstore');
  delete stable.assets;
  delete stable.formula;
  stable.command = 'soulsteads-skillstore';
  stable.extraCommands = ['skillstore'];
  stable.aliases = ['agent-skillstore'];
  stable.wheel = {file: 'soulsteads_agent_skillstore-7.1.2-py3-none-any.whl', digest: hash};
  const text = renderInstaller(products, installer, catalog);
  assert.match(text, /^skillstore\|agent-skillstore\|.*\|soulsteads-skillstore skillstore\|.*\|wheel\|-/m);
  assert.match(text, /^skillstore-rust\|skillstore-rust\|.*\|soulsteads-skillstore-rust\|/m);
});

test('private Rust preview fixture installs its nested member without replacing the stable command', t => {
  const root = mkdtempSync(join(realpathSync(process.env.RUNNER_TEMP || homedir()), 'soulsteads-beta-fixture-'));
  t.after(() => rmSync(root, {recursive: true, force: true}));
  const home = join(root, 'new-home'), temp = join(root, 'temp'), stubs = join(root, 'stubs');
  assert.equal(existsSync(home), false);
  for (const path of [temp, stubs]) mkdirSync(path, {mode: 0o700});
  const fixture = structuredClone(artificial);
  const rust = fixture.releases.find(row => row.selector === 'skillstore-rust');
  const asset = rust.assets[0];
  const bundle = asset.member.split('/')[0];
  mkdirSync(join(root, bundle, 'bin'), {recursive: true});
  const bytes = '#!/bin/sh\nprintf "private kit\\n"\n';
  writeFileSync(join(root, asset.member), bytes, {mode: 0o755});
  const payload = join(root, asset.file);
  const packed = spawnSync('tar', ['-czf', payload, '-C', root, bundle], {encoding: 'utf8'});
  assert.equal(packed.status, 0, packed.stderr);
  asset.digest = createHash('sha256').update(readFileSync(payload)).digest('hex');
  const fixtureInstaller = join(root, 'fixture-install.sh');
  writeFileSync(fixtureInstaller, renderInstaller(products, installer, fixture));
  const stub = (name, text) => writeFileSync(join(stubs, name), '#!/bin/sh\nset -eu\n' + text, {mode: 0o755});
  stub('uname', 'case "$1" in -s) printf Linux;; -m) printf x86_64;; *) exit 2;; esac\n');
  stub('getconf', 'printf "glibc 2.39\\n"\n');
  stub('curl', 'out=; previous=; for arg do case "$previous" in --output) out="$arg";; esac; previous="$arg"; done\ncase "$previous" in */rust-v7.1.2-beta.1/*) cp "$PAYLOAD" "$out";; *) exit 9;; esac\n');
  const env = {HOME: home, TMPDIR: temp, PAYLOAD: payload, PATH: `${stubs}:${process.env.PATH}`};
  const installed = spawnSync('bash', [fixtureInstaller, 'skillstore-rust'], {env, encoding: 'utf8'});
  assert.equal(installed.status, 0, installed.stderr);
  assert.equal(readFileSync(join(home, '.soulsteads/bin', rust.command), 'utf8'), bytes);
  assert.equal(existsSync(join(home, '.soulsteads/bin/soulsteads-skillstore')), false);
  assert.equal(existsSync(join(home, '.soulsteads/bin/skillstore')), false);
});

test('Gateway uses corrected immutable setup docs without changing the package release identity', () => {
  const gateway = pending.releases.find(entry => entry.selector === 'gateway');
  const product = products.products.find(entry => entry.slug === 'agent-gateway');
  const guideRef = '8c1fce8543496ef1335ecfd77a6af84e5804eecd';
  assert.equal(gateway.guideRef, guideRef);
  assert.equal(product.taggedSetup.guideRef, guideRef);
  assert.equal(gateway.tag, 'v0.3.1');
  assert.equal(gateway.commit, 'f25507fc3e5dda22e1fa734792110382974be9ee');
  assert.equal(product.published.commit, gateway.commit);
  for (const row of installer.split('\n').filter(line => line.startsWith('gateway|'))) {
    assert.equal(row.split('|').at(-1), guideRef);
  }
  const result = spawnSync('bash', [new URL('../install.sh', import.meta.url).pathname, '--dry-run', 'gateway'],
    {encoding: 'utf8'});
  assert.equal(result.status, 0, result.stderr);
  assert.ok(result.stdout.includes('/releases/download/v0.3.1/'));
  assert.ok(result.stdout.includes('/blob/' + guideRef + '/docs/first-run.md'));
  assert.ok(!result.stdout.includes('/blob/v0.3.1/'));
  assert.ok(!pending.releases.some(entry => entry.selector !== 'gateway' && entry.guideRef));
});
