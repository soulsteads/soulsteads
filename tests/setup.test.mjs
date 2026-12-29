import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const catalog = JSON.parse(readFileSync(new URL('data/products.json', root), 'utf8'));
const installers = JSON.parse(readFileSync(new URL('data/install-channels.json', root), 'utf8'));
const script = fileURLToPath(new URL('scripts/setup.mjs', root));
const run = (...args) => spawnSync(process.execPath, [script, ...args], {
  cwd: tmpdir(), encoding: 'utf8', timeout: 5000, env: { PATH: '' },
});

test('the setup helper lists selectable tools and prints an offline plan from the release catalog', () => {
  const list = run();
  assert.equal(list.status, 0, list.stderr);
  const help = run('--help');
  assert.equal(help.status, 0, help.stderr);
  assert.equal(help.stdout, list.stdout);
  for (const product of catalog.products) assert.match(list.stdout, new RegExp(product.slug));
  const plan = run('agent-workboard');
  assert.equal(plan.status, 0, plan.stderr);
  const workboard = catalog.products.find(p => p.slug === 'agent-workboard');
  assert.ok(plan.stdout.includes(`/blob/${workboard.published.releaseTag}/${workboard.taggedSetup.guide}`));
  assert.ok(plan.stdout.includes(workboard.published.commit));
  assert.match(plan.stdout, /SQLite/i);
  assert.match(plan.stdout, /no commands were run/i);
});

test('each product plan identifies its own verified installation path', () => {
  for (const { slug, published, taggedSetup } of catalog.products) {
    const plan = run(slug);
    assert.equal(plan.status, 0, plan.stderr);
    assert.ok(plan.stdout.includes(published.commit), slug);
    assert.ok(plan.stdout.includes(`/releases/tag/${published.releaseTag}`), slug);
    assert.ok(plan.stdout.includes(`/blob/${taggedSetup.guideRef ?? published.releaseTag}/${taggedSetup.guide}`), slug);
    assert.ok(plan.stdout.includes(taggedSetup.requirements.replaceAll('`', '')), slug);
    const selector = Object.keys(installers.channels)
      .find(key => installers.channels[key].repo === published.repo && !installers.channels[key].preview);
    assert.ok(plan.stdout.includes(`bash ./install.sh ${selector}`), slug);
    if (slug !== 'agent-workboard' || installers.releases.some(entry => entry.selector === 'workboard')) {
      assert.ok(plan.stdout.includes(`brew install --formula soulsteads/tools/${published.repo}`), slug);
    }
    for (const asset of published.assets) {
      assert.ok(plan.stdout.includes(`/releases/download/${published.releaseTag}/${asset}`), asset);
    }
    if (published.assets.length) {
      assert.ok(published.assets.includes('SHA256SUMS'), slug);
      if (published.assets.some(asset => asset.endsWith('.sha256'))) {
        assert.match(plan.stdout, /verify the exact filename in SHA256SUMS or its matching \.sha256 file/);
      } else {
        assert.match(plan.stdout, /verify SHA256SUMS before installing/);
      }
    } else {
      assert.doesNotMatch(plan.stdout, /\/releases\/download\//);
      assert.match(plan.stdout, /Install from the tagged source/);
    }
  }
});

test('the setup helper rejects unknown selections or extra arguments without printing a plan', () => {
  for (const args of [['not-a-product'], ['agent-workboard', '--install']]) {
    const result = run(...args);
    assert.equal(result.status, 2, result.stderr);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /usage/i);
  }
});

test('the Agent Home plan links to the published wheel and matching quickstart', () => {
  const { published } = catalog.products.find(p => p.slug === 'agent-home');
  const plan = run('agent-home');
  assert.equal(plan.status, 0, plan.stderr);
  assert.ok(plan.stdout.includes(`/releases/download/${published.releaseTag}/soulsteads-${published.version}-py3-none-any.whl`), 'Home has a packaged install');
  assert.ok(plan.stdout.includes(`/blob/${published.releaseTag}/README.md#get-started`));
});

