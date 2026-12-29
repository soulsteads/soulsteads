# Released on GitHub

[Back to the Soulsteads lineup](README.md#tools-at-a-glance)

These are early releases. Open a release for available downloads and checksums. For a source install, check out the listed tag and follow its setup guide; guides on `main` can differ.

The [offline setup planner](README.md#print-a-setup-plan) can print the requirements, downloads, and matching guide for a single tool.

## Bash and Homebrew installation

The [shared Homebrew tap](docs/HOMEBREW.md) lists the formulas you can install
today. Bash `--list` reports the current pinned downloads and their supported
platforms. Use an exact tagged source guide for a tool without a download for
your host. See the [installer support guide](docs/INSTALLERS.md) for safe
upgrades, rollback and the current installer catalog scope.

## Bash installer

Run the installer as your normal user. To install Workboard without cloning the repository:

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads/main/install.sh | bash -s -- workboard
```

To [inspect the script](install.sh), open its source. To list the products or preview the install first:

```bash
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads/main/install.sh | bash -s -- --list
curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads/main/install.sh | bash -s -- --dry-run workboard
```

Continue only after the installer prints its successful `Installed` message; resolve any download or installation error first. The installer lists short names such as `home` and `workboard`. Older names such as `agent-home` and `agent-workboard` still work.

- The Bash installer needs `curl`, `stat`, and either `sha256sum` or `shasum`. Native archives also need `tar`. Run `--list` for pinned platforms and minimum glibc versions, or `--dry-run PRODUCT` to see the package selected for this machine. The Home and stable Skillstore wheel paths require `uv` and Python 3.11 or newer. `uv` may download wheel dependencies. See the tagged guide for source-install options.
- **Install location:** Commands go in `~/.soulsteads/bin` by default. Set `SOULSTEADS_BIN_DIR` to another absolute directory you own if needed. Install paths (including the wheel and `uv` tool directories) must not pass through symlinks or group/world-writable directories. Add the bin directory to `PATH` yourself if it isn't already there. The installer verifies the release asset against the SHA-256 pinned in the catalog. It doesn't invoke `sudo`, edit your shell startup files, provision databases or credentials, or start services.
- **Native updates:** The suite intentionally installs catalog pins, not the newest release. It will not replace a different existing executable. For the latest release, follow the selected product’s own root installer and upgrade guide. Preview the current suite pin with `curl -fsSL https://raw.githubusercontent.com/soulsteads/soulsteads/main/install.sh | bash -s -- --dry-run PRODUCT`. If a service uses the old executable, follow the product's backup and service upgrade instructions first. Move only the old executable aside and install into the same bin directory. Before resuming the service, confirm the installer reports the expected version and bin directory. The installer does not migrate or remove product data; follow the product's recovery guide before switching back after the new version has opened existing state.
- **Removal:** For native tools, remove the corresponding executable from the printed bin directory. For Python tools, use `uv tool uninstall soulsteads` or `uv tool uninstall soulsteads-agent-skillstore`. Keep the verified wheel in `${XDG_DATA_HOME:-$HOME/.local/share}/soulsteads/wheels` while its tool is installed; `uv` records that path. Neither step removes product data or configuration.

Once installed, follow the matching guide below for any configuration, dependencies, and first run.

<!-- release-catalog -->
## Agent Home

Keep your agent’s identity, instructions, skills, and configuration in files you control, with local Git history.

[Agent Home setup](https://github.com/soulsteads/soulsteads-agent-home/blob/v0.4.2/README.md#get-started) · [Release v0.4.2](https://github.com/soulsteads/soulsteads-agent-home/releases/tag/v0.4.2) · Python packages · Linux x86-64, Linux ARM64, macOS Apple Silicon, macOS Intel archives · Debian packages

**Before you start:** Python 3.11+, Git, and a supported agent runtime to launch it.

## Agent Messaging

Use your existing coding agent from Telegram, Matrix, Mattermost, Slack, Discord, WhatsApp, or the built-in web interface.

[Agent Messaging setup](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/SETUP.md#before-you-start) · [Release v0.7.0](https://github.com/soulsteads/soulsteads-agent-messaging/releases/tag/v0.7.0) · Linux x86-64, Linux ARM64, macOS Apple Silicon, macOS Intel archives · Debian packages

**Before you start:** A supported, authenticated coding agent. The private browser Workspace runs locally. A chat connector needs its own credentials and a nonempty sender allowlist. Guided Telegram setup needs Git, Rust/Cargo, Python 3.11+, and a Linux systemd user session or a logged-in macOS GUI session.

## Agent Workboard

Give agents a shared issue board with dependencies, one active claim per issue, and a dashboard people can follow.

[Agent Workboard setup](https://github.com/soulsteads/soulsteads-agent-workboard/blob/v0.5.0/docs/native-releases.md) · [Release v0.5.0](https://github.com/soulsteads/soulsteads-agent-workboard/releases/tag/v0.5.0) · Linux x86-64, Linux ARM64, macOS Apple Silicon, macOS Intel archives · Debian packages

**Before you start:** SQLite is bundled. Native archives support Ubuntu 24.04 or compatible Linux with glibc 2.39 or newer, and Intel and Apple Silicon Macs.

## Model Router

Route compatible requests to existing model servers through stable aliases, per-client access rules, and shared capacity limits.

[Model Router setup](https://github.com/soulsteads/soulsteads-model-router/blob/v0.4.0/docs/SETUP.md#prerequisites) · [Release v0.4.0](https://github.com/soulsteads/soulsteads-model-router/releases/tag/v0.4.0) · Linux x86-64, Linux ARM64, macOS Apple Silicon, macOS Intel archives · Debian packages

**Before you start:** An inference server and either Tailnet IPv4 or explicit loopback mode. A source build needs Rust/Cargo and a C toolchain.

## Agent Forge

Run one-off or recurring workflows, inspect step results, and recover carefully after an interruption.

[Agent Forge setup](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/README.md#release-packages) · [Release v0.4.0](https://github.com/soulsteads/soulsteads-agent-forge/releases/tag/v0.4.0) · Linux x86-64, Linux ARM64, macOS Apple Silicon, macOS Intel archives · Debian packages

**Before you start:** A dedicated PostgreSQL database and jq for the sample workflow. Linux archives need glibc 2.39 or newer.

## Agent Skillstore

Share reviewed, versioned Agent Skills across projects and harnesses. Preview an update before installing it and recover previous versions offline.

[Agent Skillstore setup](https://github.com/soulsteads/soulsteads-agent-skillstore/blob/v0.3.0/docs/quickstart.md#quickstart) · [Release v0.3.0](https://github.com/soulsteads/soulsteads-agent-skillstore/releases/tag/v0.3.0) · Python packages · Linux x86-64, Linux ARM64, macOS Apple Silicon, macOS Intel archives · Debian packages

**Before you start:** The wheel requires Python 3.11 or newer. Native packages have been tested on Linux and macOS, on x86-64 and ARM64. The local quickstart needs no model account, agent harness, or Agent Home.

**Opt-in Rust preview:** [rust-v0.2.0-beta.1](https://github.com/soulsteads/soulsteads-agent-skillstore/releases/tag/rust-v0.2.0-beta.1) · [Separate setup and data](https://github.com/soulsteads/soulsteads-agent-skillstore/blob/rust-v0.2.0-beta.1/docs/release-channels.md). Does not replace stable Python.

## Agent Manager

Manage enrolled Hermes, OpenClaw, and Soulsteads agents across machines through a private web console.

[Agent Manager setup](https://github.com/soulsteads/soulsteads-agent-manager/blob/v0.2.0/docs/packaged-install.md) · [Release v0.2.0](https://github.com/soulsteads/soulsteads-agent-manager/releases/tag/v0.2.0) · Linux x86-64, Linux ARM64, macOS Apple Silicon, macOS Intel archives · Debian packages

**Before you start:** macOS Intel or Apple Silicon, or Linux x86-64 or ARM64 with glibc 2.39 or newer.

## Agent Harness

Run a model with explicitly granted tools in a local workspace, then inspect or resume the session.

[Agent Harness setup](https://github.com/soulsteads/soulsteads-agent-harness/blob/v0.3.0/docs/START-HERE.md#set-up-your-workspace) · [Release v0.3.0](https://github.com/soulsteads/soulsteads-agent-harness/releases/tag/v0.3.0) · Linux x86-64, Linux ARM64, macOS Apple Silicon, macOS Intel archives · Debian packages

**Before you start:** macOS Intel or Apple Silicon, or Linux x86-64 or ARM64 with glibc 2.39 or newer. A model endpoint is needed for the first task.

## Agent Gateway

Let isolated agents call named external operations while provider credentials stay with the gateway.

[Agent Gateway setup](https://github.com/soulsteads/soulsteads-agent-gateway/blob/8c1fce8543496ef1335ecfd77a6af84e5804eecd/docs/native-releases.md) · [Release v0.3.1](https://github.com/soulsteads/soulsteads-agent-gateway/releases/tag/v0.3.1) · Linux x86-64, Linux ARM64, macOS Apple Silicon, macOS Intel archives · Debian packages

**Before you start:** Linux x86-64 or ARM64 with glibc 2.39+, or macOS Intel or Apple Silicon. Install the CLI first, then configure an owner-approved service and workload policy.
<!-- end-release-catalog -->

## Additional downloads

The [shared installer guide](docs/INSTALLERS.md) covers these additional commands. Each release has native archives for Linux and macOS on x86-64 and ARM64, plus Debian packages for Linux.

- **ACP CLI v0.2.1** provides commands for running a listener, connecting a client and bridging local stdio clients. Configure credentials and transport settings before starting a listener. [Release](https://github.com/soulsteads/soulsteads-acp/releases/tag/v0.2.1) · [Setup guide](https://github.com/soulsteads/soulsteads-acp/blob/f78e8fc656772b5c781107f5b457f588279c9880/docs/RELEASES.md)
- **Agent Computer v0.3.0** provides a CLI for persistent workspaces. Running a workspace requires Linux with rootless Podman or Docker. This release is stable for its verified CLI/package scope. Actual Linux guest persistence and same-workspace browser takeover are not qualified end to end; Docker/KVM and microVM viewer capabilities remain previews. macOS packages provide the CLI, not a local guest engine. [Release](https://github.com/soulsteads/soulsteads-agent-computer/releases/tag/v0.3.0) · [Setup guide](https://github.com/soulsteads/soulsteads-agent-computer/blob/62a2980832befc4ba2c3f1779fee0e39072aedae/packaging/README.md)
- **Chat Connector v0.2.0** provides two loopback developer fixtures that use synthetic data. Download the separate Cargo source package to integrate the SDK. [Release](https://github.com/soulsteads/soulsteads-chat-connector/releases/tag/v0.2.0) · [Setup and SDK guide](https://github.com/soulsteads/soulsteads-chat-connector/blob/85f49a70668e788eb765d929022eb41209f646a6/docs/RELEASES.md)
