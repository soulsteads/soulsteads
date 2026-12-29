#!/usr/bin/python3 -I
"""Run a trusted, single-owner Soulsteads installation in one Linux container."""

import argparse
import fcntl
import json
import os
from pathlib import Path
import secrets
import signal
import socket
import stat
import subprocess
import sys
import tempfile
import time

DATA = Path("/data")
RUNTIME = Path("/tmp/soulsteads")
DEFAULTS = {
    "router": 4011, "dashboard": 4012, "workboard": 7878, "skillstore": 8765,
    "forge": 8110, "gateway": 8081, "workload": 8080, "messaging": 8787, "manager": 7810, "acp": 7413,
}
SERVICES = ("router", "workboard", "skillstore", "forge", "gateway", "messaging", "acp", "manager")
LOCAL = "127.0.0.1"


class StartupError(Exception):
    pass


def private_dir(path):
    path.mkdir(mode=0o700, exist_ok=True)
    info = path.lstat()
    if not stat.S_ISDIR(info.st_mode) or info.st_uid != os.geteuid() or info.st_mode & 0o077:
        raise StartupError(f"{path} must be a private directory owned by this user (0700)")


def new_file(path, contents):
    with path.open("x", encoding="utf-8") as file:
        file.write(contents)
        file.flush()
        os.fsync(file.fileno())


def secret(path):
    info = path.lstat()
    if (not stat.S_ISREG(info.st_mode) or info.st_uid != os.geteuid()
            or info.st_nlink != 1 or info.st_mode & 0o077 or info.st_size > 16384):
        raise StartupError(f"Expected a private file at {path}")
    return path.read_text().strip()


def flag(name, default):
    value = os.environ.get(name, str(int(default))).lower()
    if value not in ("0", "false", "1", "true"):
        raise StartupError(f"{name} must be true, false, 1 or 0")
    return value in ("1", "true")


def settings():
    selected = os.environ.get("SOULSTEADS_SERVICES", ",".join(SERVICES)).split(",")
    if not set(selected) <= set(SERVICES) or len(set(selected)) != len(selected):
        raise StartupError("Choose distinct SOULSTEADS_SERVICES from " + ", ".join(SERVICES))
    if set(selected) & {"messaging", "acp"} and "router" not in selected:
        raise StartupError("Messaging and ACP use the bundled Router. Include router in SOULSTEADS_SERVICES.")
    show = flag("SOULSTEADS_WEB_UI", True)
    enabled = {s: flag(f"SOULSTEADS_{s.upper()}_WEB_UI", show) for s in SERVICES if s not in ("manager", "acp")}
    enabled["manager"] = enabled["acp"] = True
    ports = {}
    for name, default in DEFAULTS.items():
        value = os.environ.get(f"SOULSTEADS_{name.upper()}_PORT", str(default))
        if not value.isascii() or not value.isdecimal() or not 1024 <= int(value) <= 65535:
            raise StartupError(f"Invalid port for {name}. Choose 1024 through 65535.")
        ports[name] = int(value)
    return selected, enabled, ports


def listeners(selected, enabled, ports):
    result = {s: ports[s] for s in selected if s != "messaging" or enabled[s]}
    if "router" in selected and enabled["router"]:
        result["dashboard"] = ports["dashboard"]
    if "gateway" in selected:
        result["workload"] = ports["workload"]
    if len(set(result.values())) != len(result):
        raise StartupError("Select a different port for each listener.")
    return result


def environment(**extra):
    # Pass only the variables required by the selected service.
    keep = ("HOME", "PATH", "LANG", "FORGE_HOME", "WORKBOARD_DB", "SKILLSTORE_STORE")
    return {k: os.environ[k] for k in keep if k in os.environ} | {k: str(v) for k, v in extra.items()}


def command(*args, env=None, timeout=60):
    result = subprocess.run(args, env=env or environment(), stdin=subprocess.DEVNULL,
                            capture_output=True, text=True, timeout=timeout)
    if result.returncode:
        # Setup output may contain one-time codes or provider diagnostics.
        raise StartupError(f"{args[0]} {args[1]} failed (status {result.returncode}). "
                           "Check the private volume, settings and selected model.")
    return result.stdout


