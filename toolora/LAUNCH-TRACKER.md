# Toolora 5-Day Launch Tracker

This tracker records implementation facts. A task is only marked complete after the code exists and its relevant verification has passed. Preview deployment and production release are separate gates.

## Phase 1 — Foundation and build reliability

- [x] 01. Inspect existing repository, branch and open PR.
- [x] 02. Keep all work on `toolora-platform-foundation`; keep `main` untouched.
- [x] 03. Resolve ESLint flat-config compatibility for Next.js 16 using native config arrays.
- [x] 04. Separate frontend TypeScript scope from Cloudflare Worker runtime types.
- [x] 05. Add a dedicated strict Worker TypeScript check to CI.
- [x] 06. Expand page-range validation tests from four to seven cases.
- [x] 07. Add static-export-compatible robots route.
- [x] 08. Add static-export-compatible sitemap route.
- [x] 09. Add branded not-found page.
- [x] 10. Upgrade Next.js to 16.5.3, PDF.js to 6.5.438, React to 19.2.3 and align eslint-config-next.
- [x] 11. Add site metadata, Open Graph and social-sharing defaults.
- [x] 12. Document exact browser-local MVP scope and backend launch gates.
- [x] 13. Replace legacy FlatCompat with native Next.js 16 ESLint flat configs.
- [x] 14. Generate and commit reproducible npm lockfile v3; CI now installs with `npm ci`.
- [x] 15. Confirm npm audit reports zero vulnerabilities on the security-upgraded dependency tree (run #253).

## Phase 2 — PDF MVP and output validation

- [x] 16. Reuse existing browser-side merge operation.
- [x] 17. Reuse existing browser-side split operation.
- [x] 18. Reuse existing browser-side extract operation.
- [x] 19. Reuse existing browser-side rotate operation.
- [x] 20. Reuse existing browser-side reorder operation.
- [x] 21. Reuse existing browser-side watermark operation.
- [x] 22. Reuse existing browser-side page-number operation.
- [x] 23. Label crop as advanced coordinate-based operation, not visual crop.
- [x] 24. Add PDF signature, size, batch and page-count guardrails to uploads.
- [x] 25. Implement PDF page-to-PNG export locally with PDF.js.
- [x] 26. Reuse tested page-range parsing for image export.
- [x] 27. Add fixture-based tests for merge, split, extract, rotate and reorder output.
- [x] 28. Add fixture-based tests for watermark, numbering and crop output.
- [ ] 29. Validate PDF-to-PNG output and memory cleanup in a real browser (not just engine/build tests).
- [x] 30. Add local image-to-PDF for PNG/JPEG with signature validation and aspect-ratio preservation.
- [ ] 31. Add true compression only after measurable output-size tests.
- [x] 32. Create dedicated SEO landing pages for available PDF/image tools, including Delete PDF Pages.
- [x] 33. Package Split and multi-page PDF-to-PNG outputs into single ZIP downloads; progress/cancellation remains a separate improvement.
- [ ] 34. Run desktop and mobile browser regression tests.
- [ ] 35. Review accessibility, keyboard navigation and error states.

## Phase 3 — Identity, quota and backend

- [x] 36. Define D1 schema for users, usage, jobs, entitlements, payments, challenges and sessions.
- [x] 37. Add initial versioned D1 migration.
- [x] 38. Add Cloudflare Worker deployment manifest template.
- [x] 39. Add Resend transactional email call to Worker.
- [x] 40. Restrict Worker CORS to configured application origin.
- [x] 41. Add conditional one-time challenge consumption, session revocation endpoint and affected-row checks.
- [ ] 42. Add IP/Turnstile abuse protection and challenge cleanup.
- [ ] 43. Create D1 database, apply migration and configure encrypted Worker secrets.
- [ ] 44. Deploy Worker and test email verification end-to-end.
- [ ] 45. Implement atomic three-task reservations, completion and failure refunds.
- [ ] 46. Integrate email verification and usage display into the frontend.

## Phase 4 — Delivery, monetisation and release

- [ ] 47. Implement secure file jobs, temporary storage, signed delivery and tested deletion only if server processing is retained for MVP.
- [ ] 48. Validate an India-capable payment provider, checkout, signed webhooks, refunds and entitlements before taking payments.
- [ ] 49. Verify the latest Cloudflare preview, run production smoke tests and complete privacy/security/terms review.
- [ ] 50. Obtain explicit owner approval for final production release; merge PR and connect a custom domain only after all launch gates pass.

## Current verified baseline

- Security remediation upgrades Next.js to 16.5.3, React to 19.2.3, PDF.js to 6.5.438, PostCSS to 8.5.35 and JSZip to 3.10.1; run #253 reports zero npm vulnerabilities.
- Latest completed verification before lockfile: run #253 passed 30 tests, npm audit (0 vulnerabilities), ESLint, Worker type-check and static export. The generated 235 KB lockfile is committed; the new `npm ci` pipeline is validating it.
- Current ESLint config uses native Next.js 16 flat-config arrays; the dedicated lint step passed in run #248.
- Cloudflare confirmed a successful preview for commit `ee4dca6` containing the ZIP feature; the tracker-only follow-up commit does not change runtime code.
- The legacy HTML editor is paused pending migration to PDF.js 6.5.438. The Worker and D1 files are templates/schema, not a deployed production backend.
- No custom domain is required for the browser-local preview MVP.
- PR #1 remains draft and unmerged. `main` remains untouched.

## Release truth

The current app is a browser-local PDF and image-conversion MVP. It does not yet enforce verified-email quotas, send result emails, process documents in R2/Queues, provide a production account system or accept payments. Do not describe those capabilities as live until the corresponding end-to-end tests pass.
