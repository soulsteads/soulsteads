# Run Soulsteads in one container

[Back to Soulsteads](../README.md) · [Product overview](OVERVIEW.md)

Use this source build on a **trusted, single-owner native Linux machine**.
Eight Soulsteads services and a private PostgreSQL cluster start in one
container. One named volume holds the installation. You can use Workboard,
Skillstore and the other consoles before connecting a model.

All processes share a host network, one Unix user and a writable volume.
Use separate deployments for independent trust domains and untrusted jobs.
Keep listeners on IPv4 loopback. Leave engine sockets, KVM devices, host
homes and privileged mode out of this deployment.

## Build and start

Use a local Docker engine with BuildKit, Compose v2 and a private terminal.
Run the commands from the root of this checkout. The first build downloads
and compiles the public revisions in [sources.lock](../containers/sources.lock).
Allow time and disk space for the Rust build cache.

```sh
export COMPOSE_PROJECT_NAME=soulsteads
export SOULSTEADS_IMAGE=localhost/soulsteads:local
docker compose config --quiet
docker compose build
```

Choose the project name and ports before creating data. Use the same values
on subsequent runs, including after opening a new terminal. The examples use
the volume `soulsteads_suite-data`. For a different project, substitute its
`<project>_suite-data` volume everywhere.

### Choose how to connect a model

