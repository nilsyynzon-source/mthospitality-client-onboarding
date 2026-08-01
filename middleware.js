// Vercel Edge Middleware: every non-API request passes through the shared
// gate (lib/gate.mjs) — unauthenticated visitors land on /login/, owners are
// confined to their own property's pages, and first-logins are forced through
// /change-password/.

import { gate } from "./lib/gate.mjs";
import clientsConfig from "./clients.json";

export const config = { matcher: ["/((?!api/).*)"] };

const REST_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REST_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

// Edge-safe KV read used only for the sessionVersion check. When KV isn't
// configured the gate falls back to trusting the signed cookie's claims.
const getUser = REST_URL && REST_TOKEN
  ? async (email) => {
      const res = await fetch(REST_URL, {
        method: "POST",
        headers: { Authorization: `Bearer ${REST_TOKEN}`, "Content-Type": "application/json" },
        body: JSON.stringify(["GET", `user:${email}`]),
      });
      if (!res.ok) return null;
      const { result } = await res.json();
      return result == null ? null : JSON.parse(result);
    }
  : null;

export default async function middleware(request) {
  const url = new URL(request.url);
  const result = await gate({
    pathname: url.pathname,
    cookieHeader: request.headers.get("cookie") ?? "",
    secret: process.env.SESSION_SECRET ?? "dev-insecure-secret",
    clients: clientsConfig.clients,
    getUser,
  });
  if (result.redirect) return Response.redirect(new URL(result.redirect, url), 302);
  return undefined; // continue to the static page
}
