import { clearSessionCookieHeader } from "../lib/http.mjs";

export default async function handler(req, res) {
  res.setHeader("Set-Cookie", clearSessionCookieHeader());
  res.statusCode = 302;
  res.setHeader("Location", "/login/");
  res.end();
}
