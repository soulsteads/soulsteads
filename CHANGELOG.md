# Changelog

## 0.3.0

Changes since [v0.2.0](https://github.com/soulsteads/soulsteads/releases/tag/v0.2.0). This is a release of the shared catalog, installer and setup planner, not a combined agent runtime. Individual product releases retain their own versions and prerequisites.

### Easier installation and discovery

- Start with Agent Manager when managing multiple machines or use the standalone product installer for a single tool. Find version-matched setup guides and separate first-reply instructions for Slack, Discord and the private browser Workspace.
- Use simple root installer commands, with the deliberate suite selector still available to install one checksum-pinned product without starting a service. The shared installer rejects an incomplete streamed script before beginning setup; default native CLI installation uses `~/.soulsteads/bin`.
- Install Agent Harness v0.3.0 through the shared Bash installer or Homebrew. Other catalog release pins remain unchanged, including stable Python Skillstore and its separately selected Rust preview.
- Linux Homebrew user-service reattachment preserves existing state and waits for active operations; it does not implicitly start a stopped service.

### Documentation and developer tools

- Read the complete lineup in English or eight localized editions. The website now offers standalone product guides, historical demos with explicit version boundaries, practical first-use and migration guidance, and clearer mobile navigation.
- Build the site with `./build.sh`; an explicit install directory exports a deterministic static-site archive locally, without deploying it or installing products. The shared installer and build helper use verified, pinned Platform source components.
- The multiuser RFC and native networking documentation describe planned boundaries and qualification requirements, not production availability.

### Setup packages

- Reproduce the four platform-labelled setup archives and architecture-independent Debian setup package from the exact reviewed checkout. They contain the shared installer, pinned catalog, offline planner and legal files, not product binaries. Product installation still fetches and verifies the selected release over the network. The platform download reference uses schema 2 (tag and commit provenance rather than an untracked internal numeric release ID).

## 0.2.0

Changes since [v0.1.0](https://github.com/soulsteads/soulsteads/releases/tag/v0.1.0).

### Improvements

- Explore the lineup by capability and follow version-matched setup guides. The offline setup planner prints the requirements, asset links, and checksum steps for the tool you choose.
- View how the tools fit together in the architecture guide and connection diagrams. The refreshed site includes desktop and mobile layouts, the Telegram demo, and paths for keeping your existing coding agent.
- Use the shared Bash installer or the Soulsteads Homebrew tap. Release pins select checksum-verified packages for the tool and host you choose. The installer reports its selection with `--dry-run`.
- Install Agent Home and Model Router v0.4.0, Agent Harness and Agent Gateway v0.2.0, Agent Forge v0.4.0, and Agent Messaging v0.7.0. Messaging packages now cover Linux ARM64 as well as Linux x86-64 and both Mac architectures.
- Install Chat Connector developer fixtures v0.2.0 with the `chat-connector` Bash selector or the matching Homebrew formula.
- Install Agent Computer v0.2.0 with the `computer` Bash selector or the matching Homebrew formula.
- Install ACP CLI v0.2.0 with the `acp` Bash selector or the matching Homebrew formula.
- Install Agent Workboard v0.5.0 with the `workboard` Bash selector or the matching Homebrew formula.
- Install Skillstore stable v0.3.0 or opt in to the Rust preview with its own executable.
- Find Gateway and native Harness setup in the product lineup. The installer refuses to overwrite conflicting commands and reports the installed release version.
- Standardize the author and copyright attribution in `LICENSE` and `NOTICE`.

### Bug fixes

- Accept trailing slashes in configured installer directories and preserve Python and OpenSSL command links during Homebrew qualification.
- Keep Messaging connector examples, release links, and the installer pin on matching versions.
- Restore setup links when JavaScript is unavailable, improve keyboard navigation, and show copy feedback beside its control.

## 0.1.1 (superseded proposal)

The 0.2.0 release incorporates this proposal's changes since [v0.1.0](https://github.com/soulsteads/soulsteads/releases/tag/v0.1.0).

### Highlights

- List the released Soulsteads tools with version-matched guides and distinguish binary archives, Python packages, and source-only installs.
- Add an offline setup planner for selecting one tool and finding its requirements, release assets, checksums, and guide.
- Add release-specific setup links, portable setup and connection skills, and diagrams for optional product connections.
- Update the generated website and lineup, with navigation, onboarding and browser regression coverage.
- Standardize `LICENSE` and `NOTICE` with author Scott Glover and `Copyright (c) 2026 Soulsteads`. The Apache-2.0 terms are unchanged.

### Included commits

All commits already on the public default branch in this release range, before this version and attribution update. Unmerged branches are not included.

- [`1557644`](https://github.com/soulsteads/soulsteads/commit/1557644fc3364ba93731e08905d1de330de9713d) Publish the complete Soulsteads product lineup
- [`70a4129`](https://github.com/soulsteads/soulsteads/commit/70a412942d2fdca80ff385ed22ae629bda0b75a1) Present the tagged Soulsteads lineup and setup guides
