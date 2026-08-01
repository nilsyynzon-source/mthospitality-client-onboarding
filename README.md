# Mountain Hospitality — Owner Onboarding Progress Pages

Branded, login-protected progress pages for property onboarding. One page per
client, generated from the **master Tasks DB** in the Mountain Hospitality
Notion workspace, refreshed automatically, and hosted on Vercel behind a
per-owner login.

## How it works

```
Notion Tasks DB ──(fetch-tasks.mjs, owner-safe filter)──▶ data/live/<slug>.json
clients.json + templates/ ──(build.mjs)──▶ dist/  (report per client + login/change/reset pages)
provision-users.mjs ──▶ KV: one login per ownerEmail (starter password, must change)
Vercel: middleware.js gate + api/ auth functions serve it all behind login
GitHub Action (every 6h) ──▶ Vercel deploy hook ──▶ fresh Notion data
```

**Login model:** username = the owner's email (`ownerEmail` in `clients.json`),
starter password `123Password`, and the first login forces the owner to choose
their own password before anything is shown. "Forgot your password?" sends a
30-minute single-use reset link by email. Each owner can only ever open their
own property's page. A separate `admins` list in `clients.json` holds emails
that can open *every* property's page instead — see
[Managing properties and owners](#managing-properties-and-owners).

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
| `scripts/fetch-tasks.mjs` | Notion → `data/live/`, owner-safe fields only. Skips cleanly with no token. |
| `scripts/build.mjs` | Renders reports + login/change-password/reset pages → `dist/`. |
| `scripts/provision-users.mjs` | Creates missing logins (idempotent — never overwrites a changed password). |
| `scripts/add-client.mjs` | One-command duplication for a new property (see below). |
| `scripts/reset-user.mjs` | Reset one owner to the starter password. |
| `scripts/dev-server.mjs` | Local server mirroring the Vercel gate + API, no Vercel CLI needed. |
| `middleware.js` + `lib/` | Edge gate: login wall, per-owner page isolation, forced first-login change. |
| `api/` | login / logout / change-password / forgot-password / reset-password. |
| `.github/workflows/build-deploy.yml` | 6-hourly trigger of the Vercel deploy hook (data refresh). |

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

Admins can open **every** property's page — useful for you/Chris to preview or
QA a report without needing the owner's credentials. Append an email to the
top-level `admins` array in `clients.json`:

```jsonc
{
  "admins": ["nilsy@mountainhospitality.biz", "chris@mountainhospitality.biz"],
  ...
}
```

Commit and push. Same starter-password + forced-change flow as an owner login;
after signing in and setting a password, an admin lands on `/admin/`, a page
listing every property with a link and a badge showing whether it's on live
Notion data and whether it has an owner registered yet.

### Locked out, or need to reissue the starter password

```bash
npm run reset-user -- --email someone@example.com
```

Puts that one login back on `123Password` with the change forced again on
next sign-in — works for owners and admins alike.

## Local development

Node 20+, zero dependencies:

```bash
npm run dev          # build + provision (local file KV) + serve on :3000
```

Sign in with any `ownerEmail` from `clients.json` and `123Password`. With no
`RESEND_API_KEY` set, forgot-password returns the reset link in the API
response/server log instead of emailing (dev only).

Test the Notion mapping without a token:

```bash
node scripts/fetch-tasks.mjs --from-fixture data/fixtures/notion-response.sample.json
```

## One-time production setup (Vercel)

1. **Import the repo** at vercel.com → New Project (framework preset is picked
   up from `vercel.json`; build output is `dist/`).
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
