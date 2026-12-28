# Choosing between Soulsteads, Hermes Agent, OpenClaw, and LiteLLM

Soulsteads is a set of independently installable tools. [Hermes Agent](https://hermes-agent.nousresearch.com/docs/) and [OpenClaw](https://docs.openclaw.ai/start/why-openclaw/openclaw-and-hermes-agent) each offer an agent runtime and gateway with their own integrations and state. If one already meets your needs, keep it. Adopt the smallest Soulsteads component that solves a specific problem. The versioned guides below match the pinned stable [release catalog](../RELEASES.md); newer source or prereleases are not substituted for those releases.

## Hermes Agent and OpenClaw

- **Implemented:** Agent Home stores identity, instructions, curated memory, and portable skills in local files. It prepares native files for supported harnesses. The harness still owns session state, tool permissions, and provider sign-in. [Agent Home runtime matrix](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.4.0/docs/runtimes.md).
- **Partial compatibility:** Home can inspect a selected Hermes profile or OpenClaw workspace and copy supported files into a new private Home. It does not move live sessions or chat bindings, translate arbitrary tools or plugins, or grant equivalent permissions. Inspect omissions before deciding to migrate.
- **Released:** The native Soulsteads Harness v0.3.0 provides a local journal and explicitly granted tools, with native Linux and macOS packages. Some execution controls require Linux; it has its own [setup and limits](https://github.com/soulsteads/soulsteads-agent-harness/blob/v0.3.0/docs/START-HERE.md). It is not required for Home, Messaging, or the rest of the lineup.
- **Planned:** Agent Continuity is intended to keep accumulated experience and learning separate from execution. Searchable cross-harness history and Hermes session import are not public capabilities today. Retrieving context in a new session is not equivalent to resuming another harness's session.
- **Unsupported:** A drop-in Hermes or OpenClaw replacement is not established. Treat platform, provider auth, tools, schedules, and recovery as separate acceptance checks. [Rehearse a file import](MIGRATE.md#preview-a-hermes-or-openclaw-import).

## Standalone coding agents

If you work on one machine and prefer your current terminal or editor, you do not need Soulsteads. Keep Codex, Claude Code, OpenCode, or Pi for execution. Add Home for portable identity, [Messaging for a supported chat and harness combination](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SETUP.md), or Workboard for task claims and independent review. An adapter for one harness does not certify every chat platform, permission setting, or model. The same identity files do not guarantee identical agent behavior.

## LiteLLM and Soulsteads Model Router

[LiteLLM's proxy](https://docs.litellm.ai/docs/proxy/virtual_keys) supports a wide provider catalog and virtual keys. Its [routing strategies](https://docs.litellm.ai/docs/routing) include load-aware selection and configurable retries and fallbacks. If you rely on provider abstraction, spend controls, or specific fallback rules, start by checking whether you need to change anything.

Model Router focuses on existing local inference servers. In managed mode it checks declared capabilities and context, observes backend health and serving probes, and applies per-backend capacity limits shared by routes to the same physical capacity group within **one router process**. It offers alias-scoped access. It does not serve model weights or coordinate capacity with other router replicas, direct clients, or a separate gateway. An OpenAI-compatible endpoint is not a guarantee of matching streaming, tool calls, embeddings, or stateful Responses behavior. Keep the existing cloud/provider path where needed. Neither tool is a drop-in replacement for the other's policies or keys.

[Model Router compatibility](https://github.com/soulsteads/soulsteads-model-router/blob/v0.4.0/docs/COMPATIBILITY.md) · [Canary one local workload](MIGRATE.md#canary-a-local-inference-client) · [Release catalog](https://github.com/soulsteads/soulsteads/blob/main/RELEASES.md)
