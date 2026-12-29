"""Offline layout, opt-out and credential-handling tests for the suite image."""
import json
import os
from pathlib import Path
import tempfile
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
