// Compare offline snapshots only. Never open a client configuration or contact a server.
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";

const usage = "Usage: node scripts/check-mcp-links.mjs --agent ID --client NODE --server NODE/ID [--server NODE/ID ...] connections.json inventory.json [...]";
const id = value => typeof value === "string" && /^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/.test(value);
function requireInput(condition, message) {
  if (!condition) throw new Error(message);
}

function snapshot(file) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    // Parser errors can contain input fragments.
    throw new Error("Cannot read a JSON snapshot. Check file access and JSON syntax.");
  }
}

function check({ values: { agent, client, server }, positionals: [report, ...files] }) {
  requireInput(id(agent) && id(client) && server?.length && files.length, usage);
  const data = snapshot(report);
  requireInput(data?.version === 1 && Array.isArray(data.connections), "Expected a version 1 connection report.");
  requireInput(data.ready === true, "Resolve client diagnostics before matching servers.");
  const connections = data.connections.filter(row => row?.role === "mcp");
  requireInput(connections.length === server.length, "Supply one --server per MCP row in report order.");

  const nodes = new Map();
  for (const file of files) {
    const entry = snapshot(file);
    requireInput(id(entry?.node) && Array.isArray(entry.resources) && entry.outcome == null,
      "Expected a node inventory reply.");
    requireInput(!nodes.has(entry.node), "Duplicate node inventory. Supply one snapshot per machine.");
    const resources = new Map();
    for (const resource of entry.resources) {
      requireInput(id(resource?.id) && !resources.has(resource.id), "Invalid or duplicate resource ID.");
      resources.set(resource.id, resource);
    }
    nodes.set(entry.node, resources);
  }

  for (const [i, connection] of connections.entries()) {
    const label = `MCP #${i + 1}`;
    const [node, key, ...extra] = server[i].split("/");
    requireInput(id(node) && id(key) && !extra.length, usage);
    const { transport, scope } = connection;
    requireInput(connection.index === i + 1 && (transport === "stdio" ? scope === "process"
      : ["streamable-http", "sse"].includes(transport) && ["loopback", "network"].includes(scope)),
      `${label} has an invalid index, transport or scope.`);
    requireInput(scope === "network" || node === client,
      `${label} needs a local registration on the client machine. Check the subprocess or local listener.`);
    requireInput(nodes.has(node), `${label} has no inventory for the selected machine.`);
    const resource = nodes.get(node).get(key);
    requireInput(resource?.kind === "mcp", `${label} has no matching MCP registration.`);
    requireInput(resource.mcp_transport === transport, `${label} has a transport mismatch.`);
    requireInput(Array.isArray(resource.agents) && resource.agents.includes(agent),
      `${label} is missing the agent link in inventory.`);
  }
  console.log(`Matched ${connections.length} MCP registrations. Reachability and permissions remain unverified.`);
}

let args;
try {
  args = parseArgs({ allowPositionals: true, options: {
    agent: { type: "string" }, client: { type: "string" },
    server: { type: "string", multiple: true }, help: { type: "boolean" },
  }});
} catch {
  console.error(usage);
  process.exit(2);
}
try {
  if (args.values.help) console.log(usage);
  else check(args);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
