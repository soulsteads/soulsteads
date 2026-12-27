# Reviewed Platform installer fragment

The exact two common installer functions are build-time source from
[Platform fc9e771a](https://github.com/soulsteads/soulsteads-platform/tree/fc9e771a188e8ff87a3b21624c67ddb737ae5aac),
under Apache-2.0 (see this repository's LICENSE and the preserved
soulsteads-platform.NOTICE beside the verified bundle). The reviewed
manifest SHA-256 is
438ba692ecfab48ed7a78d3c13217e6b520a015e2cb1588668a2c3d926fd01de.

The existing maintainer generator verifies the independent commit and
manifest pin plus the exact fragment bytes before regenerating the
complete standalone install.sh. The installer never reads or downloads
the fragment at runtime. All product release pins, selectors, wheel/UV,
multi-command behavior, archive names and defaults remain owned here.

For an explicit reviewed component update, use the immutable
[Platform offline exporter](https://github.com/soulsteads/soulsteads-platform/blob/fc9e771a188e8ff87a3b21624c67ddb737ae5aac/tooling/component_bundle.py)
from a trusted local source checkout, select installer-common only and
generate a new output directory. Review and independently record the
source commit, printed manifest SHA-256 and fragment SHA-256 in the
generator verifier and integration test. Run the existing generator
check, installer tests and native release qualification before publishing
a changed standalone script. No network access to Platform is required for normal maintainer
generation or consumer installation; installing a product still downloads
its pinned release as before.
