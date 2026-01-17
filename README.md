# zylis-marketing

This folder is a standalone marketing website starter for `zylis.ai`.

Purpose
- Serve an indexable, people-first marketing site and blog (static HTML).
- Keep product logic out of the marketing codebase.
- Redirect user intent ("Sign in" and hero prompt submit) to `app.zylis.ai`.

Tech
- Static site generator: Astro
- Content: Markdown posts compiled to static HTML
- Hosting target: Cloudflare Pages

## Quickstart (local)

Requirements
- Node.js 20+

Install
- `npm install`

Run dev server
- `npm run dev`

Build
- `npm run build`

Preview built site
- `npm run preview`

## Cloudflare Pages deploy (high level)

1) Create a new GitHub repo (example: `zylis-marketing`) and copy this folder into it.
2) In Cloudflare: Workers & Pages -> Pages -> Create application -> Connect to Git -> select repo
3) Build settings:
- Build command: `npm ci && npm run build`
- Output directory: `dist`
4) Add custom domain: `zylis.ai`

## Important behavior (zylis.ai -> app.zylis.ai)

- Header "Sign in" button links to:
  - `https://app.zylis.ai/?signin=1`
- Hero input submit redirects to:
  - `https://app.zylis.ai/?prompt=<urlencoded>&signin=1`

Note: `localStorage` is not shared across subdomains. The app must read the URL params and store the prompt in its own storage before opening Clerk.

## Files you will edit most often

- `src/pages/index.astro` (homepage markup)
- `src/styles/index.css` (site styling)
- `src/content/blog/*.md` (blog posts)

