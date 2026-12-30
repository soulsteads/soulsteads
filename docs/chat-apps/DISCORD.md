# Connect Discord to Soulsteads

> Historical v0.7.0 walkthrough. For current installations, use the [v0.9.1 Discord guide](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.9.1/docs/DISCORD.md). Do not downgrade an active service.

[Back to Soulsteads](../../README.md#connect-slack-or-discord) · [Install Agent Messaging](README.md#1-install-the-cli-and-prepare-your-agent) · [Slack](SLACK.md)

Bring your existing coding agent into a Discord server with a dedicated bot. Agent Messaging v0.7.0 connects through Discord's Gateway; no public callback server is needed. Use a test server/channel where you can manage an application and control who can talk to the agent. Complete the [CLI and agent prerequisites](README.md#1-install-the-cli-and-prepare-your-agent) first.

**Your first successful setup:** [create and invite a dedicated bot](#1-create-and-invite-the-discord-bot), [configure only your permitted user and channel](#2-configure-messaging), then [verify an actual reply](#3-send-the-first-message). If it fails, use [Troubleshoot](#troubleshoot) before expanding access.

## 1. Create and invite the Discord bot

1. Open the [Discord Developer Portal](https://discord.com/developers/applications), choose **New Application**, and give it a name (such as `Soulsteads Agent`).
2. Open **Bot → Privileged Gateway Intents**. Turn on **Message Content Intent** and save; this is needed for prefix-based chat messages. If Discord requires privileged-intent approval for your app, obtain it before using the bot. Generate a bot token under **Token** (Discord may label this **Reset Token**). Resetting an existing token invalidates it. Keep the token privately for `DISCORD_BOT_TOKEN`.
3. Open **Installation**, enable **Guild Install**, and under **Default Install Settings → Guild Install** add the `bot` scope. Select these bot permissions:

   | Permission | Purpose |
   |---|---|
   | View Channels | See the intended text channel |
   | Send Messages | Reply in that channel |
   | Read Message History | Reply to the original message |
   | Attach Files (optional) | Send generated files or images |
   | Send Messages in Threads (optional) | Reply in threads you explicitly allow |

   Do not grant Administrator. Keep the bot's server role and channel permissions restricted to the intended channel.
4. Under **Install Link**, choose **Discord Provided Link**, copy it and open it yourself. Add the bot to the test server using a member account allowed to manage that server, and approve the permission request. Verify the bot can view and send in the test channel; channel overrides may restrict the requested permissions.
5. In Discord, enable **User Settings → Advanced → Developer Mode**. Right-click your own account in the server and choose **Copy User ID**. Right-click the test channel and choose **Copy Channel ID**. These are the numeric IDs you will paste into the configuration as strings, not usernames or channel names.

Official references: [Discord app setup](https://docs.discord.com/developers/quick-start/getting-started) · [Gateway and privileged intents](https://docs.discord.com/developers/events/gateway).

## 2. Configure Messaging

In a terminal, create a new private working directory. If the last `mkdir` reports that the directory already exists, stop and inspect the previous configuration instead of overwriting it.

```bash
umask 077
mkdir -p "$HOME/.local/share/soulsteads-messaging" &&
  mkdir -m 700 "$HOME/.local/share/soulsteads-messaging/discord" &&
  cd "$HOME/.local/share/soulsteads-messaging/discord"
```

Create `.env` in this directory using a local text editor, replacing the example with the real bot token. Do not use your personal Discord account token.

```dotenv
DISCORD_BOT_TOKEN=REPLACE_WITH_BOT_TOKEN
```

Create `soulsteads-messaging.json` beside it. Replace both ID placeholders with quoted numeric IDs and change `defaultBackend` if needed. Only the listed sender and channel may invoke the agent. The trigger in this example is `!oc`.

```json
{
  "acp": {"defaultBackend": "codex"},
  "trigger": "!oc",
  "discord": {
    "enabled": true,
    "allowedUsers": ["REPLACE_WITH_YOUR_USER_ID"],
    "allowedChannels": ["REPLACE_WITH_YOUR_CHANNEL_ID"]
  }
}
```

Follow [validate and start](README.md#3-validate-and-start-in-the-foreground) from this directory. Do not make the sender allowlist empty or give the bot Administrator to troubleshoot.

## 3. Send the first message

From your allowed account in the permitted test channel, send:

```text
!oc Reply with OK.
```

Verify an actual agent reply, not merely that the bot is online. A plain DM or message without the configured trigger is not the test. If successful, optionally follow [user-service setup](README.md#4-keep-it-running-as-a-user-service-optional) and repeat the first-reply check.

## Optional: threads and DMs

- Discord threads have separate IDs. Add only the IDs of threads you want to allow and grant **Send Messages in Threads** if needed; listing the parent channel does not grant admission to its threads.
- With `allowedChannels` present, DMs are disabled, including for allowed senders. An empty `allowedChannels` list blocks all Discord ingress. Omitting that field permits DMs and does not limit server channels, so do so only if that broader channel policy is intended. Keep the sender allowlist and prefer restricted bot channel permissions. Use `!oc` in an allowed DM; a plain DM is ignored.

## Troubleshoot

| Symptom | Check |
|---|---|
| Bot stays offline | Bot token in the bridge's working-directory `.env` (or service environment), Gateway connection, and `Discord Gateway: READY` or `RESUMED` in private logs. |
| Online but silent | Message Content Intent, exact trigger, sender and channel IDs, and channel permission overrides. |
| Cannot reply to a message | Read Message History and Send Messages permissions in the channel, and the agent's own login/model readiness. |
| Thread or DM ignored | Verify the explicit thread ID and permissions, or the deliberate DM restriction above. |

See the [version-matched Messaging Discord guide](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/DISCORD.md) for Gateway diagnostics and local simulator testing.
