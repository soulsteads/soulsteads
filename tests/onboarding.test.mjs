import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, readlinkSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const repoUrl = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, repoUrl), 'utf8');
const catalog = JSON.parse(read('data/products.json'));
const html = read('docs/index.html');
const readme = read('README.md');
const overview = read('docs/OVERVIEW.md');

test('Claude and Codex aliases resolve both skills to the canonical files', () => {
  assert.equal(existsSync(new URL('skills', repoUrl)), false, 'no duplicate top-level skills directory');
  for (const alias of ['.claude', '.codex']) {
    assert.ok(existsSync(new URL(alias, repoUrl)), `${alias} must resolve`);
    assert.equal(readlinkSync(new URL(alias, repoUrl)), '.agents');
    for (const name of ['soulsteads-setup', 'soulsteads-connect']) {
      const skill = `skills/${name}/SKILL.md`;
      assert.equal(realpathSync(new URL(`${alias}/${skill}`, repoUrl)), realpathSync(new URL(`.agents/${skill}`, repoUrl)));
    }
  }
});

test('every public implementation gets one setup entry, including Forge and Skillstore', () => {
  const setup = html.match(/<section\b[^>]*id="start"[\s\S]*?<\/section>/)[0];
  const expected = ['agent-forge', 'agent-gateway', 'agent-harness', 'agent-home', 'agent-manager', 'agent-messaging', 'agent-skillstore', 'agent-workboard', 'model-router'];
  assert.deepEqual([...setup.matchAll(/href="#(agent-[\w-]+|model-router)"/g)].map(([, slug]) => slug).sort(), expected);
  assert.match(setup, /id="agent-setup-prompt"/);
  assert.match(setup, /\/blob\/main\/\.agents\/skills\/soulsteads-setup\/SKILL\.md/);
  assert.match(setup, /\/blob\/main\/\.agents\/skills\/soulsteads-connect\/SKILL\.md/);
  assert.doesNotMatch(html, /using the release branch|no tagged releases|Next on the horizon/);
  assert.match(html, /publish downloads on GitHub Releases/);

});

test('both public surfaces explain the lineup and share the diagrams', () => {
  for (const name of ['lineup-map', 'agent-connections']) {
    assert.ok(readme.includes(`docs/assets/${name}.svg`) || overview.includes(`assets/${name}.svg`), name);
    assert.ok(html.includes(`assets/${name}.svg`));
    assert.match(read(`docs/assets/${name}.svg`), /<title\b/);
  }
  for (const p of catalog.products) assert.ok(readme.includes(p.name), p.name);
  assert.match(overview, /\]\(\.\.\/\.agents\/skills\/soulsteads-setup\/SKILL\.md\)/);
  assert.match(overview, /\]\(\.\.\/\.agents\/skills\/soulsteads-connect\/SKILL\.md\)/);
});

test('the README opens with the ownership banner and workflow illustration, then the lineup and connection diagram', () => {
  const [intro, ...sections] = readme.split(/^## /m);
  assert.match(intro, /!\[Soulsteads — Own your agent stack\]\(assets\/masthead\.svg\)/);
  assert.match(intro, /assets\/assistant-flow\.gif/);
  const banner = read('assets/masthead.svg');
  assert.match(banner, /<title id="title">Soulsteads — Own your agent stack<\/title>/);
  assert.match(banner, /<text\b[^>]*>Own your agent stack<\/text>/);
  for (const name of ['README.md', ...['zh-CN', 'es', 'pt-BR', 'ja', 'de', 'id', 'ru', 'fr'].map(locale => `README.${locale}.md`)]) {
    const localized = read(name);
    assert.match(localized, /!\[Soulsteads — [^\]]+\]\(assets\/masthead\.svg\)/, name);
    assert.ok(!localized.includes('e30302ce-2081-4378-b44b-42ccc40e52e7'), name);
  }
  assert.doesNotMatch(readme, /watch the demo|#watch-the-demo|follow a Telegram request|from Telegram to Done/i);
  assert.match(sections[0] ?? '', /^What you can do\n/);
  assert.match(sections[0] ?? '', /<a name="tools-at-a-glance"><\/a>/);
  assert.match(sections[1] ?? '', /^How the tools fit together\n\n\[!\[[^\]]+\]\(docs\/assets\/agent-connections\.svg\)/);
});

test('the connection diagrams show that Forge can run standalone', () => {
  const svg = read('docs/assets/agent-connections.svg');
  assert.match(svg, /<text\b[^>]*>Agent Forge<\/text>/);
  assert.match(svg, /<desc\b[^>]*>[^<]*Forge[^<]*no harness/i);
  const stack = html.match(/<section\b[^>]*id="stack"[\s\S]*?<\/section>/)[0];
  assert.match(stack, /assets\/agent-connections\.svg[^>]*alt="[^"]*Forge/);
  assert.match(stack, /Forge[\s\S]*without a model or harness/);
});

