import { hashPassword, passwordProblem } from "../lib/auth.mjs";
import { putUser } from "../lib/users.mjs";
import { readJsonBody, sendJson, requireSession, issueSession, pagePathFor } from "../lib/http.mjs";

export default async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });

  const session = await requireSession(req);
  if (!session) return sendJson(res, 401, { error: "Your session has expired — please sign in again." });

  const { newPassword } = await readJsonBody(req);
  const problem = passwordProblem(newPassword);
  if (problem) return sendJson(res, 400, { error: problem });

  const updated = {
    ...session.user,
    passwordHash: hashPassword(newPassword),
    mustChangePassword: false,
    sessionVersion: (session.user.sessionVersion ?? 0) + 1,
  };
  await putUser(updated.email, updated);
  await issueSession(res, updated); // fresh cookie; older cookies are now invalid

  return sendJson(res, 200, { ok: true, redirect: pagePathFor(updated.slug) });
}
