# Toolora

A browser-first workspace for PDF editing and everyday document tools.

Toolora is being built from the existing PDF Forge Pro editor, with a broader product direction: PDF essentials, a visual editor, conversion, security, OCR, image utilities and productivity tools.

## Privacy and processing

- Core document operations are designed to run locally in your browser.
- The editor uses locally bundled PDF.js and pdf-lib assets in the Toolora static build; it does not need a runtime CDN or document-processing API.
- Your documents are not uploaded by the local PDF operations.
- The website and its JavaScript assets must still be downloaded at least once; offline use depends on the site being cached and browser support.
- Browser memory, file size and PDF feature compatibility vary by device and document.

## Current editor capabilities

The inherited editor currently supports PDF viewing, annotations, text/image overlays, drawing, signature images, basic form filling, page rotation, deletion, reordering and merging.

Important limitations:
- Existing-text editing is a visual overlay/replacement approximation, not general rewriting of embedded PDF text.
- A white rectangle is not secure redaction; underlying content may remain recoverable.
- A drawn signature image is not a certificate-backed digital signature.
- “Compress”, repair and Office conversion are not advertised as production-ready until validated.

## Project structure

- `pdf-forge-pro.html`: preserved original entry-point filename, rebranded as Toolora.
- `toolora/`: Next.js static platform, editor route, local PDF engine and feature catalogue.
- `toolora/src/engines/pdf/operations.ts`: reusable browser-side merge, split, extract, rotate and reorder primitives.
- `toolora/tests/`: page-range validation tests.

## Run locally

```bash
cd toolora
npm install
npm test
npm run dev
```

Build static output for Cloudflare Pages:

```bash
npm run build
```

Cloudflare Pages settings: root directory `toolora`, build command `npm run build`, output directory `out`.

## Roadmap

See [Toolora architecture](toolora/ARCHITECTURE.md), [feature registry](toolora/FEATURE-REGISTRY.md), [migration plan](toolora/MIGRATION.md) and [privacy review](toolora/PRIVACY-REVIEW.md).

## License

MIT
