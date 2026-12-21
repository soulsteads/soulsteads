# Homebrew installation

Agent Skillstore publishes release-specific formulas in its own repository. They are not part of this shared tap; use the [Skillstore release-channel guide](https://github.com/soulsteads/soulsteads-agent-skillstore/blob/v0.3.0/docs/release-channels.md) to choose stable Python or the separate Rust preview.

## Install

```sh
brew tap soulsteads/tools https://github.com/soulsteads/soulsteads.git
brew install --formula soulsteads/tools/soulsteads-agent-messaging
brew install --formula soulsteads/tools/soulsteads-agent-home
brew install --formula soulsteads/tools/soulsteads-agent-manager
brew install --formula soulsteads/tools/soulsteads-model-router
brew install --formula soulsteads/tools/soulsteads-agent-harness
brew install --formula soulsteads/tools/soulsteads-agent-gateway
```

Install each product independently by running only its qualified `brew install --formula` command after tapping. Qualified names avoid ambiguity and preserve the installed formula names used by existing Messaging users.

## Supported platforms

- **Agent Messaging 0.7.0:** macOS Apple Silicon and Intel; Linux x86-64 and ARM64 with glibc 2.39 or newer. The formula preserves the release `LICENSE`, `NOTICE`, `MPL-SOURCE.md`, and dependency notice index under Homebrew's package share directory.
- **Agent Home 0.4.0:** Homebrew-supported macOS and Linux systems with Homebrew's `python@3.11`. The wheel is platform-independent and requires Python 3.11 or newer. The Homebrew formula installs the dependency-free base package only. Formula install/test CI runs natively on macOS Intel (`macos-15-intel`), macOS ARM (`macos-15`), and Ubuntu 24.04 on x86-64 and ARM64. The installed package retains its `LICENSE` and `NOTICE` under package share.

- **Agent Gateway 0.2.0** runs on macOS Intel and Apple Silicon and Linux x86-64 and ARM64 with glibc 2.38 or newer. The formula installs `soulsteads-agent-gateway` and retains the release notices.
- **Agent Harness 0.2.0** runs on macOS Intel and Apple Silicon and Linux x86-64 and ARM64 with glibc 2.39 or newer. The formula installs `soulsteads-harness` and retains the release notices.
- **Model Router 0.4.0** runs on macOS Intel and Apple Silicon and Linux x86-64 and ARM64 with glibc 2.34 or newer. Package share retains the project license, notice, LiteLLM license and dependency notices.
- **Agent Manager 0.2.0:** macOS Intel and Apple Silicon, and Linux x86-64 and ARM64 with glibc 2.39 or newer. The formula installs the CLI and keeps its license, notice and dependency notices under package share. Use the tagged Manager guide to set up a service or enroll machines.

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
