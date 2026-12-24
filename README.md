# Soulsteads

![Soulsteads — Pick the tools you need.](assets/masthead.svg)

**[Choose a tool](#what-you-can-do) · [How the tools differ](#how-the-tools-fit-together) · [Get started](#try-it) · [Guides](#guides) · [Architecture](docs/ARCHITECTURE.md)**

[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)
[![GitHub Actions checks](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/soulsteads/soulsteads/actions/workflows/check.yml)

**Give your agents a place to work without replacing the tools you already use.** Pick an open-source tool for the job in front of you: talk to an agent from chat, track shared work, or control which outside services an agent can use. Start with one tool and add others when you need them.

**Start here. Pick one:**

- **[Install Agent Manager](#install-agent-manager)** if you want one private web console to see where agents run and manage your machines and services. You can start with just this machine and enroll agents later.
- **[Install Agent Messaging](#install-agent-messaging)** if you already have a coding agent and want to talk to it from your browser or chat app. You don't need Manager.

[Already know which tool you want? Install it directly.](#install-other-products-directly)

https://github.com/user-attachments/assets/e30302ce-2081-4378-b44b-42ccc40e52e7

## What you can do

<a name="tools-at-a-glance"></a>

<!-- readme-lineup -->
- **[Agent Home](https://github.com/soulsteads/soulsteads-agent-home)** — Keep your agent’s instructions, skills, and settings in files you control.
- **[Agent Messaging](https://github.com/soulsteads/soulsteads-agent-messaging)** — Talk to your existing coding agent from a supported chat app or your browser.
- **[Agent Workboard](https://github.com/soulsteads/soulsteads-agent-workboard)** — Give your agents one board to claim tasks and track progress.
- **[Model Router](https://github.com/soulsteads/soulsteads-model-router)** — Give compatible apps one address for the model servers you already run.
- **[Agent Forge](https://github.com/soulsteads/soulsteads-agent-forge)** — Schedule workflows and see what happened at each step.
- **[Agent Skillstore](https://github.com/soulsteads/soulsteads-agent-skillstore)** — Review, install, and roll back versions of agent skills.
- **[Agent Manager](https://github.com/soulsteads/soulsteads-agent-manager)** — See where your agents run and manage enrolled profiles from a private console.
- **[Agent Harness](https://github.com/soulsteads/soulsteads-agent-harness)** — Connect a model, choose its tools, and resume sessions from a local log.
- **[Agent Gateway](https://github.com/soulsteads/soulsteads-agent-gateway)** — Let isolated agents use approved external operations without holding provider credentials.
<!-- end-readme-lineup -->

See the [release catalog](RELEASES.md) for current versions, platforms, and matching guides. It includes the [ACP CLI, Agent Computer, and the Chat Connector developer fixtures](RELEASES.md#additional-downloads).

- **[Agent Computer](https://github.com/soulsteads/soulsteads-agent-computer)** (developer preview) — Give an agent a workspace that keeps its files between runs, with a local browser handoff preview.

**Building your own app?** Use [Soulsteads ACP](https://github.com/soulsteads/soulsteads-acp) to drive an existing coding agent from Rust, or [Chat Connector](https://github.com/soulsteads/soulsteads-chat-connector) to handle messages across chat providers through one Rust API.

## Pick a starting point

**Get feedback on a change without leaving chat.** Connect the coding agent you already use to Agent Messaging. Ask it to check a failing test from Telegram or the browser, then read the result where you started. You don't need to move your files or switch agent runtimes.

**Hand off work without losing the thread.** Give two agents separate tasks in Agent Workboard. One can claim a fix and attach its test results; another can pick up the review and record what still needs attention. The board keeps the handoff in one place. Your agents still do the work in their own tools.

**Stop rerunning the same checklist by hand.** Use Agent Forge to run a weekly report on a schedule. If a step fails, open that run and see which step failed instead of guessing whether the report ran at all. A workflow doesn't have to use an AI model.

Each tool stands on its own. Connect them only when it saves you work, keep them on separate machines if you like, and leave out anything you don't need.

## How the tools fit together

[![Keep your agent runtime or try Agent Harness. Add Home and Skillstore for setup, Messaging and Workboard for day-to-day work, or Model Router and Gateway for model requests and external actions. Forge can run workflows separately.](docs/assets/agent-connections.svg)](docs/assets/agent-connections.svg)

- **Talk to an agent or run one?** Messaging brings a supported agent you already run into chat. Harness runs sessions itself: it connects a model to selected tools and records the session so you can resume it.
- **Keep one agent's setup or share skills?** Home keeps an agent's instructions, skills and settings in files you control. Skillstore reviews and publishes specific skill versions so other agents can discover and install them.
- **Track work or run it automatically?** Workboard holds tasks, claims and progress. Forge executes the steps of a repeatable workflow and records the result of each run.
- **Route model requests or control outside actions?** Model Router forwards inference requests to configured model servers; it does not run those models. Gateway controls which external service operations an isolated agent can call, without giving the agent the service credentials.

When connecting Messaging to an agent, pointing it at an existing workspace sets the working directory, not an Agent Home import or a migration of chat history.

[Lineup diagram](docs/assets/lineup-map.svg) · [Compact diagram](docs/assets/agent-connections-compact.svg) · [Read the architecture guide](docs/ARCHITECTURE.md)

## Latest releases

<!-- readme-releases -->
[Agent Home v0.4.0](RELEASES.md#agent-home) · [Agent Messaging v0.7.0](RELEASES.md#agent-messaging) · [Agent Workboard v0.5.0](RELEASES.md#agent-workboard) · [Model Router v0.4.0](RELEASES.md#model-router) · [Agent Forge v0.4.0](RELEASES.md#agent-forge) · [Agent Skillstore v0.3.0](RELEASES.md#agent-skillstore) · [Agent Manager v0.2.0](RELEASES.md#agent-manager) · [Agent Harness v0.2.0](RELEASES.md#agent-harness) · [Agent Gateway v0.2.0](RELEASES.md#agent-gateway)

See the [release catalog](RELEASES.md) for downloads, checksums, and matching setup guides.
<!-- end-readme-releases -->

## Try it

### Install Agent Manager

**Bash:** Run this from your own login session on [supported Linux or macOS](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#first-install). It starts Manager as a user service.

```bash
(set -o pipefail; curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-manager/main/install.sh | bash)
```

Open the address it prints, sign in with the key file it names, then open **Machines** and look for **local** and its **console** resource. The installed v0.2.0 release uses **Setup** to guide you through registering machines and components. These guides give you owner-run instructions, not a general product installer. **Setup → Install Skillstore** is the exception for a [prepared native build on an enrolled Linux machine](https://github.com/soulsteads/soulsteads-agent-manager/blob/v0.2.0/docs/operations.md#install-and-manage-skillstore). Install other products directly below, then register their resources in Manager. The Software tab in newer source builds is not part of the v0.2.0 release.

[Install Manager with Homebrew](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#homebrew-macos-and-linux) · [Connect another machine](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/operations.md#additional-machines)

### Install Agent Messaging

**Bash:** On supported [x86-64 Linux](https://github.com/soulsteads/soulsteads-agent-messaging#get-started), install and sign in to your coding agent first. The installer sets up a private browser workspace without a chat bot.

```bash
(set -o pipefail; curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-messaging/main/install.sh | bash)
```

Open the address it prints, use the workspace key file it names, and send your agent a message. [Install Messaging with Homebrew](https://github.com/soulsteads/soulsteads-agent-messaging/blob/main/docs/install-and-deploy.md#homebrew-macos-and-linux) · [Connect a chat app](https://github.com/soulsteads/soulsteads-agent-messaging#get-started)

### Connect Slack or Discord

Use these step-by-step guides to create a dedicated bot, grant only the permissions it needs, configure Agent Messaging, and verify a first reply. No public webhook or source checkout is required.

- **[Slack setup guide](docs/chat-apps/SLACK.md)** — Socket Mode, app and bot tokens, channel mentions, and optional DMs.
- **[Discord setup guide](docs/chat-apps/DISCORD.md)** — Developer Portal, bot invite and permissions, Message Content Intent, and a first message.
- [Shared CLI installation and user-service setup](docs/chat-apps/README.md) · [All supported chat apps](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SETUP.md#find-your-platform)

### Install other products directly

You don't need Manager or Messaging first. Open the product's README for its own install command and setup steps.

- [Agent Home](https://github.com/soulsteads/soulsteads-agent-home#get-started) · [Agent Workboard](https://github.com/soulsteads/soulsteads-agent-workboard#quickstart) · [Agent Harness](https://github.com/soulsteads/soulsteads-agent-harness#install-harness)
- [Model Router](https://github.com/soulsteads/soulsteads-model-router) · [Agent Forge](https://github.com/soulsteads/soulsteads-agent-forge) · [Agent Gateway](https://github.com/soulsteads/soulsteads-agent-gateway)
- [Agent Skillstore](https://github.com/soulsteads/soulsteads-agent-skillstore#quickstart) · [Agent Computer](https://github.com/soulsteads/soulsteads-agent-computer#install-the-cli)

Prefer one place to install multiple tools? Use the optional [shared Bash installer](RELEASES.md#bash-installer) to choose from its supported packages. See the [release catalog](RELEASES.md) for all downloads and platform requirements, or the [Homebrew guide](docs/HOMEBREW.md).

## Guides

[![Soulsteads website filtered to the Operate task, showing Workboard, Forge, Model Router, and Harness](assets/website-operate-desktop.webp)](https://soulsteads.github.io/soulsteads/#browser-capabilities)

Use **Choose by task** on the website to find the tool that fits what you want to do.

[![The Soulsteads website with tool shortcuts, release filters, and setup guides](assets/website-desktop.png)](https://soulsteads.github.io/soulsteads/)

<a name="released-on-github"></a>
<a name="maintain-this-lineup"></a>
- [Follow a first-run walkthrough for Workboard or Forge](https://soulsteads.github.io/soulsteads/#start-here).
- [See release status, install requirements and removal instructions](RELEASES.md).
- [Maintain this site and the public product catalog](MAINTAIN.md).

<a name="start-here"></a>

### Release setup guides

<!-- readme-start-here -->
## Start here

Try one of these tasks with a guide for the matching release.

### Create a local workboard

Install a prebuilt Workboard, create a sample task, and see it in your browser. SQLite is built in; no model, database server, or checkout needed.

- [Install Workboard from a native release](https://github.com/soulsteads/soulsteads-agent-workboard/blob/v0.5.0/docs/native-releases.md)

### Chat with your agent

Keep your existing agent harness. Choose a setup guide:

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

### Print a setup plan

From a checkout of this repository, run `node scripts/setup.mjs agent-workboard` to print a setup plan. It doesn't install or start anything.

### Set up with an agent

Use the [setup skill](.agents/skills/soulsteads-setup/SKILL.md) to choose and prepare one tool, or the [connection skill](.agents/skills/soulsteads-connect/SKILL.md) to check how two tools can work together. Ask the agent to show its plan first, keep credentials out of chat and Git, and get approval before starting services or making live requests.
