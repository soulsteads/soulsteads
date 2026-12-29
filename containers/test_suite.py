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

    def test_default_listeners_and_exceptions(self):
        selected, web, ports = suite.settings()
        self.assertEqual(suite.listeners(selected, web, ports), suite.DEFAULTS)
        os.environ["SOULSTEADS_WEB_UI"] = "false"
        selected, web, ports = suite.settings()
        self.assertTrue(web["manager"])
        self.assertFalse(web["router"])
        self.assertEqual(set(suite.listeners(selected, web, ports)),
                         {"router", "workboard", "skillstore", "forge", "gateway", "workload", "manager", "acp"})
        os.environ["SOULSTEADS_MESSAGING_WEB_UI"] = "1"
        self.assertIn("messaging", suite.listeners(*suite.settings()))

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

    def ready_router(self):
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
            "aliases": {"local-chat": {"streaming": True, "capabilities": ["tools"]}},
            "credentials": [{"key_file": str(key), "operator": False, "aliases": ["local-chat"],
                             "allowed_routes": ["local-model"]}],
        }))
        return key, config

    def test_background_start_checks_router_and_execs_with_fixed_authority(self):
        key, config = self.ready_router()
        os.environ.update(TELEGRAM_BOT_TOKEN="ignored", HARNESS_API_KEY="wrong", HTTPS_PROXY="ignored")
        with patch.object(suite.os, "kill") as alive, patch.object(suite.http.client, "HTTPConnection") as http, \
                patch.object(suite.os, "execve") as execute:
            client = http.return_value
            response = client.getresponse.return_value
            response.status = 200
            response.read.return_value = b'{"data":[{"id":"local-chat","model_info":{"mode":"chat"}}]}'
            suite.background("start", ["--label", "review", "-"])
            alive.assert_called_once_with(123, 0)
            http.assert_called_once_with("127.0.0.1", 4011, timeout=2)
            client.request.assert_called_once_with("GET", "/v1/models", headers={"Authorization": "Bearer fixture-scoped-key"})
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
            self.assertNotIn("acp", parsed)
            response.status = 401
            execute.reset_mock()
            with self.assertRaisesRegex(suite.StartupError, "did not advertise local-chat") as err:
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
            suite.background("cancel", ["task-id"])
            self.assertNotIn("HARNESS_API_KEY", execute.call_args.args[2])
            client.request.assert_not_called()

    def test_background_blocks_hidden_and_authority_overriding_arguments(self):
        with patch.object(suite, "background_router") as router:
            for args in (["--config", "alternate"], ["--home=alternate"], ["--system"], ["-c", "alt"]):
                with self.assertRaisesRegex(suite.StartupError, "selects the profile and home"):
                    suite.background("start", args)
            with patch.object(suite.sys, "argv", ["soulsteads-suite", "background", "worker"]), \
                    patch.object(suite.sys, "stderr", io.StringIO()):
                with self.assertRaises(SystemExit) as result:
                    suite.main()
                self.assertEqual(result.exception.code, 2)
            router.assert_not_called()
        with patch.object(suite, "RUNTIME", self.root / "unready"):
            with self.assertRaisesRegex(suite.StartupError, "ready suite"):
                suite.background("list", [])

    def test_background_question_opt_in_keeps_earlier_profile_and_state(self):
        self.ready_router()
        with patch.object(suite, "background_router_key", return_value="router-scoped") as key, \
                patch.object(suite.os, "execve") as execute:
            suite.background("list", [])
            base = self.root / "background/agent.toml"
            opt_in = self.root / "background/questions.toml"
            original = base.read_bytes()
            state = self.root / "background/state"
            marker = state / "existing-receipt"
            suite.new_file(marker, "preserve")

            for control, args in [("question", ["task-id"]), ("answer", ["task-id", "request-id", "2"])]:
                execute.reset_mock()
                with self.assertRaisesRegex(suite.StartupError, "No saved questions profile"):
                    suite.background(control, args)
                execute.assert_not_called()
            self.assertFalse(opt_in.exists())
            key.assert_not_called()

            suite.background("start", ["--questions", "--label", "review", "-"])
            executable, args, env = execute.call_args.args
            self.assertEqual(args, [executable, "--config", str(opt_in), "--home", str(state),
                                    "background", "start", "--label", "review", "-"])
            self.assertEqual(env["HARNESS_API_KEY"], "router-scoped")
            expected = tomllib.loads(original.decode())
            expected["grants"]["tools"].append("ask_operator")
            self.assertEqual(tomllib.loads(suite.secret(opt_in)), expected)
            self.assertEqual(base.read_bytes(), original)
            self.assertEqual(suite.secret(marker), "preserve")

            key.reset_mock()
            for control, args in [("question", ["task-id"]), ("answer", ["task-id", "request-id", "2"])]:
                suite.background(control, args)
                executable, forwarded, env = execute.call_args.args
                self.assertEqual(forwarded, [executable, "--config", str(opt_in), "--home", str(state),
                                              "background", control, *args])
                self.assertNotIn("HARNESS_API_KEY", env)
            key.assert_not_called()

            for arguments in [["-"], ["--", "--questions"]]:
                suite.background("start", arguments)
                forwarded = execute.call_args.args[1]
                self.assertEqual(forwarded[2], str(base))
                self.assertEqual(forwarded[-len(arguments):], arguments)

            opt_in.write_text(suite.secret(opt_in) + '\n# changed profile\n')
            execute.reset_mock()
            with self.assertRaisesRegex(suite.StartupError, "profile was customized"):
                suite.background("answer", ["task-id", "request-id", "2"])
            execute.assert_not_called()
            suite.background("status", ["task-id"])
            self.assertEqual(execute.call_args.args[1][2], str(base))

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

        with patch.object(suite, "background_router") as router, patch.object(suite, "background_router_key") as key, \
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
