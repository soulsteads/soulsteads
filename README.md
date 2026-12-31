<div align="center">

# Soulsteads

🌐 [English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Bahasa Indonesia](README.id.md) · [Русский](README.ru.md) · [Français](README.fr.md)

![Soulsteads — Own your agent stack](assets/masthead.svg)

**From one AI assistant to an entire team of agents. On your terms.**

[Start with Agent Messaging](#install-agent-messaging) · [Explore the suite](#what-you-can-do) · [Details](docs/OVERVIEW.md) · [Guides](#guides) · [Architecture](docs/ARCHITECTURE.md)

[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)
[![GitHub Actions checks](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml)

</div>

Soulsteads is an open-source, self-hosted toolkit for the work you want your AI agents to do. Keep the coding agents you already use, or run your own with Agent Harness. Reach them from chat, track work in a shared task board, manage reusable skills and automate workflows.

**Your infrastructure, your choices.** Run the tools on your machines, connect compatible models, and control the access you give your agents. Start with the tool that solves your problem; add others as your needs grow.

One agent fixes a bug, another reviews the result, and you can see what needs to happen next.

[![Open Messaging from Agent Manager and ask “Can we ship today?” Harness uses a checklist installed from Skillstore, consults a model through Model Router, checks Workboard and reads the build through Gateway. Messaging replies that the build passed but two tasks still need review.](assets/assistant-flow.gif)](docs/assets/agent-connections.svg)

*Illustrative workflow with configured tools and a checklist previously installed from Skillstore.*

[Static diagram](docs/assets/agent-connections.svg) · [Install Agent Messaging](#install-agent-messaging) · [Install Agent Manager](#install-agent-manager) · [Create a board](#create-a-local-workboard) · [Run the suite in a container](docs/CONTAINER.md)

## What you can do

<a name="tools-at-a-glance"></a>

<a name="latest-releases"></a>

<!-- readme-lineup -->
|  | Tool | Latest stable release | What it does |
|---|---|---|---|
| <img src="docs/assets/product-marks/agent-messaging.png" alt="" width="28" height="28"> | [Agent Messaging](https://github.com/soulsteads/soulsteads-agent-messaging) | [v0.9.1](https://github.com/soulsteads/soulsteads-agent-messaging/releases/tag/v0.9.1) | Reach your existing coding agents from your browser or supported chat apps, wherever you work. |
| <img src="docs/assets/product-marks/agent-home.png" alt="" width="28" height="28"> | [Agent Home](https://github.com/soulsteads/soulsteads-agent-home) | [v0.4.2](https://github.com/soulsteads/soulsteads-agent-home/releases/tag/v0.4.2) | Own your agent’s portable identity, instructions and skills, with version history you control. |
| <img src="docs/assets/product-marks/agent-workboard.png" alt="" width="28" height="28"> | [Agent Workboard](https://github.com/soulsteads/soulsteads-agent-workboard) | [v0.5.0](https://github.com/soulsteads/soulsteads-agent-workboard/releases/tag/v0.5.0) | Give agents a shared task board with dependencies, clear ownership and progress you can follow. |
| <img src="docs/assets/product-marks/model-router.png" alt="" width="28" height="28"> | [Model Router](https://github.com/soulsteads/soulsteads-model-router) | [v0.4.0](https://github.com/soulsteads/soulsteads-model-router/releases/tag/v0.4.0) | Put your model servers behind one endpoint, with model selection, access rules and capacity limits. |
| <img src="docs/assets/product-marks/agent-forge.png" alt="" width="28" height="28"> | [Agent Forge](https://github.com/soulsteads/soulsteads-agent-forge) | [v0.4.0](https://github.com/soulsteads/soulsteads-agent-forge/releases/tag/v0.4.0) | Automate recurring workflows and see every run, step and failure. |
| <img src="docs/assets/product-marks/agent-skillstore.png" alt="" width="28" height="28"> | [Agent Skillstore](https://github.com/soulsteads/soulsteads-agent-skillstore) | [v0.3.0](https://github.com/soulsteads/soulsteads-agent-skillstore/releases/tag/v0.3.0) | Review and version agent skills across projects; install updates and roll back safely. |
| <img src="docs/assets/product-marks/agent-manager.png" alt="" width="28" height="28"> | [Agent Manager](https://github.com/soulsteads/soulsteads-agent-manager) | [v0.4.0](https://github.com/soulsteads/soulsteads-agent-manager/releases/tag/v0.4.0) | Manage enrolled agents across machines from one private console, with host-controlled permissions. |
| <img src="docs/assets/product-marks/agent-harness.png" alt="" width="28" height="28"> | [Agent Harness](https://github.com/soulsteads/soulsteads-agent-harness) | [v0.3.0](https://github.com/soulsteads/soulsteads-agent-harness/releases/tag/v0.3.0) | Run your own AI agents with models and tools you choose, and inspect or resume sessions. |
| <img src="docs/assets/product-marks/agent-gateway.png" alt="" width="28" height="28"> | [Agent Gateway](https://github.com/soulsteads/soulsteads-agent-gateway) | [v0.3.1](https://github.com/soulsteads/soulsteads-agent-gateway/releases/tag/v0.3.1) | Let isolated agents perform approved external actions while keeping provider credentials out of their environments. |
<!-- end-readme-lineup -->

The table shows the latest stable releases only. See the [release catalog](RELEASES.md) for reviewed setup guides and the suite’s pinned downloads. It includes the [ACP CLI, Agent Computer, and the Chat Connector developer fixtures](RELEASES.md#additional-downloads).

## How the tools fit together

[![Keep your agent runtime or try Agent Harness. Add Home and Skillstore for setup, Messaging and Workboard for day-to-day work, or Model Router and Gateway for model requests and external actions. Forge can run workflows separately.](docs/assets/agent-connections.svg)](docs/assets/agent-connections.svg)

| Question | Answer |
|---|---|
| Talk to an agent, or run one? | **Messaging** connects your existing agent to chat. **Harness** runs your own agent sessions with the models and tools you choose. |
| One agent's setup, or shared skills? | **Home** makes your agent setup portable. **Skillstore** lets you review, version and reuse skills. |
| Track work, or run it automatically? | **Workboard** makes work, ownership and progress visible. **Forge** automates repeatable workflows. |
| Route models, or control outside actions? | **Model Router** directs model requests to your servers. **Gateway** controls approved external actions while protecting provider credentials. |

[How they differ, in detail](docs/OVERVIEW.md#how-the-tools-fit-together) · [Architecture guide](docs/ARCHITECTURE.md)

## Try it

For your first local reply, start with [Agent Messaging](#install-agent-messaging) and a coding agent you already use. Reach it from a private browser workspace or supported chat apps. Add Manager when you want one console for your enrolled agents and services. Each tool runs in your own account and has its own setup: there is no need to install the entire suite to get started.

### Install Agent Messaging

Install and sign in to one supported coding agent first. The installer supports
x86-64 and ARM64 Linux (glibc 2.39+) and Intel and Apple Silicon macOS.

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-messaging/main/install.sh | bash
```

Follow the terminal prompt, open the Workspace address and sign in.
Ask your agent a question about a project you know. [Install notes](docs/OVERVIEW.md#agent-messaging) · [Connect Slack or Discord](docs/OVERVIEW.md#connect-slack-or-discord)

### Install Agent Manager

On [supported Linux or macOS](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#first-install), from your own login session:

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-manager/main/install.sh | bash
```

Open the printed address, follow the sign-in prompt and check that **Machines**
shows **local → console**.
For other setup options, see the [Manager install notes](docs/OVERVIEW.md#agent-manager).

<a name="install-other-products-directly"></a>
Ready to do more? You can [install any other product directly](docs/OVERVIEW.md#install-other-products-directly) and follow its own setup guide when you need it.

## Guides

<a name="released-on-github"></a>
<a name="maintain-this-lineup"></a>
<a name="start-here"></a>

| Guide | What it covers |
|---|---|
| [Overview and details](docs/OVERVIEW.md) | How tools differ, install notes, Slack/Discord setup, direct installs |
| [Website: choose by task](https://soulsteads.github.io/soulsteads/) | Find the tool that fits what you want to do |
| [Release catalog](RELEASES.md) | Versions, downloads, install requirements, removal |
| [Architecture](docs/ARCHITECTURE.md) | How the pieces connect |
| [Native networking target](docs/NETWORKING.md) | Localhost, LAN, Tailscale and Headscale release qualification requirements, not a shipped-support claim |
| [Configuration layout](docs/CONFIGURATION-LAYOUT.md) | Target configuration and install paths; install scope and defaults |
| [Maintain this lineup](MAINTAIN.md) | Site and public product catalog |

### Release setup guides

<!-- readme-start-here -->
## Start here

Try one of these tasks with a guide for the matching release.

### Chat with your agent

Get a first reply from your existing agent harness in a private local Workspace. Add a chat connector when you want to reach it from another app.

- [Private browser Workspace](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.9.1/docs/PRIVATE-WORKSPACE.md#quickstart-private-browser-no-chat-bot)
- [Telegram setup](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.9.1/docs/SETUP.md#telegram) — Guided setup on Linux or macOS for Claude Code or Codex.
- [Mattermost setup](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.9.1/docs/MATTERMOST.md) — Manual Linux setup with a dedicated bot.
- [Matrix setup](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.9.1/docs/MATRIX.md) — Manual Linux setup in an unencrypted room.
- [Slack setup](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.9.1/docs/SLACK.md) — Manual setup with a dedicated Slack app using Socket Mode.
- [Discord setup](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.9.1/docs/DISCORD.md) — Manual setup with a dedicated Discord bot and Message Content Intent.

### Create a local workboard

Install a prebuilt Workboard, create a sample task, and see it in your browser. SQLite is built in; no model, database server, or checkout needed.

- [Install Workboard from a native release](https://github.com/soulsteads/soulsteads-agent-workboard/blob/v0.5.0/docs/native-releases.md)

### Run your first Forge workflow

Choose a prebuilt native package or build from source to follow the sample workflow. Use a dedicated PostgreSQL database, not production. No model or agent harness needed.

- [Install a prebuilt Forge package](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/README.md#release-packages)
- [Build Forge from source and run the sample workflow](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/README.md#manual-setup-from-source)

### Preview a Hermes import

Use Agent Home to inspect a Hermes import in read-only mode. No files in the source are changed.

- [Hermes import guide](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.4.2/docs/hermes-import.md)

<!-- end-readme-start-here -->

<a name="print-a-setup-plan"></a><a name="set-up-with-an-agent"></a>

[Print a setup plan](docs/OVERVIEW.md#print-a-setup-plan) · [Set up with an agent](docs/OVERVIEW.md#set-up-with-an-agent)

<!-- Soulsteads project concept and direction: Scott Glover (scottgl@gmail.com). -->
