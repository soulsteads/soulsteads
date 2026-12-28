# Soulsteads community launch kit

**Soulsteads — Your agents. Your infrastructure. Your rules.**

Maintainer-only draft copy, not approved or posted. The demos below refer to the 2 December 2026 historical captures; rerun and accurately label the chosen release before an announcement that implies current behavior. Review current venue rules and [release catalog](../RELEASES.md) first. Drafts for a maintainer to review and post manually. Check each venue's current rules first. Do not copy the same post across communities or imply that early releases are production-qualified. Use the share cards for announcements and the original demo captures for evidence; don't use a share card as a screenshot.

## Release order and gates

1. **Messaging:** Record an allowlisted Telegram request and reply with a dedicated test bot and supported coding agent. Disclose the exact connector/backend pair. Show the safe setup, not the token. If capture is blocked, do not announce a live demo.
2. **Home:** Show the same identity across OpenCode and Codex launch previews. Say whether you tested actual native loading. Do not call it session migration.
3. **Workboard:** Show the disposable dashboard and the two-worker claim/review run. Distinguish scripted workers from model-backed agents.
4. **Model Router:** Show two concurrent requests using one alias. The fixture proves routing, not real-model performance. Report real inference separately if measured.
5. **Forge and Skillstore:** Show a due workflow run and a reviewed skill restored with the registry offline. Neither demo needs model credentials.
6. **Continuity:** Hold until the separate technical plan has verified capture, retrieval, auditing and reversal on a supported path. No replacement announcement based on a roadmap.

[Reproduction guide](../examples/adoption/README.md) · [Roadmap](../docs/ROADMAP.md) · [Maintainer guide](../MAINTAIN.md)

## Show HN

**Title:** Show HN: Soulsteads Agent Messaging – reach your coding agent from Telegram

I’m working on Soulsteads, a set of open-source tools for running agents on your own infrastructure. The first piece I’d like feedback on is a Rust bridge that connects Telegram to a coding agent you already run. You keep the harness and its permissions; the bridge handles chat. The pinned v0.7.0 guide covers the guided path on Linux or macOS with Claude Code or Codex, a dedicated bot and an allowed sender. Other combinations have separate setup and limits. [Try the tagged Telegram guide](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/TELEGRAM.md). I’d like to know where first-run setup gets in the way, and what you expect to happen if you disconnect halfway through a turn.

## Reddit: r/selfhosted

**Title:** One self-hosted component at a time: a chat bridge, a local issue board, and agent tooling

