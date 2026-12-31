import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const headers = await readFile(path.join(root, "public/_headers"), "utf8");

test("Cloudflare security headers set safe defaults and deny framing", () => {
  assert.match(headers, /X-Content-Type-Options:\s*nosniff/i);
  assert.match(headers, /Referrer-Policy:\s*strict-origin-when-cross-origin/i);
  assert.match(headers, /X-Frame-Options:\s*DENY/i);
  assert.match(headers, /default-src 'self'/);
  assert.match(headers, /object-src 'none'/);
  assert.match(headers, /frame-ancestors 'none'/);
});

test("CSP permits the same-origin PDF worker but does not permit eval", () => {
  assert.match(headers, /worker-src 'self' blob:/);
  assert.match(headers, /script-src 'self' 'unsafe-inline'/);
  assert.doesNotMatch(headers, /unsafe-eval/i);
  assert.match(headers, /connect-src 'self'/);
});
