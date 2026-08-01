#!/usr/bin/env node
// Resets one owner back to the starter password (forcing a change on next
// login) and invalidates their existing sessions.
//
//   npm run reset-user -- --email owner@example.com

import { hashPassword, DEFAULT_PASSWORD } from "../lib/auth.mjs";
import { getUser, putUser, normEmail } from "../lib/users.mjs";

const args = process.argv.slice(2);
const email = normEmail(args[args.indexOf("--email") + 1]);
if (args.indexOf("--email") === -1 || !email) {
  console.error("Usage: node scripts/reset-user.mjs --email owner@example.com");
  process.exit(1);
}

const user = await getUser(email);
if (!user) {
  console.error(`No user found for ${email}. Run scripts/provision-users.mjs first.`);
  process.exit(1);
}

await putUser(email, {
  ...user,
  passwordHash: hashPassword(DEFAULT_PASSWORD),
  mustChangePassword: true,
  sessionVersion: (user.sessionVersion ?? 0) + 1,
});
console.log(`${email} reset to the starter password; they'll be asked to choose a new one at next login.`);
