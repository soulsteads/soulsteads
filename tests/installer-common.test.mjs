import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, cpSync, mkdtempSync, rmSync, appendFileSync, unlinkSync, symlinkSync, linkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { BUNDLE, loadInstallerCommon } from '../scripts/platform-installer-common.mjs';
import test from 'node:test';
import { renderInstaller } from '../scripts/render-lineup.mjs';

const installer = readFileSync(new URL('../install.sh', import.meta.url), 'utf8');
const products = JSON.parse(readFileSync(new URL('../data/products.json', import.meta.url), 'utf8'));
const channels = JSON.parse(readFileSync(new URL('../data/install-channels.json', import.meta.url), 'utf8'));
const common = readFileSync(new URL('../vendor/soulsteads-platform/installer-common.sh', import.meta.url), 'utf8');

test('shared generation emits the entire original standalone installer byte-for-byte', () => {
  assert.equal(renderInstaller(products, installer, channels), installer);
  for (const fragment of common.trimEnd().split('\n\n')) {
    assert.ok(installer.includes(fragment));
  }
});

test('generator derives shared function blocks, leaving the rest of the standalone script alone', () => {
  // Harmless local comment drift, not a change to execution policy.
  const drift = installer.replace('install_directory() {\n','install_directory() {\n  # fixture drift\n')
    .replace('publish_file() (\n','publish_file() (\n  # fixture drift\n');
  assert.notEqual(drift, installer);
  assert.equal(renderInstaller(products, drift, channels), installer);
});

test('generator refuses missing or duplicate common function declarations instead of guessing', () => {
  for (const changed of [
    installer.replace('install_directory() {','other_directory() {'),
    installer.replace('publish_file() (','other_publish() ('),
    installer + '\ninstall_directory() {\n  :\n}\n',
    installer + '\npublish_file() (\n  :\n)\n',
  ]) {
    assert.throws(() => renderInstaller(products, changed, channels), /Missing or duplicate installer function/);
  }
});


test('exact reviewed public commit, independent manifest pin and fragment hash', () => {
  const manifestBytes = readFileSync(join(BUNDLE, 'components.json'));
  const hash = bytes => createHash('sha256').update(bytes).digest('hex');
  assert.equal(hash(manifestBytes), '7173b52cced66b4613dabbbd6438efd36a23ece96ca2d4c1666f87157f6e80c3');
  const entry = JSON.parse(manifestBytes);
  assert.equal(entry.source_commit, 'ea2e08ec4a86508fa34d7a32b639c0ee8504b59a');
  assert.equal(entry.components['installer-common'].source, 'tooling/installer/installer-common.sh');
  assert.equal(hash(readFileSync(join(BUNDLE, 'installer-common.sh'))),
    '19418a93f6f51f1758e6d9d9bbd996fb9af39a1ea368f44b7ed5d0765c94121f');
  assert.equal(loadInstallerCommon(), common);
});

test('tampered manifests, fragment bytes, wrong file sets and linked files refuse', t => {
  const root = mkdtempSync(join(tmpdir(), 'platform-installer-bundle-'));
  t.after(() => rmSync(root, {recursive: true, force: true}));
  const linkedRoot = join(root, 'linked-root');
  symlinkSync(BUNDLE, linkedRoot, 'dir');
  assert.throws(() => loadInstallerCommon(linkedRoot + '/'));
  for (const mode of ['manifest', 'payload', 'missing', 'extra', 'symlink', 'hardlink']) {
    const dir = join(root, mode);
    cpSync(BUNDLE, dir, {recursive: true});
    const file = join(dir, 'installer-common.sh');
    const other = join(root, mode + '-outside');
    if (mode === 'manifest') appendFileSync(join(dir, 'components.json'), '\n');
    if (mode === 'payload') appendFileSync(file, '\n# changed fixture\n');
    if (mode === 'missing') unlinkSync(file);
    if (mode === 'extra') appendFileSync(join(dir, 'extra'), 'fixture');
    if (mode === 'symlink' || mode === 'hardlink') {
      cpSync(file, other);
      unlinkSync(file);
      if (mode === 'symlink') symlinkSync(other, file); else linkSync(other, file);
    }
    assert.throws(() => loadInstallerCommon(dir));
  }
});
