# WorldBiograph

Global biography and portfolio website. Next.js (App Router), TypeScript, Tailwind CSS 4. Supabase schema included, not connected yet.

## Run it

```
npm install
npm run dev        # http://localhost:3000, admin at /admin
npm run build      # production build
npm test           # search and date rules
npm run typecheck
```

Copy `.env.example` to `.env.local` to change settings.

## Where things are

| Path | What it holds |
| --- | --- |
| `app/(site)` | Public pages |
| `app/admin` | Admin screens. Applications works; the others are a design preview |
| `app/api/v1` | Public JSON API |
| `app/globals.css` | Brand colours, fonts, motion and shared styles |
| `data/site.ts` | Menu, homepage section order, people on the opening stage |
| `data/` | Sample people, stories, collections, page text, homepage order |
| `lib/repo.ts` | The one place public pages and the API read content from |
| `lib/applications.ts` | Profile applications: saved in `.data/` during `npm run dev` only |
| `supabase/migrations` | Database tables, access rules and publishing workflow |

## Profile applications

Every page footer links to `/apply`. Applications appear at `/admin/applications`, where approving one publishes it at `/their-name`. Until Supabase and staff login are connected this runs only under `npm run dev`, and `.data/` holds private emails, so do not share or commit it. Production returns 503 and saves nothing.

## Connecting Supabase

1. Create a project, then run the files in `supabase/migrations` in order in the SQL editor.
2. Put the project URL and keys in `.env.local`. Never expose the service role key to the browser.
3. `npm install @supabase/supabase-js @supabase/ssr`.
4. Rewrite the function bodies in `lib/repo.ts` to query Supabase. The admin screens and `data/admin.ts` need the same treatment.
5. In `app/admin/layout.tsx`, replace the preview guard with a Supabase Auth session check. The database only accepts staff who signed in with a second factor.
6. In `app/api/v1/requests/route.ts`, add rate limiting, store the request and return 202. It returns 503 until then. Do the same for applications in `lib/applications.ts`, using private storage for photos.
7. Create private storage for original images, and schedule `select publish_due();` every minute with pg_cron.

## Before launch

- Replace the sample profiles, stories and policy text. The sample text has not been editorially reviewed.
- Keep the image credits: some portraits are CC BY or CC BY-SA (see `data/portraits.json`).
- Set `NEXT_PUBLIC_SITE_URL`, and set `SITE_INDEXABLE=true` on production only.
- Leave `ADMIN_PREVIEW` unset in production.
# worldbiographwebsite
