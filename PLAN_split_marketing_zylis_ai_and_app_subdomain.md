# Plan: Split marketing (zylis.ai) from product app (app.zylis.ai)

This plan is the executable runbook for implementing the marketing split using Astro:
- Marketing + blog on zylis.ai (Cloudflare Pages)
- Product app on app.zylis.ai (Render)
- API on api.zylis.ai (Render, DNS-only)

Primary requirements
- SEO best day 1 for the blog (static HTML output per post).
- Homepage on zylis.ai should look as close as possible to the current product landing page.
- zylis.ai must NOT run Clerk or create workflows. It only redirects user intent to app.zylis.ai.
- The redirect must preserve the user's typed prompt through Clerk sign-in.

Goal
- zylis.ai becomes a marketing site (blog, FAQ, newsletter pages) deployed independently.
- app.zylis.ai becomes the logged-in product UI (your current React/Vite frontend).
- api.zylis.ai stays DNS-only (gray cloud), unchanged.

Assumptions
- You manage DNS for zylis.ai in Cloudflare.
- Product frontend is the Render static site currently serving zylis.ai.
- Backend remains on Render and is reachable at api.zylis.ai.
- You are OK with a second GitHub repo for marketing ("option A").

High-level target routing
  zylis.ai      -> Cloudflare Pages (marketing, indexed)
  app.zylis.ai  -> Render static site (product, mostly noindex)
  api.zylis.ai  -> Render backend (DNS-only)
  *.zylis.app   -> Cloudflare Worker (published user apps, unchanged)

------------------------------------------------------------
Part 1: Create the marketing repo (GitHub)

1) Create a new repo
- Go to GitHub -> New repository
- Name: zylis-marketing (or similar)
- Visibility: Private (recommended) or Public (if you want public marketing source)
- Initialize with README: optional

If you are starting from the existing Eleventy scaffold (this repo currently has one)
- Do NOT try to migrate Eleventy configs.
- Start from a clean Astro scaffold (copy over docs like this plan after).

Make the cleanup explicit (recommended)
- In the marketing repo folder, delete the Eleventy scaffold artifacts before scaffolding Astro:
  - .eleventy.js
  - src/ (Nunjucks templates, assets, etc.)
  - package.json / package-lock.json (Eleventy deps)
  - node_modules/ (if present)
  - Any dark-theme CSS artifacts (example: src/assets/styles.css)

2) Use Astro for marketing + blog (SEO best day 1)

Why Astro
- Outputs static HTML by default (good for crawlers and sharing previews).
- Supports markdown blog content out of the gate.
- Can reuse existing React + Tailwind + shadcn components to keep visuals identical.

Astro baseline requirements (must be explicitly installed)
- Astro + React integration + Tailwind integration:
  - astro
  - @astrojs/react
  - @astrojs/tailwind
- React runtime:
  - react
  - react-dom

SEO helpers (recommended day 1)
- @astrojs/sitemap (for sitemap.xml)
- @astrojs/rss (for RSS feed for blog)

Target folder structure (marketing repo)
- zylis-marketing/
  - astro.config.mjs
  - package.json
  - tailwind.config.js            (copied from product frontend)
  - postcss.config.js             (copied from product frontend)
  - tsconfig.json                 (copied/adapted)
  - src/
    - layouts/
      - BaseLayout.astro
    - pages/
      - index.astro               (homepage, reuses React components)
      - blog/
        - index.astro             (blog index)
        - [slug].astro            (blog post page)
    - components/
      - (copied React components from product; see copy list below)
    - styles/
      - index.css                 (copied from product frontend/src/index.css)
    - lib/
      - utils.ts                  (copied from product frontend/src/lib/utils.ts)
    - content/
      - blog/
        - hello-world.md
  - public/
    - robots.txt
    - favicon.svg (optional)

Notes (safety)
- Do not add Clerk to marketing.
- Do not store secrets in the marketing repo (no .env committed).
- Avoid intrusive interstitials that block reading.

Astro scaffold (exact commands)
- In the NEW marketing repo root (not inside zylis-1):
  - npm create astro@latest . -- --template minimal --typescript strict
  - npm install
  - npm install @astrojs/react @astrojs/tailwind
  - npm install react react-dom
  - npm install @astrojs/sitemap @astrojs/rss

Astro config (must be set, otherwise Tailwind/React components will not work)
- Update astro.config.mjs to include:
  - integrations: [react(), tailwind(), sitemap()]
  - site: "https://zylis.ai" (required for correct sitemap + canonical generation)

