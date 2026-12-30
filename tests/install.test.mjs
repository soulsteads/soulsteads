import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { renderInstaller } from '../scripts/render-lineup.mjs';

const script = fileURLToPath(new URL('../install.sh', import.meta.url));
const catalog = JSON.parse(readFileSync(new URL('../data/products.json', import.meta.url), 'utf8'));
const channels = JSON.parse(readFileSync(new URL('../data/install-channels.json', import.meta.url), 'utf8'));
const selectors = {
  'agent-home': 'home',
  'agent-messaging': 'messaging',
  'agent-workboard': 'workboard',
  'model-router': 'router',
  'agent-forge': 'forge',
  'agent-skillstore': 'skillstore',
  'agent-manager': 'manager',
  'agent-harness': 'harness',
};

function scratch(t, parent = tmpdir()) {
  const dir = mkdtempSync(join(parent, 'soulsteads-installer-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function run(path, args, env) {
  const result = spawnSync('bash', [path, ...args], { env, encoding: 'utf8', timeout: 10_000 });
  assert.ifError(result.error);
  return result;
}

test('lists the installer products and previews their pinned releases offline', (t) => {
  const dir = scratch(t);
  writeFileSync(join(dir, 'uname'), '#!/bin/sh\ncase "$1" in -s) printf Linux;; -m) printf x86_64;; *) exit 2;; esac\n', {mode: 0o700});
  const env = { HOME: join(dir, 'not created'), PATH: `${dir}:${process.env.PATH}`, TMPDIR: dir };
  const available = run(script, ['--list'], env);
  assert.equal(available.status, 0, available.stderr);
  assert.deepEqual(available.stdout.trim().split('\n').map(line => line.split(/\s+/)[0]).sort(), [...Object.values(selectors), 'gateway', 'skillstore-rust', 'acp', 'computer', 'chat-connector'].sort());
  for (const p of catalog.products.filter(p => p.published.installer)) {
    const selector = selectors[p.slug];
    const preview = run(script, ['--dry-run', selector], env);
    assert.equal(preview.status, 0, preview.stderr);
    assert.equal(preview.stdout.split('\n')[0], `${selector} ${p.published.releaseTag}`);
    const prefix = `${catalog.organization}/${p.published.repo}/releases/download/${p.published.releaseTag}/`;
    assert.ok(p.published.assets.filter(a => a !== 'SHA256SUMS').some(a => preview.stdout.includes(prefix + a)));
    assert.ok(preview.stdout.includes(`SHA-256: ${p.published.installer.sha256}`));
    assert.ok(preview.stdout.includes(`Commands: ${p.published.installer.commands.join(' ')}`));
    assert.ok(preview.stdout.includes(join(env.HOME, '.soulsteads', 'bin')));
    assert.ok(preview.stdout.includes(`${catalog.organization}/${p.published.repo}/blob/${p.published.releaseTag}/${p.taggedSetup.guide}`));
    if (selector === 'messaging' || selector === 'manager') {
      const localGuide = selector === 'messaging'
        ? 'PRIVATE-WORKSPACE.md#quickstart-private-browser-no-chat-bot'
        : 'service.md#first-install';
      assert.ok(preview.stdout.includes(`Local web setup: ${catalog.organization}/${p.published.repo}/blob/main/docs/${localGuide}`));
    }
    const legacy = run(script, ['--dry-run', p.slug], env);
    assert.equal(legacy.status, 0, legacy.stderr);
    assert.equal(legacy.stdout, preview.stdout, `${p.slug} remains an alias for ${selector}`);
  }
  assert.equal(existsSync(env.HOME), false);
});

test('rejects invalid selections before trying an install', (t) => {
  const dir = scratch(t);
  const env = { HOME: join(dir, 'not created'), PATH: process.env.PATH, TMPDIR: dir };
  for (const args of [['all'], ['agent-router'], ['--dry-run', 'not-published'], ['home', 'workboard'], ['--force', 'home'], ['--dry-run']]) {
    const result = run(script, args, env);
    assert.notEqual(result.status, 0, args.join(' '));
    assert.match(result.stderr, /install\.sh:/);
  }
  assert.equal(existsSync(env.HOME), false);
});

test('installer pins are generated and reject unsafe or unpublished assets', () => {
  const source = readFileSync(script, 'utf8');
  assert.equal(renderInstaller(catalog, source, channels), source);
  const changed = structuredClone(catalog);
  const [p] = changed.products;
  p.published.installer.asset = 'not-a-release-asset.whl';
  assert.throws(() => renderInstaller(changed, source), /Invalid installer metadata for agent-home/);
  p.published.installer.asset = p.published.assets[1];
  p.published.installer.commands = ["bad'command"];
  assert.throws(() => renderInstaller(changed, source), /Invalid installer metadata for agent-home/);
});

test('installer generation rejects ambiguous short and legacy product selectors', () => {
  const source = readFileSync(script, 'utf8');
  const changed = structuredClone(catalog);
  changed.products.push({ ...changed.products.find(p => p.slug === 'agent-home'), slug: 'home' });
  changed.lineup.push('home');
  assert.throws(() => renderInstaller(changed, source), /Duplicate installer selector: home/);
});

function fixture(t, wheel = false, versioned = false) {
  const dir = scratch(t, realpathSync(process.env.RUNNER_TEMP || process.env.TMPDIR || homedir()));
  const env = { HOME: join(dir, 'home with spaces'), TMPDIR: join(dir, 'temp'), LOG: join(dir, 'calls') };
  const stubs = join(dir, 'stubs');
  for (const path of [env.HOME, env.TMPDIR, stubs]) mkdirSync(path, { mode: 0o700 });
  env.PATH = `${stubs}:${process.env.PATH}`;
  const legacy = wheel ? 'agent-home' : 'agent-workboard';
  const slug = selectors[legacy];
  const product = catalog.products.find(p => p.slug === legacy);
  const { repo, releaseTag, installer } = product.published;
  const archiveDir = `${repo}-linux-x86_64`;
  const asset = versioned ? `${repo}-${releaseTag}-linux-x86_64.tar.gz` : installer.asset;
  const executable = wheel ? 'soulsteads' : 'soulsteads-workboard';
  const bin = join(env.HOME, '.soulsteads', 'bin');
  env.PAYLOAD = join(dir, asset);
  const scriptBytes = '#!/bin/sh\nprintf "fixture\\n"\n';
  if (wheel) {
    writeFileSync(env.PAYLOAD, 'wheel fixture');
  } else {

    mkdirSync(join(dir, archiveDir));
    writeFileSync(join(dir, archiveDir, executable), scriptBytes);
    const tar = spawnSync('tar', ['-czf', env.PAYLOAD, '-C', dir, archiveDir], { encoding: 'utf8' });
    assert.equal(tar.status, 0, tar.stderr);
  }
  const digest = createHash('sha256').update(readFileSync(env.PAYLOAD)).digest('hex');
  const copy = join(dir, 'installer.sh');
  // Bind a synthetic asset without adding a production URL or checksum override.
  const source = readFileSync(script, 'utf8');
  assert.match(source, new RegExp(`^${slug}\\|.*\\|[0-9a-f]{64}\\|`, 'm'));
  writeFileSync(copy, source.replace(new RegExp(`^${slug}\\|.*$`, 'm'), row => row.replace(installer.asset, asset).replace(/[0-9a-f]{64}/, digest)));
  const stub = (name, content) => writeFileSync(join(stubs, name), `#!/bin/sh\nset -eu\n${content}\n`, { mode: 0o755 });
  stub('curl', `out=\nfor arg do\n  if [ "\${prev:-}" = --output ]; then out=$arg; fi\n  prev=$arg\ndone\nprintf 'curl %s\\n' "$prev" >> "$LOG"\ncp "$PAYLOAD" "$out"`);
  stub('uname', 'case "$1" in -s) printf "Linux\\n";; -m) printf "x86_64\\n";; *) exit 2;; esac');
  stub('getconf', 'test "$1" = GNU_LIBC_VERSION; printf "glibc 2.39\\n"');
  stub('uv', `if [ "$2" = dir ]; then printf '%s\\n' "$HOME/tools"; exit; fi
printf 'uv %s\\n' "$*" >> "$LOG"
for last do :; done
printf '%s\\n' "$UV_TOOL_BIN_DIR" >> "$LOG"
cmp "$PAYLOAD" "$last"
tool="$HOME/tools/soulsteads/bin/soulsteads"
if [ ! -x "$tool" ]; then
  mkdir -p "\${tool%/*}" "$UV_TOOL_BIN_DIR"
  printf '#!/bin/sh\\n' > "$tool"
  chmod +x "$tool"
  ln -s "$tool" "$UV_TOOL_BIN_DIR/soulsteads"
fi`);
  return { dir, env, copy, slug, bin, dest: join(bin, executable), asset, scriptBytes, stub };
}

test('complete stdin is required before a shared installer can download or publish', (t) => {
  const { copy, slug, env, dest, scriptBytes } = fixture(t);
  const source = readFileSync(copy, 'utf8');
  const stdin = input => spawnSync('bash', ['-s', '--', slug], { input, env, encoding: 'utf8', timeout: 10_000 });
  assert.ok(source.endsWith('}\n'));
  const offsets = [0, source.indexOf('release_rows()'), source.indexOf('publish_fixture_pair()'), source.lastIndexOf('printf \'Installed'), source.length - 2];
  for (const offset of offsets) {
    assert.ok(offset >= 0);
    const result = stdin(source.slice(0, offset));
    assert.ifError(result.error);
    if (offset) assert.notEqual(result.status, 0, `truncated at ${offset}`);
    assert.equal(result.stdout, '');
    assert.equal(existsSync(env.LOG), false, 'no download was attempted');
    assert.deepEqual(readdirSync(env.HOME), [], 'no install state created');
    assert.deepEqual(readdirSync(env.TMPDIR), [], 'no temporary state created');
  }
  const complete = stdin(source);
  assert.equal(complete.status, 0, complete.stderr);
  assert.match(complete.stdout, /Installed workboard v0.5.0/);
  assert.equal(readFileSync(dest, 'utf8'), scriptBytes);
  assert.match(readFileSync(env.LOG, 'utf8'), /^curl https:\/\/github\.com\/soulsteads\//);
});

test('installs from a versioned archive with an unversioned bundle directory', (t) => {
  const { copy, slug, env, dest, asset, scriptBytes } = fixture(t, false, true);
  const result = run(copy, [slug], env);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(readFileSync(dest, 'utf8'), scriptBytes);
  assert.ok(readFileSync(env.LOG, 'utf8').trim().endsWith(`/${asset}`));
});

test('installer generation binds a versioned archive filename to its exact tag', () => {
  const source = readFileSync(script, 'utf8');
  const changed = structuredClone(catalog);
  const { published } = changed.products.find(p => p.slug === 'agent-workboard');
  const name = `${published.repo}-${published.releaseTag}-linux-x86_64.tar.gz`;
  published.assets.push(name);
  published.installer.asset = name;
  assert.ok(renderInstaller(changed, source).includes(`|${name}|`));
  published.releaseTag = 'v9.8.7';
  assert.throws(() => renderInstaller(changed, source), /Invalid installer metadata for agent-workboard/);
});

test('default Soulsteads bin leaves the prior user install unchanged', (t) => {
  const { copy, slug, env, dest, bin, scriptBytes } = fixture(t);
  const prior = join(env.HOME, '.local', 'bin');
  mkdirSync(prior, { recursive: true, mode: 0o700 });
  const legacy = join(prior, 'soulsteads-workboard');
  writeFileSync(legacy, '#!/bin/sh\necho old\n', { mode: 0o755 });
  const result = run(copy, [slug], env);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(readFileSync(dest, 'utf8'), scriptBytes);
  assert.equal(readFileSync(legacy, 'utf8'), '#!/bin/sh\necho old\n');
  assert.ok(result.stdout.includes(`Bin directory: ${bin}\n`));
  assert.match(result.stdout, /export PATH=/);
});

test('accepts a trailing slash on the native binary destination', (t) => {
  const { copy, slug, env } = fixture(t);
  const bin = join(env.HOME, 'bin');
  env.SOULSTEADS_BIN_DIR = `${bin}/`;
  const result = run(copy, [slug], env);
  assert.equal(result.status, 0, result.stderr);
  assert.ok(result.stdout.includes(`Bin directory: ${bin}\n`));
});

test('accepts a trailing slash on the wheel data directory', (t) => {
  const { copy, slug, env } = fixture(t, true);
  const data = join(env.HOME, 'data');
  env.XDG_DATA_HOME = `${data}/`;
  const result = run(copy, [slug], env);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(readdirSync(join(data, 'soulsteads', 'wheels')).length, 1);
});

test('a mismatched digest stops before publishing or invoking uv', (t) => {
  for (const wheel of [false, true]) {
    const { env, copy, slug } = fixture(t, wheel);
    writeFileSync(env.PAYLOAD, 'not the expected bytes');
    const result = run(copy, [slug], env);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /SHA-256 mismatch/);
    assert.match(readFileSync(env.LOG, 'utf8'), /^curl https:\/\/github\.com\/soulsteads\/[^\n]+\n$/);
    assert.deepEqual(readdirSync(env.HOME), []);
    assert.deepEqual(readdirSync(env.TMPDIR), []);
  }
});

test('publishes a verified native binary without clobbering an existing entry', (t) => {
  const { env, copy, slug, bin, dest, scriptBytes } = fixture(t);
  const installed = run(copy, [slug], env);
  assert.equal(installed.status, 0, installed.stderr);
  assert.equal(readFileSync(dest, 'utf8'), scriptBytes);
  assert.equal(statSync(bin).mode & 0o777, 0o700);
  assert.equal(spawnSync(dest, { encoding: 'utf8' }).stdout, 'fixture\n');
  assert.equal(run(copy, [slug], env).status, 0);
  rmSync(dest);
  const foreign = join(env.HOME, 'keep me');
  writeFileSync(foreign, 'keep me');
  symlinkSync(foreign, dest);
  const refused = run(copy, [slug], env);
  assert.notEqual(refused.status, 0);
  assert.match(refused.stderr, /Refusing to overwrite/);
  assert.equal(readFileSync(foreign, 'utf8'), 'keep me');
});

test('a catalog pin never replaces a mismatched CLI and explains current-release selection', (t) => {
  const { env, copy, slug, bin, dest } = fixture(t);
  mkdirSync(join(env.HOME, '.soulsteads'), { mode: 0o700 });
  mkdirSync(bin, { mode: 0o700 });
  writeFileSync(dest, 'existing newer CLI', { mode: 0o700 });
  const before = statSync(dest);
  const result = run(copy, [slug], env);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /pinned suite release will not replace a different existing entry/);
  assert.match(result.stderr, /curl -fsSL https:\/\/raw.githubusercontent.com\/soulsteads\/soulsteads-agent-workboard\/main\/install.sh \| bash/);
  assert.equal(readFileSync(dest, 'utf8'), 'existing newer CLI');
  assert.equal(statSync(dest).ino, before.ino);
  assert.deepEqual(readdirSync(bin), ['soulsteads-workboard']);
  assert.doesNotMatch(result.stdout, /^Installed/m);
});

test('hands uv a persistent verified wheel and the selected bin directory', (t) => {
  const { env, copy, slug, asset } = fixture(t, true);
  env.SOULSTEADS_BIN_DIR = join(env.HOME, 'my bin');
  const result = run(copy, [slug], env);
  assert.equal(result.status, 0, result.stderr);
  const wheel = join(env.HOME, '.local', 'share', 'soulsteads', 'wheels', asset);
  assert.equal(readFileSync(wheel, 'utf8'), 'wheel fixture');
  const log = readFileSync(env.LOG, 'utf8');
  assert.match(log, /uv tool install .*--no-python-downloads/);
  assert.ok(log.includes(` ${wheel}\n${env.SOULSTEADS_BIN_DIR}\n`));
  assert.deepEqual(readdirSync(env.TMPDIR), []);
});

test('does not report a Python install in a new bin directory when uv kept its prior links', (t) => {
  const { env, copy, slug, dest } = fixture(t, true);
  const first = run(copy, [slug], env);
  assert.equal(first.status, 0, first.stderr);
  assert.ok(existsSync(dest));
  env.SOULSTEADS_BIN_DIR = join(env.HOME, 'other bin');
  const result = run(copy, [slug], env);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /uv did not put/);
  assert.doesNotMatch(result.stdout, /Installed/);
  assert.ok(existsSync(dest));
});

