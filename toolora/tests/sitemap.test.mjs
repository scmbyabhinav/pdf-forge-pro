import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sitemapSource = await readFile(path.join(root, "src/app/sitemap.ts"), "utf8");
const registrySource = await readFile(path.join(root, "src/data/feature-registry.ts"), "utf8");

test("sitemap uses the stable Cloudflare Pages hostname, not a deployment hash", () => {
  assert.match(sitemapSource, /https:\/\/toolora-preview\.pages\.dev/);
  assert.doesNotMatch(sitemapSource, /https:\/\/[a-f0-9]{8,}\.toolora-preview\.pages\.dev/);
});

test("every available SEO tool is included in the sitemap", () => {
  const availableRoutes = [...registrySource.matchAll(/status: "available", href: "(\/[^"]+)"/g)]
    .map((match) => match[1])
    .filter((route) => !route.includes("?"));
  for (const route of availableRoutes) {
    assert.ok(sitemapSource.includes(`path: "${route}"`), `Missing sitemap route: ${route}`);
  }
});
