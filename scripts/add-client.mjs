#!/usr/bin/env node
// One command to duplicate the report setup for a new property:
//
//   npm run add-client -- --name "Aspen Ridge" --email owner@example.com [--start 2026-08-15]
//
// Adds the clients.json entry (with a fresh unguessable URL suffix), stubs
// sample data so the page builds immediately, and the next deploy provisions
// the owner's login (starter password, change forced on first login).

import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? null : process.argv[i + 1];
}

const name = arg("name");
const email = arg("email");
const start = arg("start") ?? new Date().toISOString().slice(0, 10);
if (!name || !email) {
  console.error('Usage: node scripts/add-client.mjs --name "Property Name" --email owner@example.com [--start YYYY-MM-DD]');
  process.exit(1);
}

const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const configPath = join(ROOT, "clients.json");
const config = JSON.parse(readFileSync(configPath, "utf8"));

if (config.clients.some((c) => c.slug === slug)) {
  console.error(`A client with slug "${slug}" already exists in clients.json.`);
  process.exit(1);
}

const publicSuffix = randomBytes(4).toString("hex").slice(0, 7);
config.clients.push({
  slug,
  publicSuffix,
  name,
  notionProjectId: null,
  startDate: start,
  contact: {
    label: "Your dedicated owner line",
    phone: "Quo owner line — number coming with your welcome packet",
    email: "owners@mthospitality.com",
  },
  ownerEmail: email.trim().toLowerCase(),
});
writeFileSync(configPath, JSON.stringify(config, null, 2) + "\n");

// Stub sample data (one scheduled starter task per phase) so the page renders
// before the Notion project is wired up via notionProjectId.
const samplePath = join(ROOT, "data", "sample", `${slug}.json`);
if (!existsSync(samplePath)) {
  const startDate = new Date(`${start}T00:00:00`);
  const tasks = config.phaseOrder.map((phase, i) => {
    const d = new Date(startDate);
    d.setDate(d.getDate() + (i + 1) * 7);
    return {
      title: `${phase} — kickoff`,
      phase,
      ownerStatus: "Scheduled",
      dateScheduled: d.toISOString().slice(0, 10),
    };
  });
  writeFileSync(
    samplePath,
    JSON.stringify({ client: slug, generatedAt: new Date().toISOString(), source: "sample", tasks }, null, 2) + "\n",
  );
}

console.log(`Added ${name}:`);
console.log(`- page URL path:   /${slug}-${publicSuffix}/`);
console.log(`- owner login:     ${email.trim().toLowerCase()} (starter password on first deploy)`);
console.log(`- sample data:     data/sample/${slug}.json (replace with live data via notionProjectId)`);
console.log("Next: commit + push (Vercel redeploys and provisions the login), then send the owner the link.");
