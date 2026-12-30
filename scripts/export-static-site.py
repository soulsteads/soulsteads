#!/usr/bin/env python3
"""Create a deterministic local snapshot of the generated public website."""
import gzip
import os
from pathlib import Path
import stat
import sys
import tarfile

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "docs"
SITE_TYPES = {".css", ".gif", ".html", ".jpg", ".jpeg", ".js", ".md", ".png", ".svg", ".txt", ".webp", ".xml"}


def files():
    if not SITE.is_dir() or SITE.is_symlink():
        raise ValueError("Expected the generated site directory")
    result = []
    for path in SITE.rglob("*"):
        info = path.lstat()
        name = path.relative_to(SITE)
        if path.is_symlink() or (name != Path(".nojekyll") and any(part.startswith(".") for part in name.parts)):
            raise ValueError("Unexpected hidden or linked site entry")
        if stat.S_ISDIR(info.st_mode):
            continue
        if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1 or (
            name != Path(".nojekyll") and path.suffix not in SITE_TYPES
        ):
            raise ValueError("Unexpected site file type")
        result.append((name.as_posix(), path))
    for name in ("LICENSE", "NOTICE"):
        path = ROOT / name
        info = path.lstat()
        if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1 or info.st_size == 0:
            raise ValueError("Invalid root legal file")
        result.append((name, path))
    if len({name for name, _ in result}) != len(result):
        raise ValueError("Duplicate site or legal name")
    return sorted(result)


def identity(info):
    return (info.st_dev, info.st_ino, info.st_mode, info.st_nlink, info.st_size, info.st_mtime_ns, info.st_ctime_ns)


def export(destination):
    entries = files()
    with destination.open("xb") as output, gzip.GzipFile(fileobj=output, filename="", mode="wb", mtime=0) as archive:
        with tarfile.open(fileobj=archive, mode="w", format=tarfile.PAX_FORMAT) as tar:
            for name, path in entries:
                info = tarfile.TarInfo(name)
                info.mode = 0o644
                info.mtime = 0
                with path.open("rb") as source:
                    before = os.fstat(source.fileno())
                    if not stat.S_ISREG(before.st_mode) or before.st_nlink != 1 or identity(path.lstat()) != identity(before):
                        raise ValueError("Site source changed before export")
                    info.size = before.st_size
                    tar.addfile(info, source)
                    after = os.fstat(source.fileno())
                    if identity(after) != identity(before) or identity(path.lstat()) != identity(before):
                        raise ValueError("Site source changed during export")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: export-static-site.py NEW_ARCHIVE")
    export(Path(sys.argv[1]))