test('refuses an unrelated command in the Python bin directory before tool install', (t) => {
  const { env, copy, slug, bin, dest } = fixture(t, true);
  mkdirSync(join(env.HOME, '.soulsteads'), { mode: 0o700 });
  mkdirSync(bin, { mode: 0o700 });
  writeFileSync(dest, 'keep this command', { mode: 0o755 });
  const result = run(copy, [slug], env);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Refusing to overwrite/);
  assert.doesNotMatch(readFileSync(env.LOG, 'utf8'), /^uv tool install/m);
  assert.equal(readFileSync(dest, 'utf8'), 'keep this command');
});

test('upgrades only verified predecessor commands and recovers when the second replacement fails', (t) => {
  const { dir, env, copy, bin, stub } = fixture(t);
  const commands = ['soulsteads-chat-web-fixture', 'soulsteads-chat-approval-fixture'];
  const archiveDir = 'soulsteads-chat-connector-linux-x86_64';
  mkdirSync(join(dir, archiveDir));
  for (const command of commands) writeFileSync(join(dir, archiveDir, command), 'verified new fixture');
  const packed = spawnSync('tar', ['-czf', env.PAYLOAD, '-C', dir, archiveDir], { encoding: 'utf8' });
  assert.equal(packed.status, 0, packed.stderr);
  const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
  const previous = 'verified old fixture';
  const source = readFileSync(script, 'utf8');
  writeFileSync(copy, source
    .replace(/^chat-connector\|.*\|linux-x86_64\|.*$/m, row => row.replace(/[0-9a-f]{64}/, sha256(readFileSync(env.PAYLOAD))))
    .replace(/^chat-connector\|linux-x86_64\|[^|]+\|[0-9a-f]{64}$/gm, row => row.replace(/[0-9a-f]{64}/, sha256(previous))));
  mkdirSync(bin, { recursive: true, mode: 0o700 });
  const [web, approval] = commands.map(command => join(bin, command));
  writeFileSync(web, previous, { mode: 0o755 });
  writeFileSync(approval, 'unrelated command', { mode: 0o755 });
  let result = run(copy, ['chat-connector'], env);
  assert.notEqual(result.status, 0);
  assert.equal(readFileSync(web, 'utf8'), previous);
  assert.equal(readFileSync(approval, 'utf8'), 'unrelated command');

  writeFileSync(approval, previous);
  stub('mv', `for last do :; done
if [ "${'$'}last" = soulsteads-chat-approval-fixture ]; then exit 1; fi
exec /bin/mv "$@"`);
  result = run(copy, ['chat-connector'], env);
  assert.notEqual(result.status, 0);
  for (const name of [web, approval]) assert.equal(readFileSync(name, 'utf8'), previous);

  stub('mv', 'exec /bin/mv "$@"');
  for (let repeat = 0; repeat < 2; repeat++) {
    result = run(copy, ['chat-connector'], env);
    assert.equal(result.status, 0, result.stderr);
    for (const name of [web, approval]) assert.equal(readFileSync(name, 'utf8'), 'verified new fixture');
  }
  assert.deepEqual(readdirSync(bin).sort(), commands.sort());
});

