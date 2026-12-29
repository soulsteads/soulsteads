#!/usr/bin/env python3
"""Package the reviewed suite setup files, never the product binaries."""
import argparse
import gzip
from hashlib import sha256
import io
import json
import os
from pathlib import Path
import re
import subprocess
import tarfile
import tempfile

ROOT = Path(__file__).resolve().parents[1]
PLATFORMS = ('linux-aarch64', 'linux-x86_64', 'macos-arm64', 'macos-x86_64')
FILES = ('CHANGELOG.md', 'LICENSE', 'NOTICE', 'data/install-channels.json',
         'data/products.json', 'install.sh', 'scripts/setup.mjs')
ORIGIN = 'https://github.com/soulsteads/'


def git(*args):
    return subprocess.check_output(['git', '-C', str(ROOT), *args])


def source_file(name, revision):
    entry = git('ls-tree', revision, '--', name).decode().split()
    if len(entry) != 4 or entry[:2] not in (['100644', 'blob'], ['100755', 'blob']) or entry[3] != name:
        raise ValueError(f'Expected exact tracked regular file: {name}')
    return git('show', f'{revision}:{name}')


def digest(data):
    return sha256(data).hexdigest()


def formula_pin(formula, url, revision, expected=None):
    pairs = re.findall(r'^\s*url "([^"\n]+)"\n(?:\s*version "[0-9.]+"\n)?\s*sha256 "([0-9a-f]{64})"$',
                       source_file(f'Formula/{formula}.rb', revision).decode(), re.M)
    digests = [value for asset, value in pairs if asset == url]
    if len(digests) != 1 or (expected is not None and digests[0] != expected):
        raise ValueError(f'Formula and catalog disagree: {formula}')
    return {'formula': f'soulsteads/tools/{formula}', 'url': url, 'sha256': digests[0]}


def platform_manifest(files, platform, source, revision):
    channels = json.loads(files['data/install-channels.json'])
    products = json.loads(files['data/products.json'])['products']
    tools = {}
    for item in channels['releases']:
        selector = item['selector']
        channel = channels['channels'][selector]
        repo, tag = channel['repo'], item['tag']
        asset, = (a for a in item['assets'] if a['platform'] == platform)
        url = f'{ORIGIN}{repo}/releases/download/{tag}/{asset["file"]}'
        formula = item.get('formula', f'{repo}-rust' if channel.get('preview') else repo)
        tools[selector] = {
            'tag': tag, 'commit': item['commit'], 'preview': channel.get('preview', False),
            'guide': f'{ORIGIN}{repo}/blob/{item.get("guideRef", tag)}/{item["guide"]}',
            'commands': [item['command'], *item.get('extraCommands', [])],
            'bash': {'url': url, 'sha256': asset['digest'], 'glibc': asset.get('glibc')},
            'brew': formula_pin(formula, url, revision, asset['digest']),
        }
    for selector, slug in (('home', 'agent-home'), ('skillstore', 'agent-skillstore')):
        product, = (p for p in products if p['slug'] == slug)
        published = product['published']
        repo, tag, installer = published['repo'], published['releaseTag'], published['installer']
        assert repo == channels['channels'][selector]['repo']
        base = f'{ORIGIN}{repo}/releases/download/{tag}/'
        url = base + installer['asset']
        if selector == 'home':
            brew = formula_pin(repo, url, revision, installer['sha256'])
        else:
            suffix = {'linux-x86_64': 'linux-amd64', 'linux-aarch64': 'linux-arm64'}.get(platform, platform)
            name, = (a for a in published['assets'] if a.endswith(f'-{suffix}.tar.gz'))
            brew = formula_pin(repo, base + name, revision)
        tools[selector] = {
            'tag': tag, 'commit': published['commit'], 'preview': False,
            'guide': f'{ORIGIN}{repo}/blob/{tag}/{product["taggedSetup"]["guide"]}',
            'commands': installer['commands'],
            'bash': {'url': url, 'sha256': installer['sha256'], 'glibc': None},
            'brew': brew,
        }
    if set(tools) != set(channels['channels']):
        raise ValueError('Incomplete setup download reference')
    return (json.dumps({'schema': 2, 'platform': platform, 'source': source,
                        'tools': tools}, indent=2, sort_keys=True) + '\n').encode()


def readme(version, label, source):
    guide = source.replace('/commit/', '/blob/') + '/docs/INSTALLERS.md'
    return f'''# Soulsteads setup v{version} — {label}

This package contains the shared Bash installer, checksum-pinned catalog and
optional offline planner. It does not contain product binaries. The installer
selects the actual host at runtime; installing a product requires network access.

Run as an ordinary user from this directory:

    bash install.sh --list
    bash install.sh --dry-run messaging
    bash install.sh messaging

The default CLI path is ~/.soulsteads/bin. Installation refuses conflicting
files and does not start services. Inspect each product's guide before an update.
The Home and stable Skillstore wheel paths also require uv and Python 3.11+.

With Node.js 24+, print the offline setup plan:

    node scripts/setup.mjs agent-messaging

The downloads JSON is a platform-specific reference, not a second install
source. Schema 2 records reviewed tag and commit, guide, exact URL, SHA-256,
commands and Homebrew formula instead of an untracked internal release number.
The current shared Homebrew tap can change independently.

[Reviewed source]({source}) · [Install and recovery guide]({guide})

The included LICENSE and NOTICE cover these setup tools. The installed
products have their own release terms and runtime requirements.
'''.encode()


