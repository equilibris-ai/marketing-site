# Equilibris — marketing site

Static landing page for **Equilibris** (real-time tax engine for
small-business owners). One page, one CTA: the "Join the waitlist" button
opens a [qualified.at](https://qualified.at) questionnaire widget, which owns
lead capture and email (via Resend) end to end — this site keeps no backend,
no database, and no auth.

> Looking for the previous dynamic version (Supabase-auth admin dashboard,
> Prisma/Postgres waitlist, double-opt-in email)? It lives on the
> **`marketing/dynamic`** branch.

## Stack

- **Next.js 16** (App Router) + **React 19**, run with **bun**, TypeScript.
- Hand-written design system in `app/globals.css` — no Tailwind utilities.
- **consola** for backend logs; **OpenTelemetry** (`@vercel/otel`) →
  **Honeycomb** for traces (optional).
- Deployable as a Render static site or a Next.js app on Vercel.

## Quick start

```bash
cp .env.example .env      # optional — only telemetry + site URL
just setup                # bun install
just dev                  # http://localhost:3000
```

Without `bun`/`just`: `bun install && bun run dev`.

## Project structure

```
app/                 # App Router routes (NOTE: at the repo root, not src/app)
  layout.tsx page.tsx globals.css
public/index.html    # standalone static template — the design source of truth
public/_logo_mark.png  _logo_sm.png   # logo mark (header) + small mark (favicon)
src/lib/             # logger, tracing ("@/*" alias maps to ./src/*)
instrumentation.ts   # OpenTelemetry → Honeycomb (Next.js instrumentation hook)
```

`app/page.tsx` is a 1:1 JSX port of `public/index.html`. If you change the
design, change both (or change the template and re-port).

## The waitlist CTA

The `#get-quote` button opens the qualified.at questionnaire overlay. Two
scripts (in `app/page.tsx` and mirrored in `public/index.html`) power it:

1. the **inquirex-js widget bundle** (`/inquirex-js/<id>`), and
2. the **signed embed loader** (`/embed/<token>?origin=…&sig=…`) with
   `data-trigger="element"`, `data-element="#get-quote"`.

The `sig` is an HMAC over `embed_token:origin`, so the snippet only works on
`https://equilibris.ai` — regenerate it in the qualified.at dashboard if the
origin ever changes.

## Deploy to Render

1. In the [Render dashboard](https://dashboard.render.com/), choose **New → Blueprint**
   and connect `equilibris-ai/marketing-site` on `main`. Review the single static
   site in `render.yaml` and apply it. No server or secrets are required.
2. On the assigned `onrender.com` host, check `/`, `/intro`, `/product-map`,
   `/robots.txt`, `/sitemap.xml`, and a missing path (404). The production
   waitlist embed requires the exact origin above.
3. Add **equilibris.ai** first under **Settings → Custom Domains**. Render adds
   `www` and redirects it to the apex. Save the previous web records for rollback.
   Follow Render's DNS targets at DNS Made Easy for the apex and `www` only.
   Leave Gandi nameservers, mail records and other subdomains unchanged.
4. Verify TLS, the `www` redirect, and the waitlist on the production domain
   before retiring the previous host.

To build locally, run `bun install --frozen-lockfile && bun run build:static`.
Publish only `out/`. On other static hosts, serve `/intro.html` at `/intro`
and `/product-map.html` at `/product-map`. The default `bun run build` keeps
the Next.js server and its rewrite for Vercel.

## Commands (`just`)

| Recipe | Does |
| --- | --- |
| `just setup` | `bun install` |
| `just dev` / `just build` / `just start` | run / build / serve |
| `just check` | lint + test + build (pre-push gate) |
| `just clean` | remove `.next`, `node_modules` |

## Observability

`instrumentation.ts` exports traces to Honeycomb when `HONEYCOMB_API_KEY` is
set (dataset = `OTEL_SERVICE_NAME`, default `equilibris-web`). Without a key,
tracing is a silent no-op.