test('installer generation rejects duplicate and mismatched platform variants', () => {
  const source = readFileSync(script, 'utf8');
  for (const change of [
    variants => variants.push({ ...variants[0] }),
    variants => { variants[0].asset = variants[1].asset; },
    variants => { variants.find(v => v.platform.startsWith('macos')).glibc = '2.39'; },
  ]) {
    const changed = structuredClone(catalog);
    change(changed.products.find(p => p.slug === 'agent-messaging').published.installer.variants);
    assert.throws(() => renderInstaller(changed, source), /Invalid installer variants for agent-messaging/);
  }
});

test('selects the published native artifact for the current OS and architecture', (t) => {
  const { env, stub } = fixture(t);
  for (const [kernel, arch, selector, asset] of [
    ['Linux', 'x86_64', 'manager', 'soulsteads-agent-manager-v0.4.0-linux-x86_64.tar.gz'],
    ['Linux', 'aarch64', 'manager', 'soulsteads-agent-manager-v0.4.0-linux-aarch64.tar.gz'],
    ['Darwin', 'arm64', 'manager', 'soulsteads-agent-manager-v0.4.0-macos-arm64.tar.gz'],
    ['Darwin', 'x86_64', 'manager', 'soulsteads-agent-manager-v0.4.0-macos-x86_64.tar.gz'],
    ['Linux', 'x86_64', 'messaging', 'soulsteads-agent-messaging-v0.9.1-linux-x86_64.tar.gz'],
    ['Darwin', 'arm64', 'messaging', 'soulsteads-agent-messaging-v0.9.1-macos-arm64.tar.gz'],
    ['Darwin', 'x86_64', 'messaging', 'soulsteads-agent-messaging-v0.9.1-macos-x86_64.tar.gz'],
    ['Linux', 'aarch64', 'forge', 'soulsteads-agent-forge-linux-aarch64.tar.gz'],
    ['Linux', 'aarch64', 'messaging', 'soulsteads-agent-messaging-v0.9.1-linux-aarch64.tar.gz'],
    ['Darwin', 'arm64', 'forge', 'soulsteads-agent-forge-macos-arm64.tar.gz'],
    ['Linux', 'x86_64', 'skillstore-rust', 'soulsteads-agent-skillstore-rust-0.2.0-beta.1-linux-amd64.tar.gz'],
    ['Linux', 'aarch64', 'computer', 'agent-computer-v0.3.0-aarch64-unknown-linux-gnu.tar.gz'],
    ['Darwin', 'arm64', 'computer', 'agent-computer-v0.3.0-aarch64-apple-darwin.tar.gz'],
    ['Linux', 'aarch64', 'chat-connector', 'soulsteads-chat-connector-v0.3.0-linux-aarch64.tar.gz'],
    ['Darwin', 'x86_64', 'chat-connector', 'soulsteads-chat-connector-v0.3.0-macos-x86_64.tar.gz'],
    ['Linux', 'aarch64', 'workboard', 'soulsteads-agent-workboard-linux-aarch64.tar.gz'],
    ['Darwin', 'arm64', 'workboard', 'soulsteads-agent-workboard-macos-arm64.tar.gz'],
  ]) {
    stub('uname', `case "$1" in -s) printf '%s\\n' '${kernel}';; -m) printf '%s\\n' '${arch}';; *) exit 2;; esac`);
    const preview = run(script, ['--dry-run', selector], env);
    assert.equal(preview.status, 0, preview.stderr);
    assert.ok(preview.stdout.includes(`/${asset}\n`), preview.stdout);
  }
  assert.equal(existsSync(env.LOG), false);
});