TypeScript config (must be set, otherwise copied TSX may not typecheck)
- Keep the frontend-compatible alias if you copy any files that use @/ imports later:
  - compilerOptions.baseUrl = "."
  - compilerOptions.paths["@/*"] = ["src/*"]
- Otherwise, it is safe to omit alias for the initial copy set below (they use relative imports today).

3) Copy the existing product landing page UI (do not rewrite by hand)

Goal
- Visual parity comes from reusing the same components and CSS.

Recommended copy strategy
- Copy the components from the product frontend into the marketing repo and then remove Clerk-only logic.
- Keep the copied files as close as possible to upstream to avoid drift.

PowerShell copy commands (run from zylis-1 repo root, Windows)
Purpose: copy the current product UI into the new marketing repo without rewriting.

- Create destination folders first (in the marketing repo):
  - New-Item -ItemType Directory -Force -Path ".\\zylis-marketing\\src\\components"
  - New-Item -ItemType Directory -Force -Path ".\\zylis-marketing\\src\\components\\ui"
  - New-Item -ItemType Directory -Force -Path ".\\zylis-marketing\\src\\styles"
  - New-Item -ItemType Directory -Force -Path ".\\zylis-marketing\\src\\lib"

Copy Tailwind and base styles/config
- Copy-Item ".\\frontend\\tailwind.config.js" ".\\zylis-marketing\\tailwind.config.js" -Force
- Copy-Item ".\\frontend\\postcss.config.js" ".\\zylis-marketing\\postcss.config.js" -Force
- Copy-Item ".\\frontend\\src\\index.css" ".\\zylis-marketing\\src\\styles\\index.css" -Force

Copy marketing public assets (must exist on zylis.ai)
- Copy-Item ".\\frontend\\public\\og.png" ".\\zylis-marketing\\public\\og.png" -Force
- Copy-Item ".\\frontend\\public\\favicon.svg" ".\\zylis-marketing\\public\\favicon.svg" -Force

Important: Tailwind config MUST be adjusted for Astro
- After copying `tailwind.config.js`, update it:
  - content globs must include .astro and markdown:
    - "./src/**/*.{astro,ts,tsx,md,mdx}"
  - plugin import should be ESM-safe (replace require(...) with import ...):
    - import typography from "@tailwindcss/typography";
    - plugins: [typography]

Example tailwind.config.js shape after edits (keep your existing theme/colors as-is)
```js
import typography from "@tailwindcss/typography";

export default {
  content: ["./src/**/*.{astro,ts,tsx,md,mdx}"],
  theme: {
    extend: {
      // keep existing colors/borderRadius copied from frontend/
    },
  },
  plugins: [typography],
};
```

Copy shadcn/ui primitives used by LandingPage
- Copy-Item ".\\frontend\\src\\components\\ui\\button.tsx" ".\\zylis-marketing\\src\\components\\ui\\button.tsx" -Force

Copy shared utilities required by shadcn/ui primitives
- Copy-Item ".\\frontend\\src\\lib\\utils.ts" ".\\zylis-marketing\\src\\lib\\utils.ts" -Force

Copy visual components used on the landing page (minimize scope)
- Copy-Item ".\\frontend\\src\\components\\HeroInput.tsx" ".\\zylis-marketing\\src\\components\\HeroInput.tsx" -Force
- Copy-Item ".\\frontend\\src\\components\\Logo.tsx" ".\\zylis-marketing\\src\\components\\Logo.tsx" -Force

Copy CreationPreviewCard (OK to keep iframe for now; optimize later)
- Copy-Item ".\\frontend\\src\\components\\CreationPreviewCard.tsx" ".\\zylis-marketing\\src\\components\\CreationPreviewCard.tsx" -Force

4) Modify copied components for marketing behavior

HeroInput behavior on marketing
- On submit, redirect to the app (no API calls):
  - https://app.zylis.ai/?prompt=<URL_ENCODED_PROMPT>&signin=1

Header sign-in button on marketing
- Link directly to:
  - https://app.zylis.ai/?signin=1

Important: do not import Clerk in marketing
- Remove any @clerk/clerk-react imports from copied components/pages.
- No authenticated sections on marketing (no "Recent Creations" from user workflows).

