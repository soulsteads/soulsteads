# Check an agent split across machines

An agent named `atlas` runs on `worker`. It starts a notes tool over stdio and
uses a workflow server on `services` over Streamable HTTP. Moving the agent
changes where stdio runs and what localhost means. Check those assumptions
before trying a real task.

This is a source example. Use Node.js 22 or newer and builds that support
Harness `doctor --connections` and Manager `mcp_transport`. The checker only
reads JSON files. You can also [describe the connections yourself](#use-hermes-or-another-client)
without installing either product.

## Try two local inventory snapshots

From the suite checkout, put both binaries on PATH. The example uses a fresh
private directory, placeholder destinations and two separate node policies.
It starts no servers and needs no keys.

```sh
(
  set -eu
  umask 077
  dir=$(mktemp -d)
  example=examples/networked-agents
  soulsteads-harness --home "$dir/state" --config "$example/agent.toml" \
    doctor --connections --json >"$dir/connections.json"
  for machine in worker services
  do
    cp "$example/$machine.toml" "$dir/$machine.toml"
    printf '{"op":"inventory","node":"%s"}' "$machine" |
      soulsteads-agent-manager node "$dir/$machine.toml" >"$dir/$machine.json"
  done
  node scripts/check-mcp-links.mjs --client worker --agent atlas \
    --server worker/notes --server services/workflows \
    "$dir/connections.json" "$dir/worker.json" "$dir/services.json"
  printf 'Example snapshots saved in %s\n' "$dir"
)
```

Expect `Matched 2 MCP registrations. Reachability and permissions remain unverified.`
Change the first server to `services/notes` to see the local placement error.
Each `--server` names a machine and resource in MCP row order. Confirm that
mapping yourself. The checker compares placement, transport and explicit
agent links. It cannot identify two endpoints with the same metadata or
verify freshness, the server address, TLS, tools or permissions.

## Use Hermes or another client

For an existing client, inspect its own MCP settings privately. Create a
small local summary like this for the example. The client needs no plugin.
Only set `ready` after the local configuration check succeeds.

```json
{
  "version": 1,
  "ready": true,
  "connections": [
    {"role":"mcp","index":1,"transport":"stdio","scope":"process"},
    {"role":"mcp","index":2,"transport":"streamable-http","scope":"network"}
  ]
}
```

Use `loopback` for an HTTP listener reached via localhost, including a
local forward. Register that local end on the client machine. Legacy SSE
uses `sse` with `loopback` or `network` where supported by your client.
A stdio bridge remains a local process even if it makes its own remote calls.

Without Manager, supply one JSON file per server machine. For example,
the minimum inventory for the first server is
`{"node":"worker","resources":[{"id":"notes","kind":"mcp","mcp_transport":"stdio","agents":["atlas"]}]}`.
Use the same format for `services` with resource ID `workflows` and transport
`streamable-http`. Keep snapshots private. Omit commands, paths, headers,
credentials and URLs. Do not pass native configuration files to the checker.

## Check an actual deployment

1. Run the client check on the machine and under the account that runs the
   agent. For a native Agent Home, use its own profile and state paths.
   Review local executables, environment references and CA files on that host.
2. Obtain current inventory on each server machine. With Manager, use
   [read-only MCP registrations](https://github.com/soulsteads/soulsteads-agent-manager/blob/main/docs/mcp-registry.md)
   and the existing [restricted SSH path](NETWORKING.md#agent-manager-fleet-transport).
   Keep the same logical agent ID across machines. Record a shared server once
   with all its agent IDs. A machine with unavailable inventory needs a new
   observation before comparison.
3. Run the checker with those snapshots. For a mismatch, fix the client or
   the registration at its source and take fresh snapshots. Never change a
   listener or grant to make an inventory check pass.
4. Separately verify a permitted read from the actual client using its own
   identity. Check network access after a disconnect and restart. Review the
   product's own receipt before repeating any operation with side effects.

## Next interoperability work by repository

These are proposed tests and improvements. Each can ship independently.
Use [network qualification](NETWORKING.md) for real LAN and tailnet claims.

| Repository | Next improvement | Evidence to collect |
| --- | --- | --- |
| Agent Home | Preview machine-specific path and environment requirements before moving a Home. | A dry run on a second host identifies missing references and leaves native edits intact. |
| Agent Harness | Extend offline checks to verify configured CA files without launching tools. | A missing bundle identifies the MCP row without printing its path. |
| Agent Manager | Compare two inventory observations before restarting a shared service. | A disconnected host remains unknown and a changed target requires a fresh review. |
| Agent Messaging | Show whether a configured ACP backend can resume the selected conversation after reconnect. | A follow-up reaches the original backend or explicitly asks to start fresh. |
| ACP | Test reconnects against independent ACP clients and agents. | An interrupted turn cannot silently dispatch twice. |
| Chat Connector | Carry the upstream event identity through retries. | Duplicate delivery after a reconnect produces one reply in the original thread. |
| Agent Workboard | Help a worker reconcile its lease after a network interruption. | A stale worker cannot submit as the new owner. |
| Agent Forge | Expose a read-only lookup for ambiguous workflow submissions across transports. | Losing the first response still resolves to one run. |
| Agent Skillstore | Preview differences between an installed skill and the selected remote version. | A disconnected update leaves the previous usable version in place. |
| Agent Gateway | Show the scope and expiry of a pending remote decision to the caller. | A delayed approval cannot apply to a replacement request. |
| Agent Computer | Make loss of the controlling session explicit in the local viewer. | Reconnecting requires a current authorization before input resumes. |
| Model Router | Diagnose alias and capability availability from the client side. | Two clients with different grants see only their permitted models. |
| Platform | Publish portable observation examples for independent adapters. | A third-party producer distinguishes an unavailable observation from a failed service. |
| Suite catalog | Run this example against matched release binaries and a second MCP client. | Publish exact versions and results separately for each transport. |
