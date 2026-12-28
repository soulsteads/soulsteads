# Soulsteads adoption audit and delivery order

**Historical planning record from the 2 December 2026 adoption refresh.** The PR counts, earlier release mentions, delivery order and overlap notes below describe that snapshot, not current review status. The canonical lineup, setup links, and release metadata are maintained on current main; re-check them before acting.

The public GitHub namespace is a user profile. Its same-name repository is the profile entry point and the GitHub Pages source. The audit covered the eight public repositories and 26 open PRs at the start of the refresh. Product versions and evidence live in the [release catalog](../RELEASES.md) and [demo guide](../examples/adoption/README.md).

## Keep what works

- Keep the existing website layout, product marks, diagrams, install script and checksums, release catalog, offline setup planner, and setup and connection skills. The catalog is the source for versioned entry points. Do not introduce a second installer or require the native harness.
- Reuse the real Workboard and Forge screenshots with disposable data and the existing product banners. The first refresh fills in missing brand assets and adds share cards; it does not change application dashboards or favicons.
- Keep GitHub Pages as the canonical host. A custom domain needs ownership, DNS, TLS and redirect checks before a decision.

## Review overlap before merging

- [Website #14](https://github.com/soulsteads/soulsteads/pull/14) offers interface discovery. It touches the homepage, styling and browser tests and needs reconciliation with the refreshed homepage. Keep interface search separate from task-based first-run recipes; rerun browser checks on their combined result rather than duplicating a finder.
- [Website #13](https://github.com/soulsteads/soulsteads/pull/13) clarifies existing MCP boundaries; preserve those edits independently of the planned Continuity notes. [Website #9](https://github.com/soulsteads/soulsteads/pull/9) contains a staged Hermes–Mattermost guide; do not advertise its path as released. [Website #2](https://github.com/soulsteads/soulsteads/pull/2) describes an older Skillstore source preview; preserve the current release facts instead.
- Keep the README introductions separate from [Home #18](https://github.com/soulsteads/soulsteads-agent-home/pull/18) and [#10](https://github.com/soulsteads/soulsteads-agent-home/pull/10) (workspace tracking and settings), [Workboard #5](https://github.com/soulsteads/soulsteads-agent-workboard/pull/5) and [#20](https://github.com/soulsteads/soulsteads-agent-workboard/pull/20) (first run and lease handling), and [Harness #8](https://github.com/soulsteads/soulsteads-agent-harness/pull/8) (source preview wording). Do not advertise functionality only present in those PRs.

## Delivery order

1. **P0 — website and first run.** Ownership-first message, seven task routes, tagged setup links, and a real dashboard capture. Keep release and install mechanics unchanged. Six runnable examples exercise released components or tagged preview source with disposable state. The live Telegram proof needs a dedicated test bot and account; keep it separate from production.
2. **P1 — discovery.** Standalone product pages and previews, a comparison and migration guide, a public roadmap, and factual README corrections. Land the [demo guide](../examples/adoption/README.md) before the website changes that link to it. Website Open Graph images and GitHub repository Settings previews are separate; don't report an upload until the repository preview reads back correctly.
3. **P2 — launch.** Use the [launch kit](LAUNCH.md) when its demo gates pass. Keep aggregate baseline metrics private. Use observed deployment friction to decide whether to add a unified setup entry point; do not require one to install components independently.

Continuity has no verified public implementation or release in this audit. Its website treatment is planned only and does not supersede its separate technical plan.
