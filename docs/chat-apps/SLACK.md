# Connect Slack to Soulsteads

> Historical v0.7.0 walkthrough. For current installations, use the [v0.9.1 Slack guide](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.9.1/docs/SLACK.md). Do not downgrade an active service.

[Back to Soulsteads](../../README.md#connect-slack-or-discord) · [Install Agent Messaging](README.md#1-install-the-cli-and-prepare-your-agent) · [Discord](DISCORD.md)

Talk to your agent from a Slack channel and receive its response in the thread.
This walkthrough uses Agent Messaging v0.7.0 and Slack Socket Mode, so the machine
running your agent does not need an inbound public web endpoint.

**Before you start:** complete the [CLI and agent prerequisites](README.md#1-install-the-cli-and-prepare-your-agent). Choose a dedicated Slack app and a private test channel you control.

**Your first successful setup:** [create the app and collect both tokens](#1-create-the-slack-app-and-collect-two-tokens), [configure only your permitted user and channel](#2-configure-messaging), then [verify an actual reply](#3-send-the-first-message). Add optional DMs or broader follow-ups only after that works.

## 1. Create the Slack app and collect two tokens

1. Open [Slack Your Apps](https://api.slack.com/apps), choose **Create New App → From scratch**, give the app a name (such as `Soulsteads Agent`), and choose your test workspace. Get workspace-admin approval if required.
2. In **Socket Mode**, enable Socket Mode. Create an app-level token with the `connections:write` scope. You can also create it under **Basic Information → App-Level Tokens**. Save the `xapp-` token privately for `SLACK_APP_TOKEN`.
3. In **OAuth & Permissions**, add these **Bot Token Scopes** (not user scopes):

   | Scope | Purpose |
   |---|---|
   | `chat:write` | Reply as the app |
   | `app_mentions:read` | Receive mentions in channels |

4. In **Event Subscriptions**, enable events and subscribe to the **bot event** `app_mention`. Save the change. Socket Mode uses the app-level connection; no Request URL is required.
5. In **Install App**, install the app to your workspace. From **OAuth & Permissions**, copy the **Bot User OAuth Token** (`xoxb-`) for `SLACK_BOT_TOKEN`. Reinstall the app after changing permissions.
6. In your private test channel, use `/invite @Soulsteads Agent` (substitute your app's actual name); choose it from Slack's picker. Copy your member ID from your profile's **More** menu. Open the channel details (click the channel name) and copy its channel ID. Use IDs, not display names, for Messaging's allowlists.

Two different tokens are required: the app token opens the Socket Mode connection, while the bot token sends replies. Do not use a personal user token.

Official references: [Slack Socket Mode](https://docs.slack.dev/apis/events-api/using-socket-mode/) · [app_mention event](https://docs.slack.dev/reference/events/app_mention/).

## 2. Configure Messaging

In a terminal, create a new private working directory. If the last `mkdir` reports that the directory already exists, stop and inspect the previous configuration instead of overwriting it.

```bash
umask 077
mkdir -p "$HOME/.local/share/soulsteads-messaging" &&
  mkdir -m 700 "$HOME/.local/share/soulsteads-messaging/slack" &&
  cd "$HOME/.local/share/soulsteads-messaging/slack"
```

Create `.env` in this directory using a local text editor. Replace the two examples with the real tokens; keep this file private and do not paste the tokens into chat or shell commands.

```dotenv
SLACK_APP_TOKEN=REPLACE_WITH_APP_LEVEL_TOKEN
SLACK_BOT_TOKEN=REPLACE_WITH_BOT_USER_TOKEN
```

Create `soulsteads-messaging.json` beside it. Replace both IDs and change `defaultBackend` if needed. This configuration permits only your selected Slack user and channel, disables DMs, and keeps conversations separated by thread.

```json
{
  "acp": {"defaultBackend": "codex"},
  "slack": {
    "enabled": true,
    "allowedUsers": ["REPLACE_WITH_YOUR_MEMBER_ID"],
    "allowedChannels": ["REPLACE_WITH_YOUR_CHANNEL_ID"],
    "allowDirectMessages": false,
    "threadIsolation": true,
    "respondToThreadReplies": true
  }
}
```

Follow [validate and start](README.md#3-validate-and-start-in-the-foreground) from this directory. Do not make the allowlists empty to troubleshoot; check that the actual sender and channel IDs match.

## 3. Send the first message

In Slack, use the mention picker to select your app in the allowed channel and send `@Soulsteads Agent Reply with OK.` (replace the displayed app name). Verify that your agent actually replies in the thread. A connected socket alone does not mean messages can be received or sent.

If you want to keep it running, follow [user-service setup](README.md#4-keep-it-running-as-a-user-service-optional) after the first reply.

## Optional: DMs, follow-ups and file sending

- **DMs:** In Slack, add the bot scope `im:history` and the `message.im` bot event. In **App Home**, enable the Messages tab and allow messages from users. Reinstall the app, set `allowDirectMessages` to `true` and keep the sender allowlist. Then send the test directly to the app. DMs do not carry `app_mention` events.
- **Unmentioned thread replies:** To receive them, the app also needs `message.channels` and `channels:history` in public channels, or `message.groups` and `groups:history` in private channels. Grant only the applicable scopes, reinstall, and keep thread isolation enabled. A previously admitted thread is required.
- **Files:** For supported text attachments, add `files:read`; for generated outbound files, add `files:write`. See the [released Slack guide](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SLACK.md#optional-channel-traffic-and-files) for formats and limits. Native Slack slash commands are not supported by this release; use ordinary text or mentions.

## Troubleshoot

| Symptom | Check |
|---|---|
| Socket fails to connect | Socket Mode and app-level `connections:write`; verify the `xapp-` and `xoxb-` token roles are not reversed. |
| No channel reply | App membership, `app_mention`, bot `app_mentions:read` and `chat:write`, correct workspace, and sender/channel allowlists. Reinstall after changing scopes. |
| App appears connected but agent never replies | Check the local agent's own login, model readiness, and service logs without sharing secrets. |
| DMs ignored | DMs are disabled by this sample; use the optional DM steps if intended. |

See the [version-matched Messaging Slack guide](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SLACK.md) for advanced settings, the example app manifest, and diagnostics.
