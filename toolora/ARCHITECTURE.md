# Toolora architecture

## Platform
Next.js static site on Cloudflare Pages: marketing/SEO pages, responsive searchable dashboard, category pages, dedicated PDF editor, PDF/image/text/developer tools, browser-only engines and Web Workers.

## Processing boundaries
- PDF.js: rendering, text extraction and page inspection. Bundle a compatible worker locally.
- pdf-lib: page operations, copy/reorder/rotate, image insertion, overlays, metadata and supported forms. It is not a general-purpose arbitrary existing-text editor.
- Web Workers: expensive operations; transfer ArrayBuffers where practical.
- JSZip: batch output where useful.
- Tesseract.js: optional local OCR worker; language assets affect download size and memory.
- Canvas/createImageBitmap: image transformations with compatibility fallbacks.

Do not add paid conversion, OCR or AI APIs. High-fidelity DOCX/XLSX/PPTX conversion and PDF repair are not guaranteed by pdf-lib alone; treat these as research until an open-source browser implementation passes fixtures.

## Editor model
Use PDF-point coordinates independent of zoom. The document model, not DOM nodes, is the source of truth. Represent edits as commands with apply/revert: InsertText, InsertImage, DrawShape, AddAnnotation, AddSignature, RotatePage, DeletePage, ReorderPage, CropPage, FillTextField and ToggleCheckBox. Maintain undo/redo. Virtualize page rendering and thumbnail queues; cancel stale render jobs.

Distinguish visual text overlay/replacement from true text-object rewriting, which requires tests for embedded fonts, glyph encoding, mixed scripts, RTL and kerning.

## Security
Whiteout may leave underlying content recoverable. Secure redaction must remove underlying text/image/vector objects and verify by reopening and extracting. A drawn signature image is not a certificate-backed digital signature. Unlock only with a supplied password the user is authorized to use. Never send document contents to analytics.

## Performance
Avoid rendering every page at full resolution simultaneously. Use workers for OCR/image processing. Warn about device and file size limits; browser capacity varies.
