# Instructions (human checklist)

This is the minimal set of things a human needs to do when turning `zylis-marketing/` into its own repo and deploying it.

## 1) Create the new repo

- Create a new GitHub repo named `zylis-marketing` (or similar).
- Copy all files in this folder into that repo.

## 2) Deploy to Cloudflare Pages

- Cloudflare dashboard -> Workers & Pages -> Create application -> Pages -> Connect to Git
- Select the `zylis-marketing` repo
- Build settings:
  - Build command: `npm ci && npm run build`
  - Build output directory: `dist`

## 3) Connect zylis.ai

- Cloudflare Pages project -> Custom domains -> Add `zylis.ai`
- Follow prompts to update DNS if needed.

## 4) Ensure app handoff works

The marketing site redirects user intent to the app:
- Sign in:
  - `https://app.zylis.ai/?signin=1`
- Hero submit:
  - `https://app.zylis.ai/?prompt=<urlencoded>&signin=1`

The product app (`app.zylis.ai`) must:
- Read `prompt` and `signin` query params on load
- If `prompt` exists, store it in app localStorage before opening Clerk
- If signed out and `signin=1` (or prompt exists), open Clerk sign-in flow

## 5) After you cut over DNS

- Remove/disable the Cloudflare redirect `app.zylis.ai -> zylis.ai`
- Ensure any Cloudflare Zero Trust Access rule on `app.zylis.ai` is disabled (app must be public)
- Keep `api.zylis.ai` DNS-only (gray cloud)

