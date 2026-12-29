"""Offline layout, opt-out and credential-handling tests for the suite image."""
import io
import json
import os
from pathlib import Path
import tempfile
import tomllib
import unittest
from unittest.mock import patch

import suite


class LauncherTests(unittest.TestCase):
    def setUp(self):
        work = tempfile.TemporaryDirectory()
        self.addCleanup(work.cleanup)
        self.root = Path(work.name)
        self.enterContext(patch.object(suite, "DATA", self.root))
        self.enterContext(patch.dict(os.environ, {"HOME": str(self.root), "PATH": os.environ["PATH"]}, clear=True))

    def test_default_and_headless_listeners(self):
        selected, web, ports = suite.settings()
        self.assertEqual(suite.listeners(selected, web, ports), suite.DEFAULTS)
        os.environ["SOULSTEADS_WEB_UI"] = "false"
        selected, web, ports = suite.settings()
        self.assertFalse(web["manager"])
        self.assertFalse(web["router"])
        self.assertEqual(set(suite.listeners(selected, web, ports)),
                         {"router", "workboard", "skillstore", "forge", "gateway", "workload", "acp"})
        os.environ["SOULSTEADS_MESSAGING_WEB_UI"] = "1"
        self.assertIn("messaging", suite.listeners(*suite.settings()))
        os.environ["SOULSTEADS_MANAGER_WEB_UI"] = "1"
        self.assertIn("manager", suite.listeners(*suite.settings()))

    def test_invalid_configuration_prevents_startup(self):
        for name, value in [("SERVICES", "router,router"), ("SERVICES", "messaging"),
                            ("SERVICES", "acp"), ("SERVICES", "bogus"), ("SERVICES", ""),
                            ("WEB_UI", "maybe"), ("DASHBOARD_PORT", "70000"),
                            ("FORGE_PORT", "800"), ("MANAGER_PORT", "7878")]:
            with self.subTest(name=name, value=value), patch.dict(os.environ, {"SOULSTEADS_" + name: value}):
                with self.assertRaises(suite.StartupError):
                    suite.listeners(*suite.settings())

    def test_service_secrets_and_loopback(self):
        os.environ.update(TELEGRAM_BOT_TOKEN="test-marker", UNRELATED_VALUE="never-forward")
        credentials = {key: f"fixture-{key.lower()}" for key in suite.MATTERMOST_CALLBACK_CREDENTIALS}
        os.environ.update(credentials, MATTERMOST_NATIVE_OTHER_TOKEN="unrecognized")
        (self.root / "router").mkdir()
        key = self.root / "router/client.key"
        key.write_text("fake-client-key\n")
        key.chmod(0o600)
        selected, web, ports = suite.settings()
        for name in selected:
            args, env = suite.service_spec(name, ports, web)
            self.assertNotIn("UNRELATED_VALUE", env)
            self.assertNotIn("0.0.0.0", str(args) + str(env))
            self.assertNotIn("fake-client-key", str(args))
            self.assertEqual("HARNESS_API_KEY" in env, name in ("messaging", "acp"))
            self.assertEqual("TELEGRAM_BOT_TOKEN" in env, name == "messaging")
            self.assertEqual(env.get("SOULSTEADS_HARNESS_NATIVE_PROVIDERS"), "1" if name == "messaging" else None)
            self.assertTrue(credentials.keys().isdisjoint(env))
            _, callback_env = suite.service_spec(name, ports, web, mattermost_callback=True)
            self.assertEqual({key: value for key, value in callback_env.items() if key.startswith("MATTERMOST_NATIVE_")},
                             credentials if name == "messaging" else {})

    def test_saved_callback_port_is_checked_with_workspace_disabled(self):
        os.environ.update(SOULSTEADS_WEB_UI="false", SOULSTEADS_SERVICES="router,messaging")
        selected, enabled, ports = suite.settings()
        self.assertEqual(suite.listeners(selected, enabled, ports), {"router": 4011})
        root = self.root / "messaging"
        root.mkdir()
        saved = root / "workspace.json"
        native = {"callbackBase": "https://fixture.invalid", "teamId": "a" * 26, "listenPort": 17432}
        connector = {"enabled": True, "nativeControls": native}
        manifest = {"agents": [{"config": {"mattermost": connector}}]}
        suite.new_file(saved, json.dumps(manifest))

        callback = suite.MATTERMOST_CALLBACK
        self.assertEqual(suite.listeners(selected, enabled, ports), {"router": 4011, callback: 17432})
        with patch.object(suite, "listening", side_effect=lambda port: port == 17432), \
                patch.object(suite, "provision") as provision:
            self.assertTrue(suite.ready(callback, 17432))
            with self.assertRaisesRegex(suite.StartupError, "Port 17432 is in use.*callback listenPort"):
                suite.Suite().start()
            provision.assert_not_called()

        native["listenPort"] = ports["router"]
        saved.write_text(json.dumps(manifest))
        with self.assertRaisesRegex(suite.StartupError, "different port for each listener"):
            suite.listeners(selected, enabled, ports)
        self.assertEqual(suite.listeners(["router"], enabled, ports), {"router": 4011})

        del connector["nativeControls"]
        saved.write_text(json.dumps(manifest))
        self.assertEqual(suite.listeners(selected, enabled, ports), {"router": 4011})

    def test_compose_passes_the_mattermost_callback_credentials(self):
        compose = Path(__file__).resolve().parent.parent / "compose.yaml"
        entries = {line.strip().removeprefix("- ") for line in compose.read_text().splitlines()
                   if line.strip().startswith("- MATTERMOST_")}
        self.assertEqual(entries, {"MATTERMOST_TOKEN", *suite.MATTERMOST_CALLBACK_CREDENTIALS})

    def test_launch_then_restart_with_saved_headless_callback(self):
        os.environ.update(SOULSTEADS_SERVICES="router,messaging", MATTERMOST_NATIVE_USAGE_TOKEN="fixture-alias")
        router = self.root / "router"
        router.mkdir()
        suite.new_file(router / "client.key", "fixture-router-key")
        state = self.root / "runtime"
        state.mkdir()
        snapshot = state / "ready.json"
        connector_envs = []

        def launch():
            launcher = suite.Suite()
            with patch.object(suite, "RUNTIME", state), patch.object(suite, "provision"), \
                    patch.object(suite, "listening", return_value=False), \
                    patch.object(launcher, "spawn") as spawn, patch.object(launcher, "wait_for"), \
                    patch.object(suite, "health", side_effect=lambda _verbose: launcher.stop(None, None)):
                launcher.start()
            services = {name: env for name, _args, env in (call.args for call in spawn.call_args_list)}
            self.assertNotIn("MATTERMOST_NATIVE_USAGE_TOKEN", services["router"])
            connector_envs.append(services["messaging"])
            ports = json.loads(suite.secret(snapshot))["ports"]
            snapshot.unlink()
            return ports

        self.assertEqual(launch(), {"router": 4011, "dashboard": 4012, "messaging": 8787})
        self.assertNotIn("MATTERMOST_NATIVE_USAGE_TOKEN", connector_envs[0])
        root = self.root / "messaging"
        root.mkdir()
        suite.new_file(root / "workspace.json", json.dumps({"agents": [{"config": {
            "mattermost": {"enabled": True, "nativeControls": {"listenPort": 17432}},
        }}]}))
        os.environ["SOULSTEADS_MESSAGING_WEB_UI"] = "false"
        self.assertEqual(launch(), {"router": 4011, "dashboard": 4012, suite.MATTERMOST_CALLBACK: 17432})
        self.assertEqual(connector_envs[1]["MATTERMOST_NATIVE_USAGE_TOKEN"], "fixture-alias")

    def test_volume_ownership_and_reuse(self):
        selected, _, ports = suite.settings()
        gateway = self.root / "gateway"
        old = os.umask(0o077)
        self.addCleanup(os.umask, old)
        suite.provision("gateway", gateway, selected, ports, {})
        first = suite.secret(gateway / "admin.key")
        suite.provision("gateway", gateway, selected, ports, {})
        self.assertEqual(suite.secret(gateway / "admin.key"), first)
        with self.assertRaises(suite.StartupError):
            suite.provision("gateway", gateway, selected, ports | {"workload": 10000}, {})
        (gateway / "admin.key").chmod(0o644)
        with self.assertRaises(suite.StartupError):
            suite.secret(gateway / "admin.key")
        (self.root / "fixture").symlink_to(gateway)
        with self.assertRaises(suite.StartupError):
            suite.private_dir(self.root / "fixture")

    def test_partial_install_never_reinitialized(self):
        root = self.root / "gateway"
        root.mkdir()
        (root / "gateway.json").write_text("existing data")
        with self.assertRaises(suite.StartupError):
            suite.provision("gateway", root, suite.SERVICES, suite.DEFAULTS, {})
        self.assertEqual((root / "gateway.json").read_text(), "existing data")
        self.assertFalse((root / "admin.key").exists())

    def test_headless_messaging_starts_when_connector_is_enabled(self):
        root = self.root / "messaging"
        root.mkdir()
        for name in ("telegram", "slack", "matrix", "whatsapp", "discord", "mattermost"):
            for value in (True, False):
                (root / "workspace.json").write_text(json.dumps({
                    "agents": [{"config": {}}, {"config": {name: {"enabled": value}}}]
                }))
                self.assertEqual(suite.connectors_configured(), value)

    def test_acp_and_messaging_share_the_read_grant_but_separate_sessions(self):
        old = os.umask(0o077)
        self.addCleanup(os.umask, old)
        root = self.root / "acp"
        suite.setup_acp(root, suite.DEFAULTS)
        server = json.loads(suite.secret(root / "server.json"))
        client = json.loads(suite.secret(root / "client.json"))
        self.assertEqual(client["token_file"], server["token_file"])
        self.assertEqual(client["endpoint"], f"ws://{server['listen']}/acp")
        self.assertFalse(server["allow_approval"])
        profile, home = suite.setup_harness(suite.DEFAULTS)
        self.assertIn(str(profile), server["args"])
        self.assertNotIn(str(home), server["args"])
        self.assertIn('tools = ["read_file"]', suite.secret(profile))
        self.assertNotIn(suite.secret(root / "bearer"), suite.secret(profile))

    def prepare_messaging(self, *args, env):
        root = Path(args[args.index("--directory") + 1])
        profile = Path(args[args.index("--harness-config") + 1])
        state = Path(args[args.index("--harness-home") + 1])
        work = tomllib.loads(profile.read_text())["grants"]["workspace"]
        suite.private_dir(root)
        suite.new_file(root / "workspace.json", json.dumps({
            "agents": [{"id": "local", "config": {"telegram": {"enabled": False}, "acp": {
                "defaultBackend": "soulsteads", "backends": {"soulsteads": suite.harness_backend(profile, state, work)},
            }}}], "privateWorkspace": {"agents": ["local"], "owner": "unchanged-owner"},
        }))

    def test_reviewed_messaging_is_fresh_only_and_can_be_disabled_independently(self):
        root = self.root / "messaging"
        os.environ[suite.REVIEWED_FILES] = "true"
        with patch.object(suite, "command", side_effect=self.prepare_messaging) as run:
            suite.provision("messaging", root, suite.SERVICES, suite.DEFAULTS, {})
            run.assert_called_once()
            path = root / "workspace.json"
            reviewed = json.loads(suite.secret(path))
            self.assertIs(reviewed["privateWorkspace"]["toolApprovals"], True)
            config = self.root / "messaging-files/agent.toml"
            profile = tomllib.loads(suite.secret(config))
            self.assertTrue(profile["acp"]["steering"])
            self.assertEqual(profile["grants"]["tools"], list(suite.REVIEWED_TOOLS))
            self.assertEqual(profile["grants"]["approval"], dict.fromkeys(suite.REVIEWED_TOOLS, "ask"))
            self.assertEqual(profile["limits"]["deadline_secs"], 900)
            (self.root / "messaging-files/workspace/keep.txt").write_text("keep")

            os.environ.pop(suite.REVIEWED_FILES)
            suite.provision("messaging", root, suite.SERVICES, suite.DEFAULTS, {})
            run.assert_called_once()
            self.assertEqual(json.loads(suite.secret(path)), reviewed)
            with patch.dict(os.environ, {suite.REVIEWED_FILES: "false"}):
                with self.assertRaisesRegex(suite.StartupError, "disable-messaging-reviewed-files"):
                    suite.provision("messaging", root, suite.SERVICES, suite.DEFAULTS, {})

            backend = suite.messaging_harness(reviewed)
            saved = backend["args"][:]
            backend["args"][1] = "/operator/profile.toml"
            path.write_text(json.dumps(reviewed))
            with self.assertRaisesRegex(suite.StartupError, "settings differ"):
                suite.disable_messaging_reviewed_files()
            self.assertEqual(json.loads(suite.secret(path)), reviewed)
            backend["args"] = saved
            path.write_text(json.dumps(reviewed))

            original_profile = config.read_text()
            config.write_text(original_profile + "# reviewed operator edit\n")
            with self.assertRaisesRegex(suite.StartupError, "profile was customized"):
                suite.disable_messaging_reviewed_files()
            self.assertEqual(json.loads(suite.secret(path)), reviewed)
            config.write_text(original_profile)

            baseline = self.root / "harness/agent.toml"
            original_profile = baseline.read_text()
            baseline.write_text(original_profile.replace('tools = ["read_file"]', 'tools = ["write_file"]'))
            with self.assertRaisesRegex(suite.StartupError, "read-only Harness profile was customized"):
                suite.disable_messaging_reviewed_files()
            self.assertEqual(json.loads(suite.secret(path)), reviewed)
            baseline.write_text(original_profile)

            suite.disable_messaging_reviewed_files()
            read_only = json.loads(suite.secret(path))
            self.assertIs(read_only["privateWorkspace"]["toolApprovals"], False)
            self.assertEqual(read_only["privateWorkspace"]["owner"], "unchanged-owner")
            self.assertEqual(read_only["agents"][0]["config"]["telegram"], {"enabled": False})
            expected = suite.harness_backend(self.root / "harness/agent.toml", self.root / "harness/state",
                                             self.root / "workspace")
            self.assertEqual(suite.messaging_harness(read_only), expected)
            self.assertEqual((self.root / "messaging-files/workspace/keep.txt").read_text(), "keep")
            os.environ[suite.REVIEWED_FILES] = "true"
            suite.provision("messaging", root, suite.SERVICES, suite.DEFAULTS, {})
            run.assert_called_once()
            self.assertEqual(json.loads(suite.secret(path)), read_only)

    def test_default_messaging_does_not_offer_file_approvals(self):
        root = self.root / "messaging"
        with patch.object(suite, "command", side_effect=self.prepare_messaging):
            suite.provision("messaging", root, suite.SERVICES, suite.DEFAULTS, {})
        manifest = json.loads(suite.secret(root / "workspace.json"))
        self.assertNotIn("toolApprovals", manifest["privateWorkspace"])
        self.assertFalse((self.root / "messaging-files").exists())
        profile = tomllib.loads(suite.secret(self.root / "harness/agent.toml"))
        self.assertEqual(profile["grants"]["tools"], ["read_file"])
        self.assertNotIn("acp", profile)

    def ready_router(self, context=32768):
        runtime = self.root / "runtime"
        router = self.root / "router"
        suite.private_dir(runtime)
        suite.private_dir(router)
        self.enterContext(patch.object(suite, "RUNTIME", runtime))
        suite.new_file(runtime / "ready.json", json.dumps({"ports": {"router": 4011}, "processes": {"router": 123}}))
        suite.new_file(self.root / ".router.json", '{"router":4011,"dashboard":4012}')
        key = router / "client.key"
        suite.new_file(key, "fixture-scoped-key\n")
        config = router / "config.yaml"
        suite.new_file(config, json.dumps({
            "bind": "127.0.0.1", "port": 4011,
            "aliases": {"local-chat": {"streaming": True, "capabilities": ["tools"], "context_limit": context,
                                       "routes": [{"route": "local-model"}, {"route": "other-model"}]}},
            "routes": [{"name": name, "enabled": True, "streaming": True, "capabilities": ["tools"]}
                       for name in ("local-model", "other-model")],
            "credentials": [{"name": "suite-client", "key_file": str(key), "operator": False,
                             "aliases": ["local-chat"], "allowed_routes": ["local-model"]}],
        }))
        return key, config

    @staticmethod
    def router_status(state, *, operator=False, routes=("local-model",)):
        return json.dumps({
            "routes": {"local-model": {"state": state, "enabled": True},
                       "other-model": {"state": "serving", "enabled": True}},
            "credentials": {"suite-client": {"operator": operator, "aliases": {
                "local-chat": [{"route": route} for route in routes],
                "different-alias": [{"route": "other-model"}],
            }}},
        })

    @staticmethod
    def model_catalog(http, context=None):
        response = http.return_value.getresponse.return_value
        response.status = 200
        model = {"id": "local-chat", "model_info": {"mode": "chat"}}
        if context is not None:
            model["context_length"] = context
        response.read.return_value = json.dumps({"data": [model]}).encode()
        return response

    def test_background_start_checks_router_and_execs_with_fixed_authority(self):
        key, config = self.ready_router(32768)
        os.environ.update(TELEGRAM_BOT_TOKEN="ignored", HARNESS_API_KEY="wrong", HTTPS_PROXY="ignored")
        with patch.object(suite.os, "kill") as alive, patch.object(suite.http.client, "HTTPConnection") as http,                 patch.object(suite, "command", side_effect=[self.router_status("ready"), self.router_status("serving")]) as status,                 patch.object(suite.time, "sleep"), patch.object(suite.os, "execve") as execute:
            response = self.model_catalog(http)
            suite.background("start", ["--label", "review", "-"])
            alive.assert_called_once_with(123, 0)
            client = http.return_value
            http.assert_called_once_with("127.0.0.1", 4011, timeout=2)
            client.request.assert_called_once_with("GET", "/v1/models", headers={"Authorization": "Bearer fixture-scoped-key"})
            self.assertEqual(status.call_count, 2)
            self.assertEqual(status.call_args.args, (suite.ROUTER, "status", str(config), "--json"))
            self.assertNotIn("HARNESS_API_KEY", status.call_args.kwargs["env"])
            executable, args, env = execute.call_args.args
            profile = self.root / "background/agent.toml"
            self.assertEqual(executable, suite.HARNESS)
            self.assertEqual(args, [executable, "--config", str(profile), "--home", str(self.root / "background/state"),
                                    "background", "start", "--label", "review", "-"])
            self.assertEqual(set(env), {"PATH", "HOME", "HARNESS_API_KEY"})
            self.assertEqual(env["HARNESS_API_KEY"], "fixture-scoped-key")
            self.assertEqual(env["HOME"], str(self.root / "home"))
            parsed = tomllib.loads(suite.secret(profile))
            self.assertEqual(parsed["grants"]["workspace"], str(self.root / "background/workspace"))
            self.assertEqual(parsed["grants"]["approval"], dict.fromkeys(suite.REVIEWED_TOOLS, "ask"))
            self.assertEqual(parsed["limits"]["deadline_secs"], 7200)
            self.assertEqual(parsed["provider"]["max_tokens"], 4096)
            self.assertEqual(parsed["limits"]["compaction_max_output_tokens"], 4096)
            self.assertNotIn("acp", parsed)
            response.status = 401
            execute.reset_mock()
            with self.assertRaisesRegex(suite.StartupError, "did not advertise") as err:
                suite.background("start", ["-"])
            self.assertNotIn("fixture-scoped-key", str(err.exception))
            execute.assert_not_called()
            policy = json.loads(config.read_text())
            policy["credentials"][0]["operator"] = True
            config.write_text(json.dumps(policy))
            client.request.reset_mock()
            with self.assertRaisesRegex(suite.StartupError, "scoped local-chat"):
                suite.background("start", ["-"])
            client.request.assert_not_called()

            key.unlink()
            with patch.object(suite.subprocess, "call", return_value=0) as local:
                suite.background("cancel", ["task-id"])
                self.assertNotIn("HARNESS_API_KEY", local.call_args.kwargs["env"])
            client.request.assert_not_called()

    def test_unavailable_route_never_launches_even_if_other_routes_are_serving(self):
        self.ready_router()
        for state, routes, operator in [("ready", ("local-model",), False),
                                         ("serving", ("other-model",), False),
                                         ("serving", ("local-model",), True)]:
            with self.subTest(state=state, routes=routes, operator=operator),                     patch.object(suite.os, "kill"), patch.object(suite.http.client, "HTTPConnection") as http,                     patch.object(suite, "command", return_value=self.router_status(state, routes=routes, operator=operator)),                     patch.object(suite, "BACKGROUND_SERVING_WAIT", 0.01), patch.object(suite.os, "execve") as execute:
                self.model_catalog(http, 8192)
                with self.assertRaisesRegex(suite.StartupError, "No route authorized.*serving"):
                    suite.background("start", ["-"])
                execute.assert_not_called()
                self.assertFalse((self.root / "background").exists())

    def test_small_live_context_keeps_legacy_profiles_and_selects_compact(self):
        self.ready_router(32768)
        legacy, home, workspace = suite.reviewed_profile(4011, messaging=False, create=True)
        legacy_questions, _, _ = suite.reviewed_profile(4011, messaging=False, create=True, questions=True)
        original = {path: path.read_bytes() for path in (legacy, legacy_questions)}
        marker = home / "existing-receipt"
        suite.new_file(marker, "preserve")
        with patch.object(suite.os, "kill"), patch.object(suite.http.client, "HTTPConnection") as http,                 patch.object(suite, "command", return_value=self.router_status("serving")),                 patch.object(suite.os, "execve") as execute:
            self.model_catalog(http, 8192)
            for questions, name in [(False, "agent-compact.toml"), (True, "questions-compact.toml")]:
                opts = ["--questions"] if questions else []
                suite.background("start", [*opts, "--label", "review", "-"])
                executable, args, env = execute.call_args.args
                path = self.root / "background" / name
                self.assertEqual(args, [executable, "--config", str(path), "--home", str(home),
                                        "background", "start", "--label", "review", "-"])
                self.assertEqual(env["HARNESS_API_KEY"], "fixture-scoped-key")
                parsed = tomllib.loads(suite.secret(path))
                self.assertEqual(parsed["grants"]["workspace"], str(workspace))
                self.assertEqual(parsed["grants"]["approval"], dict.fromkeys(suite.REVIEWED_TOOLS, "ask"))
                expected = [*suite.REVIEWED_TOOLS, "ask_operator"] if questions else list(suite.REVIEWED_TOOLS)
                self.assertEqual(parsed["grants"]["tools"], expected)
                self.assertEqual(parsed["provider"]["max_tokens"], 1024)
                self.assertEqual(parsed["limits"]["compaction_max_output_tokens"], 1024)
                self.assertLess(parsed["limits"]["auto_compact_bytes"], parsed["limits"]["max_context_bytes"])
            compact = self.root / "background/agent-compact.toml"
            compact.write_text(suite.secret(compact) + "\n# customized\n")
            execute.reset_mock()
            with self.assertRaisesRegex(suite.StartupError, "profile was customized"):
                suite.background("start", ["-"])
            execute.assert_not_called()
            self.assertTrue(compact.read_text().endswith("# customized\n"))
        self.assertEqual({path: path.read_bytes() for path in original}, original)
        self.assertEqual(suite.secret(marker), "preserve")

    def test_continuation_keeps_the_original_capacity_profile_and_question_grants(self):
        self.ready_router()
        full, home, workspace = suite.reviewed_profile(4011, messaging=False, create=True)
        compact, _, _ = suite.reviewed_profile(4011, messaging=False, create=True, questions=True, compact=True)
        sessions = home / "agents/background/sessions"
        for path in (home / "agents", sessions.parent, sessions):
            suite.private_dir(path)
        full_id = "00000000-0000-0000-0000-000000000001"
        compact_id = "00000000-0000-0000-0000-000000000002"
        for session, instructions, questions in [(full_id, suite.BACKGROUND_INSTRUCTIONS, False),
                                                   (compact_id, suite.COMPACT_BACKGROUND_INSTRUCTIONS, True)]:
            tools = [*suite.REVIEWED_TOOLS, "ask_operator"] if questions else suite.REVIEWED_TOOLS
            suite.new_file(sessions / f"{session}.jsonl", json.dumps({
                "kind": "session_started", "agent_id": "background", "session_id": session, "workspace": str(workspace),
                "instructions": [["config:agent.instructions", suite.hashlib.sha256(instructions.encode()).hexdigest()]],
                "tools": sorted(tools),
            }) + "\n")
        with patch.object(suite, "background_route", return_value=("key", 32768)) as route,                 patch.object(suite.os, "execve") as execute:
            suite.background("start", ["--session", full_id, "-"])
            self.assertEqual(execute.call_args.args[1][2], str(full))
            suite.background("start", ["--questions", f"--session={compact_id}", "-"])
            self.assertEqual(execute.call_args.args[1][2], str(compact))
            execute.reset_mock()
            with self.assertRaisesRegex(suite.StartupError, "original --questions"):
                suite.background("start", ["--session", compact_id, "-"])
            route.return_value = ("key", 8192)
            with self.assertRaisesRegex(suite.StartupError, "full profile"):
                suite.background("start", ["--session", full_id, "-"])
            execute.assert_not_called()

    def test_question_and_answer_route_to_the_exact_or_original_profile(self):
        large, home, _ = suite.reviewed_profile(4011, messaging=False, create=True, questions=True)
        small, _, _ = suite.reviewed_profile(4011, messaging=False, create=True, questions=True, compact=True)
        original = large.read_bytes()
        task = "99999999-0000-0000-0000-000000000001"
        request = "99999999-0000-0000-0000-000000000002"
        matching = small

        def review(*args, **kwargs):
            self.assertEqual(args[5:], ("background", "question", "--", task))
            self.assertNotIn("HARNESS_API_KEY", kwargs["env"])
            if args[2] != str(matching):
                raise suite.StartupError("different profile digest")
            return '{"request":"fixture-request"}\n'

        with patch.object(suite, "background_router") as router, patch.object(suite, "command", side_effect=review) as checked,                 patch.object(suite.os, "execve") as execute, patch.object(suite.sys, "stdout", io.StringIO()) as stdout:
            suite.background("question", [task])
            self.assertIn("fixture-request", stdout.getvalue())
            self.assertEqual(checked.call_count, 2)
            suite.background("answer", [task, request, "2"])
            self.assertEqual(execute.call_args.args[1], [suite.HARNESS, "--config", str(small), "--home", str(home),
                                                         "background", "answer", task, request, "2"])
            self.assertNotIn("HARNESS_API_KEY", execute.call_args.args[2])
            matching = large
            suite.background("answer", [task, request, "2"])
            self.assertEqual(execute.call_args.args[1][2], str(large))
            large.write_text(suite.secret(large) + "\n# customized\n")
            execute.reset_mock()
            with self.assertRaisesRegex(suite.StartupError, "profile was customized"):
                suite.background("answer", [task, request, "2"])
            execute.assert_not_called()
            router.assert_not_called()
        self.assertNotEqual(large.read_bytes(), original)

    def test_background_blocks_hidden_and_authority_overriding_arguments(self):
        with patch.object(suite, "background_router") as router:
            for args in (["--config", "alternate"], ["--home=alternate"], ["--system"], ["-c", "alt"]):
                with self.assertRaisesRegex(suite.StartupError, "selects the profile and home"):
                    suite.background("start", args)
            with patch.object(suite.sys, "argv", ["soulsteads-suite", "background", "worker"]),                     patch.object(suite.sys, "stderr", io.StringIO()):
                with self.assertRaises(SystemExit) as result:
                    suite.main()
                self.assertEqual(result.exception.code, 2)
            router.assert_not_called()
            with patch.object(suite.subprocess, "call", return_value=0) as local:
                suite.background("list", [])
                self.assertEqual(local.call_args.args[0][-2:], ["background", "list"])
                self.assertNotIn("HARNESS_API_KEY", local.call_args.kwargs["env"])
                self.assertEqual(local.call_args.kwargs["stdin"], suite.subprocess.DEVNULL)
                suite.background("steer", ["task-id", "-"])
                self.assertEqual(local.call_args.args[0][-4:], ["background", "steer", "task-id", "-"])
                self.assertIsNone(local.call_args.kwargs["stdin"])
            router.assert_not_called()

    def test_background_question_help_and_flag_validation_need_no_router(self):
        with patch.object(suite, "background_router") as router, patch.object(suite.os, "execve") as execute:
            out = io.StringIO()
            with patch.object(suite.sys, "stdout", out):
                suite.background("start", ["--help"])
            self.assertIn("--questions", out.getvalue())
            self.assertEqual(execute.call_args.args[1], [suite.HARNESS, "background", "start", "--help"])
            for control, arguments in [("start", ["--questions=true", "-"]),
                                        ("start", ["--questions", "--questions", "-"]),
                                        ("question", ["--questions", "task-id"])]:
                with self.assertRaises(suite.StartupError):
                    suite.background(control, arguments)
            router.assert_not_called()

    def test_work_inspects_only_the_saved_project_without_router_or_grants(self):
        background = self.root / "background"
        workspace = background / "workspace"
        state = background / "state"
        for path in (background, workspace, state):
            suite.private_dir(path)
        question_profile = background / "questions.toml"
        suite.new_file(question_profile, "question-profile-original\n")
        marker = state / "existing-receipt"
        suite.new_file(marker, "preserve\n")
        os.environ.update(HARNESS_API_KEY="ignore", SOULSTEADS_HARNESS_CONFIG="ignore",
                          SOULSTEADS_HARNESS_HOME="ignore", HTTP_PROXY="ignore")
        inspected = []

        def run(args, *, env, stdin):
            config = Path(args[2])
            inspected.append(config)
            self.assertNotEqual(config.parent, background)
            self.assertEqual(config.parent.stat().st_mode & 0o777, 0o700)
            self.assertEqual(config.stat().st_mode & 0o777, 0o600)
            self.assertEqual(tomllib.loads(config.read_text()), {
                "agent": {"id": "background", "instructions": "Inspect recorded work."},
                "provider": {"kind": "openai-compat", "base_url": "http://127.0.0.1:1/v1", "model": "local-chat"},
                "grants": {"workspace": str(workspace), "tools": []},
            })
            self.assertEqual(args, [suite.HARNESS, "--config", str(config), "--home", str(state),
                                    "work", "--limit", "11", "--json"])
            self.assertEqual(env, {"HOME": str(self.root / "home"), "PATH": os.environ["PATH"]})
            self.assertEqual(stdin, suite.subprocess.DEVNULL)
            return 7

        with patch.object(suite, "background_router") as router, patch.object(suite, "background_route") as key, \
                patch.object(suite.subprocess, "call", side_effect=run) as execute:
            self.assertEqual(suite.work(11, True), 7)
            execute.assert_called_once()
            router.assert_not_called()
            key.assert_not_called()
        self.assertFalse(inspected[0].parent.exists())
        self.assertFalse((background / "agent.toml").exists())
        self.assertEqual(question_profile.read_text(), "question-profile-original\n")
        self.assertEqual(marker.read_text(), "preserve\n")

    def test_work_refuses_missing_and_untrusted_background_paths(self):
        with patch.object(suite.subprocess, "call") as execute:
            with self.assertRaisesRegex(suite.StartupError, "No complete suite-managed background"):
                suite.work(None, False)
            background = self.root / "background"
            self.assertFalse(background.exists())
            suite.private_dir(background)
            (background / "workspace").symlink_to(self.root)
            with self.assertRaisesRegex(suite.StartupError, "private directory"):
                suite.work(None, False)
            execute.assert_not_called()

    def test_work_cli_exposes_only_limit_and_json(self):
        with patch.object(suite, "work", return_value=0) as work, patch.object(suite.os, "geteuid", return_value=1), \
                patch.object(suite.sys, "argv", ["soulsteads-suite", "work", "--limit", "11", "--json"]):
            self.assertEqual(suite.main(), 0)
            work.assert_called_once_with(11, True)
        for arguments in (["--limit", "0"], ["--limit", "101"], ["--limit", "bad"],
                          ["--workspace", "elsewhere"], ["--config", "alternate"], ["--home", "elsewhere"],
                          ["--json=true"], ["--j"], ["start"]):
            with self.subTest(arguments=arguments), patch.object(suite, "work") as work, \
                    patch.object(suite.sys, "argv", ["soulsteads-suite", "work", *arguments]), \
                    patch.object(suite.sys, "stderr", io.StringIO()):
                with self.assertRaises(SystemExit) as exc:
                    suite.main()
                self.assertEqual(exc.exception.code, 2)
                work.assert_not_called()

    def test_model_inputs_and_timeouts_do_not_print_authority(self):
        for address in ("http://example.test", "http://owner:secret@127.0.0.1:8000",
                        "http://127.0.0.1:8000/v1?id=secret", "http://127.0.0.1:8000/v1/models"):
            with self.subTest(address=address), patch.dict(os.environ, SOULSTEADS_MODEL_URL=address,
                                                           SOULSTEADS_MODEL="model"), patch.object(suite, "command") as run:
                with self.assertRaises(suite.StartupError) as exc:
                    suite.setup_router(self.root / "router", 4011)
                run.assert_not_called()
                self.assertNotIn("secret", str(exc.exception))
        with patch.object(suite.subprocess, "run", side_effect=suite.subprocess.TimeoutExpired("secret", 10)):
            with self.assertRaises(suite.StartupError) as exc:
                suite.command("router", "setup", "secret")
            self.assertNotIn("secret", str(exc.exception))

    def test_enrollment_requires_a_private_terminal(self):
        with patch.object(suite.sys, "stdin") as tty, patch.object(suite, "provision") as setup:
            tty.isatty.return_value = False
            with self.assertRaisesRegex(suite.StartupError, "terminal"):
                suite.enroll_messaging()
            setup.assert_not_called()

    def test_owner_setup_sends_credentials_only_on_stdin(self):
        password = "Synthetic fixture password"
        with patch.object(suite.sys, "stdin"), patch.object(suite.sys, "stdout") as output, \
                patch("builtins.input", return_value="fixture-owner"), \
                patch.object(suite.getpass, "getpass", return_value=password), \
                patch.object(suite, "provision"), patch.object(suite, "service_spec", return_value=([], {})), \
                patch.object(suite.subprocess, "run") as run:
            run.return_value.returncode = 0
            suite.setup_owner()
            self.assertEqual(run.call_count, 3)
            for invocation in run.call_args_list:
                self.assertNotIn(password, str(invocation.args))
                self.assertNotIn(password, str(invocation.kwargs["env"]))
                self.assertEqual(json.loads(invocation.kwargs["input"]), {
                    "username": "fixture-owner", "password": password,
                })
            self.assertNotIn(password, str(output.write.call_args_list))

    def test_model_status_suggests_a_next_step_without_printing_the_policy(self):
        router = self.root / "router"
        router.mkdir()
        path = router / "config.yaml"
        for policy, expected in [
            ("{}", "Add a local-chat"),
            ("aliases: {}", "Add a local-chat"),
            ("aliases: {local-chat: {capabilities: [text]}}", "needs tool calls"),
            ("aliases: {local-chat: {capabilities: [text, tools]}}", "no stream support"),
            ("aliases: {local-chat: {capabilities: [text, tools], streaming: true}}", "Verify a reply"),
            ("aliases: [", "Review the saved"),
        ]:
            with self.subTest(policy=policy):
                path.write_text("private: private-config-value\n" + ("" if policy == "{}" else policy))
                message = suite.model_status()
                self.assertIn(expected, message)
                self.assertNotIn("private-config-value", message)

    def test_occupied_listener_is_refused_before_provisioning(self):
        with patch.object(suite, "listening", return_value=True), patch.object(suite, "provision") as setup:
            with self.assertRaisesRegex(suite.StartupError, "Port 4011 is in use"):
                suite.Suite().start()
            setup.assert_not_called()

    def test_responding_application_and_headless_routes_are_distinct(self):
        with patch.object(suite.http.client, "HTTPConnection") as connect:
            client = connect.return_value
            client.getresponse.return_value.status = 404
            self.assertFalse(suite.ready("gateway", 8800))
            self.assertTrue(suite.ready("gateway", 8800, ["gateway"]))
            client.request.assert_called_with("GET", "/console")
            client.getresponse.return_value.status = 200
            self.assertTrue(suite.ready("gateway", 8800))
            self.assertFalse(suite.ready("gateway", 8800, ["gateway"]))
            client.request.side_effect = TimeoutError()
            self.assertFalse(suite.ready("forge", 8801))

    def test_malformed_manifest_is_never_reported_as_idle(self):
        root = self.root / "messaging"
        root.mkdir()
        for value in ({}, {"agents": []}, {"agents": [None]}):
            (root / "workspace.json").write_text(json.dumps(value))
            with self.assertRaises(suite.StartupError):
                suite.connectors_configured()

    def test_manager_tracks_visible_apps_and_preserves_operator_edits(self):
        selected, enabled, ports = suite.settings()
        root = self.root / "manager"
        old = os.umask(0o077)
        self.addCleanup(os.umask, old)
        self.enterContext(patch.object(suite, "command"))
        suite.setup_manager(root, ports, selected, enabled, fresh=True)
        app = root / "fleet.toml"
        self.assertEqual(suite.secret(app).count("[[app]]"), 6)
        self.assertIn("http://127.0.0.1:4012/dashboard", suite.secret(app))
        self.assertIn("http://127.0.0.1:8081/console", suite.secret(app))
        enabled["router"] = False
        suite.setup_manager(root, ports, selected, enabled, fresh=False)
        self.assertNotIn("/dashboard", suite.secret(app))
        self.assertEqual(suite.secret(app).count("[[app]]"), 5)
        app.write_text(suite.secret(app) + "\n# local adjustment\n")
        before = app.read_bytes()
        suite.setup_manager(root, ports, ["manager"], enabled, fresh=False)
        self.assertEqual(before, app.read_bytes())

    @patch.object(suite, "command")
    def test_skillstore_identities_created_only_for_fresh_registry(self, command):
        selected, web, ports = suite.settings()
        root = self.root / "skillstore"
        suite.provision("skillstore", root, selected, ports, {}, web)
        self.assertEqual(command.call_count, 3)
        for role, actor in (("agent", "author"), ("human", "reviewer")):
            command.assert_any_call("soulsteads-skillstore", "--store", root / "registry", "--kind", role,
                                    "token", "local-" + actor, "--token-file", root / (actor + ".token"))
        command.reset_mock()
        suite.provision("skillstore", root, selected, ports, {}, web)
        command.assert_not_called()
        with patch("sys.stdout.isatty", return_value=True), self.assertRaisesRegex(
                suite.StartupError, "No saved Skillstore author"):
            suite.show_key("skillstore-author")

    def test_source_inventory(self):
        lines = Path(__file__).with_name("sources.lock").read_text().splitlines()
        products = set()
        for line in lines:
            product, rev = line.split()
            self.assertRegex(rev, r"^[a-f0-9]{40}$")
            self.assertNotIn(product, products)
            products.add(product)
        expected = {"soulsteads-agent-" + name for name in
                    ("computer", "home", "manager", "harness", "forge", "workboard", "gateway",
                     "skillstore", "messaging")}
        self.assertEqual(products, expected | {"soulsteads-acp", "soulsteads-chat-connector", "soulsteads-model-router"})


if __name__ == "__main__":
    unittest.main()
