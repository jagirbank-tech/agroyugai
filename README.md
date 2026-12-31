# Agro Yug AI

Website, API and superadmin panel. Live at https://agroyugai-website.vercel.app, updated on every push to `main`.

| Path | What it is |
|---|---|
| `public/` | Website (`/`) and superadmin panel (`/admin`) |
| `api/index.js` | The one Vercel function that serves `/api/*` |
| `lib/core.js` | Login, content, media, logs, AI |
| `lib/defaults.js` | First content, copied to the database once |
| `server.js` | Runs everything on one machine, for local work |

## Go live on Vercel

1. Push this folder to a GitHub repository. In the Vercel project: Settings, Git, connect that repository. Every push then deploys by itself.
2. In the project: Storage, create a Postgres database (Neon) and connect it. Vercel adds `DATABASE_URL`.
3. Settings, Environment Variables: add `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Add `GEMINI_API_KEY` for AI advice, photo checks, and voice on iPhone.
4. Redeploy, then open `/admin`. Tables and first content are created on the first visit.

Locked out? Set a new `ADMIN_PASSWORD` and `ADMIN_RESET=1`, redeploy, log in, then remove `ADMIN_RESET`.

## Run locally

    npm install
    DATABASE_URL=postgres://... ADMIN_EMAIL=... ADMIN_PASSWORD=... npm start

## Roles

- superadmin: everything
- editor: homepage, menus, pages, words, crops, images
- viewer: read only, visitor log

Visitor log keeps page names, event names and error text. It never stores what a farmer typed or their ledger.
