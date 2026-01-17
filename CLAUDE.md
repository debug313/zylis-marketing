<claude_md>
  <purpose>
    This repository is the marketing and SEO site for zylis.ai.
    It is NOT the product application.

    Product app (authenticated, interactive): app.zylis.ai
    Backend API: api.zylis.ai (DNS-only / not proxied)
    Published user apps: https://{slug}.zylis.app (Cloudflare Worker + R2 + KV)
  </purpose>

  <core_behavior>
    - The homepage should look similar to the product landing page, but it must not create workflows or run auth.
    - User intent should redirect to the product:
      - Sign in button links to: https://app.zylis.ai/?signin=1
      - Hero submit redirects to: https://app.zylis.ai/?prompt=<urlencoded>&signin=1
    - Do not attempt to share localStorage across subdomains. It will not work.
  </core_behavior>

  <tech_stack>
    - Static site generator: Astro
    - Content: Markdown posts -> static HTML at build time
    - Hosting: Cloudflare Pages
  </tech_stack>

  <seo_principles>
    Follow Google Search Central SEO Starter Guide basics:
    - People-first, unique content (do not copy competitors).
    - Clear titles and meta descriptions per page.
    - Descriptive URLs (words, not IDs).
    - Logical internal linking with descriptive anchor text.
    - Images near relevant text with descriptive alt text.
    - Avoid intrusive interstitials that block reading.
    - Ensure crawlers can fetch required CSS/JS.
  </seo_principles>

  <rules>
    MUST
    - Keep output as static HTML (no server runtime required).
    - If a blog is added, keep posts in markdown under src/content/blog/.
    - Keep site-wide styling in src/styles/index.css.
    - Keep redirects limited to explicit user actions (button click, form submit).
    - Keep security posture simple: no secrets, no tokens, no user data collection.

    MUST NOT
    - Do not add Clerk to this repo.
    - Do not add authenticated features, dashboards, or any product-only functionality.
    - Do not add backend API keys, analytics secrets, or other credentials to the repo.
    - Do not embed untrusted third-party scripts by default.
    - Do not fetch private user data from api.zylis.ai. Only public endpoints are allowed.
  </rules>

  <workflow_for_ai_editor>
    When asked to "write a blog post":
    - Create a new markdown file in src/content/blog/.
    - Include frontmatter: title, description, date, author, tags.
    - Use headings to keep content scannable.
    - Add at least one internal link when relevant.

    When asked to "change the landing page":
    - Edit src/pages/index.astro and src/styles/index.css.
    - Preserve the redirect-to-app behavior.
  </workflow_for_ai_editor>
</claude_md>

