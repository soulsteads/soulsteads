# Maintain this lineup

This repository contains the website, public product catalog, diagrams, and setup skills—not the product binaries. Product code and issue trackers live in the linked repositories. See [LICENSE](LICENSE) for this repository’s license.

## Update a published product

1. Verify the tag, its resolved commit, the setup guide, and the published assets. Edit [`data/products.json`](data/products.json) only after that evidence is available.
2. For the installer, check downloaded bytes against a published checksum entry naming the exact asset, either in `SHA256SUMS` or in the asset’s `.sha256` file. For native archives, confirm the executable member inside the archive as well as the download filename.
3. Regenerate the README, release catalog, website, setup skill pins, and installer pins from the same data. The setup planner reads the catalog directly.
4. Run the checks:

```sh
./build.sh
node --test tests/*.test.mjs
```

**Expected result:** the generated files agree with the catalog and the test suite passes. Review the resulting changes before opening a pull request.

## Export a local site snapshot

`./build.sh` uses Node.js 24 to regenerate the site and catalog in the checkout; unchanged files are left untouched. Use `./build.sh --install-dir PATH` to write a deterministic `soulsteads-site.tar.gz` archive to a local directory (Python 3 required for export). The archive contains the static `docs/` site at its root, including the Markdown guides as source, and one root LICENSE and NOTICE. Repeating an identical export keeps the existing archive; a differing or unsafe destination is refused. This command does not deploy the website or install any Soulsteads products. For ordinary development, serve the existing `docs/` directory.

## How the website is served

GitHub Pages serves `docs/` directly. The site has no runtime build, tracking scripts, or third-party requests.

## Stage a shared setup release

After reviewing and merging the version heading in `CHANGELOG.md`, use a clean
checkout of the exact release candidate. On Linux, with Git, Node.js 24, Python
3 and `dpkg-deb`, create the four setup archives, architecture-independent
Debian setup package, standalone Bash installer and checksum manifest:

```sh
python3 -B scripts/package-setup.py /absolute/new/setup-assets --expected-sha REVIEWED_MAIN_SHA
(cd /absolute/new/setup-assets && sha256sum -c SHA256SUMS)
python3 -B tests/package-setup.py
```

The destination must not already exist. Packages contain the current reviewed
installer, offline planner, catalogs, legal files and platform download
references, not product binaries. Schema 2 references exact release tags and
commits, checksums and guides rather than internal numeric release IDs. The
same setup script detects the actual host. No product install or service starts
while packaging. The **Suite setup packages** workflow can stage the same
assets on reviewed `main` with its exact expected commit; inspect the completed
artifact before creating a tag or release.
