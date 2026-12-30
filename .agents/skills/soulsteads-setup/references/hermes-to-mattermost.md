# Move a Hermes profile to an isolated Mattermost test

> **Historical qualification:** This controlled workflow was verified with Messaging v0.7.0. Current installs use the pinned v0.9.1 guide in the setup skill; do not treat this walkthrough as a new-version compatibility test or downgrade an existing bridge.

This is a side-by-side migration, not a cutover. Keep Hermes, its credentials, conversations, and schedules running under their current owners. Plan the import, harness configuration, and connector separately. For this historical fixture, use the exact versions below; use the [setup skill](../SKILL.md)’s current pins only for a new, separately qualified journey. A fix on a PR or on `main` is not a released capability.

## 1. Inspect the definition without writing a Home

Install the reviewed Agent Home v0.4.2 build with its `hermes` extra using the [tagged import guide](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.4.2/docs/hermes-import.md). Use its verified release wheel with the extra or a checkout at the exact reviewed tag; do not install an unpinned `main` revision. Select one profile, one installed/qualified target harness, and a new owner-only destination outside a public checkout. For example, with OpenCode:

```sh
soulsteads import-hermes coding-test --source "$HOME/.hermes" \
  --profile coding --runtime opencode --platform mattermost \
  --path "$HOME/.soulsteads/agents/coding-test" --review
```

`--source` is the parent Hermes home, not `profiles/coding`. For a standalone owner-reviewed snapshot rooted at the selected profile, use `--source <snapshot> --profile default`. `--platform mattermost` selects a skill filter; it does not connect a bot. Only supply `--workspace` for a separately approved root whose identity files you intend to import. Track whether identity came from the profile, workspace, or templates.

If inspection refuses, distinguish unsafe ancestor permissions, configuration parsing, and skill/asset refusal from a successful report with manual work. Check the lexical source path and its ancestors, not just the leaf. Do not recursively change a live profile's permissions, follow links, or use `--allow-partial` to get around a refusal. If an owner prepares a private snapshot, document every omission and its effect before importing; a filtered snapshot does not prove direct or complete migration. Never copy the whole profile as a workaround.

The v0.4.2 guide says `memory.user_profile_enabled: false` excludes `USER.md` and `memory.memory_enabled: false` excludes `MEMORY.md` independently. Verify the intended exclusions in the private review plan before using real data. If the selected profile or a synthetic check disagrees, stop; an owner-reviewed detached snapshot must never read or include excluded documents.

## 2. Apply privately; qualify the harness before chat

Review the report locally, account for every omission, and get authorization to apply the exact plan if it is not already in scope. Rerun the same selection and options with `--apply-reviewed PLAN_ID` in place of `--review`, using the private report’s `plan_id`. If untranslated settings require `--allow-partial`, first accept the listed omissions, create a new reviewed plan with that flag, and retain it on apply. A changed selection or destination requires a new review. Keep private configuration and reports outside public source. Do not use `--include-secrets` for routine onboarding. Remember that imported identity, memory text and skill bodies may enter the new Home's local Git history. Do not add a Git remote as part of onboarding.

Run `soulsteads verify <home>` and `soulsteads run <home> --dry-run`. A `needs-review` result is not a failure exit; inspect the JSON. Neither check authenticates a provider, loads the Home in a real session, or proves it is safe to activate. Use the [connection skill](../../soulsteads-connect/SKILL.md) to distinguish a harness working directory from a managed Home launch.

After the owner approves the native test, start with an isolated workspace, state directory, and native configuration. Before using imported private context, make a disposable Home with synthetic inputs and exercise the selected command through the reviewed Messaging v0.7.0 local CLI with the same private `--config` and a positional synthetic prompt; do not start a connector. Ask it to produce a small workspace artifact within the approved fixture. Verify the file on disk, not just the path in the reply: tool paths are relative to the effective workspace, not necessarily the Home root. A second CLI process should resume the exact saved native session ID and recall something sent only in the first turn. Keep the route and state paths stable between processes. This checks the harness handoff, not Mattermost delivery.

Then qualify the imported Home separately. Check that the harness loads the intended instructions and a reviewed skill, uses the intended model/provider and not a fallback, and cannot perform a prohibited write. Provide separate credentials via the harness's supported mechanism. Recreate only explicitly approved MCP/tool grants; discovery does not prove correct authorization or useful output. Do not let chat enable unreviewed skill scripts, inherited home-wide credentials, memory automation, or scheduled work. Track these separately from portable definition import.

## 3. Prepare and prove one new Mattermost lane

Use the [bot and channel preparation section](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATTERMOST.md#prepare-the-bot-and-channel) for bot creation and IDs, and the [manual service guide](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MANUAL-SERVICE.md) for installation and the Mattermost-only build.

**v0.7.0 credential location:** Both tagged guides now agree that the bridge reads `$ROOT/work/.env` from the service `WorkingDirectory`. The generated unit does not load a separate `credentials.env`; the older v0.4.0 erratum is not needed for this release.

Use a dedicated bot and private test channel with nonempty `allowedUsers` and `allowedChannels` ID lists, `threadIsolation: true`, `respondToThreadReplies: true`, and `respondToAllMessages: false`. Keep `allowAllUsers` off. Do not borrow an incumbent bot or request a token in chat. Mattermost does not provide interactive approval prompts; protected operations are denied and reported. Keep write tools disabled or separately enforced by the harness and its operating environment. Do not relax native restrictions to make a protected operation succeed.

### Before starting the test connector

- Place the private `.env` at `$ROOT/work/.env` (the service working directory), not beside `bridge.json` or in `credentials.env`. Use `{env:NAME}` references in JSON and keep harness credentials separate.
- Use an absolute path to the harness executable; confirm its version and permissions under the service account. The service `PATH` is not the shell `PATH`.
- Run `--check-config`. It can exit 0 with a missing `.env`; success does not prove credentials, membership, WebSocket delivery, or model use.
- Preview `service install --user --dry-run`. It renders the unit without installing or starting it. The released user installer targets the fixed `soulsteads-messaging.service` name even if the directories differ and refuses to overwrite it. Do not replace an incumbent unit or reuse its bot, config, or session store.

Only after the owner separately authorizes the exact connector activation and live test, send a harmless synthetic marker prompt from a permitted account and check for an actual reply in its source thread. Follow up in that thread. After restarting **only** the idle test connector, send `!agent /status` and `!agent /resume` in the existing thread (the tagged example uses the `!agent` trigger). Once the bot confirms resume, send a plain threaded follow-up; check the exact saved native session ID and recall of the marker. A plain reply by itself does not reopen a saved conversation after restart, and `/resume` cannot recover interrupted work or queued messages. Check a rejected sender and channel only with separately consented test identities and approved membership, without altering the allowlists, and verify they start zero native turns. A missing reply by itself is not proof of denial. Never troubleshoot continuity with `/clear` or `/reset`.

## Report and roll back

Record separately: direct source inspection, any detached snapshot and exclusions, offline Home verification, actual native checks, live connector delivery and restart, and negative authorization tests. Start the test lane with fresh sessions. Old Hermes conversations are not native sessions in the target harness, and cron jobs and external memory do not transfer automatically. Mark each unsupported feature as manual, intentionally left with Hermes, or blocked. To roll back a parallel test, stop only its connector and retain its state; do not reset the incumbent route or destroy transcripts.
