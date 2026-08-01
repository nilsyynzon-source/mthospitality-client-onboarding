// Lets the React journey (which can't read the HttpOnly session cookie
// directly) know whether the current viewer is an admin, so entry-owner.jsx
// can show the "Viewing as admin" banner. No slug/property info is needed —
// an admin's session slug is always the literal "*".

import { requireSession, sendJson } from "../lib/http.mjs";

export default async function handler(req, res) {
  const session = await requireSession(req);
  if (!session) return sendJson(res, 401, { authenticated: false, isAdmin: false });
  return sendJson(res, 200, { authenticated: true, isAdmin: session.payload.s === "*" });
}
