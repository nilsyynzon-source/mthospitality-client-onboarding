// User records in KV: key "user:<email>" →
// { email, passwordHash, slug, mustChangePassword, sessionVersion }

import { kvGet, kvSet } from "./kv.mjs";

export const normEmail = (email) => String(email ?? "").trim().toLowerCase();

export const userKey = (email) => `user:${normEmail(email)}`;

export async function getUser(email) {
  if (!normEmail(email)) return null;
  return kvGet(userKey(email));
}

export async function putUser(email, user) {
  await kvSet(userKey(email), { ...user, email: normEmail(email) });
}