def setup_router(root, port):
    address = os.environ.get("SOULSTEADS_MODEL_URL")
    model = os.environ.get("SOULSTEADS_MODEL")
    if bool(address) != bool(model):
        raise StartupError("Set SOULSTEADS_MODEL_URL and SOULSTEADS_MODEL together.")
    if address:
        command("soulsteads-router", "setup", "connect", address, "--model", model,
                "--alias", "local-chat", "--port", str(port), "--directory", root,
                "--context", os.environ.get("SOULSTEADS_CONTEXT", "8192"),
                "--stream", "--tools", timeout=240)
    else:
        command("soulsteads-router", "setup", "init", root, "--port", str(port))
        print("Add your model in Router as local-chat. Verify streaming and tool calling.", flush=True)


def setup_harness(ports):
    harness = DATA / "harness"
    private_dir(DATA / "workspace")
    private_dir(harness)
    private_dir(harness / "state")
    config = harness / "agent.toml"
    if not config.exists():
        new_file(config, f'''[agent]
id = "local"
instructions = "Answer questions about the workspace. Cite files you read."

[provider]
base_url = "http://127.0.0.1:{ports['router']}/v1"
model = "local-chat"
api_key_env = "HARNESS_API_KEY"

[grants]
workspace = "/data/workspace"
tools = ["read_file"]
''')
    return config, harness / "state"


def setup_acp(root, ports):
    config, _ = setup_harness(ports)
    private_dir(root)
    private_dir(root / "state")
    new_file(root / "bearer", secrets.token_hex(32) + "\n")
    new_file(root / "server.json", json.dumps({
        "listen": f"{LOCAL}:{ports['acp']}", "token_file": str(root / "bearer"),
        "workspace": "/data/workspace", "program": "/usr/local/bin/soulsteads-harness",
        "args": ["--config", str(config), "--home", str(root / "state"), "acp"],
        "env": {"HOME": "/data/home"}, "pass_env": ["HARNESS_API_KEY"], "allow_approval": False,
    }, indent=2) + "\n")


def setup_messaging(root, ports, env):
    config, state = setup_harness(ports)
    command("soulsteads-messaging", "workspace", "setup", "--directory", root,
            "--prepare", "--port", str(ports["messaging"]), "--backend", "soulsteads",
            "--harness-config", config, "--harness-home", state, env=env)


def setup_manager(root, ports, selected):
    private_dir(root)
    new_file(root / "key", secrets.token_hex(32) + "\n")
    new_file(root / "owner-enrollment-required", "")
    new_file(root / "fleet.toml", '[[machine]]\nid = "local"\nlocal = "/data/manager/node.toml"\n')
    resources = ['id = "local"']
    for service in selected:
        if service == "acp":
            continue
        name = "console" if service == "manager" else service
        resources.append(f'[[resource]]\nid = "{name}"\nkind = "{service}"\nport = {ports[service]}')
    new_file(root / "node.toml", "\n".join(resources) + "\n")
    command("soulsteads-agent-manager", "check-inventory", root, "--port", str(ports["manager"]))


def setup_workboard(root):
    private_dir(root)
    def run(**payload):
        data = json.loads(command("soulsteads-workboard", "run", json.dumps(payload)))
        if not data.get("ok"):
            raise StartupError(f"Workboard {payload['op']} did not complete")
        return data["result"]
    run(op="agent_register", id="agent", name="Local operator")
    key = run(op="api_key_create", agent="agent", label="Local console")["api_key"]
    new_file(root / "console.key", key + "\n")


def setup_skillstore(root):
    private_dir(root)
    command("soulsteads-skillstore", "init", root / "registry", "--reviewer", "local-reviewer")
    command("soulsteads-skillstore", "--kind", "human", "token", "local-reviewer",
            "--token-file", root / "reviewer.token")


