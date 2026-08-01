// Access-control decision shared by Vercel Edge Middleware (middleware.js)
// and the local dev server. Pure function of the request context — no I/O of
// its own; the caller supplies getUser (or null when no KV is reachable, in
// which case the signed cookie's own claims are trusted until expiry).

import { verifySession, parseCookies, SESSION_COOKIE } from "./token.mjs";

const PUBLIC_PREFIXES = ["/login", "/reset", "/favicon"];

// Owners already get redirected home by the generic fallthrough below (any
// path outside their own home prefix bounces them), so this is defense in
// depth rather than the only thing protecting /training — but auth-critical
// code shouldn't rely on an incidental side effect, so it's explicit here.
const ADMIN_ONLY_PREFIXES = ["/training"];

// The Vite-built JS/CSS bundles every journey page needs. This must stay
// exempt from the owner's own-path restriction (an owner's bundle include
// the shared journey component code) but must NOT become fully public: the
// training bundle has the placeholder SOP content compiled directly into
// its JS (no separate data fetch, unlike the owner page's injected JSON),
// so an unauthenticated fetch of that one hashed filename would bypass the
// /training page gate entirely. Any signed-in session (owner or admin) may
// fetch these; a signed-out visitor may not.
const AUTHENTICATED_ASSET_PREFIXES = ["/_app"];

const startsWithPath = (pathname, prefix) =>
  pathname === prefix || pathname.startsWith(prefix.endsWith("/") ? prefix : `${prefix}/`) || pathname.startsWith(`${prefix}.`);

// Returns { pass: true } or { redirect: "/path/" }.
export async function gate({ pathname, cookieHeader, secret, clients, getUser }) {
  const isPublic = PUBLIC_PREFIXES.some((p) => startsWithPath(pathname, p));
  const isChangePw = startsWithPath(pathname, "/change-password");

  const token = parseCookies(cookieHeader)[SESSION_COOKIE];
  const session = token ? await verifySession(token, secret) : null;

  if (!session) return isPublic ? { pass: true } : { redirect: "/login/" };

  let mustChange = !!session.mc;
  if (getUser) {
    const user = await getUser(session.e);
    if (!user || (user.sessionVersion ?? 0) !== session.v) {
      // Stale cookie (password changed elsewhere, or user removed).
      return isPublic ? { pass: true } : { redirect: "/login/" };
    }
    mustChange = !!user.mustChangePassword;
  }

  const isAdmin = session.s === "*";
  const client = clients.find((c) => c.slug === session.s);
  const home = isAdmin ? "/admin/" : client ? `/${client.slug}-${client.publicSuffix}/` : "/login/";

  if (mustChange && !isChangePw) return { redirect: "/change-password/" };

  if (startsWithPath(pathname, "/login")) return { redirect: home };
  if (isPublic || isChangePw) return { pass: true };

  // Admins can browse every property; owners only ever see their own.
  if (isAdmin) {
    if (pathname === "/" || pathname === "/index.html") return { redirect: home };
    return { pass: true };
  }
  if (pathname === "/" || pathname === "/index.html") return { redirect: home };
  if (AUTHENTICATED_ASSET_PREFIXES.some((p) => startsWithPath(pathname, p))) return { pass: true };
  if (ADMIN_ONLY_PREFIXES.some((p) => startsWithPath(pathname, p))) return { redirect: home };
  if (!startsWithPath(pathname, home.slice(0, -1))) return { redirect: home };
  return { pass: true };
}
