#!/usr/bin/env node
/**
 * Dependency-free load test harness for the Gebya API.
 *
 * Scenarios: login (password), sync pull, sale sync push, payment sync push.
 * Stages: 1x expected peak, 3x, 5x (configurable).
 *
 * Safety: run this only against staging or a local mock, never production
 * without explicit approval. Sync pushes create real rows and device records in
 * the target database; use a dedicated test device/business and clean up after.
 *
 * Env:
 *   API_BASE_URL       e.g. http://localhost:4100/api (required)
 *   AUTH_TOKEN         owner/staff bearer token (required)
 *   LOGIN_PHONE        test account phone in +251... format (required)
 *   LOGIN_PASSWORD     test account password (required)
 *   BUSINESS_ID        optional x-business-id header
 *   CUSTOMER_ID        existing customer id for payment pushes (default 1)
 *   DEVICE_ID          defaults to loadtest-<runId>
 *   PEAK_RPS           expected peak requests/sec (default 20)
 *   STAGES             comma list of multipliers (default 1,3,5)
 *   STAGE_SECONDS      seconds per stage (default 20)
 *   SCENARIO_WEIGHTS   login,sync,sale,payment (default 0.10,0.35,0.30,0.25)
 *   SIMULATE_DISTINCT_IPS  set to 1 to rotate x-forwarded-for per request
 *                          (staging/local only; do not use against production)
 *   OUTPUT             JSON report path (default load-test-results.json)
 */
import { writeFileSync } from "node:fs";
import { performance } from "node:perf_hooks";

const env = process.env;
const baseUrl = (env.API_BASE_URL || "").replace(/\/+$/, "");
const authToken = env.AUTH_TOKEN || "";
const loginPhone = env.LOGIN_PHONE || "";
const loginPassword = env.LOGIN_PASSWORD || "";
if (!baseUrl) fail("API_BASE_URL is required");
if (!authToken) fail("AUTH_TOKEN is required");
if (!loginPhone || !loginPassword) fail("LOGIN_PHONE and LOGIN_PASSWORD are required");

const peakRps = positive(env.PEAK_RPS, 20);
const stages = (env.STAGES || "1,3,5").split(",").map((s) => Number(s.trim())).filter((n) => Number.isFinite(n) && n > 0);
const stageSeconds = positive(env.STAGE_SECONDS, 20);
const requestTimeoutMs = positive(env.REQUEST_TIMEOUT_MS, 15000);
const maxConcurrency = positive(env.MAX_CONCURRENCY, 300);
const customerId = positive(env.CUSTOMER_ID, 1);
const runId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
const deviceId = env.DEVICE_ID || `loadtest-${runId}`;
const simulateDistinctIps = env.SIMULATE_DISTINCT_IPS === "1";
const resultPath = env.OUTPUT || "load-test-results.json";

const weightParts = (env.SCENARIO_WEIGHTS || "0.10,0.35,0.30,0.25").split(",").map(Number);
if (weightParts.length !== 4 || weightParts.some((n) => !Number.isFinite(n) || n < 0) || weightParts.every((n) => n === 0)) {
  fail("SCENARIO_WEIGHTS must be four non-negative numbers: login,sync,sale,payment");
}
const weightTotal = weightParts.reduce((a, b) => a + b, 0);
const scenarioNames = ["login", "sync", "sale", "payment"];
const cumulativeWeights = [];
{
  let acc = 0;
  for (const w of weightParts) { acc += w / weightTotal; cumulativeWeights.push(acc); }
}

let localIdCounter = Math.floor(Date.now() / 1000) % 100000 * 1000;
let requestCounter = 0;

function positive(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}
function fail(message) {
  console.error(`load-test: ${message}`);
  process.exit(2);
}
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
function headerFor(ipIndex) {
  const headers = { "Content-Type": "application/json" };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;
  if (env.BUSINESS_ID) headers["x-business-id"] = env.BUSINESS_ID;
  if (simulateDistinctIps) headers["x-forwarded-for"] = `10.${(ipIndex >> 16) & 255}.${(ipIndex >> 8) & 255}.${(ipIndex % 250) + 1}`;
  return headers;
}
function nextLocalId() {
  localIdCounter += 1;
  return localIdCounter;
}

function buildRequest(scenario, index) {
  const headers = headerFor(index);
  if (scenario === "login") {
    return {
      url: `${baseUrl}/auth/login`,
      init: {
        method: "POST",
        headers,
        body: JSON.stringify({ phone_number: loginPhone, password: loginPassword }),
      },
    };
  }
  if (scenario === "sync") {
    return {
      url: `${baseUrl}/sync/pull?since=0&limit=200`,
      init: { method: "GET", headers },
    };
  }
  const now = Date.now();
  const common = {
    device_id: deviceId,
    id: nextLocalId(),
    transaction_id: `load-${runId}-${scenario}-${requestCounter++}`,
    created_at: now,
    updated_at: now,
    sync_version: 1,
  };
  if (scenario === "sale") {
    return {
      url: `${baseUrl}/sync/push`,
      init: {
        method: "POST",
        headers,
        body: JSON.stringify({
          device_id: deviceId,
          tables: {
            transactions: [{
              ...common,
              type: "sale",
              amount: 125,
              item_name: "Load test item",
              quantity: 1,
            }],
          },
        }),
      },
    };
  }
  return {
    url: `${baseUrl}/sync/push`,
    init: {
      method: "POST",
      headers,
      body: JSON.stringify({
        device_id: deviceId,
        tables: {
          customer_transactions: [{
            ...common,
            customer_id: customerId,
            type: "payment",
            amount: 50,
            item_note: "Load test payment",
          }],
        },
      }),
    },
  };
}

