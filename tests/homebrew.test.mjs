import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

test('Homebrew tap keeps the established Messaging formula and pins the same Agent Home wheel as Bash', () => {
  const messaging = read('Formula/soulsteads-agent-messaging.rb');
  const home = read('Formula/soulsteads-agent-home.rb');
  assert.match(messaging, /class SoulsteadsAgentMessaging < Formula/);
  assert.ok(messaging.includes('license "Apache-2.0"'));
  assert.ok(messaging.includes('assert_path_exists pkgshare/"dependency-notices/INDEX.tsv"'));
  assert.match(messaging, /v0\.7\.0/);
  assert.match(messaging, /on_linux do[\s\S]*?on_arm do[\s\S]*?-linux-aarch64\.tar\.gz/);
  assert.match(messaging, /soulsteads-messaging/);
  assert.match(home, /class SoulsteadsAgentHome < Formula/);
  const {published} = JSON.parse(read('data/products.json')).products.find(product => product.slug === 'agent-home');
  const {repo, releaseTag: tag, installer: {asset, sha256}} = published;
  assert.ok(home.includes(`url "https://github.com/soulsteads/${repo}/releases/download/${tag}/${asset}"`));
  assert.ok(home.includes(`sha256 "${sha256}"`));
  assert.ok(home.includes(`wheel = buildpath/"${asset}"`));
  assert.match(home, /LICENSE/);
  assert.match(home, /NOTICE/);
  assert.match(home, /system bin\/"soulsteads", "--help"/);
  assert.doesNotMatch(home, /"create"|"verify"/);
});

test('Homebrew CI tests the exact candidate tap on native platform runners', () => {
  const workflow = read('.github/workflows/homebrew.yml');
  assert.match(workflow, /fetch-depth: 0/);
  assert.match(workflow, /macos-15-intel/);
  assert.match(workflow, /macos-15/);
  assert.match(workflow, /ubuntu-24\.04/);
  assert.match(workflow, /brew tap soulsteads\/tools/);
  assert.match(workflow, /brew install --formula soulsteads\/tools\/soulsteads-agent-messaging/);
  assert.match(workflow, /brew install --formula soulsteads\/tools\/soulsteads-agent-home/);
  assert.match(workflow, /node scripts\/smoke-shared-installers\.mjs brew-additional "\$PLATFORM"/);
  assert.match(workflow, /brew test soulsteads\/tools\/soulsteads-agent-messaging/);
  assert.doesNotMatch(workflow, /if \[\[ "\$PLATFORM" != linux-aarch64/);
  assert.match(workflow, /brew test soulsteads\/tools\/soulsteads-agent-home/);
  assert.match(workflow, /brew --prefix soulsteads\/tools\/soulsteads-agent-home/);
  assert.match(workflow, /"\$cli" --agents-dir "\$homes" create brew-smoke --runtime opencode/);
  assert.match(workflow, /"\$cli" --agents-dir "\$homes" verify brew-smoke/);
  assert.doesNotMatch(workflow, /HOMEBREW_NO_SANDBOX/);
  assert.match(workflow, /contents: read/);
  assert.match(workflow, /git init --bare/);
  assert.match(workflow, /\$CANDIDATE_SHA:refs\/heads\/main/);
  assert.match(workflow, /file:\/\//);
  assert.doesNotMatch(workflow, /upload-artifact|upload-url|brew services|gh release|curl /i);
  assert.doesNotMatch(workflow, /brew install (?!.*--formula)/s);
});

test('Intel source builds get separate bounded budgets before the full formula checks', () => {
  const workflow = read('.github/workflows/homebrew.yml');
  assert.ok(workflow.includes("timeout-minutes: ${{ matrix.platform == 'macos-x86_64' && 120 || 50 }}"));
  const installed = workflow.indexOf('name: Install and test published formulas');
  for (const version of ['3.11', '3.12']) {
    const step = workflow.match(new RegExp(
      'name: Prepare Intel Python ' + version.replace('.', '\\.') + ' dependencies without global links\\n' +
      "        if: matrix.platform == 'macos-x86_64'\\n" +
      '        timeout-minutes: 50\\n' +
      '        run: bash scripts/prepare-homebrew-python.sh python@' + version.replace('.', '\\.'),
    ));
    assert.ok(step, 'Each Python source build should retain its own bounded preparation step');
    assert.ok(step.index < installed, 'Python preparation must precede full formula qualification');
  }
});

test('installation guide uses custom-tap and fully-qualified install commands', () => {
  const guide = read('docs/HOMEBREW.md');
  assert.match(guide, /brew tap soulsteads\/tools https:\/\/github\.com\/soulsteads\/soulsteads\.git/);
  assert.match(guide, /brew install --formula soulsteads\/tools\/soulsteads-agent-messaging/);
  assert.match(guide, /brew install --formula soulsteads\/tools\/soulsteads-agent-home/);
  assert.match(guide, /brew install --formula soulsteads\/tools\/soulsteads-model-router/);
  assert.match(guide, /2\.39/);
  assert.match(guide, /hermes.*settings.*vault/s);
});

test('Skillstore stable pins its four platforms and two stable commands', () => {
  const formula = read('Formula/soulsteads-agent-skillstore.rb');
  const workflow = read('.github/workflows/homebrew.yml');
  assert.match(formula, /depends_on "python@3\.12"/);
  for (const asset of ['linux-amd64', 'linux-arm64', 'macos-x86_64', 'macos-arm64']) {
    assert.ok(formula.includes(`releases/download/v0.3.0/soulsteads-agent-skillstore-0.3.0-${asset}.tar.gz`));
  }
  for (const command of ['soulsteads-skillstore', 'skillstore']) {
    assert.ok(formula.includes(`bin.install_symlink libexec/"stable/bin/${command}"`));
  }
  assert.match(workflow, /brew test soulsteads\/tools\/soulsteads-agent-skillstore/);
});
