import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const run = (args, cwd = root) => execFileSync('bash', [join(root, 'build.sh'), ...args], {cwd, encoding: 'utf8'});

test('root build generates unchanged site and explicitly exports only a local archive', () => {
  const temp = mkdtempSync(join(tmpdir(), 'soulsteads-site-build-'));
  try {
    const site = join(root, 'docs/index.html');
    // The normal drift gate must fail before a test can regenerate files.
    execFileSync(process.execPath, [join(root, 'scripts/render-lineup.mjs'), '--check']);
    run([]);
    const before = statSync(site).mtimeMs;
    run([]);
    assert.equal(statSync(site).mtimeMs, before, 'unchanged site should not be rewritten');
    assert.match(run(['--help'], temp), /soulsteads-site\.tar\.gz/);
    run(['--install-dir', 'site-export'], temp);
    const archive = join(temp, 'site-export/soulsteads-site.tar.gz');
    const original = readFileSync(archive);
    assert.deepEqual(execFileSync('tar', ['-xOzf', archive, 'index.html']), readFileSync(site));
    for (const name of ['LICENSE', 'NOTICE']) {
      assert.deepEqual(execFileSync('tar', ['-xOzf', archive, name]), readFileSync(join(root, name)));
    }
    const entries = execFileSync('tar', ['-tzf', archive], {encoding: 'utf8'}).trim().split('\n');
    assert.equal(entries.filter(name => name === 'LICENSE').length, 1);
    assert.equal(entries.filter(name => name === 'NOTICE').length, 1);
    assert.deepEqual(entries.filter(name => /^products\/.*\.html$/.test(name)).sort(),
      readdirSync(join(root, 'docs/products')).filter(name => name.endsWith('.html')).map(name => `products/${name}`).sort());
    assert.ok(entries.includes('.nojekyll'));
    run(['--install-dir', 'site-export'], temp);
    assert.deepEqual(readFileSync(archive), original, 'deterministic repeated export');
    writeFileSync(archive, 'existing unrelated file');
    const refusal = spawnSync('bash', [join(root, 'build.sh'), '--install-dir', 'site-export'], {cwd: temp});
    assert.notEqual(refusal.status, 0);
    assert.equal(readFileSync(archive, 'utf8'), 'existing unrelated file');
  } finally {
    rmSync(temp, {recursive: true, force: true});
  }
});
