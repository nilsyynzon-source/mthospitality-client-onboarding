import { randomBytes } from "node:crypto";
import { kvSet } from "../lib/kv.mjs";
import { getUser, normEmail } from "../lib/users.mjs";
import { readJsonBody, sendJson } from "../lib/http.mjs";

const RESET_TTL_SECONDS = 30 * 60;

async function sendResetEmail(email, link) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    // Dev mode: no email provider configured — surface the link instead.
    console.log(`[dev] Password reset link for ${email}: ${link}`);
    return { devLink: link };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.RESET_FROM_EMAIL ?? "onboarding@resend.dev",
      to: [email],
      subject: "Reset your Mountain Hospitality owner page password",
      html: `<p>Hello,</p><p>We received a request to reset the password for your Mountain Hospitality owner progress page.</p><p><a href="${link}">Choose a new password</a> (link expires in 30 minutes).</p><p>If you didn't request this, you can safely ignore this email.</p>`,
    }),
  });
  if (!res.ok) console.error(`Resend error ${res.status}: ${await res.text()}`);
  return {};
}

export default async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });
  const { email } = await readJsonBody(req);

  // Always respond identically whether or not the account exists.
  const user = await getUser(email);
  let extra = {};
  if (user) {
    const token = randomBytes(32).toString("hex");
    await kvSet(`reset:${token}`, { email: normEmail(email) }, { ex: RESET_TTL_SECONDS });
    const origin = process.env.APP_ORIGIN ?? "http://localhost:3000";
    extra = await sendResetEmail(normEmail(email), `${origin}/reset/?token=${token}`);
  }
  return sendJson(res, 200, { ok: true, ...extra });
}