Required marketing dependencies (based on copied code above)
- Add these to marketing package.json (or install via npm):
  - lucide-react (used by HeroInput + CreationPreviewCard)
  - clsx and tailwind-merge (required by src/lib/utils.ts used by Button)
  - @tailwindcss/typography (required by copied tailwind.config.js)

Community Creations on marketing (keep it simple and SEO-friendly)
- Do NOT copy the product `CommunityCreations.tsx` initially.
  - It depends on React Query + the full `zylisClient` + app build conventions.
- Instead, fetch at build time in `src/pages/index.astro` and render 3 cards:
  - GET https://api.zylis.ai/api/public/creations?limit=3
  - Map the returned `{ name, slug }` to `<CreationPreviewCard name=... slug=... />`
- This produces static HTML for the section (better SEO) while still allowing the iframes to load in the browser.

Example `src/pages/index.astro` data fetch (build-time)
```astro
---
import CreationPreviewCard from "../components/CreationPreviewCard";

type PublicCreation = { name: string; slug: string; published_at: string | null };
type PublicCreationsResponse = { creations: PublicCreation[] };

const res = await fetch("https://api.zylis.ai/api/public/creations?limit=3");
const data = (await res.json()) as PublicCreationsResponse;
const creations = data.creations ?? [];
---

<section class="w-full">
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
    {creations.map((c) => (
      <CreationPreviewCard name={c.name} slug={c.slug} />
    ))}
  </div>
</section>
```

Astro hydration directives (important)
- Only use client:* directives when a React component needs browser JS.
- `HeroInput` DOES need hydration (it handles typing + submit):
  - Use `client:load` (or `client:idle`) when rendering it from `.astro`.
- `CreationPreviewCard` does NOT need hydration (no hooks/state) and should be rendered as HTML only:
  - Do NOT add `client:*` (avoids unnecessary JS).

------------------------------------------------------------
Part 2: Deploy marketing to Cloudflare Pages (zylis.ai)

1) Create Pages project
- Cloudflare dashboard
- Left sidebar: "Workers & Pages"
- Click: "Create application"
- Choose: "Pages"
- Click: "Connect to Git"
- Authorize GitHub if prompted
- Select your marketing repo

2) Configure build settings (Astro)
- Framework preset: Astro
- Build command: npm ci && npm run build
- Build output directory: dist
- Root directory:
  - If the repo is only marketing: leave blank (or "/")
  - If marketing lives in a subfolder: set it (example: marketing)
- Click: "Save and Deploy"

3) Attach the custom domain zylis.ai to Pages
- In Cloudflare Pages: open your project
- Go to: "Custom domains"
- Click: "Set up a custom domain"
- Enter: zylis.ai
- Follow the prompts:
  - Cloudflare will create/update DNS records automatically if the domain is in the same Cloudflare account.
  - If it shows a required CNAME/record target, copy it exactly and add it in DNS (next section).

4) Verify zylis.ai is now serving marketing
- Visit zylis.ai in a browser
- In Pages project, check "Deployments" to confirm the latest deploy is active

------------------------------------------------------------
Part 3: Move the product UI to app.zylis.ai (Render)

You currently have app.zylis.ai redirecting to zylis.ai.
We will remove that redirect and point app.zylis.ai to the existing Render static site.

1) Add custom domain on Render for the frontend service
- Go to Render dashboard
- Open the service for the product frontend (likely named "zylis-frontend")
- Find the section: "Settings" -> "Custom Domains" (Render UI wording may vary)
- Click: "Add Custom Domain"
- Enter: app.zylis.ai
- Render will show you a DNS record to add (usually a CNAME target)
  - Leave this page open; you will copy the target in Part 4.

2) Update frontend environment (only if needed)
- In Render service -> "Environment"
- Ensure the API URL points to https://api.zylis.ai (your render.yaml already uses this)
- Redeploy if you changed env vars

3) Confirm the app works on the Render-provided domain first
- Render provides a default onrender.com URL for the static site
- Verify the product UI loads there and can call https://api.zylis.ai

------------------------------------------------------------
Part 4: Cloudflare DNS changes (zylis.ai zone)

Open Cloudflare dashboard -> select the zylis.ai zone -> "DNS" -> "Records".

Important rule: api.zylis.ai must stay DNS-only (gray cloud).
- DO NOT enable proxy (orange cloud) for api.zylis.ai.

