// Build-time verification for the exact reviewed Platform installer fragment.
// Only local trusted/exclusive source checkouts are supported; no installer
// runtime dependency, external source lookup, or signature/authority claim.
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const BUNDLE = resolve(fileURLToPath(new URL('../vendor/soulsteads-platform/', import.meta.url)));
const SOURCE_COMMIT = 'ea2e08ec4a86508fa34d7a32b639c0ee8504b59a';
const MANIFEST_SHA256 = '7173b52cced66b4613dabbbd6438efd36a23ece96ca2d4c1666f87157f6e80c3';
const SOURCE = 'tooling/installer/installer-common.sh';
const FILE = 'installer-common.sh';
const MAX_BYTES = 1024 * 1024;
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

function readRegular(path) {
  const before = lstatSync(path);
  if (!before.isFile() || before.nlink !== 1 || before.size < 1 || before.size > MAX_BYTES) {
    throw Error('Invalid Platform installer bundle file');
  }
  const bytes = readFileSync(path);
  const after = lstatSync(path);
  if (bytes.length !== before.size ||
      ['dev', 'ino', 'mode', 'nlink', 'size', 'mtimeMs', 'ctimeMs'].some(key => before[key] !== after[key])) {
    throw Error('Platform installer bundle file changed during verification');
  }
  return bytes;
}

export function loadInstallerCommon(bundle = BUNDLE) {
  bundle = resolve(bundle);
  if (!lstatSync(bundle).isDirectory() ||
      readdirSync(bundle).sort().join('\n') !== 'components.json\ninstaller-common.sh') {
    throw Error('Unexpected Platform installer component file set');
  }
  const data = readRegular(join(bundle, 'components.json'));
  if (digest(data) !== MANIFEST_SHA256) throw Error('Platform installer manifest pin mismatch');
  const manifest = JSON.parse(data);
  const identity = manifest.components?.['installer-common'];
  const content = readRegular(join(bundle, FILE));
  if (manifest.schema_version !== 1 ||
      manifest.repository !== 'https://github.com/soulsteads/soulsteads-platform' ||
      manifest.source_commit !== SOURCE_COMMIT ||
      Object.keys(manifest.components).join() !== 'installer-common' ||
      !identity || identity.file !== FILE || identity.source !== SOURCE ||
      identity.bytes !== content.length || identity.sha256 !== digest(content)) {
    throw Error('Invalid Platform installer component identity');
  }
  return content.toString('utf8');
}
