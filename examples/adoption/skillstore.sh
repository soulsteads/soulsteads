#!/bin/sh
# Run with Skillstore v0.2.0 installed in a separate tool environment.
set -eu
umask 077
work=$(mktemp -d)
work=$(cd "$work" && pwd -P)
trap 'rm -rf -- "$work"' EXIT
trap 'exit 1' HUP INT TERM
export HOME="$work/home"
mkdir "$HOME"
cd "$work"
run_skillstore() {
    env -i HOME="$HOME" PATH="$PATH" LANG=C.UTF-8 soulsteads-skillstore "$@"
}
mkdir demo-skill
cat > demo-skill/SKILL.md <<'SKILL'
---
name: demo-skill
description: Summarize a short note in one sentence.
---
Read the note and write one sentence that preserves its main point.
SKILL
run_skillstore init ./registry --reviewer demo-reviewer >/dev/null
run_skillstore --store ./registry --actor demo-author submit ./demo-skill 1.0.0 \
    --source https://example.org/demo-skills.git --revision quickstart-v1 >/dev/null
run_skillstore --store ./registry --actor demo-reviewer review demo-skill 1.0.0 approve \
    --note 'Reviewed the synthetic instructions' >/dev/null
printf 'Approved demo-skill 1.0.0.\n'
run_skillstore --store ./registry preview demo-skill --version 1.0.0 --target ./skills >/dev/null
run_skillstore --store ./registry install demo-skill --version 1.0.0 --target ./skills >/dev/null
cmp demo-skill/SKILL.md skills/demo-skill/SKILL.md
printf 'Previewed and installed demo-skill; bytes match the source.\n'
run_skillstore uninstall demo-skill --target ./skills >/dev/null
# Remove access to the registry before demonstrating snapshot recovery.
mv ./registry ./registry-offline
test ! -e skills/demo-skill/SKILL.md
run_skillstore rollback demo-skill 1.0.0 --target ./skills >/dev/null
cmp demo-skill/SKILL.md skills/demo-skill/SKILL.md
run_skillstore status --target ./skills > status.json
python3 - <<'PY'
import json
from pathlib import Path

status = json.loads(Path('status.json').read_text())
matches = [row for rows in status.values() if isinstance(rows, list) for row in rows
           if row.get('version') == '1.0.0' and row.get('local') == 'clean']
assert len(matches) == 1, 'Expected one clean version 1.0.0 receipt'
PY
printf 'Restored demo-skill 1.0.0 offline: clean receipt, byte-identical file. No skill was executed.\n'
