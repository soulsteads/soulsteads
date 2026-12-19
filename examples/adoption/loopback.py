#!/usr/bin/env python3
"""Exercise the released Model Router or native Harness using loopback model fixtures."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import secrets
import socket
import subprocess
import tempfile
from threading import Event, Thread
import time
from urllib.error import URLError
from urllib.request import build_opener, ProxyHandler, Request


@contextmanager
def endpoint(handler):
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        worker = Thread(target=server.serve_forever)
        worker.start()
        try:
            yield f'http://127.0.0.1:{server.server_port}/v1'
        finally:
            server.shutdown()
            worker.join()


class Peer(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

    def reply(self, body, status=200):
        raw = json.dumps(body).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def completion(self, model, message):
        self.reply({'object': 'chat.completion', 'id': 'demo', 'created': 0, 'model': model,
                    'choices': [{'index': 0, 'message': {'role': 'assistant', **message},
                                 'finish_reason': 'tool_calls' if 'tool_calls' in message else 'stop'}]})

    def body(self):
        return json.loads(self.rfile.read(int(self.headers['Content-Length'])))


def router(binary, scratch, env):
    if len(os.fsencode(scratch / 'policy.json.policy.sock')) >= 108:
        raise SystemExit('Choose a shorter private TMPDIR for the router control socket.')
    held, release = Event(), Event()

    def peer(model):
        class Fixture(Peer):
            def do_GET(self):
                self.reply({'object': 'list', 'data': [{'id': model}]} if self.path == '/v1/models' else {'ok': True})

            def do_POST(self):
                body = self.body()
                if self.path != '/v1/chat/completions' or body.get('model') != model:
                    self.reply({'error': 'Unexpected route'}, 400)
                    return
                if body['messages'][-1].get('content') == 'First demo request':
                    held.set()
                    if not release.wait(12):
                        self.reply({'error': 'Fixture timed out'}, 500)
                        return
                self.completion(model, {'content': model})
        return Fixture

    with endpoint(peer('fixture-a')) as a, endpoint(peer('fixture-b')) as b:
        with socket.socket() as sock:
            sock.bind(('127.0.0.1', 0))
            port = sock.getsockname()[1]
        key = secrets.token_urlsafe(32)
        keyfile = scratch / 'client.key'
        keyfile.write_text(key + '\n')
        keyfile.chmod(0o600)
        policy = scratch / 'policy.json'
        routes = [{'name': name, 'kind': 'local', 'base_url': base, 'model': name,
                   'context_limit': 8192, 'safe_concurrency': 1, 'capabilities': ['text'],
                   'adapter_version': 'demo-fixture-v1',
                   'streaming': False, 'enabled': True} for name, base in [('fixture-a', a), ('fixture-b', b)]]
        policy.write_text(json.dumps({'listener_mode': 'loopback', 'bind': '127.0.0.1', 'port': port,
            'routes': routes, 'aliases': {'demo-chat': {'context_limit': 8192, 'capabilities': ['text'],
                'streaming': False, 'routes': [{'route': r['name'], 'priority': 10} for r in routes]}},
            'credentials': [{'name': 'demo', 'key_file': str(keyfile), 'aliases': ['demo-chat'], 'class': 'interactive',
                'requests_per_minute': 120, 'burst': 12, 'max_in_flight': 2, 'operator': True}]}))
        subprocess.run([binary, '--check-config', policy], cwd=scratch, env=env, check=True, timeout=10)
        client = build_opener(ProxyHandler({}))

        def request(path, data=None):
            req = Request(f'http://127.0.0.1:{port}/v1/{path}', data,
                          headers={'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json'})
            with client.open(req, timeout=15) as result:
                return json.load(result)

        def complete(text):
            body = {'model': 'demo-chat', 'messages': [{'role': 'user', 'content': text}], 'max_tokens': 16}
            result = request('chat/completions', json.dumps(body).encode())
            assert result['model'] == 'demo-chat', result
            return result['choices'][0]['message']['content']

        with (scratch / 'router.log').open('w+') as log:
            service = subprocess.Popen([binary, policy], cwd=scratch, env=env, stdout=log, stderr=subprocess.STDOUT)
            try:
                deadline = time.monotonic() + 15
                while time.monotonic() < deadline and service.poll() is None:
                    try:
                        if any(m['id'] == 'demo-chat' for m in request('models')['data']):
                            break
                    except URLError:
                        pass
                    time.sleep(.25)
                else:
                    raise RuntimeError('Router never advertised the test alias')
                # Wait for both initial probes: the first real request occupies one slot.
                time.sleep(1)
                with ThreadPoolExecutor(1) as pool:
                    first = pool.submit(complete, 'First demo request')
                    try:
                        if not held.wait(5):
                            raise RuntimeError('Neither fixture received the first request')
                        second = complete('Second demo request')
                    finally:
                        release.set()
                    first_model = first.result(timeout=10)
                assert {first_model, second} == {'fixture-a', 'fixture-b'}
                print(f'Same alias, two backends: {first_model} held one slot; {second} served the other request.')
            finally:
                if service.poll() is None:
                    service.terminate()
                    try:
                        service.wait(timeout=5)
                    except subprocess.TimeoutExpired:
                        service.kill()
                        service.wait()
                if service.returncode not in (0, -15):
                    log.seek(0)
                    print(log.read())


def harness(binary, scratch, env):
    note = 'Release notes belong in docs/.\n'

    class Fixture(Peer):
        def do_POST(self):
            body = self.body()
            messages = body['messages']
            if not any(m['role'] == 'tool' for m in messages):
                names = {tool['function']['name'] for tool in body['tools']}
                if 'read_file' not in names:
                    self.reply({'error': 'Missing read_file grant'}, 400)
                    return
                self.completion('fixture', {'tool_calls': [{'id': 'read-note', 'type': 'function',
                    'function': {'name': 'read_file', 'arguments': '{"path":"notes.txt"}'}}]})
            elif any('Release notes belong in docs/.' in str(m['content']) for m in messages if m['role'] == 'tool'):
                self.completion('fixture', {'content': 'Release notes belong in docs/ (notes.txt).'})
            else:
                self.reply({'error': 'Missing tool result'}, 400)

    project = scratch / 'project'
    project.mkdir()
    (project / 'notes.txt').write_text(note)
    config = scratch / 'agent.toml'
    config.write_text('''[agent]
id = "reader"
instructions = "Read the note using the granted tool."
[provider]
base_url_env = "HARNESS_BASE_URL"
model = "fixture"
[grants]
workspace = ''' + json.dumps(str(project)) + '\ntools = ["read_file"]\n')
    with endpoint(Fixture) as base:
        prefix = [binary, '--config', config, '--home', scratch / 'state']
        result = subprocess.run([*prefix, 'run', '--format', 'text', 'Read notes.txt and cite where release notes belong.'],
                                cwd=scratch, env={**env, 'HARNESS_BASE_URL': base}, text=True,
                                capture_output=True, check=True, timeout=30)
        assert 'Release notes belong in docs/ (notes.txt).' in result.stdout, result.stdout
        print(result.stdout.strip())
        assert (project / 'notes.txt').read_text() == note
        assert any(p.is_file() for p in (scratch / 'state').rglob('*.jsonl')), 'No journal found'
        print('The real runtime read the file and wrote a local journal. The model endpoint was scripted.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('demo', choices=('router', 'harness'))
    parser.add_argument('binary', type=lambda path: Path(path).resolve(strict=True))
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix='ss-') as name:
        scratch = Path(name)
        old = os.umask(0o077)
        try:
            {'router': router, 'harness': harness}[args.demo](args.binary, scratch,
                {'HOME': name, 'PATH': os.environ['PATH']})
        finally:
            os.umask(old)


if __name__ == '__main__':
    main()
