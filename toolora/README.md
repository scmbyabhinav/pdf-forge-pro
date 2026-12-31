# Toolora platform

Evolve PDF Forge Pro into a browser-first document productivity suite with an original Toolora identity.

## Principles
- Browser-side processing by default; no document upload backend.
- Next.js static export on Cloudflare Pages.
- No paid APIs or recurring application hosting.
- Disclose browser memory, device performance and feature fidelity limits.
- Do not label visual text overlays as native PDF text rewriting, whiteout as secure redaction, or image signatures as cryptographic signatures.

## Baseline
The current app is a single vanilla-JS file, `pdf-forge-pro.html`, using PDF.js and pdf-lib. It is a useful editor prototype. It loads libraries and its PDF.js worker from cdnjs, so it is not fully offline on a cold visit. Existing-text editing uses an overlay and does not rewrite embedded PDF text objects.

## Target architecture
See ARCHITECTURE.md, FEATURE-REGISTRY.md, MIGRATION.md and PRIVACY-REVIEW.md. Target Next.js structure: `src/app` routes; `src/components` shell/dashboard/editor; `src/data` registry; `src/engines/pdf` and `src/engines/image`; `src/workers`; `src/lib`; `src/tests`.

The legacy HTML editor has been temporarily retired from the public preview because it depends on the previous PDF.js classic-script API. Do not restore it until it is migrated to the secure PDF.js ES-module API and passes regression tests. Bundle libraries and workers locally rather than relying on runtime CDNs. Cloudflare Pages output directory: `out`.

Never send document contents, filenames, extracted text or signatures to analytics. Browser memory limits mean unlimited file size or throughput cannot be promised.


## Current launch scope

The currently implemented public MVP is browser-local. The PDF workspace supports merge, split, extract, delete pages, rotate, reorder, watermark, page numbering, PDF-to-PNG export, JPG/PNG-to-PDF conversion and an advanced coordinate-based crop operation. Input validation currently limits individual PDFs to 100 MB, a merge batch to 10 PDFs and a combined selection to 500 pages. These are application guardrails, not a guarantee that every device can process every file within those limits.

The browser-local MVP does not upload documents, require account creation, enforce a verified-email task quota, send result emails or take payment. Split outputs and multi-page PDF-to-PNG outputs are bundled into a single ZIP to avoid browser multi-download prompts. Do not advertise those backend features as live until the Cloudflare Worker, D1 database, email provider and frontend integration have all been deployed and end-to-end tested.

True PDF compression, OCR, Office conversion, password protection and secure redaction are not launch-ready unless and until they are implemented and independently tested. The feature directory labels these honestly.

## Deploy and validate

- Pages project root: `toolora`
- Build command: `npm run build`
- Output directory: `out`
- CI checks: `npm test`, `npm run lint`, `npm run typecheck:worker`, `npm run build`
- Worker configuration template: `backend/wrangler.toml`
- D1 migration: `backend/migrations/0001_initial.sql`

The Worker manifest is a template. Replace its D1 database ID and configure the Resend API key as an encrypted Cloudflare Worker secret before deploying the API. Do not commit secrets. The Worker is not production-ready until rate limiting/Turnstile, integration tests, session lifecycle, quota reservation, job processing, file cleanup and privacy review are complete.

## Local vendor assets
The production build runs `scripts/copy-vendor.mjs` to copy PDF.js 6.5.438 ES-module renderer/worker assets and pdf-lib 1.17.1 into `public/vendor`. The supported workspace imports the same-origin PDF.js module and uses its matching worker; no runtime CDN is needed. The initial page load still requires internet to fetch the site itself, but after assets are cached/downloaded, document operations run locally.

## Browser PDF engine module
`src/engines/pdf/operations.ts` provides browser-side merge, split, extract, delete, rotate, reorder, watermark, page numbering, crop and JPG/PNG-to-PDF functions using pdf-lib. PDF-to-PNG uses PDF.js 6.5.438 and its matching local ES-module worker. The test suite creates PDF and PNG fixtures and verifies actual output files can be reopened. The advanced editor remains paused while it is migrated to the current PDF.js module API.
