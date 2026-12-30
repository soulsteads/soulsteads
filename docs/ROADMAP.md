# Soulsteads roadmap

Soulsteads builds independent, self-hosted tools. A project can ship without waiting for the rest of the lineup. Status describes evidence, not a delivery date.

## Released (pinned stable catalog)

- **Agent Messaging:** reach supported coding agents from chat. Start with the documented Linux or macOS Telegram path; other connector and harness combinations have separate limits.
- **Agent Home:** version identity and skills locally, generate native harness files, and preview supported Hermes and OpenClaw imports.
- **Agent Workboard:** coordinate claims, evidence and reviews through SQLite-backed board interfaces. It does not execute the work.
- **Model Router:** put one OpenAI-compatible endpoint in front of compatible inference servers, with alias-scoped access and managed capacity limits.
- **Agent Forge:** run and schedule inspectable workflows against a dedicated PostgreSQL database.
- **Agent Skillstore:** review, install, and restore versioned skills. Select the stable Python release or explicitly opt in to the separate Rust preview; verify the matching setup and upgrade guide.
- **Agent Harness v0.3.0:** run native local sessions, inspect a journal and grant tools explicitly. Released Linux and macOS packages do not imply parity for every execution-control or protocol feature; see [start here](https://github.com/soulsteads/soulsteads-agent-harness/blob/v0.3.0/docs/START-HERE.md).
- **Agent Manager v0.4.0:** inspect explicitly enrolled local and remote agents, review the bundled software catalog and manage supported, explicitly staged native installations. The catalog is a reviewed snapshot, not a live upgrade check.
- **Agent Gateway v0.2.0:** expose named owner-approved external operations without sharing provider credentials.

See the [release catalog](../RELEASES.md) for exact versions and setup guides, including the separate ACP, Chat Connector and Agent Computer developer downloads.

## Experimental

- **Agent Computer:** the released CLI is an early Linux workspace preview. Do not infer full desktop automation, public browsing or macOS guest execution from an available CLI package.
- **Agent Skillstore Rust preview:** a separate opt-in prerelease channel, not the stable Python package.

## In development

- Improve first-run guides, reproducible demos, release discoverability, and the decision between components. Use the [open pull requests](https://github.com/soulsteads/soulsteads/pulls) for review status, not the release catalog.
- Expand compatibility evidence one connector, harness, model shape, or update/downgrade path at a time. Avoid inferring parity from shared protocol names.

## Planned and gated

- **Agent Continuity:** accumulated experience and learning across harnesses. The intended scope includes normalized lifecycle events, searchable session history, context retrieval, reflection and consolidation, procedural learning and reviewed skill proposals, Hermes session migration, and discovery of candidate workflows. This is not a public release or a cross-harness native resume feature. Promote only after the separate technical plan has working, auditable, reversible paths. Home continues to own identity; Harness owns execution; Skillstore owns versioned skills; Forge owns execution of approved workflows.
- **Unified setup:** start with the existing installer, component guides, and setup and connection skills. A future `soulsteads setup` should be opt-in, preview the selected components and prerequisite checks, and hand off to their own installers. It should not provision accounts, start services, change permissions, or convert an existing deployment by default. Add it only if observed setup failures are not solved by better component guides.
- **Custom domain:** keep the existing Pages URL until ownership, GitHub domain verification, DNS, TLS, redirects and rollback are confirmed. A custom domain is not a prerequisite for launch.

## Measure adoption without runtime telemetry

Record a private monthly aggregate by repository. Export GitHub's rolling 14-day traffic snapshots weekly because older data expires. Keep observation windows explicit; do not sum overlapping unique counts or interpret downloads as successful installs.

- **Discovery:** GitHub unique visitors, stars, clones, and top referring sites. Release downloads are counts for published assets, not users or source archive downloads.
- **Documentation:** use GitHub's aggregate popular paths where available. Pages reading time, cross-site journeys, and setup conversion are unknown without opt-in evidence; do not infer them from traffic.
- **Onboarding:** invite voluntary pass/fail reports in the issue tracker. Record the component, release, OS family, recipe, and first failing step. Do not request tokens, prompt text, chat IDs, or full configs.
- **Community:** count external contributors and merged contributions, summarize repeated feedback, and group installation problems by step. Separate automated activity from people where GitHub makes that distinction clear.

Publish trends and fixes, not private receipts or identifiable logs. Missing values are unknown, not zero. No tracking pixel, fingerprinting, or telemetry in the installer or runtimes is needed.
