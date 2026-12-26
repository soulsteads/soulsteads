# Soulsteads architecture

**[Soulsteads](../README.md)**  /  [Start here](../README.md#start-here)  /  [Product lineup](../README.md#what-you-can-do)

Soulsteads is a collection of tools that can work together without becoming a
single application. Keep your existing agent harness, or try the experimental
Soulsteads Agent Harness. Add portable agent configuration, chat, shared skills,
work tracking, workflows, or model routing only as you need them.

**The key architectural distinction:** there is no required Soulsteads control
plane, shared database, or all-in-one installation. Each product owns its own
state and authority. This repository is the public catalog and website; it does
not sit on any runtime path.

Read [what each tool owns](#what-each-tool-owns) to choose a boundary, then
[how the pieces connect](#how-the-pieces-connect) to follow an example.
For implementation compatibility, use [the MCP reference](#mcp-compatibility-across-products).

## Standalone workflows

Not every agent needs to be an assistant. For a job that doesn't fit an
interactive product, compose the tools that job needs and run it on its own.
Chat and dashboards can help with setup and inspection; they should not be
required to start or finish a standalone workflow.

An autonomous pull request reviewer is a design example, not a bundled product.
It illustrates the checks we expect a standalone reviewer to pass:

- Run from a pull request event or a direct invocation, without starting a chat
  session or opening an app.
- Read the diff and run approved checks with only the permissions needed.
- Tie findings to the exact commit. Post them only with explicit permission;
  reviewing does not require merge authority.
- Check the pull request head before posting, rerun or stop if it changed, and
  never post a duplicate review just because a run was retried.

## What each tool owns

| Tool | What it owns | Use it on its own when you want to… |
| --- | --- | --- |
| [Agent Home](https://github.com/soulsteads/soulsteads-agent-home) | A local Git-backed definition: identity, instructions, curated memory, skills, and the native configuration it generates. | Prepare and version an agent for a supported harness. The harness is installed and authenticated separately, and owns live sessions and tool permissions. |
| [Agent Harness](https://github.com/soulsteads/soulsteads-agent-harness) | The agent loop: model requests, explicitly granted tools and approvals, and a local session journal. | Run or resume a local agent against a configured model endpoint. This experimental harness is one option, not a prerequisite for the other products. |
| [Agent Messaging](https://github.com/soulsteads/soulsteads-agent-messaging) | Chat access rules, bindings from conversations to backend sessions, and delivery of replies. | Reach an existing compatible backend from chat. Messaging does not run the model, grant tools, or migrate native session history. |
| [Agent Skillstore](https://github.com/soulsteads/soulsteads-agent-skillstore) | Reviewed skill versions, local install receipts and rollback, and private tracking snapshots. | Distribute reviewed skills into a compatible local skills directory or back one up without a registry. No model or agent loop is needed. |
| [Agent Workboard](https://github.com/soulsteads/soulsteads-agent-workboard) | Issues, claims, leases, evidence, and review decisions in SQLite. | Coordinate workers through CLI, MCP, or HTTP and follow progress in a read-only dashboard. The board does not execute work or verify external outcomes. |
| [Agent Forge](https://github.com/soulsteads/soulsteads-agent-forge) | Workflow definitions, schedules, runs, checkpoints, and effect receipts; its native execution uses PostgreSQL. | Run and inspect a workflow without an agent or model. Model- or harness-backed steps are optional and require separate configuration. |
| [Model Router](https://github.com/soulsteads/soulsteads-model-router) | An OpenAI-compatible gateway: authorized aliases, route selection, and capacity limits. | Give a compatible client one endpoint in front of configured inference servers. Router does not host models and is not required for a harness to contact its provider. |

## How the pieces connect

Dashed arrows show optional connections an operator configures. An arrow points
from the caller to its destination, or from a tool that prepares files to their
consumer. The solid arrow is Router's ordinary forwarding path when it is used.

```mermaid
flowchart TD
  Chat[Chat users] -.-> M[Agent Messaging]
  M -. ACP .-> H[Chosen agent harness]
  Home[Agent Home] -. native configuration .-> H
  Skills[Agent Skillstore] -. reviewed skill files .-> H
  H -. scoped work API .-> W[Agent Workboard]
  H -. scoped workflow API .-> F[Agent Forge]
  F -. optional harness step .-> H
  H -. compatible model requests .-> R[Model Router]
  R --> Models[Configured inference servers]
```

- **Give an existing agent a chat interface.** Point Messaging at a supported
  backend. Add Home if you want to version the agent's definition. Messaging's
  generic `acp.agentHome` only sets an existing working directory: it does not
  import a Home, generate settings, move credentials, or migrate history. The
  [Home-managed ACP example](https://github.com/soulsteads/soulsteads-agent-home/blob/10418132e8d51adbe55cfd49afeeb66fe1ffa39a/docs/runtimes.md#launch-through-messaging)
  is a separate, explicit launch path that needs a compatible Soulsteads
  Harness installed and a matching workspace grant.
- **Give workers a shared board or run scheduled work.** A worker can use
  Workboard's JSON CLI, stdio MCP, or authenticated HTTP API to claim work and
  submit evidence. A distinct reviewer records a decision; a separate
  transition closes approved work. Run Forge separately for scheduled or
  on-demand execution. An authorized client can also call Forge via its CLI,
  MCP, or HTTP API, and a configured Forge runner can launch a supported
  harness. There is no built-in Workboard-to-Forge dispatcher or shared run
  and issue lifecycle.
- **Share skills or route inference independently.** Skillstore installs into a
  supported skills directory. For a tracked Agent Home, stage the reviewed
  package outside the Home and import the skill with Home's own command. A
  compatible client can independently point its provider configuration at
  Router using a permitted model alias and a separately scoped credential.

### Example: a chat reply through a Home-managed harness

This is one documented composition, not the default setup. It assumes an
admitted chat, a compatible installed Harness, and a configured model. Omit
Router to use the harness's compatible model endpoint directly.

```mermaid
sequenceDiagram
  actor Person
  participant Chat as Messaging
  participant Home as Home launcher
  participant H as Harness
  participant Model as Model endpoint
  Person->>Chat: Send a permitted message
  Chat->>Home: Launch configured ACP backend
  Home->>H: Start with prepared config
  Chat->>H: Send prompt over ACP
  H->>Model: Request completion
  Model-->>H: Return output
  H-->>Chat: Return session output
  Chat-->>Person: Reply in chat
```

Messaging retains the chat binding; the harness owns the conversation history
and execution. Neither the launch nor the reply transfers a login, permission,
or state to another product. Start with each tool's own setup guide, then use
the [connection guide](../.agents/skills/soulsteads-connect/SKILL.md) for the
specific interfaces and version requirements. A documented connection is not
proof that every combination or version has been tested together.

## MCP compatibility across products

A dated MCP protocol revision and support for a particular capability are
separate. Check the setup guides for the exact server and client versions you
plan to use. An MCP tool connection, for example, does not prove a client can
activate remote skills, resume a background task, ask a human for input, or
upload a file.

The lineup has distinct roles for these integrations. The following are targets
for interoperability testing, not claims about current releases:

- **Skills over MCP:** Skillstore serves reviewed skill versions; Harness
  discovers and reads them from explicitly enabled servers. Remote instructions
  stay distinct from local skills. A remote skill does not grant access to local
  files or tools, and reading it does not install or run its scripts.
- **Tasks:** Forge owns workflow execution and durable run state. An MCP Tasks
  adapter would let Harness follow an authorized Forge run across reconnects
  without starting it again. A Workboard issue or a Harness task list is not an
  MCP Task.
- **Elicitation:** Harness owns the prompt shown to the human and the reply it
  returns to the requesting server. Start with a bounded form in an interactive
  run; unattended runs must not invent consent or collect secrets in a form.
- **File uploads:** A Workboard attachment is a candidate for an opt-in pilot
  with explicit file selection, bounded sizes, and issue-scoped access. The
  [MCP upload extension](https://github.com/modelcontextprotocol/experimental-ext-file-uploads)
  is experimental. Reading Skillstore resources or selecting a local file is
  not upload support.

These integrations do not require a new shared listener or a change to how Home,
Messaging, or Router owns its state. Promote each capability separately in the
catalog only after testing an installed client and server together.

## How this repository works

[`data/products.json`](../data/products.json) is the catalog source.
[`scripts/render-lineup.mjs`](../scripts/render-lineup.mjs) generates marked
sections of the [README](../README.md), [release catalog](../RELEASES.md),
[website](index.html), and [setup skills](../.agents/skills/). GitHub Pages
serves `docs/` directly with [static assets](assets/). To update catalog facts,
verify the release and its assets, edit the catalog, regenerate the marked
sections, and run the Node tests described in [MAINTAIN.md](../MAINTAIN.md).
Product code and issue tracking live in their own repositories; credentials,
runtime data, and deployment decisions remain with their operators.