test('streamed dry-run selects every cataloged CLI release on all four supported hosts', (t) => {
  const { env, stub } = fixture(t);
  const source = readFileSync(script, 'utf8');
  const hosts = [
    ['Linux', 'x86_64', 'linux-x86_64'],
    ['Linux', 'aarch64', 'linux-aarch64'],
    ['Darwin', 'arm64', 'macos-arm64'],
    ['Darwin', 'x86_64', 'macos-x86_64'],
  ];
  for (const [kernel, arch, platform] of hosts) {
    stub('uname', `case "$1" in -s) echo ${kernel};; -m) echo ${arch};; *) exit 2;; esac`);
    const releases = channels.releases.map(release => {
      const asset = release.assets.find(asset => asset.platform === platform);
      assert.ok(asset, `${release.selector} lacks ${platform}`);
      return [release.selector, asset.file, asset.digest];
    });
    for (const selector of ['home', 'skillstore']) {
      const { published } = catalog.products.find(p => selectors[p.slug] === selector);
      releases.push([selector, published.installer.asset, published.installer.sha256]);
    }
    for (const [selector, asset, digest] of releases) {
      const result = spawnSync('bash', ['-s', '--', '--dry-run', selector], {input: source, env, encoding: 'utf8', timeout: 10_000});
      assert.ifError(result.error);
      assert.equal(result.status, 0, `${selector} ${platform}: ${result.stderr}`);
      assert.ok(result.stdout.includes(`/${asset}\n`), result.stdout);
      assert.ok(result.stdout.includes(`SHA-256: ${digest}`), result.stdout);
      assert.match(result.stdout, /Dry run: no downloads or changes/);
    }
  }
  assert.equal(existsSync(env.LOG), false);
  assert.deepEqual(readdirSync(env.HOME), []);
  assert.deepEqual(readdirSync(env.TMPDIR), []);
});

