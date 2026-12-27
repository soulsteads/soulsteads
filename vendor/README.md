# Reviewed Platform installer fragment

The exact two common installer functions are build-time source from
[Platform ea2e08ec](https://github.com/soulsteads/soulsteads-platform/tree/ea2e08ec4a86508fa34d7a32b639c0ee8504b59a),
under Apache-2.0 (see the repository root LICENSE and NOTICE, which
explicitly attribute Soulsteads Platform components). The reviewed
manifest SHA-256 is
7173b52cced66b4613dabbbd6438efd36a23ece96ca2d4c1666f87157f6e80c3.

The existing maintainer generator verifies the independent commit and
manifest pin plus the exact fragment bytes before regenerating the
complete standalone install.sh. The installer never reads or downloads
the fragment at runtime. All product release pins, selectors, wheel/UV,
multi-command behavior, archive names and defaults remain owned here.

For an explicit reviewed component update, use the immutable
[Platform offline exporter](https://github.com/soulsteads/soulsteads-platform/blob/ea2e08ec4a86508fa34d7a32b639c0ee8504b59a/tooling/component_bundle.py)
from a trusted local source checkout, select installer-common only and
generate a new output directory. Review and independently record the
source commit, printed manifest SHA-256 and fragment SHA-256 in the
generator verifier and integration test. Run the existing generator
check, installer tests and native release qualification before publishing
a changed standalone script. No network access to Platform is required for normal maintainer
generation or consumer installation; installing a product still downloads
its pinned release as before.

The reviewed `platform/` Git submodule and generated bundle share the
same exact commit. Fresh trusted CI uses
`bash scripts/verify-platform-source.sh` to validate the committed gitlink
and declaration before initializing only Platform, then checks the committed
snapshot against its public source with the canonical offline verifier.
For an already initialized clean reviewed checkout, run the canonical
`verify-consumer` command directly with the commit, selected components
and independent manifest digest above. Update the gitlink, generated
bundle, independent manifest pin and tests in the same reviewed commit.

A source archive, crate or installed release does not initialize the
submodule. It retains the generated build inputs and existing offline
product verification; no runtime or package-consumer fetch is required.
