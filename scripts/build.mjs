#!/usr/bin/env node
// Renders one self-contained owner-facing progress page per client into
// dist/<slug>-<publicSuffix>/index.html, from data/live/ (if fetched) or
// data/sample/ otherwise.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");

const template = readFileSync(join(ROOT, "templates", "page.html"), "utf8");
const styles = readFileSync(join(ROOT, "templates", "style.css"), "utf8");
const { phaseOrder, clients } = JSON.parse(readFileSync(join(ROOT, "clients.json"), "utf8"));

const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const isDone = (task) => /^(complete|done)/i.test(task.ownerStatus ?? "");

function fmtDate(iso, opts = { month: "short", day: "numeric" }) {
  if (!iso) return null;
  const d = new Date(`${iso.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", opts).format(d);
}

function statusChip(task) {
  if (isDone(task)) return `<span class="status status-done">Complete</span>`;
  const label = esc(task.ownerStatus || "Scheduled");
  const cls = /progress/i.test(label) ? "status-inprogress" : "status-scheduled";
  return `<span class="status ${cls}">${label}</span>`;
}

function loadClientData(slug) {
  for (const dir of ["live", "sample"]) {
    const path = join(ROOT, "data", dir, `${slug}.json`);
    if (existsSync(path)) return JSON.parse(readFileSync(path, "utf8"));
  }
  return null;
}

function render(client, data) {
  const tasks = data.tasks ?? [];

  // Phase order from config, plus any unexpected phase names appended so no
  // owner-visible task can silently vanish from the page.
  const phases = [...phaseOrder];
  for (const t of tasks) {
    if (!phases.includes(t.phase)) phases.push(t.phase);
  }

  const byPhase = new Map(phases.map((p) => [p, []]));
  for (const t of tasks) byPhase.get(t.phase).push(t);

  const doneCount = tasks.filter(isDone).length;
  const overallPct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;
  const currentPhase = phases.find((p) => byPhase.get(p).some((t) => !isDone(t))) ?? null;

  const phaseMeter = phases
    .filter((p) => byPhase.get(p).length > 0)
    .map((p) => {
      const list = byPhase.get(p);
      const done = list.filter(isDone).length;
      const pct = Math.round((done / list.length) * 100);
      const isCurrent = p === currentPhase;
      const cls = isCurrent ? "current" : pct === 100 ? "complete" : "";
      const chip = isCurrent ? ` <span class="chip chip-current">Current</span>` : "";
      return [
        `      <li class="${cls}">`,
        `        <div class="phase-head"><span class="phase-name">${esc(p)}</span>${chip}<span class="phase-count">${done} of ${list.length}</span></div>`,
        `        <div class="phase-track"><div class="phase-fill" style="width:${pct}%"></div></div>`,
        `      </li>`,
      ].join("\n");
    })
    .join("\n");

  const openInCurrent = currentPhase
    ? byPhase
        .get(currentPhase)
        .filter((t) => !isDone(t))
        .sort((a, b) => (a.dateScheduled ?? "9999").localeCompare(b.dateScheduled ?? "9999"))
    : [];
  const happeningNow = openInCurrent.length
    ? openInCurrent
        .map((t) => {
          const date = fmtDate(t.dateScheduled);
          return `      <li><span class="task-title">${esc(t.title)}</span>${date ? `<span class="task-date">${date}</span>` : ""}${statusChip(t)}</li>`;
        })
        .join("\n")
    : `      <li class="empty">Nothing open in this phase — onboarding is complete! 🎉</li>`;

  const currentPhaseLine = currentPhase
    ? `We're in the <strong>${esc(currentPhase)}</strong> phase.`
    : "All phases are complete.";

  // Prefer the first open task NOT already listed under "Happening now",
  // so the two sections don't repeat each other; fall back to the nearest open task.
  const openDated = tasks
    .filter((t) => !isDone(t) && t.dateScheduled)
    .sort((a, b) => a.dateScheduled.localeCompare(b.dateScheduled));
  const nextTask = openDated.find((t) => !openInCurrent.includes(t)) ?? openDated[0];
  const upNext = nextTask
    ? `    <div class="next-item"><span class="next-date">${fmtDate(nextTask.dateScheduled, { month: "short", day: "numeric" })}</span><span class="task-title">${esc(nextTask.title)}</span></div>`
    : `    <p class="empty">No upcoming scheduled items — we'll reach out with next steps.</p>`;

  const recentDone = tasks
    .filter(isDone)
    .sort((a, b) => (b.dateScheduled ?? "").localeCompare(a.dateScheduled ?? ""))
    .slice(0, 5);
  const recentlyCompleted = recentDone.length
    ? recentDone
        .map((t) => {
          const date = fmtDate(t.dateScheduled);
          return `      <li><span class="check">✓</span><span class="task-title">${esc(t.title)}</span>${date ? `<span class="task-date">${date}</span>` : ""}</li>`;
        })
        .join("\n")
    : `      <li class="empty">Completed items will appear here as we go.</li>`;

  const lastUpdated = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/New_York",
  }).format(new Date(data.generatedAt ?? Date.now()));

  return template
    .replaceAll("{{STYLES}}", styles.trim())
    .replaceAll("{{PROPERTY_NAME}}", esc(client.name))
    .replaceAll("{{START_DATE}}", fmtDate(client.startDate, { month: "long", day: "numeric", year: "numeric" }) ?? "")
    .replaceAll("{{OVERALL_PCT}}", String(overallPct))
    .replaceAll("{{PHASE_METER}}", phaseMeter)
    .replaceAll("{{CURRENT_PHASE_LINE}}", currentPhaseLine)
    .replaceAll("{{HAPPENING_NOW}}", happeningNow)
    .replaceAll("{{UP_NEXT}}", upNext)
    .replaceAll("{{RECENTLY_COMPLETED}}", recentlyCompleted)
    .replaceAll("{{CONTACT_LABEL}}", esc(client.contact?.label ?? "Reach us any time:"))
    .replaceAll("{{CONTACT_PHONE}}", esc(client.contact?.phone ?? ""))
    .replaceAll("{{CONTACT_EMAIL}}", esc(client.contact?.email ?? ""))
    .replaceAll("{{LAST_UPDATED}}", `${lastUpdated} ET`);
}

// Bare landing page so the site root reveals nothing about clients.
const ROOT_INDEX = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>Mountain Hospitality</title></head><body style="font-family:sans-serif;text-align:center;padding-top:20vh;color:#23402f"><h1>Mountain Hospitality</h1><p>Owner progress pages are shared by direct link.</p></body></html>\n`;

mkdirSync(DIST, { recursive: true });
writeFileSync(join(DIST, "index.html"), ROOT_INDEX);

// Auth pages (login / change-password / reset) share the report stylesheet.
for (const name of ["login", "change-password", "reset"]) {
  const tpl = readFileSync(join(ROOT, "templates", `${name}.html`), "utf8");
  const outDir = join(DIST, name);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "index.html"), tpl.replaceAll("{{STYLES}}", styles.trim()));
}

// Admin index — lists every property for accounts in clients.json's "admins".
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

let built = 0;
for (const client of clients) {
  const data = loadClientData(client.slug);
  if (!data) {
    console.warn(`! ${client.slug}: no data in data/live/ or data/sample/, skipped.`);
    continue;
  }
  const outDir = join(DIST, `${client.slug}-${client.publicSuffix}`);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "index.html"), render(client, data));
  console.log(`- ${client.slug}: built dist/${client.slug}-${client.publicSuffix}/index.html (${data.source} data)`);
  built++;
}
console.log(`Done — ${built} page(s) built.`);
