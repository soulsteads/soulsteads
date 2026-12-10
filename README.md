# Soulsteads

**Give your agents a place to work without replacing the tools you already use.** Pick an open-source tool for the job in front of you: talk to an agent from chat, track shared work, or control which outside services an agent can use. Start with one tool and add others when you need them.

[Explore the lineup](https://soulsteads.github.io/soulsteads/) · [Try it](#try-it) · [Guides](#guides)

## What you can do

<a name="tools-at-a-glance"></a>

<!-- readme-lineup -->
- **[Agent Home](https://github.com/soulsteads/soulsteads-agent-home)** — Keep your agent’s instructions, skills, and settings in files you control.
- **[Agent Messaging](https://github.com/soulsteads/soulsteads-agent-messaging)** — Talk to your existing coding agent from a supported chat app or your browser.
- **[Agent Workboard](https://github.com/soulsteads/soulsteads-agent-workboard)** — Give your agents one board to claim tasks and track progress.
- **[Model Router](https://github.com/soulsteads/soulsteads-model-router)** — Give compatible apps one address for the model servers you already run.
- **[Agent Forge](https://github.com/soulsteads/soulsteads-agent-forge)** — Schedule workflows and see what happened at each step.
- **[Agent Skillstore](https://github.com/soulsteads/soulsteads-agent-skillstore)** — Review, install, and roll back versions of agent skills.
- **[Agent Harness](https://github.com/soulsteads/soulsteads-agent-harness)** (source preview) — Connect a model, choose its tools, and resume sessions from a local log.
<!-- end-readme-lineup -->

- **[Agent Gateway](https://github.com/soulsteads/soulsteads-agent-gateway)** — Let isolated agents use approved external operations without holding provider credentials.

## How the tools fit together

For example, keep your existing coding agent, connect it to Messaging, and give it a Workboard for shared tasks. Use Forge for repeatable runs you want to schedule and review. You don't have to deploy the whole lineup.

[See the connection map](https://soulsteads.github.io/soulsteads/#connections) · [Read the architecture guide](docs/ARCHITECTURE.md)

## Try it

### Install a tool

Download the installer, list the available products, and preview what would be installed for Workboard. The dry run doesn't install anything or start a service.

```sh
curl -fsSL https://github.com/soulsteads/soulsteads/raw/main/install.sh -o soulsteads-install.sh
bash soulsteads-install.sh --list
bash soulsteads-install.sh --dry-run workboard
```

When you're ready, follow the [installer requirements and removal instructions](RELEASES.md#bash-installer) and use the setup guide for your chosen tool. Not every product is distributed through this installer.

## Guides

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

### Print a setup plan

From a checkout of this repository, run `node scripts/setup.mjs agent-workboard` to print a setup plan. It doesn't install or start anything.

### Set up with an agent

Use the [setup skill](.agents/skills/soulsteads-setup/SKILL.md) to choose and prepare one tool, or the [connection skill](.agents/skills/soulsteads-connect/SKILL.md) to check how two tools can work together. Ask the agent to show its plan first, keep credentials out of chat and Git, and get approval before starting services or making live requests.
