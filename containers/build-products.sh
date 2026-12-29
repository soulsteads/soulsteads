#!/bin/bash
# Build only the installed product entry points, from reviewed public commits.
set -euo pipefail
export CARGO_TARGET_DIR=/build/target GIT_TERMINAL_PROMPT=0
export CARGO_NET_RETRY=5 CARGO_NET_GIT_FETCH_WITH_CLI=true
release="$CARGO_TARGET_DIR/release"
out=/out/usr/local/bin
install -d "$out" /out/usr/share/doc /out/opt/soulsteads
cp /build/sources.lock /out/opt/soulsteads/

binary() {
    local name=$1
    shift
    cargo build --locked --release --bin "$name" "$@"
    install -m 0755 "$release/$name" "$out/$name"
}

build_product() (
    local name=$1 rev=$2
    [[ $name =~ ^soulsteads-[a-z-]+$ && $rev =~ ^[0-9a-f]{40}$ ]] || exit 2
    echo "Building $name at $rev"
    git init -q "/build/$name"
    cd "/build/$name"
    git remote add origin "https://github.com/soulsteads/$name.git"
    for retry in 1 2 3; do
        git fetch --no-tags --depth=1 origin "$rev" && break
        if [[ $retry == 3 ]]; then exit 1; fi
        sleep "$((retry * 5))"
    done
    git checkout --quiet --detach FETCH_HEAD
    test "$(git rev-parse HEAD)" = "$rev"
    local notices="/out/usr/share/doc/$name"
    install -d "$notices"
    install -m 0644 LICENSE NOTICE "$notices/"
    for extra in THIRD-PARTY-NOTICES THIRD-PARTY-NOTICES.sha256 THIRD_PARTY_NOTICES.md licenses third_party/LiteLLM-LICENSE.txt; do
        if [[ -e $extra ]]; then cp -R "$extra" "$notices/"; fi
    done
    case "$name" in
        soulsteads-acp) binary soulsteads-acp --features network ;;
        soulsteads-agent-computer) binary agent-computer ;;
        soulsteads-agent-home)
            cp -R soulsteads /out/opt/soulsteads/
            # Isolated interpreter mode prevents accidental imports from the working directory.
            printf '%s\n' '#!/usr/bin/python3 -I' 'import sys' \
                'sys.path.insert(0, "/opt/soulsteads")' 'from soulsteads.cli import main' \
                'raise SystemExit(main())' > "$out/soulsteads"
            chmod 0755 "$out/soulsteads" ;;
        soulsteads-agent-manager) binary soulsteads-agent-manager ;;
        soulsteads-agent-harness) binary soulsteads-harness ;;
        soulsteads-agent-forge) binary soulsteads-forge ;;
        soulsteads-agent-workboard) binary soulsteads-workboard ;;
        soulsteads-agent-gateway) binary soulsteads-agent-gateway ;;
        soulsteads-agent-skillstore)
            cd rust
            binary skillstore-rust
            mv "$out/skillstore-rust" "$out/soulsteads-skillstore"
            ln -s soulsteads-skillstore "$out/skillstore" ;;
        soulsteads-model-router) binary soulsteads-router ;;
        soulsteads-chat-connector)
            cargo build --locked --release --features web --example web_provider_fixture --example web_approval_fixture
            install -m 0755 "$release/examples/web_provider_fixture" "$out/soulsteads-chat-web-fixture"
            install -m 0755 "$release/examples/web_approval_fixture" "$out/soulsteads-chat-approval-fixture" ;;
        soulsteads-agent-messaging)
            binary soulsteads-messaging
            for adapter in claude codex opencode pi; do binary "$adapter-acp-rust"; done ;;
        *) echo "Unsupported product: $name" >&2; exit 2 ;;
    esac
)

while read -r product revision; do
    build_product "$product" "$revision"
done < /build/sources.lock
