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
