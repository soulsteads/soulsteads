# Homebrew installation

Homebrew installs the selected published package. It does not configure product
credentials or start a service. Check [supported platforms](#supported-platforms)
before installing, then follow the product's version-specific setup guide in
the [release catalog](../RELEASES.md).

## Install

First, add the Soulsteads tap once:

```sh
brew tap soulsteads/tools https://github.com/soulsteads/soulsteads.git
```

Next, choose **one** package from the list below. These are independent tools,
not a script to install everything.

- `brew install --formula soulsteads/tools/soulsteads-agent-messaging`
- `brew install --formula soulsteads/tools/soulsteads-agent-home`
- `brew install --formula soulsteads/tools/soulsteads-agent-manager`
- `brew install --formula soulsteads/tools/soulsteads-model-router`
- `brew install --formula soulsteads/tools/soulsteads-agent-harness`
- `brew install --formula soulsteads/tools/soulsteads-agent-gateway`
- `brew install --formula soulsteads/tools/soulsteads-agent-forge`
- `brew install --formula soulsteads/tools/soulsteads-agent-skillstore`
- `brew install --formula soulsteads/tools/soulsteads-agent-workboard`
- `brew install --formula soulsteads/tools/soulsteads-acp`
- `brew install --formula soulsteads/tools/soulsteads-agent-computer`
- `brew install --formula soulsteads/tools/soulsteads-chat-connector`

For an existing Linux user service, see [service upgrades](#linux-user-services-after-an-upgrade).

Use the fully qualified formula name shown above; it avoids ambiguity and
preserves the installed formula names used by existing Messaging users.
Once the package is installed, continue with [safe first use](#safe-first-use).

## Linux user services after an upgrade

The Messaging, Workboard and Model Router installers can record a versioned
Homebrew Cellar path in a systemd user unit. After `brew upgrade`, restarting
that unit can still run the old version. After `brew cleanup`, it can fail
with `203/EXEC`. Keep a stopped backup of the old executable, configuration
and private data as described in [Upgrades and rollback](INSTALLERS.md#upgrades-and-rollback).

As the service owner, inspect the unit and record whether it is running and
enabled at login. Use the appropriate unit name for your service. Keep the
output private, since it can include local paths and settings.

```bash
unit=soulsteads-messaging.service  # or soulsteads-workboard.service or soulsteads-router.service
systemctl --user cat "$unit"
systemctl --user is-active "$unit"
systemctl --user is-enabled "$unit"
```

Check `ExecStart` and any Router `ExecStartPre` before restarting.

- A versioned path inside the Linuxbrew `Cellar/` directory needs
  [reattachment](#reattach-a-versioned-cellar-unit) when its version changes.
- A path under `~/.soulsteads/services/<command>/<sha256>/` uses a
  [private executable](#keep-or-update-a-private-executable). The service
  stays on the selected build until you choose an update.
- For other paths, system services or customized units, follow the product
  guide and review the definition manually.

### Reattach a versioned Cellar unit

For the standard Linuxbrew prefix, use the
[reattachment helper](../scripts/reattach-homebrew-service.py) from your
updated tap as the account that owns the CLI and user service. It requires
Python 3.9 or later. Stop the selected service and preview its replacement
from the **original installation working directory**, with the same options
and environment you used to install it. This example uses the default
Messaging Workspace.

```bash
helper="$(brew --repository soulsteads/tools)/scripts/reattach-homebrew-service.py"
systemctl --user stop soulsteads-messaging.service
cd "$HOME/.soulsteads/messaging/workspace" &&
  python3 "$helper" messaging --config "$PWD/workspace.json"
```

For Workboard or Router, stop the corresponding unit and run the matching
preview. Supply your own original database, actor, listener or dashboard
options. Keep `--private-default-db` if it appears in the Workboard unit.

```bash
helper="$(brew --repository soulsteads/tools)/scripts/reattach-homebrew-service.py"
systemctl --user stop soulsteads-workboard.service
python3 "$helper" workboard --db "$HOME/.soulsteads/workboard/workboard.sqlite3" --actor local-owner
```

For Router, read the absolute policy path in the old unit. Confirm that
`ExecStartPre` and `ExecStart` use the same path. Export that exact value
for the preview, application and any later reinstall, even if you previously
used the default. Router 0.4.0 used the XDG configuration directory. Newer
builds can default to a different directory. This example assumes the
original path shown below. Replace it if your unit differs.

```bash
helper="$(brew --repository soulsteads/tools)/scripts/reattach-homebrew-service.py"
export SOULSTEADS_ROUTER_CONFIG="$HOME/.config/soulsteads-router/config.yaml"
systemctl --user stop soulsteads-router.service
python3 "$helper" router
```

The preview checks the entire unit against the upgraded CLI's
`service install --user --dry-run`. Only the version segment of the executable
path can change, including the Router configuration check. If a custom unit,
drop-in or different arguments prevent a match, keep your original definition
and review it manually.

After reviewing the two paths, repeat the preview with `--apply` **before**
the product name. This backs up the original unit, runs the product's
installer and reloads systemd. It leaves the service stopped and keeps its
login startup setting. Run the following from the same Messaging directory.

```bash
helper="$(brew --repository soulsteads/tools)/scripts/reattach-homebrew-service.py"
python3 "$helper" --apply messaging --config "$PWD/workspace.json"
systemctl --user cat soulsteads-messaging.service
```

After checking the unit, start it explicitly with
`systemctl --user start soulsteads-messaging.service` or the corresponding
Workboard or Router unit. Verify your saved data before removing older
packages. If interrupted, inspect the printed backup and destination paths
before starting anything. Keep both if a different unit appeared.

Reattachment still selects a versioned path. Repeat this check at each
upgrade, or migrate to a private copy when the installed CLI supports it.
Do not pass `--private-executable` to the reattachment helper.

### Keep or update a private executable

Check `service install --help` on the CLI you intend to install. Continue
only if it explicitly lists `--private-executable`. Messaging 0.7.0,
Workboard 0.5.0 and Model Router 0.4.0 lack this option and the service
control commands below. With those versions, use the reattachment and
`systemctl --user` instructions above.

On builds that offer this option, fresh Linuxbrew Messaging Workspace setup
and Workboard's `bash install.sh --install-service` select a private copy.
Model Router requires an explicit choice. An existing unit keeps its current
path. The private copy covers the service executable only. Keep the
configured backend, such as Harness, available separately.

**To keep the current build**, leave its directory and the archived unit
intact. Use the product's `service status` and `service restart` commands
to check it when ready. A Homebrew upgrade or uninstall leaves this copy
in place, so a package update alone does not update the running service.
After removing the formula, use the verified private executable's absolute
path from `ExecStart` for these commands.
If verification fails, check for edits or restore the original unit,
matching archive and executable before restarting.

**To switch builds or migrate a direct unit**, finish active work first.
If the unit still points to an older Cellar version, reattach it to the
new CLI as described above, even when the older executable still exists.
Leave it stopped. Confirm the current CLI recognizes the unit with
`service status`. Use the original installation directory, options and
environment for the following steps.

1. Preview the new CLI with `service install --user --private-executable --dry-run`
   and your original arguments. Check the executable, working directory,
   configuration and listener. For a custom Messaging Workspace, include
   `--config`. Preserve Workboard's database, `--private-default-db` if
   present, actor and sign-in options. For Router, export the original
   policy path as `SOULSTEADS_ROUTER_CONFIG` and keep dashboard options.
2. Use the CLI controlling the existing service to run `service stop`.
   Back up the unit, configuration and stopped data, including any private
   executable and its matching archive. Then run `service uninstall --yes`
   with that CLI to remove the old definition.
3. Repeat the reviewed installation with the new CLI, omitting `--dry-run`.
   Run `systemctl --user daemon-reload` and inspect the new unit. Use
   `service enable` only if you want startup at login, and `service start`
   when ready. Check sign-in and a saved conversation, issue or route.
   Keep the backups until you verify the result.

## Supported platforms

All published native entries in the table below support Intel and Apple Silicon macOS,
plus Linux x86-64 and ARM64. On Linux, check the glibc floor for the product you choose.

| Native package | Linux minimum | What to check after installation |
|---|---|---|
| Agent Messaging 0.7.0 | glibc 2.39 | Homebrew tests each native runner; package share retains `LICENSE`, `NOTICE`, `MPL-SOURCE.md`, and dependency notice index. |
| Chat Connector developer fixtures 0.2.0 | glibc 2.34 | [Release notes](https://github.com/soulsteads/soulsteads-chat-connector/releases/tag/v0.2.0): developer setup and macOS signing. |
| Agent Computer 0.3.0 | glibc 2.39 | [Release notes](https://github.com/soulsteads/soulsteads-agent-computer/releases/tag/v0.3.0): CLI/package scope only; guest persistence and browser takeover are not qualified. |
| ACP CLI 0.2.0 | glibc 2.39 | [Release notes](https://github.com/soulsteads/soulsteads-acp/releases/tag/v0.2.0): setup and macOS signing. |
| Agent Workboard 0.5.0 | glibc 2.39 | [Release notes](https://github.com/soulsteads/soulsteads-agent-workboard/releases/tag/v0.5.0): setup and macOS signing. |
| Agent Forge 0.4.0 | glibc 2.39 | Configure a dedicated PostgreSQL database before starting Forge. |
| Agent Gateway 0.2.0 | glibc 2.38 | Installs `soulsteads-agent-gateway` and retains the release notices. |
| Agent Harness 0.3.0 | glibc 2.39 | Installs `soulsteads-harness` and retains the release notices. |
| Model Router 0.4.0 | glibc 2.34 | Package share retains the project license, notice, LiteLLM license and dependency notices. |
| Agent Manager 0.2.0 | glibc 2.39 | Installs the CLI and retains its license, notice and dependency notices under package share. Use the tagged Manager guide to set up a service or enroll machines. |

**Python packages and the separate Rust preview**

- **Agent Home 0.4.0:** Homebrew-supported macOS and Linux systems with Homebrew's `python@3.11`. The wheel is platform-independent and requires Python 3.11 or newer. The formula installs the dependency-free base package only. Formula install/test CI runs natively on macOS Intel (`macos-15-intel`), macOS ARM (`macos-15`), and Ubuntu 24.04 on x86-64 and ARM64. The installed package retains its `LICENSE` and `NOTICE` under package share.
- **Agent Skillstore 0.3.0** uses Homebrew's `python@3.12` and installs `soulsteads-skillstore` and `skillstore` from the verified archive and its packaged Python dependencies.
- **Skillstore Rust preview 0.2.0-beta.1** is opt-in via `brew install --formula soulsteads/tools/soulsteads-agent-skillstore-rust`. It preserves the packaged plugins and integrations and exposes only `soulsteads-skillstore-rust`. The stable formula and its two commands stay separate.

On Intel macOS with existing Python.org or older OpenSSL command links,
prepare Agent Home's Brew dependencies without linking them globally.
This also covers installed dependencies that Brew needs to upgrade.
Run in Bash before installing Agent Home:

```bash
(
dependencies=$(brew deps --include-build python@3.11)
while IFS= read -r dependency; do
  if [[ "$dependency" =~ ^openssl(@[0-9]+(\.[0-9]+)*)?$ ]]; then
      brew install --skip-link "$dependency" </dev/null || exit 1
  fi
done <<< "$dependencies"
brew install --skip-link --skip-post-install python@3.11
)
```

The Python 3.11 post-install step also writes global commands. Skipping it keeps
those links intact. Agent Home uses Brew's opt interpreter to create its own
virtual environment and installs the verified wheel with private pip. An Intel runner may need to
build Python from source when a compatible bottle is unavailable.

For the corresponding Python 3.12 procedure on Intel macOS, see the [stable Skillstore release guide](https://github.com/soulsteads/soulsteads-agent-skillstore/blob/v0.3.0/docs/release-channels.md).

Use Homebrew's normal `brew uninstall` command to remove a formula. Removing Homebrew packages does not delete agent homes or configuration that you created separately.

## Agent Home optional extras

The formula installs the tagged v0.4.0 wheel without optional extras. Ordinary Home commands do not need a Python runtime dependency beyond Python itself. Extras are opt-in and should be installed in a separate Python environment from the v0.4.0 source distribution, not injected into Homebrew's managed virtual environment:

- `hermes`: `PyYAML>=6.0.2,<7` for Hermes profile imports.
- `settings`: `tomlkit>=0.12,<1` for format-preserving TOML editing.
- `vault`: `SecretStorage>=3.3.3,<4` on Linux for the optional credential vault.

For example, download and extract the tagged source archive, then install only the extras you need in your own virtual environment:

```sh
curl -fsSLO https://github.com/soulsteads/soulsteads-agent-home/releases/download/v0.4.0/soulsteads-0.4.0.tar.gz
tar -xzf soulsteads-0.4.0.tar.gz
python3 -m venv .venv
. .venv/bin/activate
cd soulsteads-0.4.0
python -m pip install '.[hermes,settings]'
```

Add `vault` only on Linux if that feature is needed. The release's `SHA256SUMS` manifest covers both its wheel and source archive; verify the archive against the matching entry before extraction when integrity verification is required.

## Safe first use

`brew test soulsteads/tools/soulsteads-agent-home` checks the installed help and notice files. Homebrew qualification separately creates a disposable Home and runs its offline structural verifier. Agent Messaging's formula test runs the binary's help command and checks the installed license/notice files; it does not configure credentials or run a bot.

For a personal Agent Home, choose an explicit path after installation and review the created files before connecting a runtime. Creating an Agent Home writes a local directory and initial Git commit; it does not install or launch the runtime.