test('the detailed connection graphic is the main diagram and the compact diagram is optional', () => {
  const svg = read('docs/assets/agent-connections.svg');
  assert.match(svg, /SOULSTEADS \/ FLEXIBLE CONNECTIONS/);
  assert.match(svg, /One agent, optional connections\./);
  const stack = html.match(/<section\b[^>]*id="stack"[\s\S]*?<\/section>/)[0];
  assert.match(stack, /<img src="assets\/agent-connections\.svg"/);
  assert.match(stack, /href="assets\/agent-connections-compact\.svg"/);
  assert.match(readme, /!\[[^\]]+\]\(docs\/assets\/agent-connections\.svg\)/);
  assert.match(overview, /\[Compact diagram\]\(assets\/agent-connections-compact\.svg\)/);
  assert.match(read('docs/assets/agent-connections-compact.svg'), /<text\b[^>]*>Agent Forge<\/text>/);
});

test('both connection diagrams have an opaque white canvas', () => {
  for (const name of ['agent-connections', 'agent-connections-compact']) {
    const svg = read(`docs/assets/${name}.svg`);
    const [, width, height] = svg.match(/<svg\b[^>]*viewBox="0 0 (\d+) (\d+)"/);
    assert.match(svg, new RegExp(`^  <rect width="${width}" height="${height}"(?: rx="\\d+")? fill="#ffffff"`, 'm'), name);
  }
});

test('the compact diagram shows a distinct icon for each labeled tool and the harness', () => {
  for (const name of ['agent-connections-compact']) {
    const svg = read(`docs/assets/${name}.svg`);
    for (const node of ['harness', 'home', 'messaging', 'workboard', 'router', 'forge']) {
      assert.match(svg, new RegExp(`<symbol id="glyph-${node}"(?:\\s|>)`), `${name}: ${node} icon artwork`);
      assert.match(svg, new RegExp(`<use id="icon-${node}" href="#glyph-${node}"[^>]*aria-hidden="true"`), `${name}: ${node} visible icon`);
    }
  }
});

