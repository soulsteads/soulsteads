"""Exercise a product installer with its published Linux package in a temporary home.

Run python3 tests/foreground-install.py PATH/TO/install.sh PRODUCT with a trusted
checkout of manager, messaging or workboard. The systemd command is a fixture.
"""
import errno
import os
from pathlib import Path
import pty
import select
import signal
import socket
import sys
import tempfile
import time
import urllib.request

if len(sys.argv) != 3:
    sys.exit("Usage: foreground-install.py INSTALLER manager|messaging|workboard")
installer = Path(sys.argv[1]).resolve(strict=True)
port = {"manager": 7810, "messaging": 8787, "workboard": 7878}[sys.argv[2]]
with tempfile.TemporaryDirectory(prefix=".foreground-", dir=Path.home()) as scratch:
    home = Path(scratch)
    systemctl = home / "systemctl"
    systemctl.write_text("""#!/bin/bash
case "$*" in
  "--user show-environment"|"--user show -p UnitPath --value") exit 0 ;;
  "--user show "*) exit 1 ;;
  *) touch "$HOME/unexpected-service-command"; exit 1 ;;
esac
""")
    systemctl.chmod(0o700)
    with socket.socket() as sock:
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        if port == 7810:
            # A developer may already have Manager running on the default port.
            sock.bind(("127.0.0.1", 0))
            port = sock.getsockname()[1]
            text = installer.read_text()
            assert text.count("    port=7810\n") == 1
            installer = home / "install.sh"
            installer.write_text(text.replace("    port=7810\n", f"    port={port}\n"))
        else:
            sock.bind(("127.0.0.1", port))
    pid, fd = pty.fork()
    if pid == 0:
        env = {"HOME": scratch, "PATH": f"{home}:/usr/bin:/bin", "TMPDIR": scratch, "LANG": "C.UTF-8"}
        os.execve("/bin/bash", ["bash", "-c", 'cat "$1" | bash', "_", installer], env)
    output = b""  # A legacy server may print a key. Never log this buffer.
    answered = ready = False
    deadline = time.monotonic() + 100
    try:
        while time.monotonic() < deadline:
            if select.select([fd], [], [], .1)[0]:
                try:
                    data = os.read(fd, 4096)
                except OSError as error:
                    if error.errno != errno.EIO:
                        raise
                    break
                if not data:
                    break
                output += data
                if not answered and b"[Y/n]" in output:
                    os.write(fd, b"n\n")
                    answered = True
            if answered:
                try:
                    with urllib.request.urlopen(f"http://127.0.0.1:{port}/", timeout=1) as response:
                        assert response.status == 200
                        assert response.read()
                    assert not (home / "unexpected-service-command").exists()
                    assert not list(home.rglob("*.upgrade.lock"))
                    ready = True
                    print("The published server responded after declining the user service.")
                    break
                except OSError:
                    pass
        else:
            raise AssertionError("Timed out waiting for foreground startup")
        assert ready and b"http://127.0.0.1:" in output, "Foreground setup failed"
    finally:
        try:
            os.killpg(pid, signal.SIGTERM)
        except ProcessLookupError:
            pass
        os.close(fd)
        os.waitpid(pid, 0)
