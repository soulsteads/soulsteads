# Shared CLI installers

Use the [release catalog](../RELEASES.md) for published downloads and the setup
guide that matches your version. CLI installation keeps service and registry
enrollment separate. Configure your servers, credentials and databases only
after the installed CLI starts successfully.

## Bash

Download the official installer and run it as your ordinary account:

```sh
curl -fsSL https://github.com/soulsteads/soulsteads/raw/main/install.sh -o soulsteads-install.sh && bash soulsteads-install.sh workboard
```

Run `bash soulsteads-install.sh --list` for the published platform and tool
choices, or `bash soulsteads-install.sh --dry-run workboard` to preview one.
The native packages require `tar` and the reported Linux glibc minimum when
applicable. Python wheels require `uv` and Python 3.11 or newer. Check the
individual release before choosing a Python bundle or a Homebrew formula.
Downloads are checksum-pinned and installed in `~/.local/bin` by default.
The installer safely creates missing directories under your account and
refuses links or shared writable install directories.

## Homebrew

```sh
brew tap soulsteads/tools https://github.com/soulsteads/soulsteads.git
brew install --formula soulsteads/tools/soulsteads-agent-home
```

Use [the Homebrew guide](HOMEBREW.md) to select a published formula. Available
platforms depend on that release's exact assets. The shared installer catalog
tracks native Linux x86-64 and ARM64 and macOS Intel and Apple Silicon.

## Agent Home and Model Router 0.4.0

Use either selector with the downloaded Bash installer:

```sh
bash soulsteads-install.sh home
"$HOME/.local/bin/soulsteads" --version
bash soulsteads-install.sh router
"$HOME/.local/bin/soulsteads-router" --version
```

After tapping, the matching formulas are `soulsteads/tools/soulsteads-agent-home`
and `soulsteads/tools/soulsteads-model-router`. Agent Home uses
the verified Python wheel and requires Python 3.11 or newer. Model Router
supports Linux x86-64 and ARM64 with glibc 2.34 or newer and macOS Intel and
Apple Silicon. The Router release also has
[amd64](https://github.com/soulsteads/soulsteads-model-router/releases/download/v0.4.0/soulsteads-model-router_0.4.0-1_amd64.deb)
and [arm64](https://github.com/soulsteads/soulsteads-model-router/releases/download/v0.4.0/soulsteads-model-router_0.4.0-1_arm64.deb)
Debian packages. Agent Home's
[Debian package](https://github.com/soulsteads/soulsteads-agent-home/releases/download/v0.4.0/soulsteads-agent-home_0.4.0_all.deb)
supports either architecture. Check each download against its release's
`SHA256SUMS` before installation.

## Agent Harness 0.2.0

```sh
bash soulsteads-install.sh harness
"$HOME/.local/bin/soulsteads-harness" --version
```

The matching formula is `soulsteads/tools/soulsteads-agent-harness`. The
native archive supports macOS Intel and Apple Silicon and Linux x86-64 or
ARM64 with glibc 2.39 or newer. Configure a model endpoint before the first
task. The release guide covers Debian packages and macOS verification.

[Agent Harness release guide](https://github.com/soulsteads/soulsteads-agent-harness/blob/726f4c2b5638e6c5c1953430af17d1c84e8aa1ca/docs/native-releases.md)

## Agent Gateway 0.2.0

```sh
bash soulsteads-install.sh gateway
"$HOME/.local/bin/soulsteads-agent-gateway" --version
```

The matching formula is `soulsteads/tools/soulsteads-agent-gateway`. The
native archive supports macOS Intel and Apple Silicon and Linux x86-64 or
ARM64 with glibc 2.38 or newer. See the release notes for Debian packages and
macOS signing information, then use the Gateway setup guide to configure it.

[Agent Gateway v0.2.0 release](https://github.com/soulsteads/soulsteads-agent-gateway/releases/tag/v0.2.0) · [Agent Gateway setup](https://github.com/soulsteads/soulsteads-agent-gateway/blob/40d2de1b687e02dfcfdade9d326dbd329b4b1ebb/README.md#try-it)

## Agent Manager 0.2.0

Install with the shared Bash installer and inspect the CLI:

```sh
curl -fsSL https://github.com/soulsteads/soulsteads/raw/main/install.sh -o soulsteads-install.sh && bash soulsteads-install.sh manager
"$HOME/.local/bin/soulsteads-agent-manager" --version
"$HOME/.local/bin/soulsteads-agent-manager" --help
```

For Homebrew, run `brew install --formula soulsteads/tools/soulsteads-agent-manager`
after tapping. Both installers support macOS Intel and Apple Silicon, and
Linux x86-64 and ARM64 with glibc 2.39 or newer. Debian users can also download the
published package for their architecture and verify it against the release
manifest. See the [packaged installation guide](https://github.com/soulsteads/soulsteads-agent-manager/blob/v0.2.0/docs/packaged-install.md)
and the [v0.2.0 assets](https://github.com/soulsteads/soulsteads-agent-manager/releases/tag/v0.2.0).

## Agent Skillstore: stable or Rust preview

`bash soulsteads-install.sh skillstore` installs the stable v0.3.0 Python wheel
and its existing command names. The Rust preview is a separate selection:
`bash soulsteads-install.sh skillstore-rust`. It installs only the distinct
`soulsteads-skillstore-rust` CLI from the verified beta archive. It does not
change the stable command or configure a registry. Use a fresh preview store
and follow the [tagged release-channel guide](https://github.com/soulsteads/soulsteads-agent-skillstore/blob/rust-v0.2.0-beta.1/docs/release-channels.md).
For the complete archive, bundled notices, or preview Homebrew formula, use
the [published beta](https://github.com/soulsteads/soulsteads-agent-skillstore/releases/tag/rust-v0.2.0-beta.1).

## Upgrades and rollback

Check your installed command's version, save the old executable and private
application state, and follow the product's tagged migration guide. Stop
any service before replacing the executable it uses. Bash refuses to
overwrite an unrelated native executable, so move the old copy aside
yourself before installing to the same location. A failed download or
checksum comparison leaves the old file intact. For a Python wheel, keep
the previous verified artifact and follow the version's upgrade instructions.

Use normal Homebrew update and upgrade commands with the fully qualified
formula name. Keep a separate copy of any version you may need to restore
before letting Homebrew remove older packages. Check whether the new version
changed persistent state before restarting an older binary.

Stable Python Skillstore keeps its established command names. A native Rust
preview uses a separate selector, formula, executable and registry test
store once its independently verified prerelease is listed. Selecting a
preview never replaces the stable CLI.

## Maintainer checks

Published portable asset pins are recorded with the exact tag, commit,
asset SHA-256, platform and archive member. Add a new pin after verifying
the published assets on the real target platforms. Scripts in
`scripts/install-catalog.mjs` and `scripts/render-lineup.mjs` render the
shell rows and native formulas. Run the generator in check mode and the
test suite before publishing. The four native hosted smoke jobs exercise
the current public assets and exact candidate tap. Entries with no verified
release stay out of the installer instead of substituting proposed filenames.
