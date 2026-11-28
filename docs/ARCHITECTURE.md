# Architecture

Soulsteads is the public **catalog and documentation site** for a family of
independently installable agent tools. It is not a monolithic application,
shared control plane, or source tree for the products it lists. Product code
and issue tracking live in the linked repositories. Runtime state, credentials,
and deployment decisions belong to each product's operators and stay outside
this catalog. The catalog describes the public lineup and points readers to
releases and setup guides.

## Components and boundaries

```mermaid
flowchart LR
  Catalog[data/products.json: public catalog] --> Render[scripts/render-lineup.mjs]
  Render --> Readme[README generated sections]
  Render --> Site[docs/index.html generated sections]
  Render --> Release[RELEASES.md and setup pins]
  Skills[Setup and connection skills] --> People[Operators and coding agents]
  Assets[Static images, CSS, and JavaScript] --> Site
  Site --> Pages[GitHub Pages serves docs/ directly]
  Catalog --> Products[Linked public product repositories]
  Readme --> People
  Release --> People
```

`data/products.json` is the source of the public lineup: product identity,
repository and release references, maturity text, capability boundaries,
journeys, and setup metadata live there. The rendering script derives marked
sections in the root README, the release catalog, the website, and the setup
skill pins from that one record. The checked-in output is intentional: GitHub
Pages serves `docs/` directly, with no site build, tracker, or third-party
request in this repository.

The root README is the compact entry point. `RELEASES.md` is the release and
artifact reference. The site in `docs/index.html` is a static presentation of
the same catalog, supported by hand-maintained static files in `docs/assets/`.
The `.agents/skills/` directory provides procedural setup and connection
advice; it is guidance for a person or an agent, not an installer or a product
runtime. The aliases in `.claude` and `.codex` point at that guidance when the
checkout preserves symlinks.

The linked repositories are deliberately outside this architecture boundary.
Each product has its own install, state, recovery path, and documented
interfaces. A listing here does not establish a shared database, automatic
configuration, service, credential store, or agent network. Optional product
to product connections must use interfaces documented by both products.

## Example: publishing a corrected catalog fact

```mermaid
flowchart TD
  Check[Verify public tag, resolved commit, guide, and release assets] --> Edit[Edit data/products.json]
  Edit --> Generate[Run scripts/render-lineup.mjs]
  Generate --> Outputs[Refresh marked README, release, site, and skill-pin sections]
  Outputs --> Test[Run the Node test suite]
  Test --> Review[Review generated output and publish the repository change]
```

For example, a maintainer updating a version, checksum, or setup link first
checks the public source record and release assets. They then change the
catalog rather than hand-editing the corresponding generated blocks. Rendering
keeps the README, website, release information, and setup skill references in
agreement; the Node tests catch drift and basic publication-site regressions.
The `<!-- readme-* -->`, site, and related generated regions should therefore
be treated as outputs, not competing sources of truth.

This repository can still contain authored material around those generated
regions, such as this guide, maintainership notes, and static assets. Keep that
separation explicit: add a factual product entry to the catalog, adjust a
renderer only when presentation rules need to change, and edit an asset only
when the static site itself needs it. Do not put secrets, host-specific paths,
or a private product snapshot into the catalog or setup skills.

## Where to look

- [`data/products.json`](../data/products.json) — catalog schema and current
  public product records.
- [`scripts/render-lineup.mjs`](../scripts/render-lineup.mjs) — the generator
  for catalog-derived documents and site sections.
- [`MAINTAIN.md`](../MAINTAIN.md) — required verification before catalog edits
  and the render/test commands.
- [`README.md`](../README.md) and [`RELEASES.md`](../RELEASES.md) — human-facing
  entry points and release records.
- [`docs/index.html`](index.html) and [`docs/assets/`](assets/) — Pages content
  and the static files it serves.
- [`.agents/skills/`](../.agents/skills/) — setup and optional-connection
  guidance, including its reviewed source pins.

The practical rule is simple: use Soulsteads to choose and understand one
public tool, then follow that tool's own tagged documentation for installation
and operation.