def setup_gateway(root):
    private_dir(root)
    new_file(root / "admin.key", secrets.token_hex(32) + "\n")
    new_file(root / "gateway.json", json.dumps({
        "routes": {"suite-release": {"method": "GET", "url": "https://api.github.com/repos/soulsteads/soulsteads"}},
        "agents": {"reader": ["suite-release"]},
    }, indent=2) + "\n")


def provision(name, root, selected, ports, env):
    marker = DATA / f".{name}.json"
    own_ports = [name] + {"router": ["dashboard"], "gateway": ["workload"],
                          "messaging": ["router"], "acp": ["router"]}.get(name, [])
    expected = {key: ports[key] for key in own_ports}
    if marker.exists():
        if json.loads(secret(marker)) != expected:
            raise StartupError(f"Use the saved {name} ports in {marker}. Existing configuration was preserved.")
        if not root.is_dir() or root.is_symlink():
            raise StartupError(f"Restore the missing {name} state before starting.")
        private_dir(root)
        return
    if root.exists() or root.is_symlink():
        raise StartupError(f"Found unrecognized or incomplete state at {root}. Inspect it before retrying.")
    print(f"Initializing {name}", flush=True)
    if name == "router":
        setup_router(root, ports[name])
    elif name == "messaging":
        setup_messaging(root, ports, env)
    elif name == "acp":
        setup_acp(root, ports)
    elif name == "manager":
        setup_manager(root, ports, selected)
    elif name == "workboard":
        setup_workboard(root)
    elif name == "skillstore":
        setup_skillstore(root)
    elif name == "gateway":
        setup_gateway(root)
    elif name == "forge":
        command("soulsteads-forge", "init")
    new_file(marker, json.dumps(expected) + "\n")


def service_spec(name, ports, enabled):
    root = DATA / name
    port = str(ports[name])
    env = environment(SOULSTEADS_WEB_UI=str(enabled[name]).lower())
    if name == "router":
        if enabled[name]:
            env.update(SOULSTEADS_ROUTER_DASHBOARD_PORT=str(ports["dashboard"]),
                       SOULSTEADS_ROUTER_DASHBOARD_STATE_DIR=str(root / "dashboard"),
                       SOULSTEADS_ROUTER_FIRST_ENDPOINT="1", SOULSTEADS_ROUTER_REQUIRE_SETUP_CODE="1")
        args = ["soulsteads-router", root / "config.yaml"]
    elif name == "workboard":
        args = ["soulsteads-workboard", "web", "--listen", f"{LOCAL}:{port}"]
    elif name == "skillstore":
        args = ["soulsteads-skillstore", "serve", "--host", LOCAL, "--port", port, "--private-read"]
    elif name == "gateway":
        env.update(GATEWAY_ADMIN_KEY_FILE=str(root / "admin.key"), GATEWAY_OPERATOR_DB=str(root / "operator.db"),
                   GATEWAY_ADMIN_BIND=f"{LOCAL}:{port}", GATEWAY_AGENT_BIND=f"{LOCAL}:{ports['workload']}")
        args = ["soulsteads-agent-gateway", root / "gateway.json"]
    elif name == "manager":
        args = ["soulsteads-agent-manager", "serve", root, "--port", port]
    elif name == "acp":
        env["HARNESS_API_KEY"] = secret(DATA / "router/client.key")
        args = ["soulsteads-acp", "serve", "--config", root / "server.json"]
    elif name == "messaging":
        env["HARNESS_API_KEY"] = secret(DATA / "router/client.key")
        # Give only Messaging access to connector credentials supplied by the owner.
        for key in ("TELEGRAM_BOT_TOKEN", "SLACK_BOT_TOKEN", "SLACK_APP_TOKEN", "DISCORD_BOT_TOKEN",
                    "MATRIX_ACCESS_TOKEN", "MATTERMOST_TOKEN"):
            if key in os.environ:
                env[key] = os.environ[key]
        args = ["soulsteads-messaging", "--serve", "--config", root / "workspace.json"]
    elif name == "forge":
        env["FORGE_DATABASE_URL"] = "postgresql://app@localhost:5432/forge?host=%2Ftmp%2Fsoulsteads&sslmode=disable"
        args = ["soulsteads-forge", "serve", "--host", LOCAL, "--port", port]
    else:
        raise StartupError(f"Unknown service {name}")
    return args, env


