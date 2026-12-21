// Native hosted smoke against the real published assets pinned by this checkout.
import { mkdtempSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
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
const qualifyBash = () => {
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
    for (const [selector, , repo, tag, asset, digest, commands] of selected) {
      const preview = run('bash', ['install.sh', '--dry-run', selector], {env});
      const url = `https://github.com/soulsteads/${repo}/releases/download/${tag}/${asset}`;
      if (!preview.includes(url) || !preview.includes(digest)) throw Error(`Wrong release selected for ${selector}`);
      run('bash', ['install.sh', selector], {env});
      for (const command of commands.split(' ')) {
        const args = selector === 'gateway' ? ['--version']
          : selector === 'router' && tag === 'v0.3.0'
            ? ['service', 'install', '--user', '--dry-run'] : ['--help'];
        const installed = join(home, '.local/bin', command);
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
      console.log(`PASS ${selector} ${tag} (${host}) from its pinned public URL`);
    }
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
if (mode === 'bash') qualifyBash();
else if (mode === 'brew-additional') qualifyAdditionalBrew();
else throw Error('Expected bash or brew-additional');