test('rejects an unsupported native platform before contacting GitHub', (t) => {
  const { env, copy, slug, stub } = fixture(t);
  stub('uname', 'case "$1" in -s) printf "Linux\\n";; -m) printf "riscv64\\n";; esac');
  const result = run(copy, [slug], env);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Linux x86-64/);
  assert.match(result.stderr, /Setup guide:/);
  assert.equal(existsSync(env.LOG), false);
});

test('Manager selects all four verified native pins and refuses older Linux before download', (t) => {
  const { env, stub } = fixture(t);
  const manager = channels.releases.find(entry => entry.selector === 'manager');
  assert.equal(manager.assets.length, 4);
  for (const [system, cpu, platform] of [
    ['Linux', 'x86_64', 'linux-x86_64'],
    ['Linux', 'aarch64', 'linux-aarch64'],
    ['Darwin', 'arm64', 'macos-arm64'],
    ['Darwin', 'x86_64', 'macos-x86_64'],
  ]) {
    stub('uname', `case "$1" in -s) echo ${system};; -m) echo ${cpu};; *) exit 2;; esac`);
    const expected = manager.assets.find(asset => asset.platform === platform);
    const result = run(script, ['--dry-run', 'agent-manager'], env);
    assert.equal(result.status, 0, result.stderr);
    assert.ok(result.stdout.includes(expected.file), platform);
    assert.ok(result.stdout.includes(expected.digest), platform);
  }
  stub('uname', 'case "$1" in -s) echo Linux;; -m) echo aarch64;; *) exit 2;; esac');
  stub('getconf', 'test "$1" = GNU_LIBC_VERSION; echo "glibc 2.38"');
  const old = run(script, ['manager'], env);
  assert.notEqual(old.status, 0);
  assert.match(old.stderr, /glibc 2\.39 or newer/);
  stub('uname', 'case "$1" in -s) echo Linux;; -m) echo riscv64;; *) exit 2;; esac');
  assert.notEqual(run(script, ['manager'], env).status, 0);
  assert.equal(existsSync(env.LOG), false);
});

