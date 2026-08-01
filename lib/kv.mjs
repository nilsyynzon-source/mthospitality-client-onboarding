// Key-value store for user records and reset tokens.
//
// Production: Upstash Redis via the Vercel KV / Upstash integration
// (KV_REST_API_URL + KV_REST_API_TOKEN). Local dev & CI: a JSON file
// (.kv-store.json, gitignored) with the same TTL semantics.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FILE = join(ROOT, ".kv-store.json");

const REST_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REST_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

let warned = false;
function usingFileStore() {
  if (!REST_URL || !REST_TOKEN) {
    if (!warned) {
      warned = true;
      console.log("[kv] KV_REST_API_URL/TOKEN not set — using local file store (.kv-store.json).");
    }
    return true;
  }
  return false;
}

async function redis(command) {
  const res = await fetch(REST_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${REST_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
  });
  if (!res.ok) throw new Error(`KV error ${res.status}: ${await res.text()}`);
  return (await res.json()).result;
}

function loadFile() {
  if (!existsSync(FILE)) return {};
  try {
    return JSON.parse(readFileSync(FILE, "utf8"));
  } catch {
    return {};
  }
}

function saveFile(store) {
  writeFileSync(FILE, JSON.stringify(store, null, 2));
}

export async function kvGet(key) {
  if (usingFileStore()) {
    const store = loadFile();
    const entry = store[key];
    if (!entry) return null;
    if (entry.expiresAt && entry.expiresAt < Date.now()) {
      delete store[key];
      saveFile(store);
      return null;
    }
    return entry.value;
  }
  const raw = await redis(["GET", key]);
  return raw == null ? null : JSON.parse(raw);
}

export async function kvSet(key, value, { ex } = {}) {
  if (usingFileStore()) {
    const store = loadFile();
    store[key] = { value, expiresAt: ex ? Date.now() + ex * 1000 : null };
    saveFile(store);
    return;
  }
  const cmd = ["SET", key, JSON.stringify(value)];
  if (ex) cmd.push("EX", String(ex));
  await redis(cmd);
}

export async function kvDel(key) {
  if (usingFileStore()) {
    const store = loadFile();
    delete store[key];
    saveFile(store);
    return;
  }
  await redis(["DEL", key]);
}
