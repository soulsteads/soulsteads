# Shared CLI installers

Use the shared installers when you want a published CLI without cloning its
source repository. Start with the [release catalog](../RELEASES.md) to choose
an exact download and the setup guide that matches your version.

**Installation is not activation.** CLI installation keeps service and registry
enrollment separate. Configure your servers, credentials and databases only
after the installed CLI starts successfully.

| I want to… | Go to |
|---|---|
| Install using the shared script | [Bash](#bash) |
| Install with a package manager | [Homebrew](#homebrew) |
| Find a particular product, version and platform | [Agent Messaging](#agent-messaging-091) through [Agent Manager](#agent-manager-040) below |
| Update or restore an earlier version | [Upgrades and rollback](#upgrades-and-rollback) |
| Maintain the shared asset catalog | [Maintainer checks](#maintainer-checks) |

## Bash

For the current stable version, use the one-line installer in the product
README. For example, install Workboard as your normal user:

```sh
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads-agent-workboard/main/install.sh | bash
```

The version-specific commands below use the shared CLI installer. Run them
from [this repository](../install.sh) after checking out the source. To
see available packages, run `bash install.sh --list` for the published platform and tool
choices, or `bash install.sh --dry-run workboard` to preview one.
The native packages require `tar` and the reported Linux glibc minimum when
applicable. Python wheels require `uv` and Python 3.11 or newer. Check the
individual release before choosing a Python bundle or a Homebrew formula.
Run each install command separately. Continue to the CLI check only after the
installer prints its successful `Installed` message; a version from an older
installation is not evidence that a new install succeeded.
Downloads are checksum-pinned and installed in `~/.soulsteads/bin` by default.
The installer safely creates missing directories under your account and
refuses links or shared writable install directories. Add the new directory to
your PATH when prompted, ahead of old installs. Existing binaries in
`~/.local/bin` are not removed or overwritten. To retain an existing install
location, set an absolute `SOULSTEADS_BIN_DIR`. This changes only the shared Bash
installer; standalone installers and service configuration adopt the
[configuration layout](CONFIGURATION-LAYOUT.md) separately. Homebrew and Deb
packages retain package-manager-owned executable locations.

## Homebrew

```sh
brew tap soulsteads/tools https://github.com/soulsteads/soulsteads.git
brew install --formula soulsteads/tools/soulsteads-agent-home
```

Use [the Homebrew guide](HOMEBREW.md) to select a published formula. Available
platforms depend on that release's exact assets. The shared installer catalog
tracks native Linux x86-64 and ARM64 and macOS Intel and Apple Silicon.

<a name="agent-messaging-070"></a>

## Agent Messaging 0.9.1

```sh
bash install.sh messaging
```

After successful installation:

```sh
"$HOME/.soulsteads/bin/soulsteads-messaging" --version
```

The matching formula is `soulsteads/tools/soulsteads-agent-messaging`.
The archive supports Linux x86-64 and ARM64 with glibc 2.39 or newer, and
macOS Intel and Apple Silicon. The release notes cover backup, migration,
Debian packages and macOS signing. The setup guide covers provider credentials
and sender allowlists before starting the connector.

For a first local reply, sign in to your coding agent and follow the
[Private Workspace quickstart](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.9.1/docs/PRIVATE-WORKSPACE.md#quickstart-private-browser-no-chat-bot).
Follow the printed owner enrollment instructions. Saved backend changes may
require a restart. The current Workspace installer can explicitly reuse the
shared CLI with `--reuse-existing`; keep any existing Workspace intact.

[Agent Messaging v0.9.1 release](https://github.com/soulsteads/soulsteads-agent-messaging/releases/tag/v0.9.1) · [Messaging setup](https://github.com/soulsteads/soulsteads-agent-messaging/blob/2d2636a19e4c/docs/SETUP.md#before-you-start)

## Agent Home 0.4.2 and Model Router 0.4.0

Use either selector with the shared Bash installer:

```sh
bash install.sh home
```

After successful installation:

```sh
"$HOME/.soulsteads/bin/soulsteads" --version
```

Or install Router:

```sh
bash install.sh router
```

After successful installation:

```sh
"$HOME/.soulsteads/bin/soulsteads-router" --version
```

After tapping, the matching formulas are `soulsteads/tools/soulsteads-agent-home`
and `soulsteads/tools/soulsteads-model-router`. Agent Home uses
the verified Python wheel and requires Python 3.11 or newer. Model Router
supports Linux x86-64 and ARM64 with glibc 2.34 or newer and macOS Intel and
Apple Silicon. The Router release also has
[amd64](https://github.com/soulsteads/soulsteads-model-router/releases/download/v0.4.0/soulsteads-model-router_0.4.0-1_amd64.deb)
and [arm64](https://github.com/soulsteads/soulsteads-model-router/releases/download/v0.4.0/soulsteads-model-router_0.4.0-1_arm64.deb)
Debian packages. Agent Home's
[Debian package](https://github.com/soulsteads/soulsteads-agent-home/releases/download/v0.4.2/soulsteads-agent-home_0.4.2_all.deb)
supports either architecture. Check each download against its release's
`SHA256SUMS` before installation.

## Agent Harness 0.3.0

```sh
bash install.sh harness
```

After successful installation:

```sh
"$HOME/.soulsteads/bin/soulsteads-harness" --version
```

The matching formula is `soulsteads/tools/soulsteads-agent-harness`. The
native archive supports macOS Intel and Apple Silicon and Linux x86-64 or
ARM64 with glibc 2.39 or newer. Configure a model endpoint before the first
task. The release page includes Debian packages, native archives and checksums.

[Agent Harness workspace setup](https://github.com/soulsteads/soulsteads-agent-harness/blob/83362bfecdc0/docs/START-HERE.md#set-up-your-workspace) · [v0.3.0 release assets](https://github.com/soulsteads/soulsteads-agent-harness/releases/tag/v0.3.0)

## Agent Gateway 0.3.1

```sh
bash install.sh gateway
```

After successful installation:

```sh
"$HOME/.soulsteads/bin/soulsteads-agent-gateway" --version
```

The matching formula is `soulsteads/tools/soulsteads-agent-gateway`. The
native archive supports macOS Intel and Apple Silicon and Linux x86-64 or
ARM64 with glibc 2.39 or newer. See the release notes for Debian packages and
macOS signing information, then use the Gateway setup guide to configure it.

[Agent Gateway v0.3.1 release](https://github.com/soulsteads/soulsteads-agent-gateway/releases/tag/v0.3.1) · [Agent Gateway setup](https://github.com/soulsteads/soulsteads-agent-gateway/blob/8c1fce854349/docs/first-run.md)

The setup guide includes the reviewed documentation corrections made after the v0.3.1 release. The package tag and checksums are unchanged.

## Agent Skillstore 0.3.0

```sh
bash install.sh skillstore
```

After successful installation:

```sh
"$HOME/.soulsteads/bin/soulsteads-skillstore" --help
```

The Bash installer uses the Python wheel and supplies both
`soulsteads-skillstore` and `skillstore`. The Homebrew formula
`soulsteads/tools/soulsteads-agent-skillstore` supplies the same commands
with its packaged Python dependencies.

[Skillstore release channels](https://github.com/soulsteads/soulsteads-agent-skillstore/blob/76e5f0c76435/docs/release-channels.md)

### Skillstore Rust preview

The Rust preview is an opt-in install with its own command. Use a separate preview store.

```sh
bash install.sh skillstore-rust
```

After successful installation:

```sh
"$HOME/.soulsteads/bin/soulsteads-skillstore-rust" --help
```

The preview archive supports both macOS architectures and Linux x86-64 and
ARM64 with glibc 2.39 or newer. The optional Homebrew formula includes the
packaged plugins and integrations. Both the Bash and Homebrew preview
installers use the distinct `soulsteads-skillstore-rust` command.

```sh
brew install --formula soulsteads/tools/soulsteads-agent-skillstore-rust
soulsteads-skillstore-rust --version
```

[Skillstore Rust preview release](https://github.com/soulsteads/soulsteads-agent-skillstore/releases/tag/rust-v0.2.0-beta.1)

## Agent Forge 0.4.0

```sh
bash install.sh forge
```

After successful installation:

```sh
"$HOME/.soulsteads/bin/soulsteads-forge" --version
```

The matching formula is `soulsteads/tools/soulsteads-agent-forge`. The archive
supports macOS Intel and Apple Silicon and Linux x86-64 or ARM64 with glibc
2.39 or newer. Forge requires a dedicated PostgreSQL database before it can run
workflows. See the release notes for Debian packages and macOS signing details.

[Agent Forge v0.4.0](https://github.com/soulsteads/soulsteads-agent-forge/releases/tag/v0.4.0) · [Native package guide](https://github.com/soulsteads/soulsteads-agent-forge/blob/c11f3904dbe9/README.md#release-packages) · [Source-based workflow example](https://github.com/soulsteads/soulsteads-agent-forge/blob/c11f3904dbe9/README.md#manual-setup-from-source)

## Chat Connector developer fixtures 0.2.0

```sh
bash install.sh chat-connector
```

After successful installation:

```sh
"$HOME/.soulsteads/bin/soulsteads-chat-web-fixture" --help
"$HOME/.soulsteads/bin/soulsteads-chat-approval-fixture" --help
```

The matching formula is `soulsteads/tools/soulsteads-chat-connector`. Available
platforms are Linux x86-64 with glibc 2.34 or newer, Linux ARM64 with glibc 2.34 or newer, macOS Apple Silicon, macOS Intel.

These tools exercise the SDK with synthetic data. Installation starts neither a listener nor a provider connection. Download the separate source crate to integrate the library. Use the fixtures only on loopback.

[Chat Connector developer fixtures release](https://github.com/soulsteads/soulsteads-chat-connector/releases/tag/v0.2.0) · [Version-matched setup](https://github.com/soulsteads/soulsteads-chat-connector/blob/85f49a70668e/docs/RELEASES.md)

## Agent Computer 0.3.0

```sh
bash install.sh computer
```

After successful installation:

```sh
"$HOME/.soulsteads/bin/agent-computer" --version
```

The matching formula is `soulsteads/tools/soulsteads-agent-computer`. Available
platforms are Linux x86-64 with glibc 2.39 or newer, Linux ARM64 with glibc 2.39 or newer, macOS Apple Silicon, macOS Intel.

Running workspaces requires a Linux host and supported rootless container engine. The macOS build supplies the CLI. CLI installation leaves runtime and workspace settings alone.

This release is stable for its verified CLI/package scope. Actual Linux guest persistence and same-workspace browser takeover are not qualified end to end; Docker/KVM and microVM viewer capabilities remain previews. macOS packages provide the CLI, not a local guest engine.

[Agent Computer release](https://github.com/soulsteads/soulsteads-agent-computer/releases/tag/v0.3.0) · [Version-matched setup](https://github.com/soulsteads/soulsteads-agent-computer/blob/62a2980832be/packaging/README.md)

## ACP CLI 0.2.1

```sh
bash install.sh acp
```

After successful installation:

```sh
"$HOME/.soulsteads/bin/soulsteads-acp" --version
```

The matching formula is `soulsteads/tools/soulsteads-acp`. Available
platforms are Linux x86-64 with glibc 2.39 or newer, Linux ARM64 with glibc 2.39 or newer, macOS Apple Silicon, macOS Intel.

Configure credentials and choose a listener using the release's network guide. Rust callers can use the library from the reviewed source revision.

[ACP CLI release](https://github.com/soulsteads/soulsteads-acp/releases/tag/v0.2.1) · [Version-matched setup](https://github.com/soulsteads/soulsteads-acp/blob/f78e8fc65677/docs/RELEASES.md)

## Agent Workboard 0.5.0

```sh
bash install.sh workboard
```

After successful installation:

```sh
"$HOME/.soulsteads/bin/soulsteads-workboard" --version
```

The matching formula is `soulsteads/tools/soulsteads-agent-workboard`. Available
platforms are Linux x86-64 with glibc 2.39 or newer, Linux ARM64 with glibc 2.39 or newer, macOS Apple Silicon, macOS Intel.

SQLite is bundled. Running the installer leaves the dashboard stopped. Use Ubuntu 24.04 or a newer compatible Linux distribution for the archives. Debian packages declare their measured libc6 floor of 2.34. Back up the local database before an upgrade.

[Agent Workboard release](https://github.com/soulsteads/soulsteads-agent-workboard/releases/tag/v0.5.0) · [Version-matched setup](https://github.com/soulsteads/soulsteads-agent-workboard/blob/0f531205e95c/docs/native-releases.md)

<a name="agent-manager-020"></a>

## Agent Manager 0.4.0

For the pinned CLI package without a service, run this from the suite checkout:

```sh
bash install.sh manager
```

After successful installation:

```sh
"$HOME/.soulsteads/bin/soulsteads-agent-manager" --version
"$HOME/.soulsteads/bin/soulsteads-agent-manager" --help
```

For Homebrew, run `brew install --formula soulsteads/tools/soulsteads-agent-manager`
after tapping. Both installers support macOS Intel and Apple Silicon, and
Linux x86-64 and ARM64 with glibc 2.39 or newer. Debian users can also download the
published package for their architecture and verify it against the release
manifest. See the [packaged installation guide](https://github.com/soulsteads/soulsteads-agent-manager/blob/v0.4.0/docs/packaged-install.md)
and the [v0.4.0 assets](https://github.com/soulsteads/soulsteads-agent-manager/releases/tag/v0.4.0).

To start a local console, follow the [Manager service guide](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/service.md#first-install).
Use `--binary "$HOME/.soulsteads/bin/soulsteads-agent-manager"` with the
service installer to reuse this CLI, or pass the executable's actual
absolute path if you used a custom directory. Show the suite installer options with:

```sh
bash install.sh --help
```

## Upgrades and rollback

1. **Record and back up.** Check your installed command's version, save the old executable and private application state, and follow the product's tagged migration guide.
2. **Stop before replacing.** Stop any service before replacing the executable it uses.
3. **Choose the matching upgrade method.**
   - **Bash:** refuses to overwrite an unrelated native executable, so move the old copy aside yourself before installing to the same location. A failed download or checksum comparison leaves the old file intact.
   - **Python wheel:** keep the previous verified artifact and follow the version's upgrade instructions.
   - **Homebrew:** use normal update and upgrade commands with the fully qualified formula name. Keep a separate copy of any version you may need to restore before letting Homebrew remove older packages. On Linux, [check whether the Messaging, Workboard or Router service uses a versioned path or a private copy](HOMEBREW.md#linux-user-services-after-an-upgrade) before restarting it.
4. **Before rolling back:** check whether the new version changed persistent state before restarting an older binary.

The opt-in Skillstore Rust preview uses a separate selector, formula and
executable. Use a separate registry store for preview testing.

## Maintainer checks

Published portable asset pins are recorded with the exact tag, commit,
asset SHA-256, platform and archive member. Add a new pin after verifying
the published assets on the real target platforms. Scripts in
`scripts/install-catalog.mjs` and `scripts/render-lineup.mjs` render the
shell rows and native formulas. Run the generator in check mode and the
test suite before publishing. The four native hosted smoke jobs exercise
the current public assets and exact candidate tap. Entries with no verified
release stay out of the installer instead of substituting proposed filenames.
