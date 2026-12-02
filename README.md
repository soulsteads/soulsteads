<img src="docs/assets/soulsteads-logo.png" alt="Soulsteads logo" width="64" />

# Soulsteads

**Open-source tools for AI agents. Run them on your own machine or server.**

Keep the coding agent you already use. Talk to it from chat, keep its settings in your own files, or give several agents a shared task board.

<a name="released-on-github"></a>

Start with **[releases and setup guides](RELEASES.md)** for downloads, checksums, prerequisites, and the guide that matches each release.

Each product installs and runs independently: there is no required Soulsteads control plane, shared database, or all-in-one installation.

## Tools at a glance

<!-- readme-lineup -->
- **[Agent Home](https://github.com/soulsteads/soulsteads-agent-home)** — Keep your agent’s instructions, skills, and settings in files you control.
- **[Agent Messaging](https://github.com/soulsteads/soulsteads-agent-messaging)** — Talk to your existing coding agent from a supported chat app or your browser.
- **[Agent Workboard](https://github.com/soulsteads/soulsteads-agent-workboard)** — Give your agents one board to claim tasks and track progress.
- **[Model Router](https://github.com/soulsteads/soulsteads-model-router)** — Give compatible apps one address for the model servers you already run.
- **[Agent Forge](https://github.com/soulsteads/soulsteads-agent-forge)** — Schedule workflows and see what happened at each step.
- **[Agent Skillstore](https://github.com/soulsteads/soulsteads-agent-skillstore)** — Review, install, and roll back versions of agent skills.
- **[Agent Harness](https://github.com/soulsteads/soulsteads-agent-harness)** (source preview) — Connect a model, choose its tools, and resume sessions from a local log.
<!-- end-readme-lineup -->

## How the tools fit together

[![The agent can connect to Home, Messaging, Workboard, and Model Router. Forge runs workflows separately.](docs/assets/agent-connections.svg)](docs/assets/agent-connections.svg)

[Compact diagram](docs/assets/agent-connections-compact.svg) · [Lineup diagram](docs/assets/lineup-map.svg) · [Architecture and connection details](docs/ARCHITECTURE.md)

Messaging’s `acp.agentHome` sets a working directory, not an Agent Home import. Connections are optional; for a walkthrough of standalone setup, the setup planner, and connections you choose to configure, see the [getting-started guide](docs/GETTING_STARTED.md).

<!-- readme-start-here -->
## Start here

Try one of these tasks with a guide for the matching release.

### Create a local workboard

Track issues locally with SQLite. No model or database server needed.

- [Workboard quickstart](https://github.com/soulsteads/soulsteads-agent-workboard/blob/v0.3.0/README.md#quickstart)

### Chat with your agent

Keep your existing agent harness. Choose a Linux setup guide:

- [Telegram setup](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.4.0/docs/SETUP.md#telegram) — Guided setup on Linux for Claude Code or Codex.
- [Mattermost setup](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.4.0/docs/MATTERMOST.md) — Manual Linux setup with a dedicated bot.
- [Matrix setup](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.4.0/docs/MATRIX.md) — Manual Linux setup in an unencrypted room.

### Run your first Forge workflow

Run and schedule a sample workflow. Use a dedicated PostgreSQL database, not production. No model or agent harness needed.

- [Forge quickstart](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.2.0/README.md#quick-start)

### Preview a Hermes import

Use Agent Home to inspect a Hermes import in read-only mode. No files in the source are changed.

- [Hermes import guide](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.3.0/docs/hermes-import.md)

<!-- end-readme-start-here -->

<a name="install-a-tool"></a><a name="print-a-setup-plan"></a><a name="set-up-with-an-agent"></a>

## Continue with one tool

- [Detailed setup walkthrough](docs/GETTING_STARTED.md) — choose, plan, install, or connect a tool.
- [**soulsteads-setup**](.agents/skills/soulsteads-setup/SKILL.md) — select and prepare one public tool.
- [**soulsteads-connect**](.agents/skills/soulsteads-connect/SKILL.md) — connect tools that already work independently.

The tools do not share a database. Connecting them does not create an agent network. Keep credentials out of tracked files and review each tool’s access limits before connecting it to a network or chat account.

<a name="maintain-this-lineup"></a>

[Maintain this lineup](MAINTAIN.md)
