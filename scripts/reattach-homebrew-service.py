"""Preview or explicitly reattach a stopped Linuxbrew user service after upgrade."""

import argparse
import fcntl
import os
from pathlib import Path
import re
import shutil
import stat
import subprocess
import sys
import tempfile


# Accept only options that describe the original service. In particular, never
# forward start, enable, system, or arbitrary action arguments to an installer.
PRODUCTS = {
    "messaging": ("soulsteads-agent-messaging", {"--config"}, set()),
    "workboard": ("soulsteads-agent-workboard",
                  {"--db", "--actor", "--web-settings", "--port", "--human-auth-dir", "--human-origin"},
                  {"--private-default-db", "--human-dev-allow-http-loopback"}),
    "router": ("soulsteads-model-router", {"--dashboard-port"}, {"--dashboard", "--require-setup-code"}),
}
VERSION = r"[0-9][A-Za-z0-9._+-]*"


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def arguments():
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument("--apply", action="store_true", help="back up and reinstall without starting")
    commands = parser.add_subparsers(dest="product", required=True)
    for product, (_, options, switches) in PRODUCTS.items():
        command = commands.add_parser(product, allow_abbrev=False)
        for option in sorted(options):
            command.add_argument(option, required=option == "--config")
        for switch in sorted(switches):
            command.add_argument(switch, action="store_true")
    args = parser.parse_args()
    flags = []
    for key, value in vars(args).items():
        if key in ("product", "apply") or value is None or value is False:
            continue
        flags.append("--" + key.replace("_", "-"))
        if value is not True:
            require(not value.startswith("-"), "Use an explicit option value.")
            flags.append(value)
    return args.product, flags, args.apply


def command_for(product, flags):
    name = "soulsteads-" + product
    formula = PRODUCTS[product][0]
    selected = shutil.which(name)
    require(selected, f"Put the upgraded {name} on PATH.")
    exe = Path(selected).resolve(strict=True)
    prefix = re.escape(f"/home/linuxbrew/.linuxbrew/Cellar/{formula}")
    require(re.fullmatch(f"{prefix}/{VERSION}/bin/{name}", str(exe)),
            f"Expected the standard Linuxbrew installation of {name}.")
    info = exe.stat()
    require(stat.S_ISREG(info.st_mode) and info.st_uid in (0, os.getuid()) and not info.st_mode & 0o022,
            "Expected a regular executable controlled by you or root.")
    return [str(exe), "service", "install", "--user", *flags]


def stopped_unit(path):
    require(path.is_absolute() and path.resolve(strict=True) == path, "Expected a physical user unit path.")
    uid = os.getuid()
    for parent in path.parents:
        info = parent.stat()
        sticky = info.st_uid == 0 and info.st_mode & stat.S_ISVTX
        require(info.st_uid in (0, uid) and (sticky or not info.st_mode & 0o022),
                "Expected user configuration directories controlled by you or root.")
    parent = path.parent.stat()
    require(parent.st_uid == uid and not parent.st_mode & 0o022, "Expected a private user unit directory.")
    info = path.lstat()
    require(0 < info.st_size <= 64 * 1024, "Expected a nonempty service unit of at most 64 KiB.")
    require(stat.S_ISREG(info.st_mode) and info.st_uid == uid and info.st_nlink == 1
            and not info.st_mode & 0o022, "Expected a user-owned regular unit without links.")
    expected = {"Id": path.name, "LoadState": "loaded", "ActiveState": "inactive", "MainPID": "0",
                "FragmentPath": str(path), "DropInPaths": "", "NeedDaemonReload": "no"}
    result = subprocess.check_output(
        ["systemctl", "--user", "show", "--property=" + ",".join(expected), path.name], text=True)
    require(dict(line.split("=", 1) for line in result.splitlines()) == expected,
            "Stop the original user service. It must have no overrides or pending reload.")
    return path.read_bytes()


def preview(command, path):
    raw = subprocess.check_output([*command, "--dry-run"])
    if path.name == "soulsteads-router.service":
        header = f"Would install {path}\n\n".encode()
        require(raw.startswith(header), "Unexpected Router preview destination.")
        raw = raw[len(header):]
    # Messaging and Router print an extra newline after their complete unit.
    if path.name != "soulsteads-workboard.service":
        raw = raw.removesuffix(b"\n")
    require(raw.startswith(b"[Unit]\n"), "Unexpected installer preview.")
    return raw


def previous_executable(current, original, generated):
    # Compare the entire unit. Only the executable token may differ, including
    # the Router preflight. Never rewrite the same string inside an argument.
    start = b'ExecStart="'
    before = str(Path(current).parents[2])
    pattern = re.escape(before.encode()) + b"/" + VERSION.encode() + b"/bin/" + re.escape(Path(current).name.encode())
    matches = re.findall(b"^" + start + b"(" + pattern + b')" ', original, re.M)
    require(len(matches) == 1, "The original service must use the same Linuxbrew formula.")
    old = matches[0]
    expected = generated
    for directive in (start, b'ExecStartPre="'):
        token = b"\n" + directive + current.encode() + b'" '
        if directive == start or current.endswith("/soulsteads-router"):
            require(expected.count(token) == 1, "Unexpected installer executable.")
            expected = expected.replace(token, b"\n" + directive + old + b'" ')
    require(original == expected, "Service arguments or settings differ. Check the original directory and options.")
    return old.decode()


def reinstall(path, command, original, generated):
    # Use the same lock as the product CLI before making any change.
    with os.fdopen(os.open(path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK), "rb") as unit:
        try:
            fcntl.flock(unit, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError as error:
            raise ValueError("Another service change is in progress.") from error
        require(stopped_unit(path) == original and os.path.samestat(os.fstat(unit.fileno()), path.lstat()),
                "The original service changed during review.")
        install_with_backup(path, command, generated)


def install_with_backup(path, command, generated):
    directory = Path(tempfile.mkdtemp(prefix=".soulsteads-backup-", dir=path.parent))
    backup = directory / path.name
    print(f"Original unit backup {backup}", flush=True)
    path.rename(backup)
    try:
        subprocess.run(command, check=True)
        require(not path.is_symlink() and path.read_bytes() == generated, "Unexpected replacement. Keep the backup.")
    except BaseException:
        # Never overwrite a file that appeared during installation. A hard link
        # restores the exact original without a check-then-replace race.
        try:
            os.link(backup, path)
        except FileExistsError:
            print(f"Inspect both units before starting. Backup retained at {backup}", file=sys.stderr)
        else:
            backup.unlink()
            directory.rmdir()
            print("Original unit restored. Service remains stopped.", file=sys.stderr)
        raise
    subprocess.run(["systemctl", "--user", "daemon-reload"], check=True)
    print("Reattached. Review the service before starting it.")


def main():
    product, flags, apply = arguments()
    require(sys.platform == "linux" and os.getuid() == os.geteuid() != 0, "Run as your ordinary Linux user.")
    directory = Path(os.getenv("XDG_CONFIG_HOME") or Path.home() / ".config")
    path = directory / "systemd/user" / f"soulsteads-{product}.service"
    command = command_for(product, flags)
    original = stopped_unit(path)
    generated = preview(command, path)
    old = previous_executable(command[0], original, generated)
    if old == command[0]:
        print("Already attached. No changes.")
        return
    print(f"{path}\nPrevious executable {old}\nCurrent executable  {command[0]}")
    if apply:
        reinstall(path, command, original, generated)
    else:
        print("No changes. To reinstall, add --apply before the product name.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, subprocess.CalledProcessError) as error:
        sys.exit(str(error))
