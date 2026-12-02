# Set up one Soulsteads tool

Soulsteads tools work independently. Keep the coding agent you already use, then add only the product that solves the task at hand. There is no required shared database, control plane, or combined installer.

Start with the [release catalog](../RELEASES.md) for release-matched downloads, checksums, prerequisites, and setup guides. The [README](../README.md) has short paths for a local Workboard, agent chat, a Forge workflow, and a read-only Hermes import.

## How the tools fit together

You can talk to a supported coding agent through **Messaging** while that agent uses **Workboard** to claim and update issues. Workboard tracks the work; the agent does it. The agent still owns its sessions and permissions, and neither tool requires the other.

**Home** prepares the agent’s configuration, and **Model Router** gives compatible clients one endpoint for model servers you already run. **Skillstore** can manage skills without Home. **Forge** runs workflows separately; its quickstart needs no agent or model.

Messaging’s `acp.agentHome` sets a working directory, not an Agent Home import. Read the [connection guide](../.agents/skills/soulsteads-connect/SKILL.md) for supported combinations and [architecture details](ARCHITECTURE.md) before configuring an optional connection.

## Install a tool

From a checkout of this repository, choose one product:

```bash
bash install.sh --list
bash install.sh --dry-run workboard
bash install.sh workboard
```

The script verifies the pinned release asset and installs the CLI for your user. It does not configure or start anything. Read the [installer requirements and removal instructions](../RELEASES.md#bash-installer), then follow the setup guide for your tool.

## Print a setup plan

Use Node.js 24 or later to print a plan for one tool. No Node.js? Follow the [tagged setup guides](../RELEASES.md).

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
| [**soulsteads-setup**](../.agents/skills/soulsteads-setup/SKILL.md) | Select one public tool, check the reviewed source and prerequisites, prepare it, and distinguish local checks from live success. |
| [**soulsteads-connect**](../.agents/skills/soulsteads-connect/SKILL.md) | Connect tools that already work independently, using their documented interfaces and keeping each change reversible. |

Both skills live in `.agents/skills/`. In a Git checkout with symlinks enabled, `.claude` and `.codex` point to `.agents`, so the aliases use the same files. Review the skill first, then ask your agent to read it from the checkout or copy it to your agent’s documented skills location.

> Help me set up one Soulsteads tool. Read `.agents/skills/soulsteads-setup/SKILL.md` from `soulsteads/soulsteads` and ask which tool I want. Show me the plan before making changes. Keep credentials out of chat and Git. Ask before starting services or making live requests, and report what was actually verified.

## Before connecting tools

The tools do not share a database. Connecting tools does not create an agent network. Home and Messaging do not sandbox an agent. Keep credentials out of tracked files, and review each tool’s access limits before connecting it to a network or chat account.

Follow the [connection guide](../.agents/skills/soulsteads-connect/SKILL.md) only after each selected tool works independently. A documented connection is not proof that every combination or version has been tested together.
