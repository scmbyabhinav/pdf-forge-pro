# Toolora platform

Evolve PDF Forge Pro into a browser-first productivity suite inspired by iLovePDF and Sejda, while retaining the existing editor.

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

Preserve the legacy HTML editor until a replacement passes regression tests. Bundle libraries and workers locally rather than relying on runtime CDNs. Cloudflare Pages output directory: `out`.

Never send document contents, filenames, extracted text or signatures to analytics. Browser memory limits mean unlimited file size or throughput cannot be promised.