test('the shared overview gives each tool a distinct inline pictogram', () => {
  const svg = read('docs/assets/agent-connections.svg');
  const marks = ['home', 'skillstore', 'runtime', 'harness', 'messaging', 'workboard', 'router', 'gateway', 'forge'];
  for (const name of marks) {
    assert.match(svg, new RegExp(`<symbol id="glyph-${name}"[^>]*>[\\s\\S]+?<\\/symbol>`), `${name} has its own glyph`);
    assert.match(svg, new RegExp(`<use id="icon-${name}" href="#glyph-${name}"[^>]*aria-hidden="true"`), `${name} has a decorative icon in the diagram`);
  }
  // Embedded product PNGs remain self-contained in GitHub’s SVG image context.
  assert.doesNotMatch(svg, /<foreignObject\b/);
  assert.doesNotMatch(svg, /<image\b[^>]*href="(?!data:image\/png;base64,)/);
});

test('the shared overview covers the optional tool roles and keeps Forge separate', () => {
  const svg = read('docs/assets/agent-connections.svg');
  for (const name of [...catalog.products.map(p => p.name), 'Agent Gateway']) {
    assert.ok(svg.includes(`>${name}</text>`), `overview labels ${name}`);
  }
  assert.match(svg, /aria-labelledby="title desc"/);
  assert.match(svg, /One agent, optional connections\. Start with the tool you need\./);
  assert.match(svg, /MODEL REQUESTS<\/text>[\s\S]*>Model Router<\/text>/);
  assert.match(svg, /EXTERNAL ACTIONS<\/text>[\s\S]*>Agent Gateway<\/text>/);
  const forge = svg.match(/<g id="standalone-forge">([\s\S]*?)<\/g>/)?.[1];
  assert.ok(forge, 'Forge has a separate visual lane');
  assert.match(forge, /Forge can run without an agent harness\./);
  assert.doesNotMatch(forge, /<path\b/);
  const [, width, height] = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
  assert.match(html, new RegExp(`src="assets/agent-connections.svg" width="${width}" height="${height}"`));
});

test('setup skill covers exactly the published implementations at the reviewed pins', () => {
  const skill = read('.agents/skills/soulsteads-setup/SKILL.md');
  const pins = [...skill.matchAll(/\| `https:\/\/github.com\/soulsteads\/([\w-]+)\.git` \/ `(v[^`]+)` \| `([a-f0-9]{12})`/g)].map(([, repo, tag, sha]) => `${repo}:${tag}:${sha}`);
  assert.deepEqual(pins.sort(), catalog.products.filter(p => p.published.implementation).map(p => `${p.published.repo}:${p.published.releaseTag}:${p.published.commit.slice(0, 12)}`).sort());
  for (const name of ['soulsteads-setup', 'soulsteads-connect']) {
    assert.match(read(`.agents/skills/${name}/SKILL.md`), new RegExp(`^---\\nname: ${name}\\ndescription: .{1,60}\\n---\\n`));
  }
});

test('Messaging working directory is not treated as Home translation or a history migration', () => {
  const skill = read('.agents/skills/soulsteads-connect/SKILL.md').split('### Agent/host → Agent Workboard')[0];
  assert.match(skill, /`acp\.backends\.soulsteads`/);
  assert.match(skill, /`soulsteads run <home> -- acp`/);
  assert.match(skill, /`<home>\/workspace`[^.]*not the canonical Home root/);
  assert.match(skill, /Do not use `\/clear` or `\/reset`[^.]*\. They delete current session history[^.]*explicit approval/);
  assert.match(html, /working directory, not an Agent Home import/);
  assert.match(overview, /working directory, not an Agent Home import/);
});

test('both onboarding skills link to the same explicitly historical Hermes-to-Mattermost workflow', () => {
  for (const [name, ref] of [
    ['soulsteads-setup', 'references/hermes-to-mattermost.md'],
    ['soulsteads-connect', '../soulsteads-setup/references/hermes-to-mattermost.md'],
  ]) {
    const source = new URL(`.agents/skills/${name}/SKILL.md`, repoUrl);
    assert.ok(readFileSync(source, 'utf8').includes(`](${ref})`));
    assert.ok(existsSync(new URL(ref, source)), `${name}: ${ref}`);
  }
  const guide = read('.agents/skills/soulsteads-setup/references/hermes-to-mattermost.md');
  for (const [slug, path] of [
    ['agent-home', 'hermes-import.md'],
    ['agent-messaging', 'MATTERMOST.md#prepare-the-bot-and-channel'],
    ['agent-messaging', 'MANUAL-SERVICE.md'],
  ]) {
    const { published } = catalog.products.find(product => product.slug === slug);
    const fixtureTag = slug === "agent-messaging" ? "v0.7.0" : published.releaseTag;
    assert.ok(guide.includes(`/${published.repo}/blob/${fixtureTag}/docs/${path})`), path);
  }
  assert.match(guide, /Historical qualification/);
  assert.match(guide, /\*\*v0\.7\.0 credential location:\*\*[^\n]*`\$ROOT\/work\/\.env`[^\n]*`credentials\.env`/);
  assert.match(guide, /--apply-reviewed PLAN_ID/);
  assert.match(guide, /`!agent \/status` and `!agent \/resume`/);
});

test('Start here stories render from shared metadata on the README and website', () => {
  const journeys = catalog.journeys;
  assert.ok(Array.isArray(journeys), 'journeys must come from the common lineup metadata');
  assert.deepEqual(journeys.map(({ id }) => id), [
    'workboard-sqlite', 'messaging-chat', 'forge-postgres', 'home-hermes-import',
  ]);
  assert.deepEqual(journeys.map(({ source }) => source), ['tagged', 'tagged', 'tagged', 'tagged']);
  assert.ok(html.indexOf('id="lineup-title"') < html.indexOf('id="start-here"'));
  const sectionStart = html.indexOf('id="start-here"');
  const sectionClose = html.indexOf('</section>', sectionStart);
  const journeySection = sectionStart < 0 || sectionClose < 0 ? '' : html.slice(sectionStart, sectionClose + '</section>'.length);
  assert.ok(journeySection, 'website must render a Start here section');
  assert.equal(journeySection.includes('<pre'), false, 'setup commands stay in component guides');
  assert.doesNotMatch(journeySection, /git clone|pip install/i, 'journey cards must not repeat commands');
  for (const { title } of journeys) {
    assert.ok(readme.includes(title), `README is missing ${title}`);
    assert.ok(html.includes(title), `website is missing ${title}`);
  }
  const copy = journeys.map(({ title, summary, guides }) => [title, summary, ...guides.map(guide => guide.label)].join('\n')).join('\n');
  assert.match(copy, /SQLite/i);
  assert.match(copy, /no model/i);
  assert.match(copy, /Telegram/i);
  assert.match(copy, /existing .*harness/i);
  assert.match(copy, /PostgreSQL/i);
  assert.match(copy, /Hermes import in read-only/i);
  assert.doesNotMatch(copy, /Agent Harness|Agent Voice/);
});

test('the README keeps release tags in guide links, not in visible journey labels', () => {
  const markdown = readme.split('<!-- readme-start-here -->')[1].split('<!-- end-readme-start-here -->')[0];
  assert.equal(markdown.match(/^### (.+)$/m)?.[1], 'Chat with your agent');
  for (const locale of ['de', 'es', 'fr', 'id', 'ja', 'pt-BR', 'ru', 'zh-CN']) {
    const section = read(`README.${locale}.md`).split('<!-- readme-start-here -->')[1].split('<!-- end-readme-start-here -->')[0];
    assert.match(section, /<a name="chat-with-your-agent"><\/a>[\s\S]*<a name="create-a-local-workboard"><\/a>/, locale);
  }
  const labels = markdown.split('\n').filter(line => /· Tagged source /i.test(line));
  assert.deepEqual(labels, []);
  for (const journey of catalog.journeys.filter(({ source }) => source === 'tagged')) {
    const { published: { repo, releaseTag } } = catalog.products.find(({ slug }) => slug === journey.product);
    for (const { path, label } of journey.guides) {
      assert.ok(markdown.includes(`[${label}](${catalog.organization}/${repo}/blob/${releaseTag}/${path})`), label);
    }
  }
});

test('Start here offers release-matched chat guides on the website and README', () => {
  const section = html.match(/<section\b[^>]*id="start-here"[\s\S]*?<\/section>/)[0];
  const card = section.match(/<article\b[^>]*data-journey="messaging-[^"]+"[\s\S]*?<\/article>/)[0];
  const markdown = readme.split('<!-- readme-start-here -->')[1].split('<!-- end-readme-start-here -->')[0];
  const messaging = catalog.products.find(({ slug }) => slug === 'agent-messaging');
  const { commit, releaseTag } = messaging.published;
  const repo = 'https://github.com/soulsteads/soulsteads-agent-messaging/blob/';
  for (const path of ['SETUP.md#telegram', 'MATTERMOST.md', 'MATRIX.md', 'SLACK.md', 'DISCORD.md']) {
    assert.ok(card.includes(`${repo}${commit}/docs/${path}`), `Website Start here needs ${path}`);
    assert.ok(markdown.includes(`${repo}${releaseTag}/docs/${path}`), `README Start here needs the released ${path}`);
  }
  const options = [
    ['Telegram', 'Guided setup on Linux or macOS for Claude Code or Codex.'],
    ['Mattermost', 'Manual Linux setup with a dedicated bot.'],
    ['Matrix', 'Manual Linux setup in an unencrypted room.'],
    ['Slack', 'Manual setup with a dedicated Slack app using Socket Mode.'],
    ['Discord', 'Manual setup with a dedicated Discord bot and Message Content Intent.'],
  ];
  for (const [name, note] of options) {
    const rows = [...card.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(([, body]) => body);
    assert.ok(rows.some(row => row.includes(`${name} setup`) && row.includes(note)), `${name} needs its own website setup row`);
    assert.ok(markdown.split('\n').some(line => line.startsWith(`- [${name} setup](`) && line.endsWith(note)), `${name} needs its own README setup bullet`);
  }
  assert.doesNotMatch(section, /\b[a-f0-9]{40}\b(?!\/)/, 'Commit pins belong in setup link destinations, not display copy');
  assert.doesNotMatch(markdown, /\b[a-f0-9]{40}\b(?!\/)/, 'Commit pins belong in setup link destinations, not display copy');
});

test('main README links to local Slack and Discord setup with restricted single-agent examples', () => {
  const shared = read('docs/chat-apps/README.md');
  assert.match(shared, /--check-config/);
  assert.match(shared, /service install --user --dry-run/);
  assert.match(shared, /v0\.7\.0 does not support Slack or Discord in a multi-agent gateway manifest/);
  for (const name of ['SLACK', 'DISCORD']) {
    const path = `docs/chat-apps/${name}.md`;
    const guide = read(path);
    assert.ok(readme.includes('](docs/OVERVIEW.md)') && overview.includes(`soulsteads-agent-messaging/blob/v0.9.1/docs/${name}.md`) && overview.includes(`](chat-apps/README.md)`) && shared.includes(`](${name}.md)`), `${name} guide must be reachable from the README via the overview`);
    const config = JSON.parse(guide.match(/```json\n([\s\S]*?)\n```/)[1]);
    const connector = config[name.toLowerCase()];
    assert.equal(connector.enabled, true);
    assert.ok(connector.allowedUsers.length && connector.allowedChannels.length);
    assert.notEqual(connector.allowAllUsers, true);
    assert.equal(config.agents, undefined, 'released setup must not use a gateway manifest');
    assert.match(guide, /Reply with OK\./);
    assert.match(guide, /README\.md#3-validate-and-start-in-the-foreground/);
    assert.match(guide, new RegExp(`soulsteads-agent-messaging/blob/v0\\.7\\.0/docs/${name}\\.md`));
    const dotenv = guide.match(/```dotenv\n([\s\S]*?)\n```/)[1];
    assert.ok(dotenv.split('\n').every(line => /^[A-Z_]+=REPLACE_WITH_[A-Z_]+$/.test(line)));
    if (name === 'SLACK') {
      assert.equal(connector.allowDirectMessages, false);
      assert.match(dotenv, /SLACK_APP_TOKEN=/);
      assert.match(dotenv, /SLACK_BOT_TOKEN=/);
      assert.match(guide, /connections:write/);
      assert.match(guide, /app_mention/);
    } else {
      assert.match(dotenv, /DISCORD_BOT_TOKEN=/);
      assert.match(guide, /Message Content Intent/);
      assert.equal(config.trigger, '!oc');
    }
  }
});

test('current Messaging quickstart streams the installer; historical guide does not', () => {
  const guide = read('docs/chat-apps/README.md');
  assert.match(guide, /Historical walkthrough/);
  assert.match(guide, /Do not downgrade an active service/);
  assert.match(guide, /current rolling installer and Homebrew formula no longer select v0\.7\.0/);
  assert.doesNotMatch(guide, /curl -fsSL|brew install --formula/);
  const bashInstall = readme.split('### Install Agent Messaging')[1].match(/```bash\n([\s\S]*?)\n```/)[1];
  const versionCheck = read('docs/INSTALLERS.md').split('## Agent Messaging 0.9.1')[1].match(/```sh\n([^\n]*--version)\n```/)[1];
  assert.equal(bashInstall, 'curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-messaging/main/install.sh | bash');
  const home = mkdtempSync(join(tmpdir(), 'chat-guide-'));
  try {
    const bin = join(home, '.soulsteads', 'bin');
    const temp = join(home, 'temp');
    mkdirSync(bin, { recursive: true });
    mkdirSync(temp);
    writeFileSync(join(bin, 'soulsteads-messaging'), '#!/bin/sh\ntest "$#:$1" = "1:--version" || exit 41\nprintf "soulsteads-messaging 0.9.1\\n"\n', { mode: 0o700 });
    const installer = '{\ntest "$#" = 0 || exit 42\nprintf "Installed fixture\\n"\n}\n';
    const run = (block, stubs) => {
      const result = spawnSync('bash', ['--noprofile', '--norc', '-c', `${stubs}\n${block}`], {
        cwd: home,
        env: { HOME: home, PATH: `${bin}:${process.env.PATH}`, TMPDIR: temp },
        encoding: 'utf8', timeout: 5000,
      });
      assert.ifError(result.error);
      return [result.status, result.stdout];
    };
    const curl = (status, payload) => `curl() {
      test "$#:$1:$2" = "2:-fsSL:https://raw.githubusercontent.com/soulsteads/soulsteads-agent-messaging/main/install.sh" || return 43
      printf '%s' '${payload}'
      return ${status}
    }`;
    // Bash can exit zero for an empty failed curl stream; never chain the
    // existing CLI version check to that status.
    assert.deepEqual(run(bashInstall, curl(22, '')), [0, '']);
    const truncated = run(bashInstall, curl(18, installer.slice(0, -2)));
    assert.notEqual(truncated[0], 0);
    assert.equal(truncated[1], '');
    assert.deepEqual(run(bashInstall, curl(0, '{\nexit 37\n}\n')), [37, '']);
    assert.deepEqual(run(bashInstall, curl(0, installer)), [0, 'Installed fixture\n']);
    assert.deepEqual(run(versionCheck, ''), [0, 'soulsteads-messaging 0.9.1\n']);
    assert.deepEqual(readdirSync(temp), [], 'no installer staging in the user example');

  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test('the documented reviewed-source recipe pins a detached checkout and fails closed', () => {
  const skill = read('.agents/skills/soulsteads-setup/SKILL.md');
  const documented = skill.match(/```sh\n# reviewed-checkout-recipe\n([\s\S]*?)```/);
  assert.ok(documented, 'setup skill must contain the tested reviewed-checkout recipe');
  const recipe = documented[1];
  const scratch = process.env.TMPDIR || tmpdir();
  mkdirSync(scratch, { recursive: true });
  const root = mkdtempSync(join(scratch, 'soulsteads-onboarding-'));
  const runGit = (cwd, ...args) => {
    const result = spawnSync('git', ['-C', cwd, ...args], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  const runRecipe = (destination, reviewedSha, guide = 'README.md') => spawnSync(
    'bash', ['-eu', '-c', recipe],
    {
      encoding: 'utf8',
      env: {
        ...process.env,
        REPOSITORY: join(root, 'source repo'),
        REVIEWED_REF: 'refs/tags/reviewed-v1',
        REVIEWED_SHA: reviewedSha,
        GUIDE: guide,
        DESTINATION: destination,
      },
    },
  );

  try {
    const source = join(root, 'source repo');
    const nestedGuide = 'docs/nested/quickstart.md';
    mkdirSync(join(source, 'docs', 'nested'), { recursive: true });
    runGit(source, 'init', '--initial-branch=main');
    runGit(source, 'config', 'user.name', 'Soulsteads onboarding test');
    runGit(source, 'config', 'user.email', 'onboarding@example.invalid');
    writeFileSync(join(source, 'README.md'), '# Reviewed quickstart\n\nKnown guide at the reviewed pin.\n');
    writeFileSync(join(source, nestedGuide), '# Nested reviewed guide\n');
    symlinkSync('nested/quickstart.md', join(source, 'docs', 'leaf-link.md'));
    symlinkSync('nested', join(source, 'docs', 'directory-link'));
    runGit(source, 'add', 'README.md', 'docs');
    runGit(source, 'commit', '-m', 'reviewed guide');
    const submoduleCommit = runGit(source, 'rev-parse', 'HEAD');
    runGit(source, 'update-index', '--add', '--cacheinfo', `160000,${submoduleCommit},docs/fake-submodule`);
    runGit(source, 'commit', '-m', 'add synthetic gitlink');
    const reviewedSha = runGit(source, 'rev-parse', 'HEAD');
    runGit(source, 'tag', 'reviewed-v1');
    writeFileSync(join(source, 'docs', 'untracked.md'), '# Synthetic untracked guide\n');
    writeFileSync(join(source, 'README.md'), '# Newer main\n\nThis must not replace the reviewed guide.\n');
    runGit(source, 'add', 'README.md');
    runGit(source, 'commit', '-m', 'newer main guide');
    const newerMainSha = runGit(source, 'rev-parse', 'HEAD');
    assert.notEqual(reviewedSha, newerMainSha, 'the reviewed tag must be behind main');

    const destination = join(root, 'fresh checkout with spaces');
    const success = runRecipe(destination, reviewedSha, nestedGuide);
    assert.equal(success.status, 0, success.stderr);
    assert.equal(runGit(destination, 'rev-parse', 'HEAD'), reviewedSha);
    assert.equal(spawnSync('git', ['-C', destination, 'symbolic-ref', '-q', 'HEAD']).status, 1,
      'successful checkout must be detached');
    assert.match(readFileSync(join(destination, nestedGuide), 'utf8'), /Nested reviewed guide/);
    assert.match(readFileSync(join(destination, 'README.md'), 'utf8'), /Known guide at the reviewed pin/);
    assert.doesNotMatch(readFileSync(join(destination, 'README.md'), 'utf8'), /Newer main/);

    const wrongPin = join(root, 'wrong pin');
    const wrongPinResult = runRecipe(wrongPin, newerMainSha);
    assert.notEqual(wrongPinResult.status, 0, 'a mismatched expected SHA must fail');
    assert.equal(existsSync(wrongPin), false, 'a wrong pin must not fall forward to main');

    const missingGuide = join(root, 'missing guide');
    const missingGuideResult = runRecipe(missingGuide, reviewedSha, 'docs/missing-guide.md');
    assert.notEqual(missingGuideResult.status, 0, 'a missing guide must fail');
    assert.equal(existsSync(missingGuide), false, 'a missing guide must not publish a checkout');

    const outsideGuide = join(root, 'synthetic outside guide.md');
    writeFileSync(outsideGuide, '# Synthetic fixture outside the checkout\n');
    const refusedGuides = [
      ['', 'empty path'],
      [outsideGuide, 'absolute path'],
      ['.', 'dot component'],
      [`./${nestedGuide}`, 'leading dot component'],
      ['docs/../README.md', 'parent traversal'],
      ['docs//nested/quickstart.md', 'empty component'],
      ['docs/nested', 'tree entry'],
      ['docs/fake-submodule', 'gitlink entry'],
      ['docs/untracked.md', 'untracked filesystem entry'],
      ['docs/leaf-link.md', 'symlink leaf'],
      ['docs/directory-link/quickstart.md', 'symlink ancestor'],
    ];
    for (const [index, [guide, reason]] of refusedGuides.entries()) {
      const rejectedDestination = join(root, `refused guide ${index}`);
      const rejected = runRecipe(rejectedDestination, reviewedSha, guide);
      assert.notEqual(rejected.status, 0, `${reason} must be refused`);
      assert.equal(existsSync(rejectedDestination), false, `${reason} must not publish a checkout`);
    }

    const userCheckout = join(root, 'existing user checkout');
    mkdirSync(userCheckout);
    runGit(userCheckout, 'init', '--initial-branch=main');
    runGit(userCheckout, 'config', 'user.name', 'User');
    runGit(userCheckout, 'config', 'user.email', 'user@example.invalid');
    writeFileSync(join(userCheckout, 'README.md'), 'user committed work\n');
    runGit(userCheckout, 'add', 'README.md');
    runGit(userCheckout, 'commit', '-m', 'user work');
    const userHead = runGit(userCheckout, 'rev-parse', 'HEAD');
    writeFileSync(join(userCheckout, 'README.md'), 'user uncommitted work\n');
    const userStatus = runGit(userCheckout, 'status', '--porcelain');
    const existingResult = runRecipe(userCheckout, reviewedSha);
    assert.notEqual(existingResult.status, 0, 'an existing destination must be refused');
    assert.equal(runGit(userCheckout, 'rev-parse', 'HEAD'), userHead);
    assert.equal(readFileSync(join(userCheckout, 'README.md'), 'utf8'), 'user uncommitted work\n');
    assert.equal(runGit(userCheckout, 'status', '--porcelain'), userStatus);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('the released Workboard example starts in an empty directory', () => {
  const workboard = catalog.products.find(({ slug }) => slug === 'agent-workboard');
  const [install, verify] = workboard.journey.steps;
  assert.equal(install.code, 'curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-workboard/main/install.sh | bash');
  assert.match(install.note, /new, empty folder/);
  assert.match(verify.note, /successful Installed message/);
  assert.match(verify.code, /export PATH="\$HOME\/\.soulsteads\/bin:\$PATH" &&\nsoulsteads-workboard --version &&/);
  assert.doesNotMatch(workboard.prerequisites.join(' '), /compiler|checkout/);
  assert.ok(html.includes(install.code));
});

test('the website uses the verified canonical root CLI commands where available', () => {
  for (const [slug, repo] of [
    ['agent-harness', 'soulsteads-agent-harness'],
    ['agent-forge', 'soulsteads-agent-forge'],
    ['model-router', 'soulsteads-model-router'],
  ]) {
    const [install, verify] = catalog.products.find(product => product.slug === slug).journey.steps;
    assert.equal(install.code, `curl -fsSL https://raw.githubusercontent.com/soulsteads/${repo}/main/install.sh | bash`);
    assert.ok(html.includes(install.code));
    assert.match(verify.note, /successful Installed message/);
  }
  const manager = catalog.products.find(product => product.slug === 'agent-manager');
  const commands = manager.journey.steps.filter(step => step.code?.startsWith('curl '));
  assert.equal(commands.length, 1);
  assert.ok(commands[0].code.endsWith('/main/install.sh | bash'));

});

test('the Manager quickstart streams standard input and leaves the CLI check separate', () => {
  const [step, verify] = catalog.products.find(({ slug }) => slug === 'agent-manager').journey.steps;
  assert.equal(step.code, 'curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-manager/main/install.sh | bash');
  assert.ok(readme.includes(step.code));
  assert.match(verify.note, /Continue only after successful installation/);
  const directory = mkdtempSync(join(tmpdir(), 'manager download '));
  try {
    // Synthetic guarded installer verifies the actual stdin selection. The
    // downstream Manager repository qualifies its real installer separately.
    const payload = '{\n[[ -z "${BASH_SOURCE[0]:-}" ]] && echo release\n}\n';
    const run = (status, text) => spawnSync('bash', ['-c', [
      'curl() {',
      '  [[ "$#:$1:$2" == "2:-fsSL:https://raw.githubusercontent.com/soulsteads/soulsteads-agent-manager/main/install.sh" ]] || return 42',
      `  printf '%s' '${text}'`,
      `  return ${status}`,
      '}',
      step.code,
    ].join('\n')], { encoding: 'utf8', cwd: directory });
    const complete = run(0, payload);
    assert.equal(complete.status, 0, complete.stderr);
    assert.equal(complete.stdout.trim(), 'release');
    const partial = run(18, payload.slice(0, -2));
    assert.notEqual(partial.status, 0);
    assert.equal(partial.stdout, '');
    const empty = run(22, '');
    assert.equal(empty.stdout, '');
    assert.deepEqual(readdirSync(directory), []);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('GitHub profile recommends Messaging first, Manager second, and permits standalone software', () => {
  const intro = readme.split(/^## /m)[0];
  assert.match(intro, /\[Install Agent Messaging\]\(#install-agent-messaging\)[\s\S]*\[Install Agent Manager\]\(#install-agent-manager\)/);
  const install = readme.split('## Try it\n')[1].split('## Guides\n')[0];
  assert.match(install, /### Install Agent Messaging[\s\S]*### Install Agent Manager[\s\S]*install any other product directly/);
  for (const product of ['manager', 'messaging']) {
    const url = `https://raw.githubusercontent.com/soulsteads/soulsteads-agent-${product}/main/install.sh`;
    const command = `curl -fsSL ${url} | bash`;
    assert.ok(install.includes(command));
    for (const locale of ['de', 'es', 'fr', 'id', 'ja', 'pt-BR', 'ru', 'zh-CN']) {
      const localized = read(`README.${locale}.md`);
      assert.ok(localized.includes(command), `${locale}: same installer command`);
      assert.ok(localized.indexOf('<a name="install-agent-messaging"></a>') < localized.indexOf('<a name="install-agent-manager"></a>'), locale);
    }
  }
  assert.match(install, /first local reply, start with \[Agent Messaging\]/);
  assert.doesNotMatch(install, /install\.sh \| bash -/);
  assert.ok(intro.includes('](assets/assistant-flow.gif)'));
  const gif = readFileSync(new URL('assets/assistant-flow.gif', repoUrl));
  assert.equal(gif.subarray(0, 6).toString(), 'GIF89a');
  const width = gif.readUInt16LE(6);
  const height = gif.readUInt16LE(8);
  assert.equal(width / height, 16 / 9, 'keep the profile animation widescreen');
  assert.ok(intro.includes('Illustrative workflow with configured tools and a checklist previously installed from Skillstore.'));
  assert.ok(gif.includes('NETSCAPE2.0'), 'profile animation should loop');
  const manager = overview.split('### Agent Manager\n')[1].split('### Agent Messaging\n')[0];
  const release = catalog.products.find(({ slug }) => slug === 'agent-manager').published.releaseTag;
  assert.ok(manager.includes(`installed ${release} release`), 'first-run instructions must identify the pinned Manager release');
  assert.match(manager, /open \*\*Machines\*\* and look for \*\*local\*\* and its \*\*console\*\*/);
  assert.match(manager, /uses \*\*Setup\*\* to guide you through registering/);
  assert.match(manager, /owner-run instructions, not a general product installer/);
  assert.match(manager, /\*\*Software\*\* lists the reviewed release snapshot/);
  assert.ok(manager.includes(`/blob/${release}/docs/managed-software.md`));
  assert.match(manager, /explicit host staging, enrollment and owner review/);
  assert.match(manager, /Install other products directly/);
  const standalone = overview.split('### Install other products directly\n')[1];
  assert.match(standalone, /soulsteads-agent-workboard#quickstart/);
  assert.match(standalone, /\[shared Bash installer\]\(\.\.\/RELEASES\.md#bash-installer\)/);
  assert.doesNotMatch(standalone, /soulsteads-install\.sh/);
  assert.match(standalone, /\[release catalog\]\(\.\.\/RELEASES\.md\)/);
  assert.doesNotMatch(install, /git clone|--dry-run/);
});
