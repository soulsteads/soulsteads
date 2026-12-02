![Soulsteads — Your agents. Your infrastructure. Your rules.](docs/assets/social.png)

# Soulsteads

**Your agents. Your infrastructure. Your rules.**

Soulsteads is modular, open-source infrastructure for AI agents you run yourself. Keep your current harness, store your agent’s identity and instructions in inspectable files, and use a compatible hosted provider or your own inference servers. Start with one component; nothing requires the whole lineup.

**[Explore the ecosystem](https://soulsteads.github.io/soulsteads/)** · [Get started](#start-here) · [Downloads and setup guides](RELEASES.md) · [Architecture](docs/ARCHITECTURE.md)

[![Website checks](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml/badge.svg)](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml) [![Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue)](LICENSE) [Website releases](https://github.com/soulsteads/soulsteads/releases)

Just exploring? [Create a local Workboard](#create-a-local-workboard) without a model or a database server.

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

<a name="released-on-github"></a>

**[See releases and setup guides](RELEASES.md)** for downloads, checksums, and prerequisites.

**[See Workboard in action](https://soulsteads.github.io/soulsteads/#demo)** — a capture of the real application with disposable demo data and reproduction steps.

**Planned, not released:** [Agent Continuity](https://soulsteads.github.io/soulsteads/products/agent-continuity.html) is intended to keep accumulated experience separate from the harness. It is not required by any released component.

## How the tools fit together

[![The agent can connect to Home, Messaging, Workboard, and Model Router. Forge runs workflows separately.](docs/assets/agent-connections.svg)](docs/assets/agent-connections.svg)

[Compact diagram](docs/assets/agent-connections-compact.svg) · [Lineup diagram](docs/assets/lineup-map.svg) · [Browse the website](https://soulsteads.github.io/soulsteads/)

For example, you can talk to a supported coding agent through **Messaging** while that agent uses **Workboard** to claim and update issues. Workboard tracks the work; the agent does it. The agent still owns its sessions and permissions, and neither tool requires the other.

**Home** prepares the agent’s configuration, and **Model Router** gives compatible clients one endpoint for model servers you already run. **Skillstore** can manage skills without Home. **Forge** runs workflows separately; its quickstart needs no agent or model.

Messaging’s `acp.agentHome` sets a working directory, not an Agent Home import. See the [connection guide](.agents/skills/soulsteads-connect/SKILL.md) for supported combinations.

## Install a tool

From a checkout of this repository, choose one product:

```bash
bash install.sh --list
bash install.sh --dry-run workboard
bash install.sh workboard
```

The script verifies the pinned release asset and installs the CLI for your user. It doesn't configure or start anything. See the [installer requirements and removal instructions](RELEASES.md#bash-installer), then follow the setup guide for your tool.

<!-- readme-start-here -->
## Start here

Try one of these tasks with a guide for the matching release.

<a name="create-a-local-workboard"></a>

### Coordinate multiple AI agents

Start with Workboard and your choice of worker harnesses. Create a local SQLite board before connecting workers; the board itself needs no model or database server.

- [Workboard quickstart](https://github.com/soulsteads/soulsteads-agent-workboard/blob/v0.3.0/README.md#quickstart)

**First check:** Create a ready issue, confirm one worker can claim it, then have a separate reviewer check the submitted evidence. Use separate worker identities. Workboard does not launch agents.

<a name="chat-with-your-agent"></a>

### Access a coding agent remotely

Use Agent Messaging with your existing agent harness. Start with a dedicated bot, one allowlisted sender, and an isolated workspace. Choose a Linux setup guide:

- [Telegram setup](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.4.0/docs/SETUP.md#telegram) — Guided setup on Linux for Claude Code or Codex.
- [Mattermost setup](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.4.0/docs/MATTERMOST.md) — Manual Linux setup with a dedicated bot.
- [Matrix setup](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.4.0/docs/MATRIX.md) — Manual Linux setup in an unencrypted room.

**First check:** Send a harmless prompt from the allowlisted account and confirm the reply. If it does not arrive, check connector logs and test the harness locally before widening access.

<a name="run-your-first-forge-workflow"></a>

### Automate recurring tasks

Run and schedule a sample workflow. Use a dedicated PostgreSQL database, not production. No model or agent harness needed.

- [Forge quickstart](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.2.0/README.md#quick-start)

**First check:** Verify a manual run first. Enable the example schedule and confirm a scheduled run in the run log. If no run appears, check the worker, schedule enablement, and time zone.

<a name="preview-a-hermes-import"></a>

### Migrate from Hermes or OpenClaw

Use Agent Home to inspect a Hermes import in read-only mode or preview an OpenClaw workspace import. Copy selected files into a separate Home only after review. This is not a full replacement or a live cutover.

- [Hermes import guide](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.3.0/docs/hermes-import.md)
- [OpenClaw import guide](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.3.0/docs/openclaw-import.md)

**First check:** Verify the new Home before launching anything. Keep the old runtime and data untouched; configure credentials, chats, schedules, and permissions separately.

### Build a personal AI assistant

Define the assistant’s instructions in Home and use a supported, separately configured harness. Add Messaging for chat only after it works locally.

- [Create and verify an Agent Home](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.3.0/README.md#get-started)
- [Harness adapters and limits](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.3.0/docs/runtimes.md)

**First check:** Run Home’s offline verification and preview the launch. Start a fresh session in your chosen harness and check that it loads your instructions. An offline pass does not prove that the harness read them.

### Run local inference infrastructure

Run your model server separately and use Model Router to give compatible clients one endpoint. Add another server only after the first route works.

- [Set up Model Router](https://github.com/soulsteads/soulsteads-model-router/blob/v0.3.0/docs/SETUP.md#prerequisites)
- [Check client compatibility](https://github.com/soulsteads/soulsteads-model-router/blob/v0.3.0/docs/COMPATIBILITY.md)

**First check:** Confirm the backend is healthy, check which aliases the client key can see, then send one small request. If it fails, verify the client key, model alias, and upstream URL without exposing the listener.

### Manage reusable agent skills

Use Skillstore to review and install a specific skill version in a temporary directory. Add Agent Home only if you want to import the reviewed skill into a tracked agent definition.

- [Try the Skillstore local quickstart](https://github.com/soulsteads/soulsteads-agent-skillstore/blob/v0.2.0/README.md#quickstart)

**First check:** Inspect the diff and installed files. Test rollback before relying on the package. Review tool instructions and scripts independently; a version is not a safety guarantee.

<!-- end-readme-start-here -->

## Print a setup plan

Use Node.js 24 or later to print a plan for one tool. No Node.js? Follow the [tagged setup guides](RELEASES.md).

```sh
git clone https://github.com/soulsteads/soulsteads.git
cd soulsteads
node scripts/setup.mjs
node scripts/setup.mjs agent-workboard
```

With no argument, the script lists the tools. With a tool name, it prints requirements, release downloads, and the matching guide. It works offline and does not install anything, write configuration, or start services. Verify the checksum before installing a download.

## Set up with an agent

| Skill | Use it to |
| --- | --- |
| [**soulsteads-setup**](.agents/skills/soulsteads-setup/SKILL.md) | Select one public tool, check the reviewed source and prerequisites, prepare it, and distinguish local checks from live success. |
| [**soulsteads-connect**](.agents/skills/soulsteads-connect/SKILL.md) | Connect tools that already work independently, using their documented interfaces and keeping each change reversible. |

Both skills live in `.agents/skills/`. In a Git checkout with symlinks enabled, `.claude` and `.codex` point to `.agents`, so the aliases use the same files. Review the skill first, then ask your agent to read it from the checkout or copy it to your agent’s documented skills location.

> Help me set up one Soulsteads tool. Read `.agents/skills/soulsteads-setup/SKILL.md` from `soulsteads/soulsteads` and ask which tool I want. Show me the plan before making changes. Keep credentials out of chat and Git. Ask before starting services or making live requests, and report what was actually verified.

The tools do not share a database. Connecting tools does not create an agent network. Home and Messaging do not sandbox an agent. Keep credentials out of tracked files, and review each tool’s access limits before connecting it to a network or chat account.

<a name="maintain-this-lineup"></a>

See [how to maintain the catalog and website](MAINTAIN.md). Report product bugs in the relevant repository; use this repository for website, catalog, and onboarding fixes. [Open an issue](https://github.com/soulsteads/soulsteads/issues/new).

*More agents. No BS.*
