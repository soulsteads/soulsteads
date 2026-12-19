#!/usr/bin/env python3
"""Run Forge's release-readiness workflow on a real schedule in scratch PostgreSQL."""
import argparse
import json
import os
from pathlib import Path
from shlex import quote
import socket
import subprocess
import tempfile
import time
from urllib.error import URLError
from urllib.parse import urlencode
from urllib.request import build_opener, ProxyHandler


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for arg in ('forge', 'postgres_bin_dir', 'example_bundle'):
        parser.add_argument(arg, type=lambda s: Path(s).resolve(strict=True))
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix='forge-demo-') as name:
        root = Path(name)
        os.chmod(root, 0o700)
        if len(os.fsencode(root / '.s.PGSQL.5432')) >= 108:
            raise SystemExit('Choose a shorter private TMPDIR for the PostgreSQL socket.')
        home = root / 'home'
        home.mkdir(mode=0o700)
        pgdata = root / 'pg'
        # Do not open a PostgreSQL TCP listener or reuse a running cluster.
        clean = {'PATH': os.environ['PATH'], 'HOME': str(home), 'LC_ALL': 'C', 'FORGE_HOME': str(root / 'forge')}
        pg = args.postgres_bin_dir
        subprocess.run([pg / 'initdb', '-D', pgdata, '-A', 'trust', '-U', 'demo', '--no-locale', '-E', 'UTF8'],
                       env=clean, check=True, stdout=subprocess.DEVNULL, timeout=30)
        with socket.socket() as sock:
            sock.bind(('127.0.0.1', 0))
            port = sock.getsockname()[1]
        query = urlencode({'host': str(root), 'port': '5432', 'sslmode': 'disable'})
        env = {**clean, 'FORGE_DATABASE_URL': f'postgresql://demo@localhost:5432/postgres?{query}',
               'FORGE_URL': f'http://127.0.0.1:{port}'}
        def cli(*command):
            result = subprocess.run([args.forge, *command], cwd=root, env=env, text=True,
                                    capture_output=True, timeout=20)
            if result.returncode:
                raise RuntimeError(f'Forge {" ".join(command[:2])} failed: {result.stderr.strip()}')
            return result.stdout

        pgctl = [pg / 'pg_ctl', '-D', pgdata]
        try:
            subprocess.run([*pgctl, '-l', root / 'postgres.log', '-o',
                            f'-c listen_addresses= -k {quote(str(root))}', '-w', '-t', '15', 'start'],
                           env=clean, check=True, stdout=subprocess.DEVNULL, timeout=20)
            cli('init')
            cfg = json.loads((Path(env['FORGE_HOME']) / 'config.json').read_text())
            env['FORGE_TOKEN'] = cfg['actors']['operator']['token']
            with (root / 'forge.log').open('w+') as log:
                service = subprocess.Popen([args.forge, 'serve', '--port', str(port)], cwd=root, env=env,
                                           stdout=log, stderr=subprocess.STDOUT)
                try:
                    client = build_opener(ProxyHandler({}))
                    for _ in range(60):
                        if service.poll() is not None:
                            log.seek(0)
                            raise RuntimeError(f'Forge exited during startup: {log.read()}')
                        try:
                            with client.open(env['FORGE_URL'], timeout=1) as response:
                                if response.status == 200:
                                    break
                        except URLError:
                            time.sleep(.25)
                    else:
                        raise RuntimeError('Forge did not become ready')
                    cli('definitions', 'import', str(args.example_bundle), '--dry-run')
                    cli('definitions', 'import', str(args.example_bundle))
                    manual = cli('workflows', 'run', 'release-readiness', '--key', 'first-report', '--wait')
                    if 'Observed: example checklist ready' not in manual:
                        raise RuntimeError('Manual workflow output did not match')
                    print('Manual release-readiness run produced the expected report.')
                    cli('schedules', 'create', 'demo', '--work-id', 'release-readiness', '--cron', '*/10 * * * * *', '--tz', 'UTC')
                    report = 'Observed: example checklist ready'
                    for _ in range(45):
                        result = json.loads(cli('schedules', 'occurrences', 'operator.demo'))
                        if any(row['kind'] == 'due' and row['outcome'] == 'succeeded' and
                               row['run']['output']['output']['report'] == report for row in result['occurrences']):
                            cli('schedules', 'pause', 'operator.demo')
                            print(f'UTC due occurrence succeeded: {report}')
                            break
                        time.sleep(.5)
                    else:
                        raise RuntimeError('No scheduled workflow output within the demo window')
                finally:
                    if service.poll() is None:
                        service.terminate()
                        try:
                            service.wait(timeout=5)
                        except subprocess.TimeoutExpired:
                            service.kill()
                            service.wait()
        finally:
            if (pgdata / 'postmaster.pid').exists():
                subprocess.run([*pgctl, '-m', 'fast', '-w', 'stop'], env=clean, check=True,
                               stdout=subprocess.DEVNULL, timeout=20)


if __name__ == '__main__':
    main()
