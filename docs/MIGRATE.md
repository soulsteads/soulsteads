# Migrate one part of your agent setup

Keep the current installation as your rollback path. The steps below move selected files or one client, not an entire agent service. See [the comparison guide](COMPARE.md) if you are deciding what to move.

## Preview a Hermes or OpenClaw import

1. Install [Agent Home v0.3.0](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.3.0/docs/installation.md) in a separate tool environment. Install its `hermes` extra for Hermes YAML or OpenClaw skill import. Use Linux for apply. Choose an authorized source and a **new** destination outside both the source and any Git checkout.
2. With the source unchanged, run **one** read-only preview. Substitute your actual source path and profile or workspace. For Hermes, use `--profile default` when `--source` is the profile directory itself; use the profile name when `--source` is the parent Hermes home. For OpenClaw, select the intended workspace explicitly.

   ```sh
   soulsteads import-hermes helper --source "$HOME/.hermes" --profile default \
     --runtime opencode --path "$HOME/agents/helper"
   ```

   ```sh
   soulsteads import-openclaw helper --workspace /path/to/authorized-workspace \
     --runtime opencode --path "$HOME/agents/helper"
   ```

3. Review the report and the selected files privately. Identity, memory, or skill content may contain secrets or source-specific instructions; imported content enters a new local Git history. Do not copy credential stores, session data, or automation state into Git. OpenClaw memory and individual skills are opt-in. If the preview reports missing or unsupported features, resolve them before proceeding; do not bypass the checks as a shortcut.
4. If the report and content are acceptable, repeat the same command with `--apply`. Run `soulsteads verify "$HOME/agents/helper"`. This checks the new files, not provider sign-in, model behavior, or permission parity. Preview the launch with `soulsteads run "$HOME/agents/helper" --dry-run`.
5. In a fresh native session, test one harmless prompt and any tools you explicitly need. Keep auth, approvals, schedules, and chat ownership separate. Never run two consumers on one bot token as a migration test. If the trial fails, stop the test session and keep using the unchanged source. Keep the private trial Home for diagnosis or remove it after reviewing its contents.

The preview, apply, and verify steps were exercised against both kinds of synthetic source. Both source directories were unchanged after the trial. The component guides cover [Hermes source selection and omissions](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.3.0/docs/hermes-import.md) and [OpenClaw file and skill selection](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.3.0/docs/openclaw-import.md). Neither import moves a native session, provider login, live gateway, or scheduler. Continuity does not provide a public session migration path today.

## Canary a local inference client

1. Record the client's current base URL, key reference, alias, endpoint, timeout, and required tool/stream behavior. Keep the working settings and key available. Do not put keys in a ticket or terminal recording.
2. Follow the [Model Router v0.3.0 setup](https://github.com/soulsteads/soulsteads-model-router/blob/v0.3.0/docs/SETUP.md) on a separate allowed listener. Map one alias to the exact backend model ID, set a measured backend limit, and use a separate client key scoped to that alias. Start with managed text routing. Keep the old service running, but avoid placing concurrent traffic through both gateways against the same slots without a shared capacity budget.
3. Run `soulsteads-router --check-config /path/to/policy.yaml`. Confirm the client can see its authorized model, that an incorrect key is rejected, and that one real completion reaches the expected backend. Then test the request shapes your client needs, including tool call results, streaming termination, and cancellation where applicable. A catalog entry or HTTP 200 alone does not qualify the workload.
4. Switch only the test client. If a capability, timeout, or retry contract differs, restore its previous base URL, key reference, and model alias. Leave cloud and other clients on their existing gateway until individually qualified.

See the [component migration guide](https://github.com/soulsteads/soulsteads-model-router/blob/v0.3.0/MIGRATION.md) for admission, deadlines, and rollback detail. There is no automatic LiteLLM policy or credential importer.