I’m working on [Soulsteads](https://soulsteads.github.io/soulsteads/). You don’t need an account or a whole stack to try it: Workboard keeps a local SQLite database, and the sample board needs no model or external database. To reach a coding agent from your phone instead, run the Messaging bridge on your Linux machine with a dedicated bot and an allowlisted sender. The harness keeps its own approvals. Where would you expect a self-hosted setup guide to explain backups and permissions better?

## Reddit: r/LocalLLaMA

**Title:** Capacity-aware routing for local inference servers, without changing client model aliases

I’m working on [Soulsteads Model Router](https://github.com/soulsteads/soulsteads-model-router). I want one local endpoint even when several model servers have different slot limits. Managed mode checks declared capabilities and available capacity before sending the request. This is a router, not an inference server. The historical reproducible demo uses two scripted OpenAI-compatible endpoints to check admission under concurrency; it’s not a benchmark. Which client and backend combinations would be most useful to qualify next, and what should we include besides a basic chat request?

## Reddit: r/rust

**Title:** A Rust issue board with expiring claims and independent review for concurrent workers

I’m working on [Soulsteads Workboard](https://github.com/soulsteads/soulsteads-agent-workboard). It uses SQLite for atomic claims, tracks revisions for edits, and records the worker’s submission separately from the reviewer’s decision. A historical Python example drives the real Rust CLI with two concurrent workers; the board does not execute those workers. I’d welcome feedback on the claim/heartbeat boundaries and whether the documentation makes crash recovery clear.

## Coding-agent communities

**Title:** Keep your coding harness; add chat access or portable identity

I’m testing two tools separately: [Messaging](https://github.com/soulsteads/soulsteads-agent-messaging) bridges chat to a supported coding harness, and [Home](https://github.com/soulsteads/soulsteads-agent-home) prepares native configuration from files you own. Switching Home’s default does not carry over approvals, provider login, or a native session. If you already use Codex, Claude Code, OpenCode or Pi, which part of moving a definition between projects is hardest to preserve? Please share versions and a synthetic example, not your actual config or credentials.

## MCP communities

**Title:** A stdio MCP interface for claiming and reviewing shared agent tasks

[Workboard](https://github.com/soulsteads/soulsteads-agent-workboard/blob/v0.5.0/README.md#connect-your-agents) exposes issue operations through stdio MCP. Workers use separate credentials and the same SQLite board. The dashboard and JSON CLI are independent of MCP, and the regular HTTP API is not an MCP transport. I’d welcome client compatibility reports for discovery, schema size, and structured result rendering. Please include the client version, transport, and a disposable reproduction.

## GitHub Discussions

*Use this draft if Discussions are enabled in the ecosystem repo. Otherwise use the product issue tracker for reproducible failures.*

**Title:** First-run feedback: which Soulsteads path did you try?

Pick one: chat bridge, portable Home, shared board, local inference, schedules, or skills. What did you want to do? Which release and OS did you try? Did the first documented check pass? If not, which step stopped you? If something was unclear, point to the exact guide. Keep tokens, usernames, chat IDs, private prompt contents, and full configs out of reports.

## LinkedIn

**Your agents. Your infrastructure. Your rules.** Soulsteads is an open-source lineup for teams that want to choose where their agents run, which harnesses they use, and what they delegate. Start with one tool. For example, Workboard lets two workers claim separate tasks and hand off checked results to a reviewer. The next step is not a platform migration; it’s a small trial with the tools you already use. [Explore the ecosystem](https://soulsteads.github.io/soulsteads/).

## X

Your agents. Your infrastructure. Your rules. Soulsteads is modular, self-hosted infrastructure for AI agents. Keep your harness. Start with a chat bridge, a shared task board, or portable identity in local Git. https://soulsteads.github.io/soulsteads/

## YouTube

**Title:** Soulsteads Workboard: two workers, one SQLite board, independent review

**Description:** A historical reproducible run of the real Soulsteads Workboard CLI (v0.3.0, 2 December 2026). Two scripted workers claim separate tasks, write small result files, and send them to a separate reviewer. This checks coordination, not model reasoning. [Source and setup](https://github.com/soulsteads/soulsteads-agent-workboard). No model account is required for the board.

**Recording outline:** 0:00 Show the real dashboard with disposable data. 0:12 Run the two-worker script. 0:30 Show the reviewer checking both files and Workboard reporting `done`. 0:45 Explain how a real MCP client connects and what Workboard does not do. Add captions or a transcript from the actual run.

## Awesome lists

Only submit when the project fits the current rules and the destination has an appropriate category. Review [awesome-selfhosted-data](https://github.com/awesome-selfhosted/awesome-selfhosted-data) for eligible self-hosted web tools and [awesome-mcp-servers](https://github.com/punkpeye/awesome-mcp-servers) for Workboard's stdio server. Do not list the whole ecosystem as a server.

> [Soulsteads Agent Workboard](https://github.com/soulsteads/soulsteads-agent-workboard) — Self-hosted SQLite task board with expiring claims, evidence submission, and separate review via a web interface, JSON CLI, HTTP API, or stdio MCP. Apache-2.0.

## Release announcement template

**{Product} {tag}: {one user-visible change}**

- **Try it:** {tagged setup guide and release assets with checksums}
- **What changed:** {behavior, affected interfaces, and what stays unchanged}
- **Proof:** {actual recording or reproducible command; versions and fixture limits}
- **Compatibility:** {tested platform and clients; untested or unsupported combinations}
- **Upgrade or roll back:** {data backup, compatibility and known caveats}
- **Feedback:** {issue tracker and the exact information that helps diagnose first-run problems}
