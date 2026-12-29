"""Exercise the Homebrew service recovery helper without changing real units."""

import fcntl
import importlib.util
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest import mock


script = Path(__file__).resolve().parents[1] / "scripts/reattach-homebrew-service.py"
spec = importlib.util.spec_from_file_location("reattach", script)
helper = importlib.util.module_from_spec(spec)
spec.loader.exec_module(helper)


def command(product, version):
    formula = helper.PRODUCTS[product][0]
    return f"/home/linuxbrew/.linuxbrew/Cellar/{formula}/{version}/bin/soulsteads-{product}"


def definition(product, version):
    exe = command(product, version)
    pre = f'ExecStartPre="{exe}" --check-config "/home/user/config"\n' if product == "router" else ""
    return f'[Unit]\nDescription={product}\n[Service]\n{pre}ExecStart="{exe}" "/home/user/config"\n'.encode()


class Reattach(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name).resolve()
        self.path = self.root / "soulsteads-messaging.service"
        self.before = definition("messaging", "0.6.1")
        self.after = definition("messaging", "0.7.0")
        self.path.write_bytes(self.before)
        # Model an installed private unit even when the developer uses umask 002.
        self.path.chmod(0o600)
        self.cmd = [command("messaging", "0.7.0"), "service", "install", "--user"]
        self.props = {"Id": self.path.name, "LoadState": "loaded", "ActiveState": "inactive",
                      "MainPID": "0", "FragmentPath": str(self.path), "DropInPaths": "", "NeedDaemonReload": "no"}
        check = mock.patch.object(subprocess, "check_output", side_effect=self.show)
        self.addCleanup(check.stop)
        check.start()

    def show(self, args, **kwargs):
        self.assertEqual(args[:3], ["systemctl", "--user", "show"])
        return "".join(f"{k}={v}\n" for k, v in self.props.items())

    def test_only_version_may_change(self):
        for product in helper.PRODUCTS:
            old = definition(product, "0.6.1")
            new = definition(product, "0.7.0_1")
            exe = command(product, "0.7.0_1")
            self.assertEqual(helper.previous_executable(exe, old, new), command(product, "0.6.1"))
            self.assertEqual(helper.previous_executable(exe, new, new), exe)
            for unrelated in (old.replace(b"config", b"other"), old.replace(b"Cellar", b"elsewhere"),
                              old.replace(b"0.6.1", b"../other"), old + b"ExecStart=/bin/true\n",
                              old.replace(b"0.6.1", b"0.5.0", 1) if product == "router" else old + b"\n"):
                with self.assertRaises(ValueError):
                    helper.previous_executable(exe, unrelated, new)

    def test_refuse_overrides_running_and_unexpected_definitions(self):
        for field, bad in (("DropInPaths", "/tmp/override.conf"), ("ActiveState", "active"),
                           ("MainPID", "12"), ("FragmentPath", "/other"), ("NeedDaemonReload", "yes")):
            with mock.patch.dict(self.props, {field: bad}), self.assertRaises(ValueError):
                helper.stopped_unit(self.path)
        self.path.chmod(0o660)
        with self.assertRaises(ValueError):
            helper.stopped_unit(self.path)
        self.path.chmod(0o600)
        link = self.root / "link"
        link.symlink_to(self.path)
        with self.assertRaises(ValueError):
            helper.stopped_unit(link)
        os.link(self.path, self.root / "hard-link")
        with self.assertRaises(ValueError):
            helper.stopped_unit(self.path)

    def test_busy_or_oversized_unit_is_untouched(self):
        with self.path.open("rb") as owner, mock.patch.object(subprocess, "run") as installer:
            fcntl.flock(owner, fcntl.LOCK_EX | fcntl.LOCK_NB)
            with self.assertRaisesRegex(ValueError, "in progress"):
                helper.reinstall(self.path, self.cmd, self.before, self.after)
            installer.assert_not_called()
            self.assertEqual(self.path.read_bytes(), self.before)
            self.assertEqual(list(self.root.iterdir()), [self.path])
        self.path.write_bytes(b"x" * (64 * 1024 + 1))
        with self.assertRaisesRegex(ValueError, "64 KiB"):
            helper.stopped_unit(self.path)

    def test_install_keeps_backup_and_does_not_start(self):
        with mock.patch.object(subprocess, "run") as run:
            def install(args, check):
                if args == self.cmd:
                    self.assertFalse(self.path.exists())
                    self.path.write_bytes(self.after)
                    self.path.chmod(0o600)
            run.side_effect = install
            helper.reinstall(self.path, self.cmd, self.before, self.after)
            self.assertEqual(run.call_args_list, [mock.call(self.cmd, check=True),
                             mock.call(["systemctl", "--user", "daemon-reload"], check=True)])
        self.assertEqual(self.path.read_bytes(), self.after)
        self.assertEqual(next(self.root.glob(".soulsteads-backup-*/*")).read_bytes(), self.before)

    def test_failure_and_interrupt_restore_exact_original(self):
        for error in (KeyboardInterrupt(), subprocess.CalledProcessError(1, self.cmd)):
            with mock.patch.object(subprocess, "run", side_effect=error), self.assertRaises(type(error)):
                helper.reinstall(self.path, self.cmd, self.before, self.after)
            self.assertEqual(helper.stopped_unit(self.path), self.before)

    def test_concurrent_file_is_never_replaced(self):
        def interrupted(*args, **kwargs):
            self.path.write_bytes(b"other owner action")
            raise KeyboardInterrupt()
        with mock.patch.object(subprocess, "run", side_effect=interrupted), self.assertRaises(KeyboardInterrupt):
            helper.reinstall(self.path, self.cmd, self.before, self.after)
        self.assertEqual(self.path.read_bytes(), b"other owner action")
        self.assertEqual(next(self.root.glob(".soulsteads-backup-*/*")).read_bytes(), self.before)


if __name__ == "__main__":
    unittest.main()
