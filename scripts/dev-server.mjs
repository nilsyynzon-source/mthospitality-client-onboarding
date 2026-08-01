#!/usr/bin/env node
// Local server that mirrors the Vercel setup without the Vercel CLI:
// serves dist/ (including the Vite-built dist/_app/ React bundles), mounts
// the api/ handlers, and applies the same gate logic as middleware.js (using
// the local file KV store).
//
//   npm run dev
//   (= npm run build:app && node scripts/build.mjs && node scripts/provision-users.mjs && node scripts/dev-server.mjs)

import http from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, dirname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { gate } from "../lib/gate.mjs";
import { getUser } from "../lib/users.mjs";
import { sessionSecret } from "../lib/http.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const PORT = Number(process.env.PORT ?? 3000);

const { clients } = JSON.parse(readFileSync(join(ROOT, "clients.json"), "utf8"));

const api = {
  "/api/login": (await import("../api/login.js")).default,
  "/api/logout": (await import("../api/logout.js")).default,
  "/api/change-password": (await import("../api/change-password.js")).default,
  "/api/forgot-password": (await import("../api/forgot-password.js")).default,
  "/api/reset-password": (await import("../api/reset-password.js")).default,
  "/api/whoami": (await import("../api/whoami.js")).default,
};

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".ico": "image/x-icon" };

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    const pathname = url.pathname.replace(/\/+$/, "") || "/";

    const handler = api[pathname];
    if (handler) return handler(req, res);
    if (pathname.startsWith("/api/")) {
      res.statusCode = 404;
      return res.end("Not found");
    }

    const decision = await gate({
      pathname: url.pathname,
      cookieHeader: req.headers.cookie ?? "",
      secret: sessionSecret(),
      clients,
      getUser,
    });
    if (decision.redirect) {
      res.statusCode = 302;
      res.setHeader("Location", decision.redirect);
      return res.end();
    }

    let filePath = normalize(join(DIST, url.pathname));
    if (!filePath.startsWith(DIST)) {
      res.statusCode = 403;
      return res.end("Forbidden");
    }
    if (existsSync(filePath) && statSync(filePath).isDirectory()) filePath = join(filePath, "index.html");
    if (!existsSync(filePath)) {
      res.statusCode = 404;
      return res.end("Not found");
    }
    const ext = filePath.slice(filePath.lastIndexOf("."));
    res.setHeader("Content-Type", TYPES[ext] ?? "application/octet-stream");
    res.end(readFileSync(filePath));
  })
  .listen(PORT, () => console.log(`Dev server: http://localhost:${PORT}`));
