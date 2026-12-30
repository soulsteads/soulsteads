# Native networking and release qualification

This is the target for Soulsteads products with network-facing services. It is not a claim that every current release satisfies it. Check the product guide for supported modes in the version you are installing.

For a local rehearsal, [check an agent split across machines](NETWORKED-AGENTS.md).
The example compares client settings and MCP registrations before a live test.

## Required deployment modes

Every endpoint intended for remote clients or operators must support these three modes through the product's own listener configuration. A reverse proxy can remain an option, but using one to reach a loopback-only listener does not qualify as native support.

- **Loopback:** Choose a numeric loopback address such as `127.0.0.1` or `::1`. New and unconfigured installs should start here. Do not silently change existing installs during an upgrade.
- **Tailnet:** Bind to an exact address assigned to the device by its existing Tailscale client. Support both a Tailscale-hosted tailnet and a Headscale-managed tailnet. Do not assume the default CGNAT block, a fixed IPv6 prefix, the interface name `tailscale0`, or a `.ts.net` DNS name. Address selection must not use an address range alone as evidence of network identity.
- **LAN:** Bind to an exact address on an operator-selected LAN interface. A LAN configuration must not also expose the service on a tailnet or another interface. No hosted account or overlay is required.

Use the product's existing config or CLI shape where possible. Keep the **listen address** separate from the **URL clients use**. The latter can be a custom DNS name, with its own port and HTTPS certificate. Document IPv4 and IPv6 support for each platform and treat any unsupported family as unqualified, not as a successful test.

An unavailable, ambiguous, or occupied address must produce a clear error, not fall back to a wildcard, another interface, or a different port. A wildcard bind does not qualify as any of the three modes. Report the effective listener address after startup without reporting secrets. If a managed interface appears late, the service may wait or retry the same address; it must not open a different listener meanwhile.

This requirement does **not** turn local-only surfaces into network services. Keep Unix sockets, stdio and library interfaces, OAuth callback listeners, local recovery endpoints, and privileged helper sockets local. List those endpoints explicitly in the product's networking documentation. If a remote console needs local admin operations, use a separately authenticated entry point with a defined permission boundary rather than exposing the local endpoint as-is.

## Headscale with a custom configuration

Join hosts through the existing Tailscale client and the operator's Headscale server URL. [Headscale documents `tailscale up --login-server <YOUR_HEADSCALE_URL>`](https://headscale.net/stable/ref/registration/). Only for a separately approved new test node, follow the Headscale enrollment guide; do not switch an enrolled host to a different control server as part of a Soulsteads setup or upgrade.

Soulsteads products consume the address and DNS available to the host. They do not take custody of Headscale enrollment keys, change routes or tailnet policy, enroll devices, or require a Tailscale-hosted API, Serve, Funnel, or certificates. A custom Headscale DNS domain must work as the client-facing name when the operator configures it.

## Agent Manager fleet transport

Use **restricted OpenSSH over Tailscale** as the standard path from Manager to enrolled nodes, including Headscale-managed nodes. Use the host's normal OpenSSH server, not the Tailscale SSH server feature. The same Manager SSH transport can also work on an approved private LAN. This is separate from how people reach the Manager web console and from each product's own listeners. No per-product management WebSocket is needed.

