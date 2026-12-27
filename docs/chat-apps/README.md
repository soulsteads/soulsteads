# Connect a chat app to Agent Messaging

[Back to Soulsteads](../../README.md#connect-slack-or-discord) · [Slack](SLACK.md) · [Discord](DISCORD.md)

These guides are for the published **Agent Messaging v0.7.0**: connect an agent you already use to a dedicated bot in a private test channel. You do not need Agent Manager, Agent Home, a public callback URL, or a source checkout.

### What success looks like

1. Install the correct CLI and confirm your agent already works.
2. Choose [Slack](SLACK.md) or [Discord](DISCORD.md), then create a dedicated bot and a private configuration.
3. Start Messaging in the foreground and verify an actual reply in your permitted test conversation.
4. Optionally run the same bridge as a user service, once the first reply works.

> [!IMPORTANT]
> Messaging relays messages to your selected agent. The agent keeps the permissions of its own runtime and Unix account; Messaging is not a sandbox. Never give a bot access to a channel or user you do not want to be able to invoke that agent. Use a harmless first message and keep credentials out of chat, Git, screenshots and command arguments.

## 1. Install the CLI and prepare your agent

Install and authenticate one supported agent (Codex, Claude Code, OpenCode, Pi, or GitHub Copilot CLI) as the same normal user who will run Messaging. Verify that its own CLI works before connecting it to chat. The examples choose Codex; use the [release-specific backend setup](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SETUP.md#how-manual-configuration-works) if you use a different one.

The shared Bash installer installs the checksum-pinned CLI without configuring the browser workspace, creating a bot or starting a service. On Linux x86-64/ARM64 (glibc 2.39+) or macOS Intel/Apple Silicon:

```bash
(
  # Stage in the system temporary directory, not a caller-selected TMPDIR.
  if [[ ! -d /tmp || ! -k /tmp ]]; then
    printf '%s\n' 'Expected a system /tmp directory with the sticky bit set.' >&2
    exit 1
  fi
  installer=$(mktemp /tmp/soulsteads-install.XXXXXX) || exit
  trap 'rm -f -- "$installer"' EXIT
  curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads/main/install.sh -o "$installer" &&
    bash "$installer" messaging
) &&
  export PATH="$HOME/.soulsteads/bin:$PATH" &&
  soulsteads-messaging --version
```

Alternatively, with Homebrew:

```bash
brew tap soulsteads/tools https://github.com/soulsteads/soulsteads.git &&
  brew install --formula soulsteads/tools/soulsteads-agent-messaging &&
  soulsteads-messaging --version
```

If either install block fails, resolve the reported error before continuing. A version from an existing installation does not prove this install succeeded.

Expect version `0.7.0` for these instructions. If your version differs, use the [corresponding release guide](https://github.com/soulsteads/soulsteads-agent-messaging/releases). If you already installed the correct CLI, skip installation. The separate browser-workspace installer configures a gateway manifest; v0.7.0 does not support Slack or Discord in a multi-agent gateway manifest. These guides use an independent single-agent configuration instead. Do not overwrite your existing workspace or reuse a bot already served by another process.

## 2. Create an isolated configuration directory

Choose Slack or Discord and use its guide to create the private working directory, `.env` file and `soulsteads-messaging.json`. The bridge reads `.env` from its working directory, not necessarily from the config file's directory. Real environment variables override dotenv entries; make sure stale connector tokens and sender-allowlist overrides are not present in the process environment.

- [Slack setup](SLACK.md#2-configure-messaging)
- [Discord setup](DISCORD.md#2-configure-messaging)

For backups or a planned migration, keep these separate locations together:

- The private working directory contains the configuration, `.env` and default conversation binding file (`.opencode/chat-sessions.json`). Protect credentials in backups.
- By default, generated conversation working directories and files live under `$HOME/.cache/soulsteads-messaging/sessions`, **outside** the private working directory. If you set `SESSION_BASE_DIR`, preserve that directory instead. If you configure an existing `acp.agentHome` or backend-specific home, preserve that actual working directory as well.
- Preserve the selected agent's own native session history and the original working paths. Messaging does not import or migrate that history.

Stop active work and the bridge before taking a consistent backup. Do not mix credentials between instances. If connecting both apps to one agent, merge the two connector objects into one single-agent JSON configuration and put both sets of tokens in that directory's `.env`; do not run two processes against the same bot. Platform conversations remain separate.

## 3. Validate and start in the foreground

From the working directory created in the connector guide, run:

```bash
chmod 600 .env soulsteads-messaging.json &&
  soulsteads-messaging --config "$PWD/soulsteads-messaging.json" --check-config
```

The check reads local configuration without starting connectors or contacting the chat service. It is not a guarantee that your token, bot membership, scopes or agent sign-in are valid. Resolve errors before you continue. Once you are ready to connect the dedicated bot:

```bash
soulsteads-messaging --config "$PWD/soulsteads-messaging.json" --serve
```

Keep that terminal open, then follow the connector guide's first-reply test. Stop the foreground bridge with Ctrl+C; stopping the bridge is not proof every action started by the agent has finished. Check the agent's work before assuming cancellation.

## 4. Keep it running as a user service (optional)

After a successful test, stop the foreground bridge. Do not run a second consumer of the same bot. If you already have a Messaging user service (including a private browser workspace), keep it intact: the built-in installer uses one fixed unit/job name per user. Review a separate-service or planned migration with the [service guide](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MANUAL-SERVICE.md) rather than overwriting the existing service or reusing state.

On Linux with a systemd user session, from the same private working directory:

```bash
soulsteads-messaging --config "$PWD/soulsteads-messaging.json" service install --user --dry-run
```

Confirm the preview points to your installed CLI, working directory and config. When there is no existing unit and you are ready to start the service:

```bash
soulsteads-messaging --config "$PWD/soulsteads-messaging.json" service install --user &&
  systemctl --user daemon-reload &&
  systemctl --user start soulsteads-messaging.service &&
  systemctl --user status soulsteads-messaging.service --no-pager
```

Send the first-reply test again and confirm an actual response. To enable automatic startup with the user manager, run `systemctl --user enable soulsteads-messaging.service` after verifying the service; startup before login depends on host policy. To stop or restart, use `systemctl --user stop soulsteads-messaging.service` or `systemctl --user restart soulsteads-messaging.service`. Review diagnostics privately with `journalctl --user -u soulsteads-messaging.service -n 50 --no-pager`.

On macOS, follow the [LaunchAgent steps for v0.7.0](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/MANUAL-SERVICE.md#load-a-macos-launchagent), using your installed CLI and the exact working directory and config from this guide instead of building another binary. The service needs access to the agent's executable and credentials as your login user; review the service PATH or use the documented absolute executable settings.

The guide's connection and first-reply checks must be performed using your own authorized test bot and channel; a local config check alone does not prove live chat delivery.