test('rejects glibc older than the selected binary requires before downloading', (t) => {
  const { env, copy, slug, stub } = fixture(t);
  stub('getconf', 'test "$1" = GNU_LIBC_VERSION; printf "glibc 2.38\\n"');
  const result = run(copy, [slug], env);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /glibc 2\.39 or newer/);
  assert.match(result.stderr, /Setup guide:/);
  assert.equal(existsSync(env.LOG), false);
});

for (const [variable, wheel] of [['SOULSTEADS_BIN_DIR', false], ['XDG_DATA_HOME', true]]) {
  test(`refuses shared directories and symlink components in ${variable}`, (t) => {
    const { dir, env, copy, slug } = fixture(t, wheel);
    const target = join(dir, 'target');
    const alias = join(dir, 'alias');
    mkdirSync(target);
    writeFileSync(join(target, 'sentinel'), 'unchanged');
    symlinkSync(target, alias);
    for (const [path, mode] of [[target, 0o777], [join(target, 'absent'), 0o775],
      [alias, 0o700], [join(alias, 'absent'), 0o700]]) {
      chmodSync(target, mode);
      env[variable] = path;
      const result = run(copy, [slug], env);
      assert.notEqual(result.status, 0, path);
      assert.match(result.stderr, /Unsafe install directory/);
      assert.equal(existsSync(env.LOG), false, 'reject before download or uv install');
      assert.deepEqual(readdirSync(target), ['sentinel']);
      assert.equal(readFileSync(join(target, 'sentinel'), 'utf8'), 'unchanged');
    }
  });
}

