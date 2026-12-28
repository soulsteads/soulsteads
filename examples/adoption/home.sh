#!/bin/sh
# Run with Agent Home v0.3.0 installed in a separate tool environment.
set -eu
umask 077
work=$(mktemp -d)
work=$(cd "$work" && pwd -P)
trap 'rm -rf -- "$work"' EXIT
trap 'exit 1' HUP INT TERM
export HOME="$work/home"
mkdir "$HOME"
agent="$work/reader"
run_home() {
    env -i HOME="$HOME" PATH="$PATH" LANG=C.UTF-8 GIT_CONFIG_NOSYSTEM=1 soulsteads "$@"
}
run_home create reader --runtime opencode --path "$agent" >/dev/null
printf '# Reader\n\nUse the label PORTABLE-FOX-42 when identifying this demo agent.\n' > "$agent/SOUL.md"
run_home config "$agent" --sync >/dev/null
run_home run "$agent" --dry-run > "$work/before.json"
run_home config "$agent" --runtime codex --sync >/dev/null
run_home run "$agent" --dry-run > "$work/after.json"
run_home verify "$agent" > "$work/verify.json"
python3 - "$work" <<'PY'
import json
from pathlib import Path
import sys

work = Path(sys.argv[1])
load = lambda file: json.loads(file.read_text())
agent = work / 'reader'
before, after = (load(work / f'{name}.json') for name in ('before', 'after'))
assert before['cwd'] == after['cwd'] == str(agent)
assert before['argv'][0] == 'opencode' and after['argv'][0] == 'codex'
assert 'SOUL.md' in load(agent / 'opencode.json')['instructions']
for file in ('SOUL.md', '.codex/config.toml'):
    assert 'PORTABLE-FOX-42' in (agent / file).read_text()
report = load(work / 'verify.json')
assert report['status'] == 'passed' and not report['activation_ready']
print(f'Launch preview: {before["argv"][0]} → {after["argv"][0]} (same Home)')
print('OpenCode references SOUL.md; Codex includes the same identity in its native config.')
print(f'Verification: {report["scope"]}; no harness launched.')
PY
