# Migrate one part of your agent setup

Keep your current installation as the rollback path. The [overview](OVERVIEW.md#try-one-component-without-replacing-your-current-setup) gives a short trial checklist; this guide walks through the exact tagged commands for selected files or one client, not an entire agent service. Start with [the comparison guide](COMPARE.md) if you are still deciding what to move.

## Preview a Hermes or OpenClaw import

1. Install [Agent Home v0.4.2](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.4.2/docs/installation.md) in a separate tool environment. Install its `hermes` extra for Hermes YAML or OpenClaw skill import. The tagged guide describes exclusive-rename apply on supported Linux and macOS filesystems. Choose an authorized source and a **new** destination outside both the source and any Git checkout.
2. With the source unchanged, run **one** read-only preview. Substitute your actual source path and profile or workspace. For Hermes, use `--profile default` to select the source directory itself; for a named profile, pass the parent Hermes home and its exact profile name. For OpenClaw, select the intended workspace explicitly.

   ```sh
   soulsteads import-hermes helper --source "$HOME/.hermes" --profile default \
     --runtime opencode --path "$HOME/agents/helper"
   ```

   ```sh
   soulsteads import-openclaw helper --workspace /path/to/authorized-workspace \
     --runtime opencode --path "$HOME/agents/helper"
   ```

3. Review the report and the selected files privately. Identity, memory, or skill content may contain secrets or source-specific instructions; imported content enters a new local Git history. Do not copy credential stores, session data, or automation state into Git. OpenClaw memory and individual skills are opt-in. If the preview reports missing or unsupported features, resolve them before proceeding; do not bypass the checks as a shortcut.
4. For Hermes, review an exact snapshot before applying it. Keep the same selection and options:

   ```sh
   soulsteads import-hermes helper --source "$HOME/.hermes" --profile default \
     --runtime opencode --path "$HOME/agents/helper" --review
   soulsteads import-hermes helper --source "$HOME/.hermes" --profile default \
     --runtime opencode --path "$HOME/agents/helper" --apply-reviewed PLAN_ID
   ```

   Replace `PLAN_ID` with the privately reviewed report's plan ID. Changes to the selection or options invalidate review. For OpenClaw, the tagged guide uses explicit `--apply` after the inspected command; it rereads the source, so keep the selected files unchanged. Follow each guide rather than assuming the same import protocol. Run `soulsteads verify "$HOME/agents/helper"`. This checks the new files, not provider sign-in, model behavior, or permission parity. Preview the launch with `soulsteads run "$HOME/agents/helper" --dry-run`.
5. In a fresh native session, test one harmless prompt and any tools you explicitly need. Keep auth, approvals, schedules, and chat ownership separate. Never run two consumers on one bot token as a migration test. If the trial fails, stop the test session and keep using the unchanged source. Keep the private trial Home for diagnosis or remove it after reviewing its contents.

The historical v0.3.0 synthetic import trial exercised preview, apply and verify with both source kinds; both source directories remained unchanged. That is not a fresh v0.4.2 migration run. The current steps follow the tagged v0.4.2 guides. The component guides cover [Hermes source selection and omissions](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.4.2/docs/hermes-import.md) and [OpenClaw file and skill selection](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.4.2/docs/openclaw-import.md). Neither import moves a native session, provider login, live gateway, or scheduler. Continuity does not provide a public session migration path today.

## Canary a local inference client

1. Record the client's current base URL, key reference, alias, endpoint, timeout, and required tool/stream behavior. Keep the working settings and key available. Do not put keys in a ticket or terminal recording.
2. Follow the [Model Router v0.4.0 setup](https://github.com/soulsteads/soulsteads-model-router/blob/v0.4.0/docs/SETUP.md) on a separate allowed listener. Map one alias to the exact backend model ID, set a measured backend limit, and use a separate client key scoped to that alias. Start with managed text routing. Keep the old service running, but avoid placing concurrent traffic through both gateways against the same slots without a shared capacity budget.
3. Run `soulsteads-router --check-config /path/to/policy.yaml`. Confirm the client can see its authorized model, that an incorrect key is rejected, and that one real completion reaches the expected backend. Then test the request shapes your client needs, including tool call results, streaming termination, and cancellation where applicable. A catalog entry or HTTP 200 alone does not qualify the workload.
4. Switch only the test client. If a capability, timeout, or retry contract differs, restore its previous base URL, key reference, and model alias. Leave cloud and other clients on their existing gateway until individually qualified.

See the [component migration guide](https://github.com/soulsteads/soulsteads-model-router/blob/v0.4.0/docs/MIGRATION.md) for admission, deadlines, and rollback detail. There is no automatic LiteLLM policy or credential importer.
