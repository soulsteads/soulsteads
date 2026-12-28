#!/usr/bin/env bash
# Build the generated public site and catalog locally; no product install or deploy.
set -euo pipefail
ROOT=$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
# Shared, verified Platform build interface; no implicit submodule fetching.
source "$ROOT/vendor/soulsteads-build/build-common.sh"
platform_build_parse "$@"
if [[ "$PLATFORM_BUILD_HELP" == 1 ]]; then
    cat <<'EOF'
Usage: ./build.sh [--install-dir PATH] [--help]
Generate and verify the static site/catalog in the checkout (Node.js 24+).
Unchanged generated files are not rewritten. With --install-dir, export a
local soulsteads-site.tar.gz snapshot (Python 3); do not deploy or install products.
EOF
    exit 0
fi
cd "$ROOT"
node scripts/render-lineup.mjs
node scripts/render-lineup.mjs --check
node --check docs/assets/site.js
printf '%s\n' 'Static site and catalog ready in docs/ (no deployment).'
if [[ -n "$PLATFORM_BUILD_INSTALL_DIR" ]]; then
    temp=$(mktemp -d "${TMPDIR:-/tmp}/soulsteads-site.XXXXXXXX")
    trap 'rm -f -- "$temp/soulsteads-site.tar.gz"; rmdir -- "$temp"' EXIT
    python3 -B scripts/export-static-site.py "$temp/soulsteads-site.tar.gz"
    platform_build_install_file "$temp/soulsteads-site.tar.gz" soulsteads-site.tar.gz 0644
fi
