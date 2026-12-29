#!/usr/bin/env python3
"""Exercise the installed suite twice on a private network with one disposable volume."""
import argparse
from pathlib import Path
import secrets
import subprocess
import time

# All operations below use a freshly created volume. No host folder or published port.
PROBE = r'''
import http.client, json, os, pathlib, socket, stat, subprocess, sys, tomllib

web = sys.argv[1] == "on"
assert os.getuid() == 10001
assert stat.S_IMODE(os.stat("/data").st_mode) == 0o700
for p in ("acp/bearer", "router/client.key", "messaging/login-key", "workboard/console.key",
          "forge/config.json", "gateway/admin.key", "skillstore/reviewer.token", "skillstore/author.token", "manager/key"):
    f = pathlib.Path("/data", p)
    assert f.is_file() and not f.is_symlink() and f.stat().st_size, p
    assert stat.S_IMODE(f.stat().st_mode) == 0o600, p

assert (pathlib.Path("/data/skillstore/reviewer.token").read_bytes()
        != pathlib.Path("/data/skillstore/author.token").read_bytes())

def get(port, path, expected, html=False, headers=None):
    client = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
    client.request("GET", path, headers=headers or {})
    reply = client.getresponse()
    assert reply.status == expected, (port, path, reply.status)
    if html:
        mime = reply.getheader("Content-Type", "").lower()
        assert "text/html" in mime and mime.count("charset=") <= 1 and reply.read(1), port
    client.close()

for port, path in [(7878, "/"), (8765, "/"), (8110, "/"), (8081, "/console")]:
    get(port, path, 200 if web else 404, web)
for port, path in [(4012, "/dashboard"), (8787, "/login"), (7810, "/")]:
    if web:
        get(port, path, 200, True)
    else:
        with socket.socket() as sock:
            assert sock.connect_ex(("127.0.0.1", port)) != 0, port
if web:
    get(7810, "/api/fleet", 401)
inventory = tomllib.loads(pathlib.Path("/data/manager/fleet.toml").read_text())
apps = inventory.get("app", [])
expected = {
    "router": "4012/dashboard", "workboard": "7878/", "skillstore": "8765/",
    "forge": "8110/", "gateway": "8081/console", "messaging": "8787/",
} if web else {}
if web:
    assert len(apps) == len(expected)
    for app in apps:
        assert app["node"] == "local" and app["embed"] is False
        assert app["url"] == "http://127.0.0.1:" + expected.pop(app["resource"])
    assert not expected
get(4011, "/v1/models", 401)
get(7878, "/api/overview", 401)
workboard_key = pathlib.Path("/data/workboard/console.key").read_text().strip()
get(7878, "/api/overview", 200, headers={"Authorization": "Bearer " + workboard_key})
if web:
    get(8787, "/api/workspace", 401)
    get(8787, "/api/configuration", 401)
with socket.create_connection(("127.0.0.1", 7413), 3):
    pass
with socket.socket() as sock:
    assert sock.connect_ex(("127.0.0.1", 5432)) != 0
# Confirm both the application's data and the private PostgreSQL cluster survive a replacement.
def board(op, **values):
    output = subprocess.check_output(["soulsteads-workboard", "run", json.dumps(dict(op=op, **values))])
    data = json.loads(output)
    assert data.get("ok"), op
    return data["result"]
def sql(query):
    return subprocess.check_output(["psql", "-h", "/tmp/soulsteads", "-d", "forge",
                                    "-XAt", "-v", "ON_ERROR_STOP=1", "-c", query], text=True).strip()
if web:
    board("project_create", key="SMOKE", name="Persisted fixture")
    sql("CREATE TABLE suite_smoke (id int); INSERT INTO suite_smoke VALUES (17)")
assert "Persisted fixture" in json.dumps(board("project_list"))
assert sql("SELECT id FROM suite_smoke") == "17"
assert sql("SHOW listen_addresses") == ""
print("Verified loopback services, authentication, private data and persisted records with UI " + sys.argv[1])
'''


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("engine", choices=("docker", "podman"))
    parser.add_argument("image")
    args = parser.parse_args()
    suffix = secrets.token_hex(8)
    volume = "suite-data-" + suffix
    name = "suite-smoke-" + suffix
    options = ["--network", "none", "--read-only", "--tmpfs", "/tmp:rw,nosuid,nodev",
               "--cap-drop", "ALL", "--security-opt", "no-new-privileges",
               "--mount", f"type=volume,source={volume},target=/data"]

    def run(*cmd, check=True, script=None, timeout=60):
        return subprocess.run([args.engine, *cmd], input=script, text=True, timeout=timeout,
                              stdout=subprocess.PIPE, check=check)

    def launch(web, *extra):
        run("run", "-d", "--name", name, *options, *extra,
            *([] if web else ["-e", "SOULSTEADS_WEB_UI=false"]), args.image)
        deadline = time.monotonic() + 360
        while time.monotonic() < deadline:
            if run("inspect", "-f", "{{.State.Running}}", name).stdout.strip() != "true":
                raise RuntimeError("Suite exited before reporting ready")
            if run("exec", name, "soulsteads-suite", "health", check=False).returncode == 0:
                return
            time.sleep(2)
        raise RuntimeError("Suite readiness timed out")

    def execute(*cmd, **kw):
        return run("exec", name, *cmd, **kw).stdout

    def stop():
        run("stop", "-t", "40", name)
        assert run("inspect", "-f", "{{.State.ExitCode}}", name).stdout.strip() == "0"
        run("rm", name)

    run("image", "inspect", args.image)
    run("volume", "create", volume)
    try:
        # Simulate a host with only two products and verify the supervisor
        # refuses to stay green after one of its services has exited.
        subset = ["-e", "SOULSTEADS_SERVICES=workboard,manager"]
        launch(True, *subset)
        execute("python3", "-I", "-c", """
import json, os, pathlib, signal
state = json.loads(pathlib.Path('/tmp/soulsteads/ready.json').read_text())
assert set(state['ports']) == {'workboard','manager'}
assert not pathlib.Path('/data/postgres').exists()
os.kill(state['processes']['workboard'], signal.SIGINT)
""")
        assert run("wait", name, timeout=45).stdout.strip() == "1", "Unexpected service exit hidden"
        run("rm", name)
        wrong = run("run", "--rm", *options, *subset, "-e", "SOULSTEADS_WORKBOARD_PORT=7879",
                    args.image, check=False)
        assert wrong.returncode == 1, "Unexpected port change was accepted"
        fingerprint = None
        for web in (True, False):
            launch(web)
            lock = run("run", "--rm", *options, args.image, "start", check=False, timeout=12)
            assert lock.returncode == 1, "Second writer was not rejected"
            print(execute("soulsteads-suite", "status"), end="")
            assert execute("soulsteads-suite", "versions") == Path(__file__).with_name("sources.lock").read_text()
            for service in ("acp", "messaging", "manager", "router", "workboard", "skillstore", "skillstore-author",
                            "gateway", "forge"):
                result = run("exec", name, "soulsteads-suite", "key", service, check=False)
                assert result.returncode == 1 and not result.stdout, "Noninteractive credential display"
            result = run("exec", "-i", name, "python3", "-I", "-", "on" if web else "off", script=PROBE)
            print(result.stdout, end="")
            keys = execute("sha256sum", "/data/manager/key", "/data/acp/bearer", "/data/router/client.key",
                           "/data/gateway/admin.key", "/data/skillstore/reviewer.token", "/data/skillstore/author.token",
                           "/data/messaging/login-key",
                           "/data/forge/config.json", "/data/workboard/console.key")
            if fingerprint is not None:
                assert fingerprint == keys, "Replacement changed a saved identity"
            fingerprint = keys
            if web:
                execute("soulsteads", "--agents-dir", "/data/agents", "create", "reader", "--runtime", "opencode")
            execute("soulsteads", "--agents-dir", "/data/agents", "verify", "reader")
            stop()
        # A stopped backup must work in another, independently writable volume.
        backup = "suite-restore-" + suffix
        run("volume", "create", backup)
        try:
            run("run", "--rm", "--network", "none", "--read-only", "--cap-drop", "ALL",
                "-v", volume + ":/original:ro", "-v", backup + ":/data",
                "--entrypoint", "sh", args.image, "-ec", "cp -a /original/. /data/")
            options[-1] = f"type=volume,source={backup},target=/data"
            launch(False)
            run("exec", "-i", name, "python3", "-I", "-", "off", script=PROBE)
            execute("soulsteads", "--agents-dir", "/data/agents", "verify", "reader")
            stop()
        finally:
            if run("ps", "-aq", "--filter", "name=^" + name + "$").stdout.strip():
                run("rm", "-f", name, check=False)
            run("volume", "rm", backup)
        print("Suite image passed on " + args.engine)
    finally:
        if run("ps", "-aq", "--filter", "name=^" + name + "$").stdout.strip():
            run("rm", "-f", name, check=False)
        run("volume", "rm", volume)


if __name__ == "__main__":
    main()
