import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../scripts/check-mcp-links.mjs", import.meta.url));

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), "mcp-links-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const report = { version: 1, ready: true, connections: [
    { role: "provider", index: 1 },
    { role: "mcp", index: 1, transport: "stdio", scope: "process" },
    { role: "mcp", index: 2, transport: "streamable-http", scope: "network" },
  ] };
  const worker = { node: "worker", resources: [
    { kind: "mcp", id: "notes", agents: ["atlas"], mcp_transport: "stdio" },
  ] };
  const services = { node: "services", outcome: null, resources: [
    { kind: "mcp", id: "notes", agents: ["atlas", "scout"], mcp_transport: "streamable-http" },
  ] };
  function run(files = [report, worker, services], first = "worker/notes") {
    const names = files.map((data, i) => {
      const path = join(dir, String(i));
      writeFileSync(path, typeof data === "string" ? data : JSON.stringify(data));
      return path;
    });
    return spawnSync(process.execPath, [script, "--agent", "atlas", "--client", "worker",
      "--server", first, "--server", "services/notes", ...names], { encoding: "utf8" });
  }
  return { report, worker, services, run };
}

test("matches same-name registrations on distinct nodes by explicit position", t => {
  const { run } = fixture(t);
  const result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Matched 2 MCP registrations.*unverified/);
});

test("a subprocess or loopback listener belongs on the client", t => {
  const { run, report } = fixture(t);
  assert.match(run(undefined, "services/notes").stderr, /#1 needs a local/);
  report.connections[2].scope = "loopback";
  assert.match(run().stderr, /#2 needs a local/);
});

test("refuses ambiguous, unavailable or unrelated inventory", t => {
  const { report, worker, services, run } = fixture(t);
  assert.match(run([report, worker]).stderr, /no inventory/);
  assert.match(run([report, worker, worker]).stderr, /Duplicate node/);
  services.resources[0].agents = ["scout"];
  assert.match(run().stderr, /missing the agent/);
  services.resources[0].mcp_transport = "sse";
  assert.match(run().stderr, /transport mismatch/);
  services.resources.push(services.resources[0]);
  assert.match(run().stderr, /duplicate resource/);
});

test("refuses failed and malformed reports without quoting input", t => {
  const { report, worker, run } = fixture(t);
  report.ready = false;
  assert.match(run().stderr, /Resolve client/);
  const result = run(["PRIVATE-SNAPSHOT", worker]);
  assert.equal(result.status, 1);
  assert.doesNotMatch(result.stderr, /PRIVATE/);
  report.ready = true;
  report.connections.reverse();
  assert.match(run().stderr, /invalid index/);
});
