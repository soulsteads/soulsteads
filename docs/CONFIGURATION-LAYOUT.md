# Soulsteads configuration layout

This is the target layout for new installations. Product-specific support is
introduced in independently reviewed changes; existing releases must not be
assumed to support these paths until their own installer and runtime tests pass.

| Product | User installation / user service | System installation |
| --- | --- | --- |
| Agent Workboard | `~/.soulsteads/workboard/` | `/etc/soulsteads/workboard/` |
| Agent Skillstore | `~/.soulsteads/skillstore/` | `/etc/soulsteads/skillstore/` |
| Agent Messaging | `~/.soulsteads/messaging/` | `/etc/soulsteads/messaging/` |
| Agent Home | `~/.soulsteads/home/` | `/etc/soulsteads/home/` |
| Model Router | `~/.soulsteads/router/` | `/etc/soulsteads/router/` |
| Agent Gateway | `~/.soulsteads/gateway/` | `/etc/soulsteads/gateway/` |
| Agent Harness | `~/.soulsteads/harness/` | `/etc/soulsteads/harness/` |
| Agent Forge | `~/.soulsteads/forge/` | `/etc/soulsteads/forge/` |
| Agent Manager | `~/.soulsteads/manager/` | `/etc/soulsteads/manager/` |

User-installed executables go in `~/.soulsteads/bin/`. Add that directory
before older personal installation directories in PATH.
System package managers retain their own executable locations (for example
`/usr/bin` for Debian or the Homebrew prefix). A root-installed system package
uses its system configuration directory; an explicitly selected user service
or user profile uses the corresponding user's directory. Never infer the
installation scope from an unrelated process's real or effective UID or
`SUDO_USER` alone. The installer and service definition must agree on scope
and on the exact configuration consumed by the runtime.

## Configuration is not mutable state

- Keep settings, explicit credential references and private configuration
  files in the product's configuration directory.
- Do not put system SQLite databases, session journals, caches, workspaces,
  model downloads or logs in `/etc`. Keep existing state paths or use the
  product's separately documented persistent data directory (e.g.
  `/var/lib/soulsteads/<product>/` for a system service).
- A product with a combined home/store must separate configuration from data
  deliberately or migrate its combined layout using a verified product
  procedure. Do not silently move its database or initialize a new registry.
- Systemd and launchd unit definitions stay in normal OS service directories;
  unit definitions point to the explicit product path.
- User directories containing secrets must be private. System configuration is
  root-administered; grant only the service identity the access needed to read
  or update its own files. Do not broaden permissions, create shared writable
  directories, or expose secrets in output.

## Existing installations

Respect existing documented explicit flags, environment variables and managed
service arguments. New defaults only apply when no explicit configuration is
selected. Detect existing legacy configuration before creating an empty new
profile. Preserve the existing configuration and state until the operator
uses a supported migration, and report ambiguous old/new configurations
rather than guessing. Do not copy or remove credentials automatically, chase
untrusted symlinks, alter unrelated shell startup files, or overwrite existing
binaries. Provide an opt-in, reversible migration with a validated backup and
a rollback path. The shared Bash installer supports an explicit
`SOULSTEADS_BIN_DIR` override; it does not migrate service definitions.

## Product acceptance

For each product, check both fresh user installation and supported system
package/service installation in isolated environments. Assert the actual
executable path/version, effective config path, service identity, permissions,
readiness, restart persistence and first useful action. Confirm explicit
overrides, a prior installed version with nonempty configuration and state,
legacy-only detection, ambiguous paths, unsafe ownership or symlinks, and
rollback. User and system installations must coexist without accessing
another user's configuration. Keep released and source-candidate evidence
separate. On macOS, exercise the actual launch agent where supported.

The first change updates the shared Bash installer and its matching tests and
examples. Each standalone installer, package, runtime and Manager integration
must adopt the configuration contract separately.
