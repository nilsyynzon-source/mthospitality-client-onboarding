// Small helpers shared by the API functions (Node runtime).

import { readFileSync } from "node:fs";
import { signSession, verifySession, parseCookies, SESSION_COOKIE, SESSION_TTL_MS } from "./token.mjs";
import { getUser, normEmail } from "./users.mjs";

export function sessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    console.warn("[auth] SESSION_SECRET not set — using an insecure dev secret. Set it in production!");
    return "dev-insecure-secret";
  }
  return secret;
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return {};
  }
}

export function sendJson(res, status, obj) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(obj));
}

export function sessionCookieHeader(token) {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`;
}

export function clearSessionCookieHeader() {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

export async function issueSession(res, user) {
  const token = await signSession(
    {
      e: normEmail(user.email),
      s: user.slug,
      v: user.sessionVersion ?? 0,
      mc: !!user.mustChangePassword,
      x: Date.now() + SESSION_TTL_MS,
    },
    sessionSecret(),
  );
  res.setHeader("Set-Cookie", sessionCookieHeader(token));
}

// Validates the session cookie AND that it matches the current user record
// (sessionVersion check invalidates cookies issued before a password change).
export async function requireSession(req) {
  const token = parseCookies(req.headers.cookie ?? "")[SESSION_COOKIE];
  if (!token) return null;
  const payload = await verifySession(token, sessionSecret());
  if (!payload) return null;
  const user = await getUser(payload.e);
  if (!user || (user.sessionVersion ?? 0) !== payload.v) return null;
  return { payload, user };
}

export function getClientsConfig() {
  return JSON.parse(readFileSync(new URL("../clients.json", import.meta.url), "utf8"));
}

export function pagePathFor(slug, clientsConfig = getClientsConfig()) {
  if (slug === "*") return "/admin/";
  const client = clientsConfig.clients.find((c) => c.slug === slug);
  return client ? `/${client.slug}-${client.publicSuffix}/` : "/login/";
}