def mode(name):
    return 0o755 if name == 'install.sh' else 0o644


def archive(path, prefix, files):
    with path.open('xb') as output, gzip.GzipFile(fileobj=output, filename='', mtime=0) as gz:
        with tarfile.open(fileobj=gz, mode='w', format=tarfile.PAX_FORMAT) as tar:
            for name, data in sorted(files.items()):
                info = tarfile.TarInfo(f'{prefix}/{name}')
                info.size, info.mode, info.mtime = len(data), mode(name), 0
                tar.addfile(info, io.BytesIO(data))


def deb(path, version, files, manifests):
    with tempfile.TemporaryDirectory() as directory:
        root = Path(directory)
        setup = root / 'usr/share/soulsteads-setup'
        setup.mkdir(parents=True)
        doc = root / 'usr/share/doc/soulsteads-setup'
        doc.mkdir(parents=True)
        (doc / 'copyright').write_bytes(files['NOTICE'] + b'\n' + files['LICENSE'])
        for name, data in files.items():
            target = setup / name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
            target.chmod(mode(name))
        for platform in PLATFORMS[:2]:
            target = setup / 'downloads' / f'{platform}.json'
            target.parent.mkdir(exist_ok=True)
            target.write_bytes(manifests[platform])
        control = root / 'DEBIAN'
        control.mkdir()
        (control / 'control').write_text(f'''Package: soulsteads-setup
Version: {version}
Architecture: all
Section: utils
Priority: optional
Maintainer: Soulsteads <soulsteads@gmail.com>
Homepage: https://github.com/soulsteads/soulsteads
Depends: bash, coreutils, curl, tar, gzip, ca-certificates
Suggests: nodejs (>= 24), python3 (>= 3.11)
Description: Soulsteads per-user installer and offline setup planner
 List pinned product releases with the Bash installer in
 /usr/share/soulsteads-setup. Use Node.js for offline setup plans.
 No agents or services start when this package is installed.
''')
        for item in [root, *root.rglob('*')]:
            item.chmod(0o755 if item.is_dir() else (0o755 if item.name == 'install.sh' else 0o644))
            os.utime(item, (0, 0))
        subprocess.run(['dpkg-deb', '--root-owner-group', '--build', str(root), str(path)],
                       env={**os.environ, 'SOURCE_DATE_EPOCH': '0'}, check=True)


def build(output, expected_sha):
    sha = git('rev-parse', 'HEAD').decode().strip()
    if not re.fullmatch(r'[0-9a-f]{40}', expected_sha) or sha != expected_sha or git('status', '--porcelain', '--untracked-files=no'):
        raise ValueError('Expected a clean tracked checkout of the reviewed commit')
    subprocess.run(['node', 'scripts/render-lineup.mjs', '--check'], cwd=ROOT, check=True)
    files = {name: source_file(name, sha) for name in FILES}
    version, = re.findall(rb'^## ([0-9]+\.[0-9]+\.[0-9]+)$', files['CHANGELOG.md'], re.M)[:1]
    version = version.decode()
    source = f'{ORIGIN}soulsteads/commit/{sha}'
    manifests = {platform: platform_manifest(files, platform, source, sha) for platform in PLATFORMS}
    if git('rev-parse', 'HEAD').decode().strip() != sha or git('status', '--porcelain', '--untracked-files=no'):
        raise ValueError('Reviewed checkout changed during package planning')
    output.mkdir(mode=0o700)  # refuse any existing directory; never overwrite assets
    (output / 'install.sh').write_bytes(files['install.sh'])
    (output / 'install.sh').chmod(0o755)
    for platform in PLATFORMS:
        name = f'soulsteads-setup-v{version}-{platform}'
        archive(output / f'{name}.tar.gz', name,
                {**files, 'README.md': readme(version, platform, source), 'downloads.json': manifests[platform]})
    deb(output / f'soulsteads-setup_{version}_all.deb', version,
        {**files, 'README.md': readme(version, 'Linux', source)}, manifests)
    checksums = ''.join(f'{digest(path.read_bytes())}  {path.name}\n' for path in sorted(output.iterdir()))
    (output / 'SHA256SUMS').write_text(checksums)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path, help='new empty destination (must not exist)')
    parser.add_argument('--expected-sha', required=True, help='reviewed exact source commit')
    args = parser.parse_args()
    build(args.output.absolute(), args.expected_sha)
