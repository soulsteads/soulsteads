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