function pickScenario() {
  const r = Math.random();
  for (let i = 0; i < cumulativeWeights.length; i++) {
    if (r <= cumulativeWeights[i]) return scenarioNames[i];
  }
  return scenarioNames[scenarioNames.length - 1];
}

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return round(sorted[Math.max(0, idx)]);
}
function round(n) {
  return Math.round(n * 10) / 10;
}
function summarize(samples) {
  const latencies = samples.map((s) => s.ms).sort((a, b) => a - b);
  const total = samples.length;
  const ok = samples.filter((s) => s.ok).length;
  const statuses = {};
  for (const s of samples) statuses[s.status] = (statuses[s.status] || 0) + 1;
  return {
    requests: total,
    ok,
    errors: total - ok,
    errorRatePct: total ? round(((total - ok) / total) * 100) : 0,
    latencyMs: {
      p50: percentile(latencies, 50),
      p95: percentile(latencies, 95),
      p99: percentile(latencies, 99),
      max: latencies.length ? round(latencies[latencies.length - 1]) : 0,
    },
    statuses,
  };
}

async function runStage(multiplier) {
  const targetRps = peakRps * multiplier;
  const label = `${multiplier}x`;
  const durationMs = stageSeconds * 1000;
  const samples = [];
  const perScenario = Object.fromEntries(scenarioNames.map((n) => [n, []]));
  const inflight = new Set();
  let carry = 0;
  let overloaded = 0;
  let counter = 0;
  const startedAt = performance.now();
  let nextTick = startedAt;

  async function fire(scenario, idx) {
    const { url, init } = buildRequest(scenario, idx);
    const t0 = performance.now();
    let status = 0;
    let ok = false;
    try {
      const res = await fetch(url, {
        ...init,
        signal: AbortSignal.timeout(requestTimeoutMs),
      });
      status = res.status;
      ok = res.status >= 200 && res.status < 300;
      await res.arrayBuffer();
    } catch {
      status = 0;
      ok = false;
    }
    const sample = { scenario, ms: performance.now() - t0, status, ok };
    samples.push(sample);
    perScenario[scenario].push(sample);
  }

  while (performance.now() - startedAt < durationMs) {
    nextTick += 50;
    const wait = Math.max(0, nextTick - performance.now());
    if (wait > 0) await sleep(wait);
    carry += (targetRps * 50) / 1000;
    let n = Math.floor(carry);
    carry -= n;
    while (n-- > 0) {
      if (inflight.size >= maxConcurrency) { overloaded++; continue; }
      const scenario = pickScenario();
      const p = fire(scenario, counter++).finally(() => inflight.delete(p));
      inflight.add(p);
    }
  }
  await Promise.allSettled(Array.from(inflight));
  const elapsedSec = (performance.now() - startedAt) / 1000;
  const overall = summarize(samples);
  const breakdown = Object.fromEntries(
    scenarioNames.map((name) => [name, summarize(perScenario[name])]),
  );
  const result = {
    stage: label,
    targetRps: round(targetRps),
    durationSec: round(elapsedSec),
    achievedRps: round(overall.requests / elapsedSec),
    overloadedSkipped: overloaded,
    ...overall,
    scenarios: breakdown,
  };
  console.log(`\n[${label}] target=${round(targetRps)} rps achieved=${result.achievedRps} rps requests=${overall.requests} errors=${overall.errors} (${overall.errorRatePct}%) p50=${overall.latencyMs.p50}ms p95=${overall.latencyMs.p95}ms p99=${overall.latencyMs.p99}ms overloaded=${overloaded}`);
  for (const name of scenarioNames) {
    const s = breakdown[name];
    console.log(`  ${name.padEnd(8)} requests=${String(s.requests).padStart(5)} errors=${String(s.errors).padStart(4)} p95=${s.latencyMs.p95}ms p99=${s.latencyMs.p99}ms statuses=${JSON.stringify(s.statuses)}`);
  }
  return result;
}

console.log(`load-test base=${baseUrl} peakRps=${peakRps} stages=${stages.join(",")} stageSeconds=${stageSeconds} device=${deviceId} distinctIps=${simulateDistinctIps}`);
const results = [];
for (const multiplier of stages) {
  results.push(await runStage(multiplier));
}
const report = {
  generatedAt: new Date().toISOString(),
  baseUrl,
  runId,
  deviceId,
  peakRps,
  stageSeconds,
  scenarioWeights: Object.fromEntries(scenarioNames.map((n, i) => [n, weightParts[i]])),
  results,
};
writeFileSync(resultPath, JSON.stringify(report, null, 2));
console.log(`\nWrote ${resultPath}`);
