#!/usr/bin/env python3
"""Run two scripted workers and an independent reviewer against a real Workboard CLI."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import os
import subprocess
import tempfile


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('binary', type=lambda path: Path(path).resolve(strict=True))
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix='workboard-demo-') as name:
        scratch = Path(name)
        env = {'PATH': os.environ['PATH'], 'HOME': name, 'WORKBOARD_DB': str(scratch / 'board.sqlite3')}

        def cli(actor, op, **fields):
            result = subprocess.run([args.binary, 'run', '-'], input=json.dumps({'op': op, **fields}),
                                    env={**env, 'WORKBOARD_ACTOR': actor}, cwd=scratch,
                                    text=True, capture_output=True, check=True, timeout=10)
            output = json.loads(result.stdout)
            if not output['ok']:
                raise RuntimeError(f'{op} did not succeed')
            return output['result']

        for actor in ('reviewer', 'worker-a', 'worker-b'):
            cli('reviewer', 'agent_register', id=actor, name=actor)
        cli('reviewer', 'project_create', key='DEMO', name='Documentation demo')
        samples = ('red blue green', 'mint navy amber violet')
        expected_counts = {}
        for number, sample in enumerate(samples, 1):
            issue = cli('reviewer', 'issue_create', project='DEMO', kind='task',
                        title=f'Count words in sample {number}', description=sample)
            expected_counts[issue['key']] = len(sample.split())
            cli('reviewer', 'issue_transition', key=issue['key'], expected_revision=issue['revision'], state='ready')

        def worker(actor):
            claim = cli(actor, 'issue_claim', project='DEMO')['claimed']
            if claim is None:
                raise RuntimeError(f'{actor} found no ready work')
            key = claim['key']
            artifact = scratch / f'{key}.txt'
            artifact.write_text(f'{len(claim["description"].split())}\n', encoding='utf-8')
            submission = cli(actor, 'issue_submit', key=key, expected_revision=claim['revision'],
                             lease_token=claim['lease']['token'], summary='Wrote the demo artifact',
                             evidence=[{'reference': artifact.name, 'summary': 'Local text artifact'}])
            return actor, submission

        with ThreadPoolExecutor(2) as pool:
            submissions = list(pool.map(worker, ('worker-a', 'worker-b')))
        if {s['key'] for _, s in submissions} != {'DEMO-1', 'DEMO-2'}:
            raise RuntimeError('Workers did not claim distinct issues')
        for actor, item in sorted(submissions, key=lambda pair: pair[1]['key']):
            key = item['key']
            print(f'{key}: {actor} → {item["state"]}')
            if (scratch / f'{key}.txt').read_text(encoding='utf-8') != f'{expected_counts[key]}\n':
                raise RuntimeError(f'{key}: artifact did not match the request')
            reviewed = cli('reviewer', 'issue_review', key=key, expected_revision=item['revision'],
                           submission_id=item['submission']['id'], approved=True, note='Checked the actual file')
            cli('reviewer', 'issue_transition', key=key, expected_revision=reviewed['revision'], state='done')
            closed = cli('reviewer', 'issue_get', key=key)['issue']
            if closed['state'] != 'done' or closed['review']['actor'] != 'reviewer':
                raise RuntimeError(f'{key}: persisted review or terminal state did not match')
            print(f'{key}: {closed["review"]["actor"]} → {closed["state"]}')


if __name__ == '__main__':
    main()