1) Ensure zylis.ai points to Cloudflare Pages
- If you used Pages "Custom domains" flow, Cloudflare may have auto-created records.
- Verify records for:
  - zylis.ai (apex)
  - www.zylis.ai (optional)
- If you need to add manually:
  - Type: CNAME
  - Name: zylis.ai (or "@", depending on UI)
  - Target: the Pages target Cloudflare shows in Pages -> Custom domains
  - Proxy status: Proxied (orange) is typical for marketing

2) Point app.zylis.ai to Render
- Add the record Render told you to create:
  - Type: usually CNAME
  - Name: app
  - Target: whatever Render shows (copy/paste exactly)
  - Proxy status:
    - Start with DNS only (gray) if you want simplest debugging.
    - After confirmed working, you can switch to Proxied (orange) if you want Cloudflare caching/WAF in front.

3) Confirm api.zylis.ai is DNS-only
- Record type usually CNAME
- Name: api
- Target: your Render backend target
- Proxy status: DNS only (gray cloud)

------------------------------------------------------------
Part 5: Remove the existing Cloudflare redirect (app -> apex)

1) Find the redirect rule
- Cloudflare dashboard -> zylis.ai zone
- Left sidebar: "Rules"
- Check these sections (Cloudflare UI differs by account):
  - "Redirect Rules"
  - "Page Rules" (older accounts)

2) Disable/delete the redirect that matches app.zylis.ai
- Look for a rule like:
  - If hostname equals app.zylis.ai -> forward/redirect to https://zylis.ai
- Click into the rule -> Disable (or Delete)

3) Confirm behavior
- Visit app.zylis.ai
- It should now load the product UI (not redirect)

------------------------------------------------------------
Part 6: Cloudflare Zero Trust Access (if currently applied to app.zylis.ai)

Your repo notes say app.zylis.ai had Zero Trust Access enabled but it did not matter due to redirect.
Once app.zylis.ai is real again, Zero Trust will block real users.

1) Open Zero Trust dashboard
- Cloudflare dashboard
- Left sidebar: "Zero Trust"
- In Zero Trust: go to "Access" -> "Applications"

2) Locate any application covering app.zylis.ai
- It may be defined as:
  - an exact domain app.zylis.ai, or
  - a wildcard like *.zylis.ai

3) Disable it for production app traffic
- Preferred: delete/disable the Access application that matches app.zylis.ai
- Alternative: add a bypass policy for everyone (not recommended unless you understand the implications)

4) Re-test app.zylis.ai in an incognito window
- It should load without an Access login wall

------------------------------------------------------------
Part 7: SEO indexing posture (recommended defaults)

1) Marketing (zylis.ai)
- Allow indexing.
- Follow Google Search Central SEO Starter Guide basics (2025-12-10):
  - Ensure Google can render pages (do not block CSS/JS resources).
  - Use descriptive URLs for posts (words, not random IDs).
  - Write good, unique page titles and meta descriptions.
  - Use clear headings and well-organized text.
  - Add images near relevant text and include descriptive alt text.
  - Use internal links with good anchor text to help discovery.
  - Publish a sitemap and a robots.txt.
  - Prefer one canonical URL per page (avoid duplicates; redirect if needed).
  - Set up Google Search Console and use URL Inspection when debugging indexing.

Astro day-1 SEO implementation (make it automatic)
- robots.txt:
  - Create: public/robots.txt (Astro serves /robots.txt from public/)
- sitemap.xml:
  - Install and enable: @astrojs/sitemap
  - Set `site: "https://zylis.ai"` in astro.config.mjs
- RSS feed (blog):
  - Install and use: @astrojs/rss (generate /rss.xml)

2) Product app (app.zylis.ai)
- Recommended: noindex the app to avoid thin/duplicate URL indexing.
- Two common ways:
  - Add a meta tag in the app HTML:
    <meta name="robots" content="noindex, nofollow" />
  - Or set an HTTP header via the host/CDN:
    X-Robots-Tag: noindex, nofollow

App HTML metadata (important when app moves off zylis.ai)
- Update product `frontend/index.html` so OpenGraph/Twitter URLs are correct for app.zylis.ai:
  - og:url: https://app.zylis.ai
  - og:image + twitter:image: https://app.zylis.ai/og.png
- Ensure the app build continues to include `public/og.png` and `public/favicon.svg`.

Notes
- If you have some public app pages you want indexed later, handle that explicitly (allowlist), not by indexing the whole app.

------------------------------------------------------------
Part 8: App entrypoints from marketing (simple + robust)

