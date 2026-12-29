<div align="center">

# Soulsteads

🌐 [English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Bahasa Indonesia](README.id.md) · [Русский](README.ru.md) · [Français](README.fr.md)

![Soulsteads — Pick the tools you need.](assets/masthead.svg)

**Give your team of AI agents a place to work.**

[Choose a tool](#what-you-can-do) · [Get started](#try-it) · [Details](docs/OVERVIEW.md) · [Guides](#guides) · [Architecture](docs/ARCHITECTURE.md)

[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)
[![GitHub Actions checks](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml)

</div>

One agent fixes a bug. Another checks the result. You see who owns the next step and where to pick up tomorrow. Soulsteads is open-source, self-hosted infrastructure for shared work. Keep the agents you already use, or run your own with Agent Harness. Start with one tool and add others when you need them.

**Start here. Pick one:**

| If you want… | Start with |
|---|---|
| One private web console to see where agents run and manage machines and services | [Install Agent Manager](#install-agent-manager) |
| The whole suite in a single container on a trusted Linux machine | [Build and start the suite](docs/CONTAINER.md) |
| To talk to a coding agent you already have, from your browser or chat app | [Install Agent Messaging](#install-agent-messaging) |
| A shared task board without a model account or separate database | [Try a local Workboard](#create-a-local-workboard) |
| A specific tool you already chose | [Install it directly](docs/OVERVIEW.md#install-other-products-directly) |

https://github.com/user-attachments/assets/e30302ce-2081-4378-b44b-42ccc40e52e7

## What you can do

<a name="tools-at-a-glance"></a>

<!-- readme-lineup -->
|  | Tool | What it does |
|---|---|---|
| <img src="docs/assets/product-marks/agent-home.png" alt="" width="28" height="28"> | [Agent Home](https://github.com/soulsteads/soulsteads-agent-home) | Keep your agent’s instructions, skills, and settings in files you control. |
| <img src="docs/assets/product-marks/agent-messaging.png" alt="" width="28" height="28"> | [Agent Messaging](https://github.com/soulsteads/soulsteads-agent-messaging) | Talk to your existing coding agent from a supported chat app or your browser. |
| <img src="docs/assets/product-marks/agent-workboard.png" alt="" width="28" height="28"> | [Agent Workboard](https://github.com/soulsteads/soulsteads-agent-workboard) | Give your agents one board to claim tasks and track progress. |
| <img src="docs/assets/product-marks/model-router.png" alt="" width="28" height="28"> | [Model Router](https://github.com/soulsteads/soulsteads-model-router) | Give compatible apps one address for the model servers you already run. |
| <img src="docs/assets/product-marks/agent-forge.png" alt="" width="28" height="28"> | [Agent Forge](https://github.com/soulsteads/soulsteads-agent-forge) | Schedule workflows and see what happened at each step. |
| <img src="docs/assets/product-marks/agent-skillstore.png" alt="" width="28" height="28"> | [Agent Skillstore](https://github.com/soulsteads/soulsteads-agent-skillstore) | Review, install, and roll back versions of agent skills. |
| <img src="docs/assets/product-marks/agent-manager.png" alt="" width="28" height="28"> | [Agent Manager](https://github.com/soulsteads/soulsteads-agent-manager) | See where your agents run and manage enrolled profiles from a private console. |
| <img src="docs/assets/product-marks/agent-harness.png" alt="" width="28" height="28"> | [Agent Harness](https://github.com/soulsteads/soulsteads-agent-harness) | Connect a model, choose its tools, and resume sessions from a local log. |
| <img src="docs/assets/product-marks/agent-gateway.png" alt="" width="28" height="28"> | [Agent Gateway](https://github.com/soulsteads/soulsteads-agent-gateway) | Let isolated agents use approved external operations without holding provider credentials. |
<!-- end-readme-lineup -->

See the [release catalog](RELEASES.md) for current versions, platforms, and matching guides. It includes the [ACP CLI, Agent Computer, and the Chat Connector developer fixtures](RELEASES.md#additional-downloads).

## How the tools fit together

[![Keep your agent runtime or try Agent Harness. Add Home and Skillstore for setup, Messaging and Workboard for day-to-day work, or Model Router and Gateway for model requests and external actions. Forge can run workflows separately.](docs/assets/agent-connections.svg)](docs/assets/agent-connections.svg)

| Question | Answer |
|---|---|
| Talk to an agent, or run one? | **Messaging** brings your agent into chat. **Harness** runs sessions itself. |
| One agent's setup, or shared skills? | **Home** keeps setup in files you control. **Skillstore** reviews and publishes skill versions. |
| Track work, or run it automatically? | **Workboard** holds tasks and progress. **Forge** executes repeatable workflows. |
| Route models, or control outside actions? | **Model Router** forwards inference requests. **Gateway** controls external service operations. |

[How they differ, in detail](docs/OVERVIEW.md#how-the-tools-fit-together) · [Architecture guide](docs/ARCHITECTURE.md)

## Try it

For a single-container installation, follow [Run the suite on Linux](docs/CONTAINER.md).
It includes the native Harness, an authenticated Messaging Workspace, Manager
and the other services. You can connect a local model during setup or add it
later in Router.

For a first local reply, start with [Agent Messaging](#install-agent-messaging)
and one coding agent you already use. Add Manager when you want to see your
registered agents and services in one console. Each tool runs in your own
account and has its own setup.

**Linux compatibility**

- **Tested (x86-64):** The suite's CLI-only selector installed Manager and Home on Debian 13, and Manager plus ACP and Chat Connector developer tools on Arch Linux. Individual Router, Gateway, Forge and Computer installers also passed on Fedora 45.
- **Service requirements:** Manager needs a running systemd user session for its full setup. Messaging's preparation-only installation was tested separately, without starting a service.
- **Other distributions:** Omarchy is expected to work where product requirements are met, but its desktop has not been tested directly. Check the [release catalog](RELEASES.md) and each product's guide.

### Install Agent Manager

On [supported Linux or macOS](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#first-install), from your own login session:

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-manager/main/install.sh | bash
```

Open the printed local address and sign in with the key file it names. In the
installed v0.2.0 release, open **Machines** and confirm **local → console**.
For other setup options, see the [Manager install notes](docs/OVERVIEW.md#agent-manager).

### Install Agent Messaging

Install and sign in to one supported coding agent first. The installer supports
x86-64 and ARM64 Linux (glibc 2.39+) and Intel and Apple Silicon macOS.

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-messaging/main/install.sh | bash
```

Linux uses a systemd user service by default. macOS runs in this terminal. To
run in the terminal on Linux, use `bash -s -- --foreground` after the pipe.
Open the printed address, sign in with the Workspace key, and send your agent
a message. [Install notes](docs/OVERVIEW.md#agent-messaging) · [Connect Slack or Discord](docs/OVERVIEW.md#connect-slack-or-discord)

<a name="install-other-products-directly"></a>
To add a component, [install any other product directly](docs/OVERVIEW.md#install-other-products-directly)
and follow its own setup guide.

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

### Create a local workboard

Install a prebuilt Workboard, create a sample task, and see it in your browser. SQLite is built in; no model, database server, or checkout needed.

- [Install Workboard from a native release](https://github.com/soulsteads/soulsteads-agent-workboard/blob/v0.5.0/docs/native-releases.md)

### Chat with your agent

Get a first reply from your existing agent harness in a private local Workspace. Add a chat connector when you want to reach it from another app.

- [Private browser Workspace](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/PRIVATE-WORKSPACE.md#quickstart-private-browser-no-chat-bot)
- [Telegram setup](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SETUP.md#telegram) — Guided setup on Linux or macOS for Claude Code or Codex.
- [Mattermost setup](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATTERMOST.md) — Manual Linux setup with a dedicated bot.
- [Matrix setup](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MATRIX.md) — Manual Linux setup in an unencrypted room.
- [Slack setup](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SLACK.md) — Manual setup with a dedicated Slack app using Socket Mode.
- [Discord setup](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/DISCORD.md) — Manual setup with a dedicated Discord bot and Message Content Intent.

### Run your first Forge workflow

Choose a prebuilt native package or build from source to follow the sample workflow. Use a dedicated PostgreSQL database, not production. No model or agent harness needed.

- [Install a prebuilt Forge package](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/README.md#release-packages)
- [Build Forge from source and run the sample workflow](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/README.md#manual-setup-from-source)

### Preview a Hermes import

Use Agent Home to inspect a Hermes import in read-only mode. No files in the source are changed.

- [Hermes import guide](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.4.0/docs/hermes-import.md)

<!-- end-readme-start-here -->

<a name="print-a-setup-plan"></a><a name="set-up-with-an-agent"></a>

[Print a setup plan](docs/OVERVIEW.md#print-a-setup-plan) · [Set up with an agent](docs/OVERVIEW.md#set-up-with-an-agent)

## Latest releases

<!-- readme-releases -->
|  | Product | Version |
|---|---|---|
| <img src="docs/assets/product-marks/agent-home.png" alt="" width="28" height="28"> | [Agent Home](RELEASES.md#agent-home) | v0.4.0 |
| <img src="docs/assets/product-marks/agent-messaging.png" alt="" width="28" height="28"> | [Agent Messaging](RELEASES.md#agent-messaging) | v0.7.0 |
| <img src="docs/assets/product-marks/agent-workboard.png" alt="" width="28" height="28"> | [Agent Workboard](RELEASES.md#agent-workboard) | v0.5.0 |
| <img src="docs/assets/product-marks/model-router.png" alt="" width="28" height="28"> | [Model Router](RELEASES.md#model-router) | v0.4.0 |
| <img src="docs/assets/product-marks/agent-forge.png" alt="" width="28" height="28"> | [Agent Forge](RELEASES.md#agent-forge) | v0.4.0 |
| <img src="docs/assets/product-marks/agent-skillstore.png" alt="" width="28" height="28"> | [Agent Skillstore](RELEASES.md#agent-skillstore) | v0.3.0 |
| <img src="docs/assets/product-marks/agent-manager.png" alt="" width="28" height="28"> | [Agent Manager](RELEASES.md#agent-manager) | v0.2.0 |
| <img src="docs/assets/product-marks/agent-harness.png" alt="" width="28" height="28"> | [Agent Harness](RELEASES.md#agent-harness) | v0.3.0 |
| <img src="docs/assets/product-marks/agent-gateway.png" alt="" width="28" height="28"> | [Agent Gateway](RELEASES.md#agent-gateway) | v0.2.0 |

See the [release catalog](RELEASES.md) for downloads, checksums, and matching setup guides.
<!-- end-readme-releases -->

<!-- Soulsteads project concept and direction: Scott Glover (scottgl@gmail.com). -->
