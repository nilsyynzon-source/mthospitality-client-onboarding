# Mountain Hospitality — Owner Onboarding Progress Pages

Branded, login-protected, animated "journey" experiences for property
onboarding and staff training. One journey per client, generated from the
**master Tasks DB** in the Mountain Hospitality Notion workspace, refreshed
automatically, and hosted on Vercel behind a per-owner login. A second,
admin-only journey walks staff through Mountain Hospitality's operating SOPs.

## How it works

```
Notion Tasks DB ──(fetch-tasks.mjs, owner-safe filter)──▶ data/live/<slug>.json
                                                              │
app/ (React + Framer Motion) ──vite build──▶ dist/_app/ (owner + training bundles, hashed + manifest)
                                                              │
clients.json + lib/ownerStages.mjs + templates/ ──(build.mjs)──▶ dist/
   (owner journey per client, /training/, admin/login/change/reset pages)
                                                              │
provision-users.mjs ──▶ KV: one login per ownerEmail/admin (starter password, must change)
Vercel: middleware.js gate + api/ auth functions (incl. /api/whoami) serve it all behind login
GitHub Action (every 6h) ──▶ Vercel deploy hook ──▶ fresh Notion data
```

**Login model:** username = the owner's email (`ownerEmail` in `clients.json`),
starter password `123Password`, and the first login forces the owner to choose
their own password before anything is shown. "Forgot your password?" sends a
30-minute single-use reset link by email. Each owner can only ever open their
own property's journey. A separate `admins` list in `clients.json` holds
emails that can open *every* property's journey plus the staff-only
`/training/` journey — see [Managing properties and owners](#managing-properties-and-owners).

**The two journeys:**
- **Owner journey** (`/<slug>-<publicSuffix>/`) — one stage per onboarding
  phase (`phaseOrder` in `clients.json`), built from the same task data the
  old static report used. Section labels are unchanged: "Where things
  stand," "Happening now," "Up next," "Recently completed." When an admin
  opens it, a "Viewing as admin" banner appears (real owners never see it).
- **Staff training journey** (`/training/`, admin-only) — 17 modules of
  **placeholder** SOP content (booking systems, guest support SLAs,
  escalation matrix, etc.). Nothing like this existed in the repo or the
  connected Notion workspace when it was built, so treat it as a draft to
  review, not an approved SOP — it's marked as such on the page itself.

Both journeys are one React component library (`app/journey/`) fed by a
shared `Stage` data contract (`app/journey/stageShape.js`) — the owner
adapter (`lib/ownerStages.mjs`) and the training content
(`app/content/trainingStages.js`) are the only two things that differ.

Design guardrails (decided during the onboarding-tracker design work — do not undo):

- Tasks are pulled with a **server-side filter `Owner Visible = true`**; hidden
  tasks never leave Notion.
- Pages display **`Owner Status`**, never the raw `Done`/internal status
  (STUCK deliberately reads as "In progress" for owners).
- Only four fields are ever exported per task: `title`, `phase`, `ownerStatus`,
  `dateScheduled`.
- Passwords are stored only as scrypt hashes; sessions are signed, HttpOnly,
  7-day cookies that are invalidated by any password change.

> **Note on the starter password:** it's shared across new owners by design,
> so provision → invite promptly. Until an owner's first login, anyone who
> knows their email and the convention could sign in. The forced change closes
> that window immediately after first login. `npm run reset-user` puts a
> single owner back to the starter password if they get locked out.

## Repo layout

| Path | Purpose |
| --- | --- |
| `clients.json` | Client roster: slug, URL suffix, `ownerEmail` (login), Notion project ID, contact block, phase order, plus a top-level `admins` list. |
| `app/journey/` | The 12+1 shared React components (`TrainingJourney`, `JourneyStage`, `JourneyNavigation`, `JourneyProgress`, `AnimatedTrail`, `StageNode`, `ContentCard`, `ExpandableSection`, `DecisionMatrix`, `SystemsGrid`, `PromptCard`, `MobileStageControls`, `AdminBanner`) + `stageShape.js` (the `Stage` data contract) + `journey.css` + hand-rolled SVG illustrations. |
| `app/entry-owner.jsx` / `app/entry-training.jsx` | Vite entry points — owner reads injected per-client JSON + calls `/api/whoami`; training uses the bundled placeholder content. |
| `app/content/trainingStages.js` | The 17 placeholder training modules. |
| `app/hooks/` | `usePrefersReducedMotion`, `useStageKeyboardNav`. |
| `vite.config.js` | Builds both entries into `dist/_app/` with a manifest (`base: "/_app/"`), independent of the Node pipeline below. |
| `lib/ownerStages.mjs` | Turns a client's task data into the shared `Stage[]` shape (5 stages, 1:1 with `phaseOrder`). |
| `scripts/fetch-tasks.mjs` | Notion → `data/live/`, owner-safe fields only. Skips cleanly with no token. |
| `scripts/build.mjs` | Reads `dist/_app/.vite/manifest.json`, renders the owner + training journey shells, plus the plain static admin/login/change-password/reset pages → `dist/`. |
| `scripts/provision-users.mjs` | Creates missing logins, owners and admins alike (idempotent — never overwrites a changed password). |
| `scripts/add-client.mjs` | One-command duplication for a new property (see below). |
| `scripts/reset-user.mjs` | Reset one owner or admin to the starter password. |
| `scripts/dev-server.mjs` | Local server mirroring the Vercel gate + API (incl. serving `dist/_app/`), no Vercel CLI needed. |
| `middleware.js` + `lib/gate.mjs` | Edge gate: login wall, per-owner page isolation, `/training/` restricted to admins, forced first-login change. |
| `api/` | login / logout / change-password / forgot-password / reset-password / **whoami** (tells the React app if the viewer is an admin, since it can't read the `HttpOnly` cookie itself). |
| `.github/workflows/build-deploy.yml` | 6-hourly trigger of the Vercel deploy hook (data refresh). |

> **First npm dependency this repo has ever had.** Everything else here is
> zero-dependency Node scripts; `app/` is the one part that needs
> `npm install` (React, React DOM, Framer Motion, Vite) before it'll build.

## Managing properties and owners

Everything below comes down to one idea: **`clients.json` is the single source
of truth.** Every deploy runs `scripts/provision-users.mjs`, which reads it and
creates any login that's listed but doesn't exist yet — it never touches a
login that's already there, so it's always safe to redeploy. There's nothing
to "connect" beyond editing this one file and letting the next deploy pick it
up.

### Add a brand-new property

```bash
npm run add-client -- --name "Aspen Ridge" --email owner@example.com --start 2026-08-15
git add -A && git commit -m "Add Aspen Ridge" && git push
```

This appends the client to `clients.json` (with a fresh unguessable URL) and
stubs sample data so the page renders immediately. The deploy then:
- builds the new report at `/<slug>-<random>/`,
- provisions the owner's login: their email + `123Password`, with the password
  change forced at first sign-in.

Paste the Notion project's page ID into that client's `notionProjectId` once
it exists, to switch the page from sample data to live tasks.

### Register a real owner on an existing property

If a property was added before its owner's email was known (or the email
needs to change), edit that client's entry directly:

```jsonc
// clients.json
{
  "slug": "eagles-nest",
  // ...
  "ownerEmail": "real.owner@example.com"
}
```

Commit and push. The next deploy provisions that login the same way — starter
password, forced change on first sign-in. If the property already had a
different `ownerEmail`, the *old* address keeps working (its login record
isn't deleted) unless you also remove it from KV; in practice just tell the
owner their new address before changing it, or use `npm run reset-user` (below)
if you want the old login locked out.

### Add another admin

Admins can open **every** property's journey plus the staff-only
`/training/` journey — useful for you/Chris to preview or QA without needing
the owner's credentials. Append an email to the top-level `admins` array in
`clients.json`:

```jsonc
{
  "admins": ["nilsy@mountainhospitality.biz", "chris@mountainhospitality.biz"],
  ...
}
```

Commit and push. Same starter-password + forced-change flow as an owner login;
after signing in and setting a password, an admin lands on `/admin/`, a page
listing every property with a link and a badge showing whether it's on live
Notion data and whether it has an owner registered yet. Opening a property's
journey as an admin shows a "Viewing as admin" banner the real owner never
sees.

### Locked out, or need to reissue the starter password

```bash
npm run reset-user -- --email someone@example.com
```

Puts that one login back on `123Password` with the change forced again on
next sign-in — works for owners and admins alike.

## Local development

Node 20+:

```bash
npm install           # one-time — React, Framer Motion, Vite
npm run dev            # build:app (vite) + build.mjs + provision (local file KV) + serve on :3000
```

Sign in with any `ownerEmail`/`admins` entry from `clients.json` and
`123Password`. With no `RESEND_API_KEY` set, forgot-password returns the
reset link in the API response/server log instead of emailing (dev only).

There's no Vite dev server / HMR here on purpose — a raw `vite dev` server
wouldn't know about the auth gate. Iterate by re-running `npm run dev` (or
`npm run build:app -- --watch` in one terminal alongside `node scripts/build.mjs
&& node scripts/dev-server.mjs` in another) and refreshing the browser.

Test the Notion mapping without a token:

```bash
node scripts/fetch-tasks.mjs --from-fixture data/fixtures/notion-response.sample.json
```

## One-time production setup (Vercel)

1. **Import the repo** at vercel.com → New Project (framework preset is picked
   up from `vercel.json`; build output is `dist/`). Vercel runs `npm install`
   automatically before `buildCommand` — nothing extra to configure for the
   new React dependencies.
2. **Storage**: in the project, add the **Upstash Redis** integration
   (Marketplace → Upstash, free tier). It sets `KV_REST_API_URL` /
   `KV_REST_API_TOKEN` automatically — make sure they're exposed to **build**
   as well as runtime (provisioning runs at build).
3. **Environment variables** (Project → Settings → Environment Variables):
   - `SESSION_SECRET` — long random string (e.g. `openssl rand -hex 32`)
   - `RESEND_API_KEY` — from resend.com (free tier, 100 emails/day)
   - `RESET_FROM_EMAIL` — a verified sender, e.g. `owners@mthospitality.com`
     (use `onboarding@resend.dev` while testing)
   - `APP_ORIGIN` — the site's URL, e.g. `https://owners.mthospitality.com`
   - `NOTION_TOKEN`, `TASKS_DB_ID` — see next section
4. **Scheduled refresh**: Project → Settings → Git → Deploy Hooks → create one,
   then add its URL as the `VERCEL_DEPLOY_HOOK_URL` GitHub Actions secret.

## Wiring up live Notion data (one-time, ~5 minutes)

The token must come **from the Mountain Hospitality workspace** (a token from
any other workspace 404s).

1. As an MTH workspace admin: [notion.so/my-integrations](https://www.notion.so/my-integrations)
   → New integration → "Owner Progress Pages", workspace = Mountain Hospitality
   HQ, **Read content** only.
2. In Notion, Tasks DB → `•••` → Connections → add the integration.
3. Tasks DB ID = the 32-char hex string in the DB's full-page URL before `?v=`.
4. Set `NOTION_TOKEN` and `TASKS_DB_ID` in Vercel env vars.
5. Paste each client's onboarding project page ID into `notionProjectId` in
   `clients.json` (tasks are matched via the `Project` relation).

Until then, pages show the bundled sample data — fine for previews, not owners.

## Inviting an owner

1. Register their `ownerEmail` (see [Managing properties and owners](#managing-properties-and-owners)) and deploy.
2. Send them the site link (from their Notion page or the welcome email) with:
   *"Sign in with your email and the starter password `123Password` — you'll
   pick your own password right away."*
3. Pair it with the Quo owner line in the welcome message — live progress link
   + dedicated phone line is the onboarding experience we pitch.

(Notion note: with login enabled, link to the page from Notion rather than
embedding it — browsers block session cookies inside embedded iframes.)
