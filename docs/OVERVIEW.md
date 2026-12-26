# Soulsteads overview

Start with the work you want to do. Each tool can be installed independently;
you do not need to install the whole lineup. The [README](../README.md) is the
short introduction; this page helps you choose your next step.

| Your goal | Where to start |
|---|---|
| See and organize the services on your machines | [Agent Manager](#agent-manager) |
| Talk to the coding agent you already use | [Agent Messaging](#agent-messaging) |
| Reach your agent from Slack or Discord | [Chat-app guides](#connect-slack-or-discord) |
| Install another component on its own | [Direct installs](#install-other-products-directly) |

The install notes below describe the published releases. A product's `main`
branch may contain additional features that its current installer does not yet ship.

## How the tools fit together

[![Keep your agent runtime or try Agent Harness. Add Home and Skillstore for setup, Messaging and Workboard for day-to-day work, or Model Router and Gateway for model requests and external actions. Forge can run workflows separately.](assets/agent-connections.svg)](assets/agent-connections.svg)

- **Talk to an agent or run one?** Messaging brings a supported agent you already run into chat. Harness runs sessions itself: it connects a model to selected tools and records the session so you can resume it.
- **Keep one agent's setup or share skills?** Home keeps an agent's instructions, skills and settings in files you control. Skillstore reviews and publishes specific skill versions so other agents can discover and install them.
- **Track work or run it automatically?** Workboard holds tasks, claims and progress. Forge executes the steps of a repeatable workflow and records the result of each run.
- **Route model requests or control outside actions?** Model Router forwards inference requests to configured model servers; it does not run those models. Gateway controls which external service operations an isolated agent can call, without giving the agent the service credentials.

For example, keep your existing coding agent and connect it to Messaging first. Add Workboard only when you need to coordinate tasks across agents, and Forge when there's a repeatable process worth automating.

When connecting Messaging to an agent, pointing it at an existing workspace sets the working directory, not an Agent Home import or a migration of chat history.

[Lineup diagram](assets/lineup-map.svg) · [Compact diagram](assets/agent-connections-compact.svg) · [Read the architecture guide](ARCHITECTURE.md)

## Install notes

### Agent Manager

Run the installer from your own login session on [supported Linux or macOS](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#first-install). It starts Manager as a user service.

1. Open the address printed by the installer and sign in using the key file it names.
2. Next, open **Machines** and look for **local** and its **console** resource.
3. The installed v0.2.0 release uses **Setup** to guide you through registering machines and components.

**What the installed v0.2.0 release can do:** Setup guides give you owner-run instructions, not a general product installer. **Setup → Install Skillstore** is the exception for a [prepared native build on an enrolled Linux machine](https://github.com/soulsteads/soulsteads-agent-manager/blob/v0.2.0/docs/operations.md#install-and-manage-skillstore). Install other products directly, then register their resources in Manager.

> [!NOTE]
> The Software tab in newer source builds is not part of the v0.2.0 release.

[Install Manager with Homebrew](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#homebrew-macos-and-linux) · [Connect another machine](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/operations.md#additional-machines)

### Agent Messaging

On supported [x86-64 Linux](https://github.com/soulsteads/soulsteads-agent-messaging#get-started), install and sign in to your coding agent first. The installer sets up a private browser workspace without a chat bot.

Open the address it prints, use the workspace key file it names, and send your agent a message. [Install Messaging with Homebrew](https://github.com/soulsteads/soulsteads-agent-messaging/blob/main/docs/install-and-deploy.md#homebrew-macos-and-linux) · [Connect a chat app](https://github.com/soulsteads/soulsteads-agent-messaging#get-started)

### Connect Slack or Discord

Use these step-by-step guides to create a dedicated bot, grant only the permissions it needs, configure Agent Messaging, and verify a first reply. No public webhook or source checkout is required.

- **[Slack setup guide](chat-apps/SLACK.md)** — Socket Mode, app and bot tokens, channel mentions, and optional DMs.
- **[Discord setup guide](chat-apps/DISCORD.md)** — Developer Portal, bot invite and permissions, Message Content Intent, and a first message.
- [Shared CLI installation and user-service setup](chat-apps/README.md) · [All supported chat apps](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SETUP.md#find-your-platform)

### Install other products directly

You don't need Manager or Messaging first. Open the product's README for its own install command and setup steps.

| Product | Install |
|---|---|
| Agent Home | [Get started](https://github.com/soulsteads/soulsteads-agent-home#get-started) |
| Agent Workboard | [Quickstart](https://github.com/soulsteads/soulsteads-agent-workboard#quickstart) |
| Agent Harness | [Install Harness](https://github.com/soulsteads/soulsteads-agent-harness#install-harness) |
| Model Router | [README](https://github.com/soulsteads/soulsteads-model-router) |
| Agent Forge | [README](https://github.com/soulsteads/soulsteads-agent-forge) |
| Agent Gateway | [README](https://github.com/soulsteads/soulsteads-agent-gateway) |
| Agent Skillstore | [Quickstart](https://github.com/soulsteads/soulsteads-agent-skillstore#quickstart) |
| Agent Computer | [Install the CLI](https://github.com/soulsteads/soulsteads-agent-computer#install-the-cli) |

Prefer one place to install multiple tools? Use the optional [shared Bash installer](../RELEASES.md#bash-installer) to choose from its supported packages. See the [release catalog](../RELEASES.md) for all downloads and platform requirements, or the [Homebrew guide](HOMEBREW.md).

## Guides

[![Soulsteads website filtered to the Operate task, showing Workboard, Forge, Model Router, and Harness](../assets/website-operate-desktop.webp)](https://soulsteads.github.io/soulsteads/#browser-capabilities)

Use **Choose by task** on the website to find the tool that fits what you want to do.

[![The Soulsteads website with tool shortcuts, release filters, and setup guides](../assets/website-desktop.png)](https://soulsteads.github.io/soulsteads/)

- [Follow a first-run walkthrough for Workboard or Forge](https://soulsteads.github.io/soulsteads/#start-here).
- [See release status, install requirements and removal instructions](../RELEASES.md).
- [Maintain this site and the public product catalog](../MAINTAIN.md).

## Print a setup plan

From a checkout of this repository, run `node scripts/setup.mjs agent-workboard` to print a setup plan. It doesn't install or start anything.

## Set up with an agent

Use the [setup skill](../.agents/skills/soulsteads-setup/SKILL.md) to choose and prepare one tool, or the [connection skill](../.agents/skills/soulsteads-connect/SKILL.md) to check how two tools can work together. Ask the agent to show its plan first, keep credentials out of chat and Git, and get approval before starting services or making live requests.
