#!/usr/bin/env bash
# Use preinstalled Brew or the pinned official installer on the ARM64 CI VM.
set -euo pipefail
if command -v brew >/dev/null; then exit 0; fi
[[ "${RUNNER_OS:-}" == Linux ]]
brew_bin=/home/linuxbrew/.linuxbrew/bin
if [[ ! -x "$brew_bin/brew" ]]; then
  [[ "${RUNNER_ARCH:-}" == ARM64 ]]
  installer="$RUNNER_TEMP/homebrew-install.sh"
  curl -qfsSL --proto '=https' --proto-redir '=https' --max-time 60 \
    https://raw.githubusercontent.com/Homebrew/install/6e00322e1cb8d4a9f048a35857771ab8a3f4eb00/install.sh -o "$installer"
  printf '%s  %s\n' 1a3e980f037257256f665a6dd3a67091d6f760e62459ea73c1bbd2e454c6530b "$installer" | sha256sum --strict --check
  sudo apt-get update
  sudo apt-get install --yes build-essential procps curl file git
  NONINTERACTIVE=1 bash "$installer"
fi
test -x "$brew_bin/brew"
printf '%s\n' "$brew_bin" >> "$GITHUB_PATH"