test('the setup helper includes the additional tools with published installer pins', () => {
  const list = run();
  const tools = [
    ['acp', 'acp', /credentials|authenticated WebSocket/],
    ['agent-computer', 'computer', /Linux with rootless Podman or Docker/],
    ['chat-connector', 'chat-connector', /loopback with synthetic data/],
  ];
  for (const [slug, selector, scope] of tools) {
    const release = installers.releases.find(entry => entry.selector === selector);
    const plan = run(slug);
    if (!release) {
      assert.equal(plan.status, 2, slug);
      assert.doesNotMatch(list.stdout, new RegExp(`^  ${slug} —`, 'm'));
      continue;
    }
    assert.equal(plan.status, 0, plan.stderr);
    assert.match(list.stdout, new RegExp(`^  ${slug} —`, 'm'));
    assert.match(plan.stdout, scope);
    assert.ok(plan.stdout.includes(release.commit));
    assert.ok(plan.stdout.includes(`/blob/${release.tag}/${release.guide}`));
    assert.ok(plan.stdout.includes(`bash ./install.sh ${selector}`));
    assert.ok(plan.stdout.includes(`brew install --formula soulsteads/tools/${release.formula}`));
    for (const { file } of release.assets) {
      assert.ok(plan.stdout.includes(`/releases/download/${release.tag}/${file}`));
    }
    assert.doesNotMatch(plan.stdout, /install from the tagged source; no binary/i);
    assert.equal(run(selector).stdout, plan.stdout);
  }
});

test('the printed Bash preview runs from the unpacked setup files without network tools', (t) => {
  const folder = mkdtempSync(join(tmpdir(), 'soulsteads-setup-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const packageRoot = join(folder, 'unpacked');
  mkdirSync(join(packageRoot, 'data'), { recursive: true });
  mkdirSync(join(packageRoot, 'scripts'));
  const bin = join(folder, 'bin');
  mkdirSync(bin);
  for (const path of ['install.sh', 'scripts/setup.mjs', 'data/products.json', 'data/install-channels.json']) {
    cpSync(new URL(path, root), join(packageRoot, path));
  }
  const bash = spawnSync('bash', ['-c', 'command -v bash'], { encoding: 'utf8', timeout: 5000 });
  assert.ifError(bash.error);
  assert.equal(bash.status, 0, bash.stderr);
  symlinkSync(bash.stdout.trim(), join(bin, 'bash'));
  writeFileSync(join(bin, 'uname'), '#!/bin/sh\ncase "$1" in -s) printf Linux;; -m) printf x86_64;; *) exit 2;; esac\n', { mode: 0o700 });
  const home = join(folder, 'absent home');
  const options = { cwd: packageRoot, encoding: 'utf8', timeout: 5000, env: { HOME: home, PATH: bin, TMPDIR: folder } };
  const plans = [
    ...catalog.products.map(product => [product.slug, product.published]),
    ...installers.releases.filter(entry => ['acp', 'computer', 'chat-connector'].includes(entry.selector))
      .map(entry => [entry.selector, { repo: installers.channels[entry.selector].repo, releaseTag: entry.tag }]),
  ];
  for (const [slug, published] of plans) {
    const plan = spawnSync(process.execPath, ['scripts/setup.mjs', slug], options);
    assert.ifError(plan.error);
    assert.equal(plan.status, 0, plan.stderr);
    const [, command] = plan.stdout.match(/^Preview from this directory: (.+)$/m) ?? [];
    const selector = Object.keys(installers.channels)
      .find(key => installers.channels[key].repo === published.repo && !installers.channels[key].preview);
    assert.equal(command, `bash ./install.sh --dry-run ${selector}`);
    const preview = spawnSync('bash', ['-c', command], options);
    assert.ifError(preview.error);
    assert.equal(preview.status, 0, preview.stderr);
    const release = installers.releases.find(entry => entry.selector === selector);
    const asset = release?.assets.find(entry => entry.platform === 'linux-x86_64');
    assert.ok(preview.stdout.startsWith(`${selector} ${published.releaseTag}\n`));
    assert.ok(preview.stdout.includes(`/${published.releaseTag}/${asset?.file ?? published.installer?.asset}`));
    assert.ok(preview.stdout.includes(`SHA-256: ${asset?.digest ?? published.installer?.sha256}`));
  }
  assert.equal(existsSync(home), false);
});

test('Skillstore planning keeps the published Rust preview opt-in', () => {
  const skillstore = catalog.products.find(p => p.slug === 'agent-skillstore');
  const { releaseTag, previewRelease } = skillstore.published;
  const plan = run('agent-skillstore');
  assert.equal(plan.status, 0, plan.stderr);
  assert.ok(plan.stdout.startsWith(`Agent Skillstore ${releaseTag}\n`));
  assert.ok(plan.stdout.includes(`Optional preview (not the default): ${catalog.organization}/${skillstore.published.repo}/releases/tag/${previewRelease.tag}`));
  assert.ok(plan.stdout.includes(`/blob/${previewRelease.tag}/${previewRelease.guide}`));
  assert.match(plan.stdout, /bash \.\/install\.sh skillstore-rust/);
  assert.match(plan.stdout, /brew install --formula soulsteads\/tools\/soulsteads-agent-skillstore-rust/);
});