def connectors_configured():
    manifest = json.loads((DATA / "messaging/workspace.json").read_text())
    providers = ("telegram", "slack", "discord", "matrix", "mattermost", "whatsapp")
    return any(agent["config"].get(app, {}).get("enabled", False)
               for agent in manifest["agents"] for app in providers)


def listening(port):
    try:
        with socket.create_connection((LOCAL, port), timeout=0.5):
            return True
    except OSError:
        return False


def health(verbose):
    try:
        snapshot = json.loads(secret(RUNTIME / "ready.json"))
    except FileNotFoundError:
        if verbose:
            print("Suite is starting or stopped.")
        return 1
    problems = []
    for name, pid in snapshot["processes"].items():
        try:
            os.kill(pid, 0)
        except ProcessLookupError:
            problems.append(name)
    for name, port in snapshot["ports"].items():
        ready = listening(port)
        if not ready:
            problems.append(name)
        if verbose:
            suffix = {"dashboard": "/dashboard", "gateway": "/console"}.get(name, "/")
            scheme = "ws" if name == "acp" else "http"
            if name == "acp":
                suffix = "/acp"
            print(f"{name:12} {'listening' if ready else 'unavailable':12} {scheme}://{LOCAL}:{port}{suffix}")
    if verbose:
        for name in snapshot["disabled"]:
            print(f"{name} browser UI disabled")
        if snapshot["inactive"]:
            print("Messaging idle. No chat connector or Workspace listener is enabled.")
    return int(bool(problems))


class Suite:
    def __init__(self):
        self.processes = {}
        self.stopping = False

    def stop(self, _signum, _frame):
        self.stopping = True

    def spawn(self, name, args, env):
        self.processes[name] = subprocess.Popen(args, env=env, stdin=subprocess.DEVNULL,
                                                start_new_session=True)

    def check(self):
        for name, process in self.processes.items():
            status = process.poll()
            if status is not None:
                raise StartupError(f"{name} exited with status {status}. Stopping the suite.")

    def wait_for(self, test, message, timeout=60):
        deadline = time.monotonic() + timeout
        while not self.stopping:
            self.check()
            if test():
                return
            if time.monotonic() >= deadline:
                raise StartupError(message)
            time.sleep(0.2)
        raise InterruptedError

    def postgres(self):
        db = DATA / "postgres"
        if not db.exists():
            # Publish only a complete cluster. A failed init never replaces a database.
            with tempfile.TemporaryDirectory(dir=DATA) as stage:
                tmp = Path(stage) / "cluster"
                command("initdb", "-D", tmp, "--username=app", "--auth-local=peer",
                        "--auth-host=reject", "--locale=C.UTF-8", "--encoding=UTF8", timeout=150)
                tmp.rename(db)
        private_dir(db)
        self.spawn("postgres", ["postgres", "-D", db, "-k", RUNTIME, "-h", "",
                                "-c", "unix_socket_permissions=0700"], environment())
        options = ["--host", RUNTIME, "--username", "app", "--dbname", "postgres"]
        self.wait_for(lambda: subprocess.run(["pg_isready", *options, "-q"], env=environment(),
                                             timeout=5).returncode == 0,
                      "Forge's private PostgreSQL cluster did not start.")
        exists = command("psql", *options, "-XAt", "-c", "SELECT 1 FROM pg_database WHERE datname='forge'")
        if not exists.strip():
            command("createdb", "--host", RUNTIME, "--username", "app", "forge")

    def start(self):
        selected, enabled, ports = settings()
        expected = listeners(selected, enabled, ports)
        for name, port in expected.items():
            if listening(port):
                raise StartupError(f"Port {port} is in use. Choose a different {name} port.")
        idle = False
        for name in SERVICES:
            if self.stopping:
                return
            if name not in selected:
                continue
            args, env = service_spec(name, ports, enabled)
            provision(name, DATA / name, selected, ports, env)
            if name == "forge":
                self.postgres()
            if name == "messaging" and not enabled[name] and not connectors_configured():
                print("Messaging idle. No chat connector or Workspace listener is enabled.", flush=True)
                idle = True
                continue
            self.spawn(name, args, env)
        self.wait_for(lambda: all(map(listening, expected.values())), "A suite listener did not become ready.")
        snapshot = {"processes": {s: p.pid for s, p in self.processes.items()},
                    "ports": expected, "disabled": [s for s in selected if not enabled[s]], "inactive": idle}
        new_file(RUNTIME / "ready.json", json.dumps(snapshot))
        print("Suite listeners ready. Check model and connector readiness separately.", flush=True)
        health(True)
        sys.stdout.flush()
        while not self.stopping:
            self.check()
            time.sleep(0.25)

    def shutdown(self):
        (RUNTIME / "ready.json").unlink(missing_ok=True)
        # Give Forge time to close its connections before stopping PostgreSQL.
        for group in (False, True):
            children = [(key, val) for key, val in self.processes.items() if (key == "postgres") == group]
            for name, child in children:
                if child.poll() is None:
                    child.send_signal(signal.SIGINT if name in ("postgres", "router", "workboard") else signal.SIGTERM)
            deadline = time.monotonic() + 15
            for name, child in children:
                try:
                    child.wait(timeout=max(0, deadline - time.monotonic()))
                except subprocess.TimeoutExpired:
                    print(f"Timed out stopping {name}", file=sys.stderr)
                    child.kill()
                    child.wait()


