import { hashPassword, passwordProblem } from "../lib/auth.mjs";
import { kvGet, kvDel } from "../lib/kv.mjs";
import { getUser, putUser } from "../lib/users.mjs";
import { readJsonBody, sendJson } from "../lib/http.mjs";

export default async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });
  const { token, newPassword } = await readJsonBody(req);

  const record = token ? await kvGet(`reset:${token}`) : null;
  if (!record) return sendJson(res, 400, { error: "This reset link is invalid or has expired. Request a new one below." });

  const problem = passwordProblem(newPassword);
  if (problem) return sendJson(res, 400, { error: problem });

  const user = await getUser(record.email);
  if (!user) return sendJson(res, 400, { error: "This reset link is invalid or has expired. Request a new one below." });

  await putUser(user.email, {
    ...user,
    passwordHash: hashPassword(newPassword),
    mustChangePassword: false,
    sessionVersion: (user.sessionVersion ?? 0) + 1,
  });
  await kvDel(`reset:${token}`); // single-use

  return sendJson(res, 200, { ok: true, redirect: "/login/" });
}
