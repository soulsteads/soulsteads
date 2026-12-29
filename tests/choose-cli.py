"""Check terminal selection without a network request or a real installation."""
from pathlib import Path
import os
import pty
import subprocess
import tempfile

installer = Path(__file__).resolve().parents[1] / "install.sh"
with tempfile.TemporaryDirectory() as home:
    env = {"HOME": home, "PATH": "/usr/bin:/bin"}
    # A missing controlling terminal must never consume script input as a choice.
    result = subprocess.run(["bash"], input=installer.read_bytes(), env=env,
                            start_new_session=True, capture_output=True, timeout=10, check=True)
    assert b"Usage:" in result.stdout
    for answer, expected in (("", 0), ("unknown-product", 1), ("--list", 1)):
        pid, fd = pty.fork()
        if pid == 0:
            os.execve("/bin/bash", ["bash", "-c", 'cat "$1" | bash', "_", installer], env)
        try:
            os.write(fd, (answer + "\n").encode())
            output = b""
            while b"press Enter to cancel" not in output:
                output += os.read(fd, 4096)
            assert b"messaging" in output and b"workboard" in output
            assert os.waitstatus_to_exitcode(os.waitpid(pid, 0)[1]) == expected
        finally:
            os.close(fd)
    assert not list(Path(home).iterdir())
