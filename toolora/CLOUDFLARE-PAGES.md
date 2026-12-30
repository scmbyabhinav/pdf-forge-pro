# Cloudflare Pages preview deployment

This project is a static Next.js export. Deploy the existing development branch only; do not merge it into `main`.

## Cloudflare Pages project settings

Create a Pages project using **Connect to Git** and select:

- Repository: `scmbyabhinav/pdf-forge-pro`
- Production branch: `toolora-platform-foundation` (for this preview project)
- Framework preset: `Next.js (Static HTML Export)` or `None` if that preset is not offered
- Root directory: `toolora`
- Build command: `npm run build`
- Build output directory: `out`
- Environment variable: `NODE_VERSION=20`

Do not add secrets or API keys. PDF processing is intended to happen in the browser.

## Preview and production branch safety

For the first preview, set `toolora-platform-foundation` as the production branch in this dedicated Pages project. Every push to that branch should trigger a new deployment. Keep the repository's `main` branch unchanged.

Cloudflare will assign a temporary `*.pages.dev` URL after the first successful deployment. Use that URL to test the homepage, `/pdf-tools/` and `/pdf-editor.html`.

## Before sharing the preview

1. Confirm the deployment status is **Success** in Cloudflare Pages.
2. Test on mobile and desktop.
3. Test merge, split, extract, rotate, reorder, crop, watermark and page numbers using non-sensitive sample PDFs.
4. Confirm the PDF.js worker and vendor assets load from the same origin.
5. Check browser console and network requests for missing assets.
6. Do not treat the preview as production-ready until the test set passes.

## Later: connect a custom domain

A custom domain is not required for this preview. Add one in the Pages project after the domain is purchased and its DNS is configured. Do not change the Git branch or merge the pull request as part of domain setup.
