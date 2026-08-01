import { verifyPassword } from "../lib/auth.mjs";
import { getUser } from "../lib/users.mjs";
import { readJsonBody, sendJson, issueSession, pagePathFor } from "../lib/http.mjs";

export default async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });
  const { email, password } = await readJsonBody(req);

  const user = await getUser(email);
  if (!user || !verifyPassword(String(password ?? ""), user.passwordHash)) {
    return sendJson(res, 401, { error: "Incorrect email or password." });
  }

  await issueSession(res, user);
  return sendJson(res, 200, {
    ok: true,
    redirect: user.mustChangePassword ? "/change-password/" : pagePathFor(user.slug),
  });
}
