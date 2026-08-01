#!/usr/bin/env node
// Renders the site into dist/:
//  - one React-powered owner journey page per client, at dist/<slug>-<publicSuffix>/
//  - the React staff-training journey at dist/training/
//  - the plain static admin/login/change-password/reset pages (unchanged)
//
// The React bundles are built separately by Vite (npm run build:app, which
// must run BEFORE this script — see package.json/vercel.json) into
// dist/_app/; this script reads dist/_app/.vite/manifest.json to find the
// hashed asset filenames for each entry and injects <script>/<link> tags
// into the two journey HTML shells.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildOwnerStages } from "../lib/ownerStages.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");

const theme = readFileSync(join(ROOT, "templates", "theme.css"), "utf8");
const baseStyles = readFileSync(join(ROOT, "templates", "style.css"), "utf8");
const styles = `${theme}\n${baseStyles}`;

const { phaseOrder, clients } = JSON.parse(readFileSync(join(ROOT, "clients.json"), "utf8"));

const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function loadClientData(slug) {
  for (const dir of ["live", "sample"]) {
    const path = join(ROOT, "data", dir, `${slug}.json`);
    if (existsSync(path)) return JSON.parse(readFileSync(path, "utf8"));
  }
  return null;
}

// ---- Vite manifest lookup ----------------------------------------------

const MANIFEST_PATH = join(DIST, "_app", ".vite", "manifest.json");

function loadManifest() {
  if (!existsSync(MANIFEST_PATH)) {
    throw new Error(
      `Missing ${MANIFEST_PATH} — run "npm run build:app" (vite build) before scripts/build.mjs. ` +
        `See package.json's "build"/"dev" scripts and vercel.json's buildCommand for the expected order.`,
    );
  }
  return JSON.parse(readFileSync(MANIFEST_PATH, "utf8"));
}

// Vite keys manifest entries by their source path relative to the project
// root. Falls back to scanning for a matching entry chunk name in case that
// assumption ever breaks in a future Vite version, and throws a clear error
// rather than silently shipping a page with no JS.
function resolveEntry(manifest, srcPath, chunkName) {
  const direct = manifest[srcPath];
  if (direct) return direct;
  const found = Object.values(manifest).find((e) => e.isEntry && (e.src === srcPath || e.name === chunkName));
  if (found) return found;
  throw new Error(
    `Could not find "${srcPath}" (entry "${chunkName}") in ${MANIFEST_PATH}. ` +
      `Manifest keys: ${Object.keys(manifest).join(", ")}`,
  );
}

// An entry's own manifest record only lists CSS that entry's own module
// directly pulled in — CSS imported by a shared chunk (e.g. both journeys
// import the same TrainingJourney chunk, which is where journey.css lives)
// is attached to that chunk's manifest record instead, reachable via
// entry.imports. Walk the import graph so no stylesheet gets silently
// dropped.
function collectCss(manifest, entry, seen = new Set()) {
  const css = new Set(entry.css ?? []);
  for (const importKey of entry.imports ?? []) {
    if (seen.has(importKey)) continue;
    seen.add(importKey);
    const imported = manifest[importKey];
    if (!imported) continue;
    for (const file of collectCss(manifest, imported, seen)) css.add(file);
  }
  return css;
}

function assetTags(manifest, entry) {
  const tags = [];
  for (const cssFile of collectCss(manifest, entry)) {
    tags.push(`<link rel="stylesheet" href="/_app/${cssFile}">`);
  }
  tags.push(`<script type="module" src="/_app/${entry.file}"></script>`);
  return tags.join("\n");
}

// ---- output ---------------------------------------------------------------

// Bare landing page so the site root reveals nothing about clients.
const ROOT_INDEX = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>Mountain Hospitality</title></head><body style="font-family:sans-serif;text-align:center;padding-top:20vh;color:#23402f"><h1>Mountain Hospitality</h1><p>Owner progress pages are shared by direct link.</p></body></html>\n`;

mkdirSync(DIST, { recursive: true });
writeFileSync(join(DIST, "index.html"), ROOT_INDEX);

// Auth pages (login / change-password / reset) — plain static, unchanged.
for (const name of ["login", "change-password", "reset"]) {
  const tpl = readFileSync(join(ROOT, "templates", `${name}.html`), "utf8");
  const outDir = join(DIST, name);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "index.html"), tpl.replaceAll("{{STYLES}}", styles.trim()));
}

// Admin index — plain static, unchanged.
{
  const adminTpl = readFileSync(join(ROOT, "templates", "admin.html"), "utf8");
  const rows = clients
    .map((c) => {
      const data = loadClientData(c.slug);
      const badges = [
        `<span class="badge ${data?.source === "notion" ? "badge-live" : "badge-sample"}">${data?.source === "notion" ? "Live" : "Sample data"}</span>`,
        c.ownerEmail ? "" : `<span class="badge badge-noowner">No owner set</span>`,
      ].join("");
      return `      <li><a href="/${c.slug}-${c.publicSuffix}/">${esc(c.name)}</a><span class="admin-badges">${badges}</span></li>`;
    })
    .join("\n");
  const outDir = join(DIST, "admin");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(
    join(outDir, "index.html"),
    adminTpl.replaceAll("{{STYLES}}", styles.trim()).replaceAll("{{PROPERTY_ROWS}}", rows),
  );
}

// React journey pages.
const manifest = loadManifest();
const ownerEntry = resolveEntry(manifest, "app/entry-owner.jsx", "owner");
const trainingEntry = resolveEntry(manifest, "app/entry-training.jsx", "training");

// Owner journey — one per client.
{
  const shellTpl = readFileSync(join(ROOT, "templates", "page.html"), "utf8");
  const ownerAssetTags = assetTags(manifest, ownerEntry);
  let built = 0;
  for (const client of clients) {
    const data = loadClientData(client.slug);
    if (!data) {
      console.warn(`! ${client.slug}: no data in data/live/ or data/sample/, skipped.`);
      continue;
    }
    const { stages, overallPct, startDateLabel } = buildOwnerStages(client, data, phaseOrder);
    const payload = {
      propertyName: client.name,
      startDateLabel,
      overallPct,
      stages,
      contact: client.contact ?? {},
    };
    const html = shellTpl
      .replaceAll("{{PROPERTY_NAME}}", esc(client.name))
      .replaceAll("{{ASSET_TAGS}}", ownerAssetTags)
      .replaceAll("{{JOURNEY_DATA_JSON}}", JSON.stringify(payload).replace(/</g, "\\u003c"));
    const outDir = join(DIST, `${client.slug}-${client.publicSuffix}`);
    mkdirSync(outDir, { recursive: true });
    writeFileSync(join(outDir, "index.html"), html);
    console.log(`- ${client.slug}: built dist/${client.slug}-${client.publicSuffix}/index.html (${data.source} data)`);
    built++;
  }
  console.log(`Owner journeys: ${built} page(s) built.`);
}

// Staff training journey — single admin-only page, static bundled content.
{
  const shellTpl = readFileSync(join(ROOT, "templates", "training.html"), "utf8");
  const html = shellTpl.replaceAll("{{ASSET_TAGS}}", assetTags(manifest, trainingEntry));
  const outDir = join(DIST, "training");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "index.html"), html);
  console.log("Training journey: built dist/training/index.html.");
}
