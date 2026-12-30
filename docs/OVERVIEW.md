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

## Pick a starting point

- **Get feedback on a change without leaving chat.** Connect the coding agent you already use to [Agent Messaging](#agent-messaging). Ask it to check a failing test from a supported private chat or browser conversation, then read the result where you started. Keep your existing files and runtime; grant only the tools and workspace access the task needs.
- **Hand off work without losing the thread.** Use [Agent Workboard](https://github.com/soulsteads/soulsteads-agent-workboard/blob/v0.5.0/docs/demo.md) to give two agents separate tasks: one claims a fix and posts its test evidence, while another reviews that evidence and records the decision. The board keeps the handoff in one place; the agents execute work in their own tools, and Workboard does not independently verify the result.
- **Stop rerunning the same checklist by hand.** Use [Agent Forge](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/docs/flows.md) to run a weekly report on a schedule. If it fails, open that run to see the step and outcome instead of guessing whether the report ran. A workflow does not need a model or agent harness; use Forge's dedicated database and review uncertain external effects before retrying.

Each tool stands on its own. Connect independently working tools only when the connection saves you work. A documented example is not a claim of an automatically connected team or live provider qualification.

### Try one component without replacing your current setup

Keep your existing installation working until a separate trial succeeds. Choose
one change, use the [release catalog](../RELEASES.md) to match the deployed
version, and keep the original configuration available for rollback.

- **Bring your agent's portable setup.** Follow the released [Hermes import](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.4.2/docs/hermes-import.md) or [OpenClaw import](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.4.2/docs/openclaw-import.md) guide. Inspect an explicitly selected source before applying to a new private Home. Review selected files for secrets before they enter local Git history; live sessions, provider login, messaging bindings and schedules stay with the source. Verify the imported files, then test a fresh session with your separately configured harness. If the trial fails, stop it and keep using the original unchanged source.
- **Try one local inference client.** Follow the [Model Router migration checklist](https://github.com/soulsteads/soulsteads-model-router/blob/v0.4.0/docs/MIGRATION.md) on a separate permitted listener with one managed alias and a dedicated client key. Coordinate capacity across gateways. Verify a real completion, required request shapes and failure behavior; a successful configuration check or catalog response is not enough. If the trial fails, restore the client's original endpoint, private key reference and alias. Keep unrelated clients on their existing routes.

Neither trial automatically moves a running service or grants equivalent tool permissions. Follow the individual release guide for commands, supported platforms and limitations.

### Developer integrations and workspaces

- [Agent Computer v0.3.0](https://github.com/soulsteads/soulsteads-agent-computer/blob/v0.3.0/README.md) is an early Linux developer preview for persistent rootless workspaces. It publishes Linux and macOS CLI packages; running a workspace requires Linux with a supported rootless Podman or Docker engine. This release is stable for its verified CLI/package scope. Actual Linux guest persistence and same-workspace browser takeover are not qualified end to end; Docker/KVM and microVM viewer capabilities remain previews. macOS packages provide the CLI, not a local guest engine. Public internet browsing and complete desktop access are not established by this release.
- [Soulsteads ACP v0.2.1](https://github.com/soulsteads/soulsteads-acp/blob/v0.2.1/README.md#use-it-from-rust) gives Rust applications a client for an existing coding agent over the Agent Client Protocol. The separate released network CLI requires configured transport and credentials; it is not an agent runtime.
- [Chat Connector v0.2.0](https://github.com/soulsteads/soulsteads-chat-connector/blob/v0.2.0/docs/RELEASES.md#use-the-standalone-source-sdk) offers a Rust library for chat providers via its standalone source SDK archive. The native packages contain loopback developer fixtures with synthetic data, not a hosted bot. Your application retains hosting, admission and action permissions.

See the [additional downloads](../RELEASES.md#additional-downloads) for supported artifacts and release-matched setup.

## Install notes

### Agent Manager

Run the installer from your own login session on [supported Linux or macOS](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#first-install). It starts Manager as a user service.
For a foreground trial, use the installer's [prepare mode](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#if-the-service-installer-cannot-start) and run the printed startup command.

1. Open the address or private setup launcher printed by the installer and follow the sign-in instructions.
2. Next, open **Machines** and look for **local** and its **console** resource.
3. The installed v0.4.0 release uses **Setup** to guide you through registering machines and components.

**What the installed v0.4.0 release can do:** Setup guides give you owner-run instructions, not a general product installer. **Software** lists the reviewed release snapshot and registered resources. Supported native Linux installs and service controls require explicit host staging, enrollment and owner review; they do not automatically track newer releases. See the [released managed software guide](https://github.com/soulsteads/soulsteads-agent-manager/blob/v0.4.0/docs/managed-software.md). Install other products directly, then register their resources in Manager.

[Install Manager with Homebrew](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#homebrew-macos-and-linux) · [Connect another machine](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/operations.md#additional-machines)

### Agent Messaging

Install and sign in to one coding agent first, then set up a local browser
Workspace on x86-64 or ARM64 Linux (glibc 2.39+) or Intel or Apple Silicon macOS.
Use the [private Workspace installer](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.9.1/docs/install-and-deploy.md#private-workspace-installer-linux-and-macos).

Open the address or private setup launcher it prints and follow the owner sign-in or enrollment instructions. On macOS, if the installer prints an enrollment code or setup file, complete that step manually. After saving backend settings that require a restart, restart the existing Workspace as directed before asking for a first reply. [Install Messaging with Homebrew](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.9.1/docs/install-and-deploy.md#homebrew-macos-and-linux) · [Connect a chat app](https://github.com/soulsteads/soulsteads-agent-messaging#get-started)

Once your local chat works, add Manager if you want to register the agent or
open the existing Workspace from a console. Messaging keeps its own Workspace
state and login. [Register a Workspace in Manager](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/operations.md#connect-native-applications)

### Connect Slack or Discord

Use these step-by-step guides to create a dedicated bot, grant only the permissions it needs, configure Agent Messaging, and verify a first reply. No public webhook or source checkout is required.

- **[Slack setup guide](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.9.1/docs/SLACK.md)** — Socket Mode, app and bot tokens, channel mentions, and optional DMs.
- **[Discord setup guide](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.9.1/docs/DISCORD.md)** — Developer Portal, bot invite and permissions, Message Content Intent, and a first message.
- [Historical v0.7.0 walkthroughs](chat-apps/README.md) · [All supported chat apps](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.9.1/docs/SETUP.md#find-your-platform)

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

If you want to compare requirements before installing, use this optional offline
planner. It uses Node.js 24 and a local checkout of the catalog. You do not
need either to install a released product: follow its own
[release-matched guide](../RELEASES.md) instead.

From the root of your Soulsteads catalog checkout, run:

```sh
node scripts/setup.mjs
node scripts/setup.mjs agent-workboard
```

The first command lists available tools; the second prints the requirements,
release downloads, reviewed commit and matching setup guide for Workboard.
Substitute another product slug from the list to plan a different tool. Both
commands read the local catalog; they do not contact a provider, install
software, change configuration or start a service. Verify the actual selected
release asset against its checksum before installation.

## Set up with an agent

Use the [setup skill](../.agents/skills/soulsteads-setup/SKILL.md) to choose
and prepare one tool, or the
[connection skill](../.agents/skills/soulsteads-connect/SKILL.md) to check how
two tools can work together. Review the skill before asking an agent to use it.
Both live in `.agents/skills/`; in a Git checkout with symlink support,
`.claude` and `.codex` point to that same `.agents` directory. Alternatively,
copy the reviewed skill to your agent's documented skills location. Copying
does not automatically register it with every runtime.

Try asking your agent:

> Help me plan setup for one Soulsteads tool. Read
> `.agents/skills/soulsteads-setup/SKILL.md` from the Soulsteads catalog and ask
> which tool I want. Show me the plan before making changes. Keep credentials
> out of chat and Git. Ask before starting services or making live requests,
> and report what was actually verified.

Once each tool works independently, use the connection skill for the optional
integration you want. A documented connection is not proof that every version
or combination works together.
