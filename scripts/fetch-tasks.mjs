#!/usr/bin/env node
// Pulls owner-visible onboarding tasks from the Mountain Hospitality Notion
// Tasks DB and writes owner-safe JSON to data/live/<slug>.json.
//
// Only four fields ever leave Notion: title, phase, ownerStatus, dateScheduled.
// The filter runs server-side (Owner Visible = true), so hidden tasks and
// internal fields never reach this repo or the published pages.
//
// Env:
//   NOTION_TOKEN  — internal integration token created INSIDE the MTH workspace
//   TASKS_DB_ID   — the Tasks database ID (the DB must be shared with the integration)
//
// Without both env vars set, the script exits 0 and the build falls back to
// data/sample/. Use --from-fixture <file> to test the mapping against a saved
// Notion API response without a token.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const NOTION_VERSION = "2022-06-28";

// Property names as they appear on the Tasks DB. Adjust here if the DB is renamed.
const PROPS = {
  phase: "Phase",
  ownerVisible: "Owner Visible",
  ownerStatus: "Owner Status",
  dateScheduled: "Date Scheduled",
  project: "Project",
};

function plainText(richText = []) {
  return richText.map((t) => t.plain_text ?? "").join("").trim();
}

// Maps one Notion page object to the owner-safe shape. Anything not listed
// here is deliberately dropped.
function mapPage(page) {
  const props = page.properties ?? {};
  const titleProp = Object.values(props).find((p) => p.type === "title");
  const phaseProp = props[PROPS.phase];
  const statusProp = props[PROPS.ownerStatus];
  const dateProp = props[PROPS.dateScheduled];
  return {
    title: titleProp ? plainText(titleProp.title) : "(untitled)",
    phase: phaseProp?.select?.name ?? phaseProp?.status?.name ?? "Other",
    ownerStatus: statusProp?.formula?.string ?? "Scheduled",
    dateScheduled: dateProp?.date?.start ?? null,
  };
}

async function queryAll(dbId, token, projectId) {
  const results = [];
  let cursor = undefined;
  do {
    const res = await fetch(`https://api.notion.com/v1/databases/${dbId}/query`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": NOTION_VERSION,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        filter: {
          and: [
            { property: PROPS.ownerVisible, checkbox: { equals: true } },
            { property: PROPS.project, relation: { contains: projectId } },
          ],
        },
        start_cursor: cursor,
        page_size: 100,
      }),
    });
    if (!res.ok) {
      throw new Error(`Notion API ${res.status}: ${await res.text()}`);
    }
    const body = await res.json();
    results.push(...body.results);
    cursor = body.has_more ? body.next_cursor : undefined;
  } while (cursor);
  return results;
}

function writeClientData(slug, tasks) {
  const outDir = join(ROOT, "data", "live");
  mkdirSync(outDir, { recursive: true });
  const out = {
    client: slug,
    generatedAt: new Date().toISOString(),
    source: "notion",
    tasks,
  };
  writeFileSync(join(outDir, `${slug}.json`), JSON.stringify(out, null, 2) + "\n");
}

async function main() {
  const args = process.argv.slice(2);
  const fixtureIdx = args.indexOf("--from-fixture");
  if (fixtureIdx !== -1) {
    const fixture = JSON.parse(readFileSync(args[fixtureIdx + 1], "utf8"));
    const tasks = (fixture.results ?? []).map(mapPage);
    process.stdout.write(JSON.stringify(tasks, null, 2) + "\n");
    return;
  }

  const token = process.env.NOTION_TOKEN;
  const dbId = process.env.TASKS_DB_ID;
  if (!token || !dbId) {
    console.log("NOTION_TOKEN / TASKS_DB_ID not set — skipping live fetch; build will use data/sample/.");
    return;
  }

  const { clients } = JSON.parse(readFileSync(join(ROOT, "clients.json"), "utf8"));
  for (const client of clients) {
    if (!client.notionProjectId) {
      console.log(`- ${client.slug}: no notionProjectId in clients.json, skipping (sample data will be used).`);
      continue;
    }
    const pages = await queryAll(dbId, token, client.notionProjectId);
    writeClientData(client.slug, pages.map(mapPage));
    console.log(`- ${client.slug}: ${pages.length} owner-visible tasks written to data/live/.`);
  }
}

main().catch((err) => {
  console.error(err.message ?? err);
  process.exit(1);
});
