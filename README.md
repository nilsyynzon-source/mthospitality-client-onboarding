# Mountain Hospitality — Owner Onboarding Progress Pages

Branded, owner-facing progress pages for property onboarding. One static page per
client, generated from the **master Tasks DB** in the Mountain Hospitality Notion
workspace, rebuilt automatically several times a day, and embedded into each
owner's Notion page (owners access it via guest invite).

## How it works

```
Notion Tasks DB ──(fetch-tasks.mjs, owner-safe filter)──▶ data/live/<slug>.json
                                                              │
clients.json + templates/ ──(build.mjs)──▶ dist/<slug>-<suffix>/index.html
                                                              │
GitHub Action (every 6h + manual) ──▶ GitHub Pages ──▶ embedded in Notion, owner invited as guest
```

Design guardrails (decided during the onboarding-tracker design work — do not undo):

- Tasks are pulled with a **server-side filter `Owner Visible = true`** — hidden
  tasks never leave Notion, which is stronger than hiding them with a Notion view.
- Pages display **`Owner Status`**, never the raw `Done`/internal status. The
  `Owner Status` formula deliberately collapses STUCK into "In progress" so
  blockers never reach owners.
- Only four fields are ever exported per task: `title`, `phase`, `ownerStatus`,
  `dateScheduled`.
- Page URLs contain a random suffix (from `clients.json`) and are `noindex` —
  unguessable, but treat them as private links.

## Repo layout

| Path | Purpose |
| --- | --- |
| `clients.json` | Client roster: slug, display name, URL suffix, Notion project ID, contact block. Also defines the phase order. |
| `scripts/fetch-tasks.mjs` | Pulls owner-visible tasks from Notion → `data/live/`. Skips cleanly when no token is set. |
| `scripts/build.mjs` | Renders `data/live/` (or `data/sample/` fallback) → `dist/`. |
| `templates/` | HTML template + CSS (inlined at build; each output page is a single self-contained file). |
| `data/sample/` | Realistic sample data so the site builds before live data is wired up. |
| `.github/workflows/build-deploy.yml` | Scheduled fetch → build → deploy to GitHub Pages. |

## Local build

Requires Node 20+. No dependencies to install.

```bash
node scripts/build.mjs        # builds dist/ from sample (or live) data
open dist/eagles-nest-k3v9qt/index.html
```

To test the Notion mapping without a token:

```bash
node scripts/fetch-tasks.mjs --from-fixture data/fixtures/notion-response.sample.json
```

## Wiring up live Notion data (one-time, ~5 minutes)

The fetch needs an integration token **from the Mountain Hospitality workspace**
(a token from any other workspace will 404).

1. As an MTH workspace admin, go to [notion.so/my-integrations](https://www.notion.so/my-integrations)
   → **New integration** → name it "Owner Progress Pages", workspace =
   Mountain Hospitality HQ, capabilities = **Read content** only.
2. Copy the secret token.
3. In Notion, open the **Tasks DB** → `•••` → **Connections** → add the
   "Owner Progress Pages" integration.
4. Get the Tasks DB ID: open the DB as a full page — the ID is the 32-char hex
   string in the URL before `?v=`.
5. In this GitHub repo: **Settings → Secrets and variables → Actions** → add
   `NOTION_TOKEN` and `TASKS_DB_ID`.
6. For each client, paste their onboarding project's page ID into
   `notionProjectId` in `clients.json` (the tasks are matched via the `Project`
   relation).
7. Run the **Build & deploy owner pages** workflow manually once (Actions tab →
   Run workflow) and confirm the log says tasks were written to `data/live/`.

Until this is done, the pipeline ships the sample-data pages — safe to share
internally as a preview, not with owners.

## Enabling hosting (one-time)

**GitHub Pages:** repo **Settings → Pages → Source: GitHub Actions**. The
workflow handles the rest. Note: on a free GitHub plan, Pages requires the repo
to be public.

**Vercel fallback (if this repo must stay private on a free plan):** import the
repo at vercel.com → framework preset "Other" → build command
`node scripts/fetch-tasks.mjs && node scripts/build.mjs` → output directory
`dist` → add `NOTION_TOKEN` / `TASKS_DB_ID` as environment variables → set a
deploy hook or cron job for the refresh. The output is plain static files, so
nothing else changes.

## Adding a new client

1. Add an entry to `clients.json`: slug, display name, a fresh random
   `publicSuffix` (6+ chars, e.g. from a password generator), `notionProjectId`,
   start date, contact block.
2. (Optional) add `data/sample/<slug>.json` if you want a preview before the
   Notion project has tasks.
3. Push (or run the workflow). The page appears at
   `https://<pages-domain>/<slug>-<suffix>/`.

## Publishing a page to an owner

1. In Mountain Hospitality HQ, create a page **"Onboarding — \<Property\>"**.
2. Type `/embed`, paste the page URL from the deploy
   (e.g. `https://<pages-domain>/eagles-nest-k3v9qt/`).
3. **Share** → invite the owner's email as a **guest** with *Can view* access.
4. Pair it with the Quo owner line in the welcome message — the live progress
   link + dedicated phone line is the onboarding experience we pitch.
