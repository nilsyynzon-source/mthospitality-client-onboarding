#!/usr/bin/env node
// Creates a login for every client with an ownerEmail, using the starter
// password and mustChangePassword=true. IDEMPOTENT: an existing user record is
// never touched, so passwords owners have already changed survive every
// deploy. Runs as part of the Vercel build (see vercel.json); use
// scripts/reset-user.mjs to deliberately reset someone to the default.

import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { hashPassword, DEFAULT_PASSWORD } from "../lib/auth.mjs";
import { getUser, putUser, normEmail } from "../lib/users.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { clients } = JSON.parse(readFileSync(join(ROOT, "clients.json"), "utf8"));

for (const client of clients) {
  if (!client.ownerEmail) {
    console.log(`- ${client.slug}: no ownerEmail, skipping.`);
    continue;
  }
  const email = normEmail(client.ownerEmail);
  const existing = await getUser(email);
  if (existing) {
    console.log(`- ${client.slug}: ${email} already provisioned (left untouched).`);
    continue;
  }
  await putUser(email, {
    email,
    slug: client.slug,
    passwordHash: hashPassword(DEFAULT_PASSWORD),
    mustChangePassword: true,
    sessionVersion: 0,
    createdAt: new Date().toISOString(),
  });
  console.log(`- ${client.slug}: provisioned ${email} with the starter password (change forced on first login).`);
}
