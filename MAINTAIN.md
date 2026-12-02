# Maintain this lineup

This repository contains the website, public product catalog, diagrams, and setup skills—not the product binaries. Product code and issue trackers live in the linked repositories. See [LICENSE](LICENSE) for this repository’s license.

Edit [`data/products.json`](data/products.json) after verifying the tag, its resolved commit, the setup guide, and the published assets. For the installer, check the selected asset against the release’s `SHA256SUMS` and confirm the command names. The setup planner reads the catalog directly. Regenerate the README, release catalog, website (including `docs/products/` and the sitemap), setup skill pins, and installer pins from the same data, then run the checks:

```sh
node scripts/render-lineup.mjs
node --test tests/*.test.mjs
```

GitHub Pages serves `docs/` directly. The site has no runtime build, tracking scripts, or third-party requests.

## Share cards

The editable template is [`scripts/render-social.mjs`](scripts/render-social.mjs); it reuses the existing product marks and reads product names, taglines, and maturity from the catalog. Use local Playwright and its Chromium installation, with `SITE_QA_MODULES` pointing to the absolute path of the directory containing the `playwright` package:

```sh
SITE_QA_MODULES=/path/to/node_modules node scripts/render-social.mjs
```

This writes the site’s `docs/assets/social.png` and `docs/assets/social.svg`, and one PNG per product in `docs/assets/social/`. These are also suitable for release announcements and GitHub social previews. GitHub’s repository preview is a separate Settings → General → Social preview upload. Adding a PNG to Git does not change it.