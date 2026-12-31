# Migration plan: PDF Forge Pro → Toolora

## Phase 0 — safety net
- Keep `pdf-forge-pro.html` intact as the legacy baseline.
- Create fixture PDFs for text, images, AcroForms, rotation, crop, embedded fonts, Unicode, RTL and large files.
- Bundle PDF.js and its worker locally; remove runtime CDN dependencies.
- Test merge, page reorder, rotate, delete, forms and annotation export.
- Correct offline/privacy claims to match actual network behavior.

## Phase 1 — platform shell
- Add Next.js App Router with static export.
- Create dashboard, category navigation, tool search, tool detail routes, privacy and terms.
- Create central feature registry with stable slugs and states.
- Keep the current editor available as a compatibility route until ported.

## Phase 2 — core tools
Merge, split, rotate, reorder, delete, extract, crop, page numbers, watermark, protect/unlock with supplied password, PDF-to-image and image-to-PDF.

## Phase 3 — full editor
Adopt canonical PDF-point coordinates, selection model and command-based undo/redo. Add movable/resizable objects, images, shapes, signature, comments, links and supported form editing. Separate visual text overlay from true native text rewriting.

## Phase 4 — advanced modules
Local OCR workers, image studio and productivity tools. Implement conversion/repair only where fidelity tests pass.

## Git workflow
Work on `toolora-platform-foundation`; keep `main` unchanged. Run tests, review the diff, then open a PR. Do not merge automatically.