test('refuses a download staging directory writable by other users', (t) => {
  const { env, copy, slug } = fixture(t);
  chmodSync(env.TMPDIR, 0o777);
  const result = run(copy, [slug], env);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unsafe temporary directory/);
  assert.equal(existsSync(env.LOG), false);
  assert.deepEqual(readdirSync(env.TMPDIR), []);
});

test('checks the native bin directory again after download', (t) => {
  const { dir, env, bin, copy, slug, stub } = fixture(t);
  mkdirSync(join(env.HOME, '.soulsteads'), { mode: 0o700 });
  mkdirSync(bin, { mode: 0o700 });
  env.BIN = bin;
  env.OTHER = join(dir, 'other');
  mkdirSync(env.OTHER, { mode: 0o700 });
  stub('curl', `out=\nfor arg do\n  if [ "\${prev:-}" = --output ]; then out=$arg; fi\n  prev=$arg\ndone\ncp "$PAYLOAD" "$out"\nmv "$BIN" "$BIN.original"\nln -s "$OTHER" "$BIN"`);
  const result = run(copy, [slug], env);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unsafe install directory/);
  assert.deepEqual(readdirSync(env.OTHER), []);
  assert.equal(realpathSync(bin), env.OTHER, 'the directory was replaced during download');
  assert.deepEqual(readdirSync(`${bin}.original`), []);
});

test('prints runnable first steps for a new shell and a path with spaces', (t) => {
  const { copy, slug, env, bin } = fixture(t, false, true);
  const result = run(copy, [slug], env);
  assert.equal(result.status, 0, result.stderr);
  const check = result.stdout.match(/^Check the install: (.+)$/m)?.[1];
  const setPath = result.stdout.match(/^Use short command names in this terminal: (.+)$/m)?.[1];
  assert.ok(check && setPath);
  const runLine = (line) => spawnSync('bash', ['-c', line], { env, encoding: 'utf8' });
  assert.equal(runLine(check).stdout, 'fixture\n');
  assert.equal(runLine(`${setPath}; command -v soulsteads-workboard`).stdout.trim(), join(bin, 'soulsteads-workboard'));
  assert.match(result.stdout, /Nothing was configured or started\.\nNext: https:\/\/github\.com\/soulsteads\/soulsteads-agent-workboard\/blob\//);
  assert.match(result.stdout, /After configuration and startup.*Default: http:\/\/127\.0\.0\.1:7878\//);
});
