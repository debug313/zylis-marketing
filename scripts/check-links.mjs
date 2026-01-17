/**
 * Very small link check (no network). Ensures internal hrefs start with '/' or 'http'.
 * This is intentionally minimal to avoid overengineering.
 */

import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../src", import.meta.url));

async function listFiles(dir) {
  const out = [];
  const entries = await readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      out.push(...(await listFiles(p)));
    } else if (e.isFile() && (p.endsWith(".astro") || p.endsWith(".md") || p.endsWith(".mdx") || p.endsWith(".html"))) {
      out.push(p);
    }
  }
  return out;
}

function badInternalHref(href) {
  if (!href) return false;
  // Templated hrefs are resolved at build time.
  if (href.includes("{{")) return false;
  if (href.startsWith("#")) return false;
  if (href.startsWith("/")) return false;
  if (href.startsWith("http://") || href.startsWith("https://")) return false;
  if (href.startsWith("mailto:") || href.startsWith("tel:")) return false;
  return true;
}

async function main() {
  const files = await listFiles(ROOT);
  const problems = [];

  for (const file of files) {
    const contents = await readFile(file, "utf8");
    const hrefs = [...contents.matchAll(/href\s*=\s*["']([^"']+)["']/g)].map((m) => m[1]);
    for (const href of hrefs) {
      if (badInternalHref(href)) {
        problems.push({ file, href });
      }
    }
  }

  if (problems.length) {
    console.error("Bad hrefs found:");
    for (const p of problems) {
      console.error(`- ${p.file}: href="${p.href}"`);
    }
    process.exit(1);
  }

  console.log("Link check passed.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