- **From the browser** — Leave the model variables unset. After starting, open
  Router and follow [Connect a model](#connect-a-model).
- **During first initialization** — Export the following before owner setup
  or startup. Substitute a running local or Tailnet server and the exact
  model ID. The URL needs a supported numeric HTTP address and explicit
  port. Router checks the server's health, model list, text chat, streaming
  and tool calling. This makes inference requests. Confirm the model
  supports the chosen context limit.

```sh
export SOULSTEADS_MODEL_URL=http://127.0.0.1:8000/v1
export SOULSTEADS_MODEL=your-served-model-id
export SOULSTEADS_CONTEXT=8192
```

The initial values create the `local-chat` route. Changing these variables
later leaves saved policy intact. Edit the existing route in Router.

### Set up your account and start the suite

Enter one username and password in a private terminal. This prepares the
owners for the enabled Manager, Router and Messaging browser interfaces.
The same credentials sign you in to these applications. Router can connect to your
model during this setup if you supplied the model variables above.

If you want [reviewed file tools in Messaging](#choose-reviewed-file-tools-in-messaging),
set that option before the first setup or startup.

```sh
docker compose -f compose.yaml -f containers/enroll.yaml run --rm --no-deps suite setup-owner
docker compose up -d --no-build --wait --wait-timeout 360
```

Open [Manager](http://127.0.0.1:7810/) and sign in. From **Applications** open
[Messaging](http://127.0.0.1:8787/), sign in and select **local**. Send a message.
If you left the model variables unset, [connect a model](#connect-a-model)
in Router first.

If setup is interrupted, run `setup-owner` again with the same credentials.
It verifies any saved owner before continuing. Existing users keep their
saved accounts and sign in normally. For separate accounts, use the terminal enrollment commands below.

### Open Manager and the other applications

Each product opens in its own tab and keeps its own sign-in rules. The Manager
application links track the UI and service selection on restart until you
customize `/data/manager/fleet.toml` or `node.toml`. After customization,
maintain the links in your inventory. This installation uses foreground
processes. Host systemd management and remote machine enrollment require
separate setup.

Use `docker compose exec suite soulsteads-suite key PRODUCT` with the product
name below in a private terminal. Do not redirect credentials or paste them
into prompts, screenshots or logs. The launcher refuses nonterminal output.

| Product | Default local entry | What to use |
| --- | --- | --- |
| `manager` | [Console](http://127.0.0.1:7810/) | Owner username and password. For separate enrollment, use `key manager` for a one-time code. |
| `messaging` | [Private Workspace](http://127.0.0.1:8787/) | Owner username and password, or the integration access key for permitted actions |
| `router` | [Dashboard](http://127.0.0.1:4012/dashboard) | Operator username and password. For separate enrollment, use `key router` for the initial setup code. |
| `workboard` | [Issue board](http://127.0.0.1:7878/) | Local console API key for the initial agent |
| `skillstore-author` | [Registry](http://127.0.0.1:8765/) | Agent token for `local-author` to submit a candidate |
| `skillstore` | [Registry](http://127.0.0.1:8765/) | Human token for `local-reviewer` to review the candidate |
| `forge` | [Workflows](http://127.0.0.1:8110/) | Operator token |
| `gateway` | [Operator console](http://127.0.0.1:8081/console) | Initial owner bootstrap key, then your own account |
| `acp` | `ws://127.0.0.1:7413/acp` | WebSocket bearer, also referenced from `/data/acp/client.json` |

Router inference listens at `http://127.0.0.1:4011/v1`. Its client key is
distinct from console enrollment. Gateway's workload listener is on port
8080. Its starter policy names a read-only GitHub repository lookup. A route
declaration alone grants no workload identity. Review policy and credential
custody before using external operations.

### Submit and review a skill

In a private terminal, use `docker compose exec suite soulsteads-suite key skillstore-author`.
Connect to Skillstore with that token and use **Submit release candidate** to
upload a harmless skill archive. Record its name and version. Sign out, then
open a separate browser session and use the **reviewer** token from
`docker compose exec suite soulsteads-suite key skillstore`. Inspect the
candidate under **Catalog release review**. After approval, verify the exact
version in the catalog. Keep reviewer credentials away from agent clients.
A submitter cannot approve their own release.

Older volumes with a reviewer only keep their original access policy. If the
registry operator wants to add a new author, first check that the identity
and token file are unused. Issue the author credential once.

```sh
docker compose exec suite soulsteads-skillstore --store /data/skillstore/registry \
  --kind agent token local-author --token-file /data/skillstore/author.token
```

Restarting the suite never issues replacement tokens for an existing registry.

To change an owner later, use **Settings** in Manager, **Account settings**
in Router or **Configuration → Change owner sign-in** in Messaging.
Each application manages its own account after setup.

For terminal-only changes, stop the suite and use the command for the
application you want to change. Use the same Compose configuration that you
used for `setup-owner`.

```sh
docker compose -f compose.yaml -f containers/enroll.yaml run --rm --no-deps \
  --entrypoint soulsteads-agent-manager suite account-change /data/manager
```

For Router and Messaging, pass a JSON object containing the string fields
`current_password`, `username`, `password` and `confirmation` through a private
pipe on stdin. Use `run --rm --no-deps -T` with the following entry point and
arguments.

| Application | Entry point and arguments |
| --- | --- |
| Router | `--entrypoint soulsteads-router suite dashboard change-owner-stdin /data/router/dashboard` |
| Messaging | `--entrypoint soulsteads-messaging suite workspace change-owner-stdin --directory /data/messaging/workspace` |

Restart the suite and sign in with the updated credentials.

For separate Messaging enrollment, stop the suite and run
`docker compose -f compose.yaml -f containers/enroll.yaml run --rm --no-deps suite enroll-messaging`
in a private terminal. Start the suite and enter the one-time code in the
Workspace to create the owner. Rerun the stopped command to replace an expired
unused code. For a deployment with no browser interfaces, skip owner setup and
use the [headless configuration](#choose-services-ports-and-browser-access).

### Connect a model

1. Open the Router dashboard and sign in. For separate setup, run
   `docker compose exec suite soulsteads-suite key router` and use the code
   to create the operator account.
2. In **Model endpoints** choose **Local / Tailnet server**, enter your server
   URL and select **Check live models**. Choose a chat model, supply a tested
   context limit and confirm the **Model alias** is exactly `local-chat`.
   Check **Verify and enable tool calls** and **Verify and enable text
   streaming**. Save the endpoint. The checks use the selected server.
3. Run `docker compose restart --timeout 45` to load the saved policy. Check
   **Routes** in the dashboard and run `docker compose exec suite soulsteads-suite status`.
   A healthy container confirms service availability. Verify actual inference
   with a message.
4. In Messaging select **local** and send a short prompt. Verify a completed
   reply. Use **Configuration** to review backend choices, approved agent
   directories, chat connectors, cooldown, agent behavior and shared settings.
   Changes marked for restart need a service restart. For this bundled
   host-managed profile, Router owns model selection.

To change a local model later, open **Model endpoints** in Router and choose
**Edit local-chat**. Check live models, keep the alias and verify any
capabilities you want to enable. Save and restart the suite.

To change the same model from a terminal, use the Router command below.
Use `--append` in place of `--replace` if the saved config has no `local-chat`
endpoint yet.

```sh
docker compose exec suite soulsteads-router setup connect http://127.0.0.1:8000/v1 \
  --directory /data/router --model your-served-model-id --alias local-chat \
  --context 8192 --stream --tools --replace
docker compose restart --timeout 45
```

The local agent uses the native `soulsteads-harness` binary. Its initial
profile at `/data/harness/agent.toml` grants only `read_file` under
`/data/workspace`. ACP uses the same profile with independent session state.
To test that the agent can read a real file, create a new, harmless file,
then ask the agent for its exact contents without including them in the prompt.

```sh
docker compose exec suite sh -ec 'umask 077; set -C; printf "sample-%s\n" "$(date +%s)" > /data/workspace/first-check.txt'
docker compose exec suite cat /data/workspace/first-check.txt
```

Check the value against the reply. The example refuses to overwrite a file.
Use `/mode status` in a live native chat, and review `/mode plan` or
`/mode build` before applying. Build still respects the profile's grants.

Messaging includes Chat Connector for Telegram, Slack, Discord, Matrix,
Mattermost and WhatsApp. As the owner, open **Configuration → Connectors**.
Keep the app disabled while entering credentials and choosing allowed users
and rooms. Verify saved authentication before enabling and restarting.
WhatsApp requires an explicitly linked device. Only one process should use a
given external bot or device. For a headless deployment, configure the
connector in the saved Workspace and use `soulsteads-messaging --check-config
--config /data/messaging/workspace.json` in the container before starting it.
For a saved environment reference, set the corresponding credential in
the private Compose environment file. The image passes through
`TELEGRAM_BOT_TOKEN`, `SLACK_BOT_TOKEN`, `SLACK_APP_TOKEN`,
`DISCORD_BOT_TOKEN`, `MATRIX_ACCESS_TOKEN` and `MATTERMOST_TOKEN` to Messaging.

### Enable Mattermost slash commands

Finish [owner setup](#set-up-your-account-and-start-the-suite) and save
the ordinary Mattermost connection first. Native slash commands and private
menus use the [Mattermost callback setup](https://github.com/soulsteads/soulsteads-agent-messaging/blob/main/docs/MATTERMOST.md#optional-native-slash-commands-and-model-dropdown).
Use a private HTTPS proxy restricted to the Mattermost server's source address.
The proxy forwards the two callback paths to Messaging on `127.0.0.1`.

Stop the suite and add `mattermost.nativeControls` to the intended agent's
`config` in the saved `/data/messaging/workspace.json`. Keep the file private
and owned by the image user. Choose a free `listenPort` distinct from the
suite's service ports. Set `MATTERMOST_NATIVE_PROXY_KEY`,
`MATTERMOST_NATIVE_HELP_TOKEN` and `MATTERMOST_NATIVE_MODEL_TOKEN` in the
private Compose environment file. Add only the alias tokens for the commands
you registered. You can also supply `MATTERMOST_TOKEN` there if the bot uses
an environment credential reference.

```sh
docker compose --env-file /private/path/suite.env up -d --no-build --force-recreate --wait --wait-timeout 360
docker compose --env-file /private/path/suite.env exec suite soulsteads-suite status
```

The status lists `mattermost-callback` when the receiver starts. Its saved
port remains active when the Workspace UI is disabled. To turn the callback
off, stop the suite, remove `nativeControls` and its credentials, and recreate
the same Compose project with its existing data volume.

### Choose reviewed file tools in Messaging

The suite starts Messaging and ACP with a read-only profile. To enable
reviewed files in Messaging, set the opt-in before provisioning Messaging
on a fresh suite volume.

```sh
export SOULSTEADS_MESSAGING_REVIEWED_FILES=true
```

Follow the [owner setup steps](#set-up-your-account-and-start-the-suite),
sign in as the Workspace owner and start a new chat with `local`. To test
a harmless write, ask the agent to propose a new small file. Review the
exact path and content before choosing **Approve once**. The four tools
`read_file`, `write_file`, `edit_file` and `edit_files` each require approval.
The profile enables in-chat steering and uses a 15-minute deadline,
24 model turns and 32 tool calls. Files go under
`/data/messaging-files/workspace`. The native state and profile are private
and separate from the default ACP and suite background workspaces.

Restarting preserves the saved profile. Setting the opt-in on a previously
provisioned read-only volume leaves that volume read-only. To return a
suite-managed reviewed installation to read-only, stop the suite and run
the explicit opt-out below with the same Compose project and volume.

```sh
docker compose stop
docker compose run --rm --no-deps suite disable-messaging-reviewed-files
unset SOULSTEADS_MESSAGING_REVIEWED_FILES
docker compose up -d --no-build --wait --wait-timeout 360
```

Start a new chat after opting out. Older conversations can retain their
original backend bindings. The opt-out preserves the original reviewed
files, journals and owner account. If you customized either profile or
the reviewed launch settings, inspect those saved settings before changing
them. ACP continues using its own read-only sessions.

### Run a native background task

Use `soulsteads-suite background` inside the running container after
[connecting a model](#connect-a-model). `start` checks that the bundled
Router advertises `local-chat` to the saved scoped client key, then waits
up to 30 seconds for a route that key can use to reach `serving`. A running
Router or a successful model listing can appear before the route is serving.
The selected model should support tool calls, streaming and usage reporting.

New tasks use a compact profile at 8,192–16,383 tokens. It reserves 1,024
tokens for model replies and compaction summaries. At 16,384 tokens or
more, the full profile keeps its 4,096-token reservations. The suite reads
the saved Router context and its authenticated model listing when starting a
task. The Router context setting itself is left as configured. Longer histories
may still need a larger tested context.

```sh
docker compose exec suite soulsteads-suite background list
docker compose exec suite sh -ec 'umask 077; set -C; printf "%s\n" "Temporary fixture" > /data/background/workspace/notes.txt'
printf '%s\n' 'Read notes.txt and propose a short summary in report.txt.' |
  docker compose exec -T suite soulsteads-suite background start --label 'Review notes' -
```

With a named container, use `docker exec -i CONTAINER soulsteads-suite
background start -` or `podman exec -i CONTAINER soulsteads-suite background
start -` for the same piped input. Copy the returned `id`. `accepted` means
the worker claimed its lease. If the launcher returns `unconfirmed`, inspect
that ID before trying again. You can close the launcher and return later
while the container remains running.

```sh
task_id=TASK_ID
docker compose exec suite soulsteads-suite background status "$task_id" --review
docker compose exec suite soulsteads-suite background approve "$task_id" REQUEST_ID
docker compose exec suite soulsteads-suite background wait "$task_id" --follow --seconds 90 --result
```

Review each pending operation in full. `deny` rejects that operation,
`steer` queues a correction for the active run and `cancel` requests a stop.
Use `wait` or `status` to verify the resulting state. This profile asks
for each of the four file tools and has a two-hour deadline, 96 model
turns, 128 tool calls and a session token ceiling. The task reads and edits
files only under `/data/background/workspace`. Its profile and receipts
live under `/data/background`, separate from ACP and Messaging. Stopping
the suite can interrupt active work. Inspect the receipt and journal
before starting another run.

The full profile is `/data/background/agent.toml` and the compact profile is
`/data/background/agent-compact.toml`. The suite keeps saved profiles and their
existing journals. A continued session retains its original profile. If the
live context no longer fits a full-profile session, restore the larger Router
context or start a new task. Local inspection and cancellation do not contact
the model or use the Router client key.

#### Opt into operator questions

Add `--questions` to `soulsteads-suite background start` for a task that
may need clarification. The suite saves a separate question-enabled
profile at `/data/background/questions.toml` or
`/data/background/questions-compact.toml`. Existing installations keep their
original profiles, workspace, state and receipts.
The opt-in adds only `ask_operator`. File tools retain their individual
approval requirements. Use `--questions` again to continue a
question-enabled session. Start a new session to change the tool grants.

```sh
printf '%s\n' 'Ask whether to format the report as one paragraph or a list.' |
  docker compose exec -T suite soulsteads-suite background start --questions -

task_id=TASK_ID
docker compose exec suite soulsteads-suite background wait "$task_id" --seconds 90
docker compose exec suite soulsteads-suite background question "$task_id"
docker compose exec suite soulsteads-suite background answer "$task_id" REQUEST_ID 2
docker compose exec suite soulsteads-suite background wait "$task_id" --seconds 90 --result
```

The same commands work through `docker exec` or `podman exec`. If status
shows `needs_input`, review the private question and use its `request` and
one displayed choice number. The choice applies to that question only. The
suite opens the question and submits the answer through its original profile.
Use `cancel` to stop the task while it waits. Keep question output private;
ordinary status and wait omit its text and options.

#### Inspect current background work

Use `work` to see which suite-managed tasks are active, waiting for approval
or an answer, or need recovery. The report uses local task receipts and session
journals. It omits prompt text, approval details, and question choices. Use
`background status TASK_ID --review` or `background question TASK_ID` when
you're ready to review a specific pending request.

```sh
docker compose exec suite soulsteads-suite work
docker compose exec suite soulsteads-suite work --limit 10 --json
```

`work` uses no API key or model and can inspect saved state when the Router is
unavailable. If the suite is stopped, run `docker compose run --rm --no-deps
suite work --json` against the same Compose project and data volume. The report
is scoped to `/data/background/workspace` and includes tasks from either suite
background profile.

## Choose services, ports and browser access

The default `SOULSTEADS_SERVICES` value is
`router,workboard,skillstore,forge,gateway,messaging,acp,manager`.
Omit unused services or set a subset. Messaging and ACP require Router.
Forge starts PostgreSQL 17 on a private Unix socket. It opens no database
TCP port. A service excluded on a later run keeps its data.

Set `SOULSTEADS_WEB_UI=false` for a deployment with no browser interfaces.
Manager is skipped and its saved state is retained. The API services continue
with their original authentication. Messaging runs headless when a chat connector
is configured. Without a connector or browser listener, it stays idle. ACP
has no browser interface.

Each optional UI also accepts `SOULSTEADS_<NAME>_WEB_UI=true` or `false`,
where NAME is ROUTER, WORKBOARD, SKILLSTORE, FORGE, GATEWAY, MESSAGING or MANAGER.
For example, to keep only Messaging and Manager visible while running all
services, use the same project and volume.

```sh
export SOULSTEADS_WEB_UI=false
export SOULSTEADS_MESSAGING_WEB_UI=true
export SOULSTEADS_MANAGER_WEB_UI=true
docker compose up -d --no-build --force-recreate --wait --wait-timeout 360
docker compose exec suite soulsteads-suite status
```

Unset these overrides and recreate to restore defaults. Save deployment
settings outside the checkout and keep using them on future recreations.
Use `docker compose --env-file /private/path/suite.env ...` if preferred.

Set `SOULSTEADS_<NAME>_PORT` before initial setup for ROUTER, DASHBOARD,
WORKBOARD, SKILLSTORE, FORGE, GATEWAY, WORKLOAD, MESSAGING, MANAGER or ACP.
Each active listener needs a distinct free port from 1024 to 65535. Existing
installations check the saved ports. Restore the original values if a new
deployment conflicts. Adding `ports:` to a host-network deployment does not
move a listener.

## Included tools and limits

Run tools inside the installation with `docker compose exec suite COMMAND`.

```sh
docker compose exec suite soulsteads-suite versions
docker compose exec suite soulsteads --help
docker compose exec suite soulsteads-harness --version
docker compose exec suite agent-computer --help
docker compose exec suite soulsteads-acp --help
```

- Agent Home provides the `soulsteads` command. Keep agent directories in
  the persistent volume. The image includes Messaging's ACP adapters.
  Third-party native clients such as Pi and Codex require their own installation.
- Messaging links [Chat Connector 0.3.0](https://crates.io/crates/soulsteads-chat-connector/0.3.0)
  from crates.io using the checksum in its Cargo lockfile. The separate
  Chat Connector entry in `sources.lock` builds two web fixtures from the
  GitHub release. These developer tools stay stopped. Keep fixtures separate
  from live accounts.
- Agent Computer's CLI is included. Isolated guest execution needs its own
  supported host engine. Use [the Computer deployment guide](https://github.com/soulsteads/soulsteads-agent-computer)
  for guest workspaces. This container does not run a nested container daemon.
- Model servers, chat accounts and external services remain operator-provided.
  Product revisions are listed in `/opt/soulsteads/sources.lock`.
  Licenses and notices are under `/usr/share/doc`.

## Back up, update and recover

Stop the installation before backing up. Include the entire volume, including
hidden files and the closed PostgreSQL cluster. Restrict access to backups
because they include keys, saved sessions, workspaces and connector state.
Store the previous image and deployment settings alongside a protected
backup. The following commands use the default project name above.

```sh
docker compose stop --timeout 45
umask 077
backup="$HOME/soulsteads-$(date -u +%Y%m%dT%H%M%SZ).tar"
docker run --rm --network none --read-only --cap-drop ALL \
  -v soulsteads_suite-data:/data:ro --entrypoint tar "$SOULSTEADS_IMAGE" \
  -C /data -cf - . > "$backup"
tar -tf "$backup" >/dev/null
```

For a recovery drill, choose a fresh unused project and restore to a new
volume. Never unpack onto an existing installation. Keep the original stopped.
Review external connector settings before starting any copy. A restored
device identity can consume messages from the real account.

```sh
restore=soulsteads-restore
volume="${restore}_suite-data"
if docker volume inspect "$volume" >/dev/null 2>&1; then
  echo 'Choose a fresh recovery name.' >&2
else
  docker compose -p "$restore" create --no-build suite &&
  docker run --rm -i --network none --read-only --cap-drop ALL \
    -v "$volume:/data" --entrypoint tar "$SOULSTEADS_IMAGE" \
    -C /data --no-same-owner -xpf - < "$backup" &&
  docker compose -p "$restore" up -d --no-build --wait --wait-timeout 360 &&
  docker compose -p "$restore" exec suite soulsteads-suite status
fi
```

Confirm account access, saved records and a completed model turn.
Keep only one active installation. Use the previous image with its matching
backup for rollback. Preserve any work written since the backup before
reverting. PostgreSQL major-version changes need a separate migration plan.

For an update, keep the same project and volume. Build the reviewed checkout
under a new tag, then use `docker compose up -d --no-build --force-recreate`.
Check `status` and `versions`. Avoid `down -v`, which deletes the data volume.

| Symptom | Recovery |
| --- | --- |
| Port occupied | Stop this installation, confirm the owner of the existing listener, and select free ports for a fresh setup. Keep saved ports for an existing installation. |
| Volume is locked | Find and stop the other suite using the volume. Never remove the lock file to start a second writer. |
| Incomplete setup or damaged state | Keep the volume stopped and back it up. Inspect the named product directory and restore a compatible complete backup or initialize a separate project. |
| Service exits | The supervisor stops the other services and exits unsuccessfully. Inspect `docker compose logs --tail 60 suite` privately, correct the reported dependency and start the same installation. |
| No model reply | Check the live Router route, exact `local-chat` alias, tools, model availability and context capacity. Restart after saving policy and try one new prompt. |

## Verify the image

The automated smoke test uses an isolated network and disposable named
volumes. It exercises a partial installation, a failed child, refusal of
changed ports, all services, saved credentials, application links, UI opt-out,
record persistence, backup and restore. It sends no inference or external
chat requests.

```sh
/usr/bin/python3 -B -m unittest discover -s containers
python3 -B containers/smoke.py docker "$SOULSTEADS_IMAGE"
```

The host-side launcher tests require Python 3.11 or newer and PyYAML.
For rootless Podman, build with `podman build -t "$SOULSTEADS_IMAGE" .`
and pass `podman` instead of `docker` to the smoke script. Use the native
Linux host network, the same environment settings, a dedicated named volume
at `/data`, read-only root and a writable tmpfs at `/tmp` for interactive
use. The Compose commands above target Docker Compose v2.
