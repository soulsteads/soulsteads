#!/usr/bin/env bash
set -euo pipefail

# Intel hosted images can carry foreign OpenSSL and Python command links.
# Use the dependency opt paths without rewriting prefix-wide commands.
if [[ $(uname -s):$(uname -m) != Darwin:x86_64 ]]; then
  exit 0
fi

python=python@3.11
dependencies=$(brew deps --include-build "$python")
while IFS= read -r dependency; do
  if [[ ! "$dependency" =~ ^openssl(@[0-9]+(.[0-9]+)*)?$ ]]; then
    continue
  fi
  # An installed but outdated keg can also trigger a conflicting upgrade.
  brew install --skip-link "$dependency" </dev/null
done <<< "$dependencies"
brew install --skip-link "$python" </dev/null
test -x "$(brew --prefix "$python")/bin/python3.11"
