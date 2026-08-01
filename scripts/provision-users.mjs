#!/usr/bin/env node
// Creates a login for every client with an ownerEmail, plus every address in
// clients.json's top-level "admins" list (slug "*" — can view any property).
// All logins use the starter password with mustChangePassword=true.
// IDEMPOTENT: an existing user record is never touched, so passwords that
// have already been changed survive every deploy. Runs as part of the Vercel
// build (see vercel.json); use scripts/reset-user.mjs to deliberately reset
// someone to the default.

import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { hashPassword, DEFAULT_PASSWORD } from "../lib/auth.mjs";
import { getUser, putUser, normEmail } from "../lib/users.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { clients, admins = [] } = JSON.parse(readFileSync(join(ROOT, "clients.json"), "utf8"));

async function provision(rawEmail, slug, label) {
  const email = normEmail(rawEmail);
  const existing = await getUser(email);
  if (existing) {
    console.log(`- ${label}: ${email} already provisioned (left untouched).`);
    return;
  }
  await putUser(email, {
    email,
    slug,
    passwordHash: hashPassword(DEFAULT_PASSWORD),
    mustChangePassword: true,
    sessionVersion: 0,
    createdAt: new Date().toISOString(),
  });
  console.log(`- ${label}: provisioned ${email} with the starter password (change forced on first login).`);
}

for (const client of clients) {
  if (!client.ownerEmail) {
    console.log(`- ${client.slug}: no ownerEmail, skipping.`);
    continue;
  }
  await provision(client.ownerEmail, client.slug, client.slug);
}

for (const adminEmail of admins) {
  await provision(adminEmail, "*", `admin (${adminEmail})`);
}
