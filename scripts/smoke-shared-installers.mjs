// Native hosted smoke against the real published assets pinned by this checkout.
import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { lstatSync, mkdtempSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { catalogEntries } from './install-catalog.mjs';

const host = ({
  'linux:x64': 'linux-x86_64',
  'linux:arm64': 'linux-aarch64',
  'darwin:x64': 'macos-x86_64',
  'darwin:arm64': 'macos-arm64',
})[`${process.platform}:${process.arch}`];
if (!host || host !== process.argv[3]) throw Error('Actual host does not match the expected native runner');
const versioned = new Set(['home', 'manager', 'router', 'harness', 'gateway', 'forge', 'computer', 'chat-connector', 'acp', 'workboard']);
const run = (command, args, options = {}) => {
  const result = spawnSync(command, args, {encoding: 'utf8', timeout: 360_000, ...options});
  if (result.status !== 0) throw Error(`${command} ${args.join(' ')}: ${result.error ?? result.stderr ?? result.stdout}`);
  return result.stdout;
};
// Exercise the exact published Manager executable, not source or a mocked
// UI asset. No service manager, existing profile, or remote host is needed.
async function qualifyManagerOnboarding(binary, tag, home, env) {
  const root = mkdtempSync(join(realpathSync(home), 'manager-onboarding-'));
  const key = randomBytes(32).toString('hex');
  const nodeFile = join(root, 'node.toml');
  writeFileSync(join(root, 'key'), key + '\n', {mode: 0o600});
  writeFileSync(join(root, 'fleet.toml'),
    '[[machine]]\nid = "local"\nlocal = ' + JSON.stringify(nodeFile) + '\n', {mode: 0o600});
  // The node policy is read on the inventory request, after the process
  // reports its own kernel-assigned loopback port.
  const policy = port => 'id = "local"\n[[resource]]\nid = "console"\nkind = "manager"\nport = ' + port + '\n';
  writeFileSync(nodeFile, policy(7810), {mode: 0o600});
  const child = spawn(binary, ['serve', root, '--port', '0'], {env, stdio: ['ignore', 'pipe', 'inherit']});
  try {
    const port = await new Promise((resolve, reject) => {
      let output = '';
      const timer = setTimeout(() => reject(Error('Manager did not report a loopback address')), 15_000);
      const done = (error, value) => {
        clearTimeout(timer);
        if (error) reject(error);
        else resolve(value);
      };
      child.once('error', error => done(error));
      child.once('exit', code => done(Error('Manager exited before startup: ' + code)));
      child.stdout.setEncoding('utf8');
      child.stdout.on('data', chunk => {
        output += chunk;
        if (output.length > 8192) return done(Error('Unexpected Manager startup output'));
        const match = output.match(/^http:\/\/127\.0\.0\.1:(\d+)\r?\n/m);
        if (match) {
          const value = Number(match[1]);
          if (value >= 1 && value <= 65535) done(null, value);
          else done(Error('Invalid Manager loopback port'));
        }
      });
    });
    writeFileSync(nodeFile, policy(port), {mode: 0o600});
    const origin = 'http://127.0.0.1:' + port;
    const request = (path, headers = {}) => fetch(origin + path, {
      headers, redirect: 'error', signal: AbortSignal.timeout(10_000),
    });
    const login = await request('/');
    assert.equal(login.status, 200);
    assert.match(await login.text(), /<label for="key"(?: id="key-label")?>Access key<\/label>/);
    const denied = await request('/api/fleet');
    assert.equal(denied.status, 401, 'inventory must require sign-in');
    await denied.body?.cancel();
    const authenticated = await request('/api/fleet', {Authorization: 'Bearer ' + key});
    assert.equal(authenticated.status, 200);
    const fleet = await authenticated.json();
    assert.equal(fleet.length, 1);
    assert.equal(fleet[0].id, 'local');
    assert.equal(fleet[0].online, true);
    assert.deepEqual(fleet[0].resources.map(resource => resource.id), ['console']);

    // Check the navigation and setup labels served by the installed release.
    // This is an HTTP/asset smoke, not a simulated browser click.
    const managerAsset = await request('/manager.js');
    assert.equal(managerAsset.status, 200);
    const manager = await managerAsset.text();
    const nav = manager.match(/const navSections = \{([\s\S]*?)\n\s*\};/);
    assert.ok(nav, 'Manager navigation structure changed; review first-run docs');
    const tabs = [...nav[1].matchAll(/\[[^\]]+\]/g)].flatMap(match => JSON.parse(match[0]));
    assert.ok(tabs.includes('Machines') && tabs.includes('Setup'), 'documented navigation is absent');
    const doc = readFileSync('docs/OVERVIEW.md', 'utf8').split(/^### Agent Manager$/m)[1]
      ?.split(/^#{1,3}[ \t]+/m)[0];
    assert.ok(doc?.includes('installed ' + tag + ' release'), 'Manager install notes and tested release differ');
    if (tag === 'v0.4.0') {
      assert.ok(tabs.includes('Software'), 'v0.4.0 must expose the documented reviewed Software catalog');
    }
    const setupAsset = await request('/setup.js');
    assert.equal(setupAsset.status, 200);
    const setup = await setupAsset.text();
    assert.match(setup, /register:\s*"Register machine or component"/);
    assert.match(setup, /skillstore:\s*"Install Skillstore"/);
    console.log('PASS Manager ' + tag + ' released login, inventory, and onboarding navigation');
  } finally {
    if (child.pid && child.exitCode === null && child.signalCode === null) {
      const stopped = once(child, 'exit');
      child.kill('SIGTERM');
      const timer = setTimeout(() => child.kill('SIGKILL'), 2000);
      try { await stopped; } finally { clearTimeout(timer); }
    }
    rmSync(root, {recursive: true, force: true});
  }
}
const qualifyBash = async () => {
  const root = mkdtempSync(join(process.env.RUNNER_TEMP || tmpdir(), 'soulsteads-cli-'));
  try {
    // HOME starts absent. The installer may only create owned child directories.
    const home = join(root, 'new-home');
    const temp = join(root, 'temp');
    mkdirSync(temp, {mode: 0o700});
    const env = {...process.env, HOME: home, TMPDIR: temp};
    for (const variable of ['XDG_DATA_HOME', 'XDG_CONFIG_HOME', 'XDG_CACHE_HOME',
      'UV_TOOL_DIR', 'UV_TOOL_BIN_DIR', 'SOULSTEADS_BIN_DIR']) delete env[variable];
    const script = readFileSync('install.sh', 'utf8');
    const rows = script.split('\n').filter(line => /^[a-z0-9-]+\|/.test(line)).map(line => line.split('|'));
    const selected = rows.filter(row => row[9] === host || row[9] === 'wheel');
    if (!selected.length) throw Error(`No qualified CLI downloads for ${host}`);
    // Native products already share a disposable HOME in this real-release
    // sweep. Keep identity and byte receipts for three representative CLIs
    // so later installs cannot silently replace, remove or alias them.
    const coexistenceProducts = new Set(['manager', 'harness', 'workboard']);
    const coexistence = new Map();
    const bin = join(home, '.soulsteads/bin');
    const executableReceipt = (path) => {
      const info = lstatSync(path, {bigint: true});
      assert.ok(info.isFile() && !info.isSymbolicLink(), 'Expected a native regular executable: ' + path);
      assert.equal(realpathSync(path), join(realpathSync(bin), path.slice(bin.length + 1)));
      assert.equal(info.nlink, 1n, 'Expected an independent executable: ' + path);
      assert.ok((info.mode & 0o111n) !== 0n, 'Executable lost execute bits: ' + path);
      return {dev: info.dev, ino: info.ino, mode: info.mode,
        sha256: createHash('sha256').update(readFileSync(path)).digest('hex')};
    };
    const verifyCoexistence = () => {
      for (const [path, {receipt}] of coexistence) {
        assert.deepEqual(executableReceipt(path), receipt,
          'Installing another product changed the prior executable: ' + path);
      }
    };
    for (const [selector, , repo, tag, asset, digest, commands] of selected) {
      const preview = run('bash', ['install.sh', '--dry-run', selector], {env});
      const url = `https://github.com/soulsteads/${repo}/releases/download/${tag}/${asset}`;
      if (!preview.includes(url) || !preview.includes(digest)) throw Error(`Wrong release selected for ${selector}`);
      const receipt = run('bash', ['install.sh', selector], {env});
      verifyCoexistence();
      for (const [index, command] of commands.split(' ').entries()) {
        const args = selector === 'gateway' ? ['--version']
          : selector === 'router' && tag === 'v0.3.0'
            ? ['service', 'install', '--user', '--dry-run'] : ['--help'];
        const installed = join(home, '.soulsteads/bin', command);
        if (index === 0) {
          const quoted = run('bash', ['-c', 'printf %q "$1"', 'bash', installed], {env});
          assert.equal(receipt.match(/^Check the install: (.+)$/m)?.[1], [quoted, ...args].join(' '));
        }
        run(installed, args, {env});
        if (selector === 'messaging'
          && run(installed, ['--version'], {env}).trim() !== `soulsteads-agent-messaging ${tag.slice(1)}`) {
          throw Error('Wrong installed version for Messaging');
        }
        if (versioned.has(selector)
          && run(installed, ['--version'], {env}).trim() !== `${command} ${tag.slice(1)}`) {
          throw Error(`Wrong installed version for ${selector}`);
        }
      }
      if (coexistenceProducts.has(selector)) {
        assert.equal(commands.split(' ').length, 1);
        const installed = join(bin, commands);
        assert.ok(!coexistence.has(installed), 'Representative products must have distinct command paths');
        coexistence.set(installed, {receipt: executableReceipt(installed),
          version: `${commands} ${tag.slice(1)}`});
      }
      if (selector === 'manager') await qualifyManagerOnboarding(join(home, '.soulsteads/bin', commands), tag, home, env);
      console.log(`PASS ${selector} ${tag} (${host}) from its pinned public URL`);
    }
    assert.equal(coexistence.size, coexistenceProducts.size,
      'Expected all three representative published native products on this host');
    verifyCoexistence();
    assert.equal(new Set([...coexistence.values()].map(({receipt}) =>
      `${receipt.dev}:${receipt.ino}`)).size, coexistence.size);
    for (const [path, {version}] of coexistence) {
      assert.equal(run(path, ['--version'], {env}).trim(), version);
    }
    console.log(`PASS Manager, Harness and Workboard coexist in the default shared bin (${host}); retained exact path, version, bytes and inode`);
  } finally {
    rmSync(root, {recursive: true, force: true});
  }
};
const qualifyAdditionalBrew = () => {
  const catalog = JSON.parse(readFileSync('data/install-channels.json', 'utf8'));
  for (const entry of catalogEntries(catalog)) {
    if (!entry.formula || entry.selector === 'messaging' || !entry.assets.some(asset => asset.platform === host)) continue;
    const formula = `soulsteads/tools/${entry.formula}`;
    run('brew', ['install', '--formula', formula]);
    run('brew', ['test', formula]);
    if (versioned.has(entry.selector)) {
      const prefix = run('brew', ['--prefix', formula]).trim();
      for (const command of entry.installedCommands) {
        if (run(join(prefix, 'bin', command), ['--version']).trim() !== `${command} ${entry.tag.slice(1)}`) {
          throw Error(`Wrong installed version for ${command} from ${formula}`);
        }
      }
    }
    console.log(`PASS ${formula} ${entry.tag} (${host}) from the pinned tap`);
  }
};
const mode = process.argv[2];
if (mode === 'bash') await qualifyBash();
else if (mode === 'brew-additional') qualifyAdditionalBrew();
else throw Error('Expected bash or brew-additional');