def show_key(name):
    if not sys.stdout.isatty():
        raise StartupError("Use a private interactive terminal to view a credential.")
    paths = {"acp": "acp/bearer", "workboard": "workboard/console.key", "messaging": "messaging/login-key",
             "skillstore": "skillstore/reviewer.token", "gateway": "gateway/admin.key",
             "router": "router/dashboard/setup-code", "forge": "forge/config.json"}
    if name == "manager":
        os.execvp("soulsteads-agent-manager", ["soulsteads-agent-manager", "account-enrollment", "/data/manager"])
    value = secret(DATA / paths[name])
    if name == "forge":
        value = json.loads(value)["actors"]["operator"]["token"]
    print(value)


def main():
    os.umask(0o077)
    parser = argparse.ArgumentParser(description=__doc__)
    actions = parser.add_subparsers(dest="action", required=True)
    actions.add_parser("start", help="Initialize missing services and supervise the local suite")
    actions.add_parser("health", help="Exit successfully when all expected listeners are up")
    actions.add_parser("status", help="List the active loopback listeners")
    actions.add_parser("versions", help="Show the installed source revisions")
    actions.add_parser("key", help="Show a first-use credential in a private terminal").add_argument(
        "product", choices=SERVICES)
    args = parser.parse_args()
    if args.action in ("status", "health"):
        return health(args.action == "status")
    if args.action == "versions":
        print(Path("/opt/soulsteads/sources.lock").read_text(), end="")
        return 0
    if args.action == "key":
        show_key(args.product)
        return 0
    if not os.geteuid():
        raise StartupError("Run as the image user, not root.")
    private_dir(DATA)
    private_dir(DATA / "home")
    private_dir(RUNTIME)
    with (DATA / ".suite.lock").open("a") as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError as exc:
            raise StartupError("Another suite already holds the data volume.") from exc
        suite = Suite()
        signal.signal(signal.SIGTERM, suite.stop)
        signal.signal(signal.SIGINT, suite.stop)
        (RUNTIME / "ready.json").unlink(missing_ok=True)
        try:
            suite.start()
        except InterruptedError:
            if not suite.stopping:
                raise
        finally:
            suite.shutdown()
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, ValueError, KeyError, StartupError, subprocess.TimeoutExpired) as error:
        print(f"Suite startup: {error}", file=sys.stderr)
        sys.exit(1)
