# Try Soulsteads with disposable data

**Historical demonstration captures — 2 December 2026 (UTC).** These examples and captures preserve the versions and behavior actually used at that time. They are not current-release qualification, a recommendation to install older versions into production, or a new test run. For an ordinary first installation use the pinned [release catalog](../../RELEASES.md) and its matching current guide; use the historical tags below only in disposable, separate test environments.

To reproduce a historic example, download the named tag's artifact, verify it against that release's available checksum information or the release's documented source procedure, and install or extract it separately before running the example. Run the commands below from the Soulsteads ecosystem checkout. Use a private, short temporary path on Linux if your default `TMPDIR` is deeply nested. These examples create temporary files and remove them on exit. They do not read production credentials or modify an existing agent setup.

Historical captured runs: [Home](recordings/home.cast) · [Workboard](recordings/workboard.cast) · [Model Router](recordings/router.cast) · [Forge](recordings/forge.cast) · [Skillstore](recordings/skillstore.cast) · [Harness](recordings/harness.cast). Download a `.cast` and play it locally with `asciinema play FILE.cast`. The captures contain actual command output, not interactive model sessions.

## Agent Home: change the default harness, keep the same identity

Install Agent Home v0.3.0 in an isolated Python environment and put its `soulsteads` command on `PATH`. Git and Python 3.11+ are required. No runtime or model account is required for this step.

```sh
sh examples/adoption/home.sh
```

The script edits a synthetic `SOUL.md`, checks the OpenCode and Codex files, and previews both launch commands from the same directory. It does **not** launch either harness or restore a session. To check a personal assistant end to end, start a fresh session in your separately authenticated harness, verify the identity and tool approvals, and connect chat only after that succeeds. If verification reports drift, inspect the owned files and resync; don't replace native config you did not intend to change.

## Agent Messaging: send a Telegram request

Use the current pinned [v0.7.0 Telegram guide](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/TELEGRAM.md) for the qualified guided Linux or macOS setup with Claude Code or Codex. This connector is not among the historical recordings. Confirm the harness runs locally, use an isolated workspace and dedicated bot with one allowlisted sender, and start without broad tool permissions. Send a harmless read-only request about a synthetic file and confirm an actual reply in Telegram. If it does not arrive, check whether another process is already consuming updates, whether the sender is allowed, and whether the same harness can answer locally. Do not copy tokens or chat IDs into an issue or recording.

**Not recorded here:** This requires a dedicated Telegram bot, an allowlisted test account, and a separately authenticated harness. Production bot credentials or sessions are not a test fixture.

## Agent Workboard: claim, submit, review, close

Use the released `soulsteads-workboard` v0.3.0 executable and Python 3.11+:

```sh
python3 examples/adoption/workboard.py /path/to/soulsteads-workboard
```

Two concurrent scripted workers claim two distinct SQLite tasks, count words, and submit real text artifacts. A separate reviewer checks the files and closes both issues. Read-back verifies the persisted review and `done` state. The workers are scripts, not model-backed agents. To connect actual workers, follow the [tagged guide](https://github.com/soulsteads/soulsteads-agent-workboard/blob/v0.3.0/README.md#connect-your-agents) to give each worker its own identity and revocable key. Keys identify members of a trusted board; they do not restrict access to individual projects. If no claim is returned, check readiness, dependencies, and leases first. Reproduce the [real board dashboard capture](https://github.com/soulsteads/soulsteads-agent-workboard/tree/v0.3.0/docs/screenshots) separately with disposable seed data.

## Model Router: route two requests through one alias

Use the released `soulsteads-router` v0.3.0 executable and Python 3.11+:

```sh
python3 examples/adoption/loopback.py router /path/to/soulsteads-router
```

The real router validates a loopback policy and authenticates a local client. The first request holds a route's only slot while the second request reaches a different endpoint under the same alias. Both model endpoints are deterministic loopback fixtures, **not inference servers running weights**. This demonstrates routing and admission, not model quality, throughput, or production readiness. Use the [v0.3.0 setup](https://github.com/soulsteads/soulsteads-model-router/blob/v0.3.0/docs/SETUP.md) to repeat with your actual servers; declare only verified capabilities and limits. If the route is unavailable, inspect the backend's model ID, health, and serving probes. If startup reports a socket path error, shorten `TMPDIR` without relaxing permissions.

## Agent Forge: check a real scheduled workflow

Use the released `soulsteads-forge` v0.2.0 executable, Python 3.11+, local PostgreSQL binaries (`initdb`, `pg_ctl`; tested with PostgreSQL 18), and the [tagged release-readiness bundle](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.2.0/examples/release-readiness/import.json). Run as a non-root user. This starts its own disposable database with a private Unix socket, not your existing database.

```sh
python3 examples/adoption/forge.py /path/to/soulsteads-forge \
  /path/to/postgresql/bin /path/to/import.json
```

A manual run returns `Observed: example checklist ready`. A real UTC schedule then produces a separate successful due occurrence with the same report. The script pauses the schedule and stops its services. No model or plugin runs. For regular use, follow the [Forge quickstart](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.2.0/README.md#quick-start) with a dedicated database. If the manual run works but no due run appears, check the zone, worker, pause state, and occurrence history rather than submitting duplicates.

[View the real Forge dashboard with example data](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.2.0/docs/images/forge-dashboard.png). This image is from the release documentation, not the scheduled run above.

## Agent Skillstore: approve, preview, install, restore

Put the released v0.2.0 `soulsteads-skillstore` command on `PATH`. The example also uses Python 3 to check the restored receipt.

```sh
sh examples/adoption/skillstore.sh
```

The CLI reviews and previews a synthetic skill, installs it, removes it, and restores a byte-identical version after the registry is moved out of the way. It does not execute the skill. Local actor names in the example are labels; see [shared registry access](https://github.com/soulsteads/soulsteads-agent-skillstore/blob/v0.2.0/docs/usage.md#shared-registries) for permissions. Preserve the sibling snapshot store when moving a skills directory. Review scripts and instructions before trusting a package.

## Agent Harness: read a file and write a session journal

Build the [v0.1.0 source preview](https://github.com/soulsteads/soulsteads-agent-harness/blob/v0.1.0/README.md#install-from-source) on Linux x86-64. Pass the resulting executable:

```sh
python3 examples/adoption/loopback.py harness /path/to/soulsteads-harness
```

The real Rust runtime advertises the granted `read_file` tool, reads a synthetic note, returns the file contents to a scripted loopback model, and writes a local journal. The peer returns a fixed response only after seeing the tool result. This checks execution and journaling, not inference quality. For a live task, use an endpoint with compatible tool calls and explicitly grant only the needed tools. Keep journals private.

## Record a demonstration

Run a successful example again with `asciinema rec` in a scratch terminal. Start before the example command and stop after reading its result. Do not record downloads with authenticated URLs, credentials, private paths, real projects, or other conversations. Review the saved cast before sharing. A capture from seed data or a scripted model must say so in its caption.
