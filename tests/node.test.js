const test = require("node:test");
const assert = require("node:assert/strict");
const { AlertOnDown } = require("../dist/nodes/AlertOnDown/AlertOnDown.node.js");
const { AlertOnDownApi } = require("../dist/credentials/AlertOnDownApi.credentials.js");

test("AlertOnDownApi credential metadata is valid", () => {
  const creds = new AlertOnDownApi();
  assert.equal(creds.name, "alertOnDownApi");
  assert.equal(creds.authenticate.type, "generic");
  assert.equal(creds.test.request.url, "/api/v1/monitors");
});

test("AlertOnDown node executes diagnostic and heartbeat operations cleanly", async () => {
  const node = new AlertOnDown();
  assert.equal(node.description.name, "alertOnDown");

  const calls = [];
  const makeContext = (params, creds = null) => ({
    getInputData: () => [{ json: {} }],
    getCredentials: async () => {
      if (!creds) throw new Error("No creds");
      return creds;
    },
    getNodeParameter: (name, _idx, fallback) => (name in params ? params[name] : fallback),
    helpers: {
      httpRequest: async (opts) => {
        calls.push(opts);
        return { ok: true, echoed: opts.url };
      },
    },
  });

  // 1. Free HTTP Diagnostic (no credentials needed)
  const [diagOut] = await node.execute.call(
    makeContext({ resource: "diagnostic", operation: "http", diagnosticTarget: "https://alertondown.com" })
  );
  assert.equal(diagOut[0].json.ok, true);
  assert.equal(calls[0].url, "https://alertondown.com/api/v1/tools/check");
  assert.deepEqual(calls[0].body, { mode: "http", target: "https://alertondown.com" });

  // 2. Heartbeat Failure Ping (no API key needed)
  const [hbOut] = await node.execute.call(
    makeContext({ resource: "heartbeat", operation: "fail", heartbeatToken: "hb_cron1", heartbeatMessage: "Timeout" })
  );
  assert.equal(hbOut[0].json.ok, true);
  assert.equal(calls[1].url, "https://alertondown.com/hb/hb_cron1/fail");
  assert.equal(calls[1].body.message, "Timeout");

  // 3. Authenticated Deploy Marker
  const [depOut] = await node.execute.call(
    makeContext(
      { resource: "deploy", operation: "record", deployTitle: "Release v3.0", deployVersion: "v3.0.0", deployEnvironment: "production" },
      { apiKey: "aod_mcp_secret", baseUrl: "https://alertondown.com" }
    )
  );
  assert.equal(depOut[0].json.ok, true);
  assert.equal(calls[2].headers.Authorization, "Bearer aod_mcp_secret");
  assert.equal(calls[2].url, "https://alertondown.com/api/v1/deploys");
});