Goal for zylis.ai homepage behavior
- Keep the zylis.ai landing page looking mostly identical to the current product landing.
- But do NOT run product creation/auth on zylis.ai.
- Instead, redirect to app.zylis.ai and let the existing app handle Clerk + workflow creation.

Important technical constraint
- localStorage is NOT shared between subdomains:
  - zylis.ai localStorage cannot be read by app.zylis.ai
  - Therefore: do NOT rely on saving the prompt to localStorage on zylis.ai.

What to do on zylis.ai (marketing)
- "Sign in" button:
  - Redirect to: https://app.zylis.ai/?signin=1
- Hero prompt box (press Send / Enter):
  - Redirect to: https://app.zylis.ai/?prompt=<URL_ENCODED_PROMPT>&signin=1

What to do on app.zylis.ai (product) so the prompt survives sign-in
- Implement this in the product repo file:
  - frontend/src/pages/LandingPage.tsx

Exact logic to add (app-side)
- On landing page mount:
  - Parse URLSearchParams from window.location.search
  - If "prompt" exists:
    - localStorage.setItem("zylis_pending_message", prompt)
    - setInputMessage(prompt) (prefill input)
    - remove prompt from the URL (replaceState) to avoid re-triggering
  - If user is signed out AND (signin=1 OR prompt exists):
    - openSignIn()
  - If user is signed in:
    - (optional) if localStorage has zylis_pending_message and input is empty, prefill input

Exact code snippet (add inside LandingPage component)
  - Place after hooks are initialized (after useAuth/useClerk/useUser, before sendMessage):

```ts
  const initialHandoff = useMemo(() => {
    const url = new URL(window.location.href);
    const prompt = url.searchParams.get("prompt")?.trim() || "";
    const signin = url.searchParams.get("signin") === "1";
    return { prompt, signin };
  }, []);

  useEffect(() => {
    if (initialHandoff.prompt) {
      localStorage.setItem(PENDING_MESSAGE_KEY, initialHandoff.prompt);
      setInputMessage(initialHandoff.prompt);

      // Clean URL so refresh/back doesn't keep re-triggering.
      const url = new URL(window.location.href);
      url.searchParams.delete("prompt");
      url.searchParams.delete("signin");
      window.history.replaceState({}, "", url.toString());
    }
  }, [initialHandoff.prompt]);

  useEffect(() => {
    if (authLoaded && !isSignedIn && (initialHandoff.signin || Boolean(initialHandoff.prompt))) {
      openSignIn();
    }
  }, [authLoaded, isSignedIn, initialHandoff.signin, initialHandoff.prompt, openSignIn]);

  useEffect(() => {
    if (authLoaded && isSignedIn && !inputMessage) {
      const saved = localStorage.getItem(PENDING_MESSAGE_KEY);
      if (saved && saved.trim()) {
        setInputMessage(saved.trim());
      }
    }
  }, [authLoaded, isSignedIn, inputMessage]);
```

Avoid auto-redirecting everyone from zylis.ai to app.zylis.ai
- Keep zylis.ai crawlable and content-rich for SEO.
- Only redirect on explicit user action (sign-in button or hero send).

------------------------------------------------------------
Part 9: Verification checklist

DNS / routing
- zylis.ai loads marketing content from Cloudflare Pages
- app.zylis.ai loads the product UI (no redirect)
- api.zylis.ai stays DNS-only and the app can call it

Auth
- Clerk allowed origins / redirect domains include both zylis.ai and app.zylis.ai (verify in Clerk dashboard)

Clerk dashboard checklist (must be correct or sign-in redirects can fail)
- Clerk Dashboard -> Your application -> Settings (wording varies)
  - Allowed origins:
    - https://zylis.ai
    - https://app.zylis.ai
  - Allowed redirect URLs (post-auth redirects):
    - https://app.zylis.ai/*
  - Allowed logout redirect URLs (post-sign-out redirects), if Clerk separates this:
    - https://app.zylis.ai/*

Notes
- Keep sign-in flows on app.zylis.ai (marketing should only link/redirect there).
- If you keep the Render fallback domain live, include it too:
  - https://zylis-frontend.onrender.com/*

SEO
- zylis.ai pages are indexable and have correct canonical URLs
- app.zylis.ai is noindex (unless you intentionally want it indexed)

Ops
- Marketing deploys do not redeploy app
- App deploys do not affect marketing