1. Use the node's assigned tailnet IP or custom DNS name in Manager's `ssh_config`. Limit network reachability to the approved Manager host and node SSH endpoint. Do not change how either machine joins its existing tailnet.
2. Follow [Manager's node enrollment guide](https://github.com/soulsteads/soulsteads-agent-manager/blob/v0.2.0/docs/operations.md#additional-machines) to pin the verified OpenSSH server host key and enroll a dedicated client key restricted to the forced Manager node helper. Do not use a root login, open a shell, or enable forwarding for this identity. Keep the node policy separate from agent-writable files.
3. Start with read-only inventory. Qualify from the actual Manager host: the node returns its enrolled identity and resources; a mismatched host key or denied operation fails closed; losing the node does not hide healthy machines. Test a named operation on a disposable service before enabling write grants for real services. Repeat on a real custom Headscale peer before claiming that deployment is qualified.

## Authentication and transport

Network reachability does not grant application access. Retain application authentication and resource-level authorization in every mode. Require TLS for remote browser sessions and credential-bearing HTTP, WebSocket, and MCP connections; use the protocol's established secure transport for other traffic, such as SSH. Support operator-provided certificates for native HTTPS, including private CAs trusted by the clients. Do not assume Tailscale certificate issuance or disable certificate verification. Where a remote product uses a separate local backend, expose only the authenticated remote entry point. Keep Host and browser origin checks tied to the configured endpoint.

## Release acceptance

Record evidence for the exact artifact, platform, protocol, and endpoint. Do not infer support for one listener from another in the same product.

1. Launch the unconfigured service in disposable state. Inspect the actual sockets and exercise the real protocol locally. Prove unsolicited remote clients cannot reach the loopback listener.
2. Bind to an exact LAN address, connect from a second LAN peer, and verify the service cannot be reached through another local address. Check that an authorized client succeeds and a client without authorization is denied.
3. Run the same checks for a Tailscale-hosted tailnet and independently for a real Headscale tailnet. For Headscale, use an operator-configured control URL, custom DNS domain, and non-default address prefix supported by the test deployment. Exercise access by the assigned IP and configured name; require valid certificate verification for TLS. Test the same application operation, not just TCP connectivity or a health page. A fake address in a namespace is useful for bind tests but is not Headscale qualification.
4. Exercise missing, invalid, occupied, and wrong-interface addresses. Verify that failure neither opens a wildcard socket nor changes data or secrets during startup. For deferred startup, show that only the configured listener opens on recovery. Verify what actually survives restart or upgrade.
5. Publish the configuration, required credentials, address families, and the tested build/platform with the release. Mark untested lanes explicitly. Never advertise an endpoint as supporting all three modes while a required lane is missing.

## Initial rollout

The following are documentation/source observations at the indicated releases or
commits, not installed-package or real-peer interoperability results. Update the
product-specific status only from the exact release qualification above.

- **Agent Manager:** v0.2.0 documents [restricted SSH for fleet nodes and a loopback console](https://github.com/soulsteads/soulsteads-agent-manager/blob/v0.2.0/docs/operations.md#additional-machines). The inspected source [binds its console to IPv4 loopback](https://github.com/soulsteads/soulsteads-agent-manager/blob/528622e4bd98/src/web.rs); the [newer service guide](https://github.com/soulsteads/soulsteads-agent-manager/blob/bcfbaba8c3ee/docs/service.md#private-https-reverse-proxy) still keeps the upstream loopback-only even with private HTTPS ingress. Native authenticated HTTPS console support remains a separate qualification target without widening access to the node helper.
- **Model Router:** v0.4.0 [documents numeric loopback or Tailnet IPv4 in the default CGNAT block](https://github.com/soulsteads/soulsteads-model-router/blob/v0.4.0/docs/SETUP.md). The earlier [config check](https://github.com/soulsteads/soulsteads-model-router/blob/f587b06a6489/src/config.rs) likewise separates those modes. Qualify explicit LAN and operator-assigned tailnet addresses without loosening inference credentials. Treat its inference listener and operator console as separate surfaces.
- **Agent Forge:** the v0.4.0 [operations guide](https://github.com/soulsteads/soulsteads-agent-forge/blob/v0.4.0/docs/operations.md) documents loopback-only HTTP and HTTPS. **Agent Messaging:** v0.7.0 [Private Workspace](https://github.com/soulsteads/soulsteads-agent-messaging/blob/v0.7.0/docs/PRIVATE-WORKSPACE.md) uses a loopback listener or a separate private HTTPS ingress over its Unix socket. **Agent Harness:** v0.3.0 [A2A server](https://github.com/soulsteads/soulsteads-agent-harness/blob/v0.3.0/docs/PROTOCOLS.md#a2a-server) is opt-in, loopback only with its bearer token. Treat remote entry points as separate design and qualification tasks; do not remove local guards just to allow a bind.
- **Workboard**, **Skillstore**, **Gateway**, **ACP**, and **Harness ACP**: audit each listener, its role and actual authentication/transport before proposing a remote configuration. A bind flag is not proof of remote qualification. Keep Gateway's administrative listener local and distinguish Skillstore's HTTP registry from its loopback MCP listener.
- **Agent Home**, **Agent Computer**, and **Chat Connector** do not need a fleet-wide service port merely to make the product list uniform. Classify intentional local browser and library surfaces separately; any future remote service must meet the same contract.

No new LAN, Tailscale, Headscale, IPv6 or native TLS acceptance lane has been run for this documentation change. The product guides and catalog remain the source of current supported release capabilities.
