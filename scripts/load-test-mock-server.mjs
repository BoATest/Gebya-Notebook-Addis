#!/usr/bin/env node
/**
 * Tiny mock API for checking scripts/load-test.mjs locally without a database.
 * It is NOT a model of real API performance; it only validates the harness and
 * provides reproducible baseline latency. Port: MOCK_PORT (default 4100).
 */
import { createServer } from "node:http";

const port = Number(process.env.MOCK_PORT || 4100);
const latencyMs = Number(process.env.MOCK_LATENCY_MS || 20);

const server = createServer((req, res) => {
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    setTimeout(() => {
      const url = (req.url || "").split("?")[0];
      if (req.method === "POST" && url === "/api/auth/login") return json(res, 200, { ok: true, token: "mock-token" });
      if (req.method === "GET" && url === "/api/sync/pull") return json(res, 200, { ok: true, tables: {}, hasMore: false, nextCursor: null });
      if (req.method === "POST" && url === "/api/sync/push") {
        let body = {};
        try { body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"); } catch { return json(res, 400, { error: "bad json" }); }
        if (!body.device_id) return json(res, 400, { error: "device_id is required" });
        return json(res, 200, { ok: true, device_id: body.device_id, business_id: 1, results: {}, conflicts: undefined });
      }
      if (req.method === "GET" && (url === "/api/healthz" || url === "/healthz")) return json(res, 200, { status: "ok" });
      if (req.method === "GET" && (url === "/api/readyz" || url === "/readyz")) return json(res, 200, { status: "ready", db: "ok", latency_ms: 0 });
      json(res, 404, { error: "not found" });
    }, latencyMs);
  });
});

function json(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json", "X-Request-Id": `mock-${Date.now().toString(36)}` });
  res.end(JSON.stringify(body));
}

server.listen(port, "127.0.0.1", () => {
  console.log(`load-test mock listening on http://127.0.0.1:${port}/api (latency ${latencyMs}ms)`);
});
