# Toolora 5-Day Launch Tracker

This tracker records implementation facts. A task is only marked complete after the code exists and its relevant verification has passed. Preview deployment and production release are separate gates.

## Phase 1 — Foundation and build reliability

- [x] 01. Inspect existing repository, branch and open PR.
- [x] 02. Keep all work on `toolora-platform-foundation`; keep `main` untouched.
- [x] 03. Fix initial ESLint configuration issue; final FlatCompat migration is being validated separately.
- [x] 04. Separate frontend TypeScript scope from Cloudflare Worker runtime types.
- [x] 05. Add a dedicated strict Worker TypeScript check to CI.
- [x] 06. Expand page-range validation tests from four to seven cases.
- [x] 07. Add static-export-compatible robots route.
- [x] 08. Add static-export-compatible sitemap route.
- [x] 09. Add branded not-found page.
- [x] 10. Upgrade Next.js to patched 15.5.31 and PDF.js to 5.6.205 and align eslint-config-next.
- [x] 11. Add site metadata, Open Graph and social-sharing defaults.
- [x] 12. Document exact browser-local MVP scope and backend launch gates.
- [x] 13. Validate the FlatCompat ESLint migration and remove the `Plugin "" not found` warning.
- [ ] 14. Generate and commit a reproducible npm lockfile.
- [ ] 15. Confirm the post-upgrade npm audit is clean and patch any remaining relevant vulnerabilities.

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
- [ ] 29. Validate PDF-to-PNG output and memory cleanup in a browser.
- [x] 30. Add local image-to-PDF for PNG/JPEG with signature validation and aspect-ratio preservation.
- [ ] 31. Add true compression only after measurable output-size tests.
- [x] 32. Create dedicated SEO landing pages for the available PDF and image-conversion tools.
- [ ] 33. Add progress/cancellation and consistent multi-file download handling.
- [ ] 34. Run desktop and mobile browser regression tests.
- [ ] 35. Review accessibility, keyboard navigation and error states.

## Phase 3 — Identity, quota and backend

- [x] 36. Define D1 schema for users, usage, jobs, entitlements, payments, challenges and sessions.
- [x] 37. Add initial versioned D1 migration.
- [x] 38. Add Cloudflare Worker deployment manifest template.
- [x] 39. Add Resend transactional email call to Worker.
- [x] 40. Restrict Worker CORS to configured application origin.
- [x] 41. Add conditional one-time challenge consumption and check affected rows.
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

- Security remediation commit upgrades Next.js to 15.5.31 and PDF.js to 5.6.205; the next CI run must confirm all tests/build and re-audit dependency tree.
- That run passed seven Node tests, the Worker TypeScript check and Next.js static export.
- Commit `c98b907f78816faa1436056742e92fe55941f285` adds the FlatCompat lint migration; its CI run must be checked before considering the lint issue closed.
- Cloudflare has reported a successful preview for an earlier commit only. The current latest commit still needs a deployment confirmation.
- The legacy HTML editor is paused pending migration to the new PDF.js module API. The Worker and D1 files are templates/schema, not a deployed production backend.
- No custom domain is required for the browser-local preview MVP.
- PR #1 remains draft and unmerged. `main` remains untouched.

## Release truth

The current app is a browser-local PDF and image-conversion MVP. It does not yet enforce verified-email quotas, send result emails, process documents in R2/Queues, provide a production account system or accept payments. Do not describe those capabilities as live until the corresponding end-to-end tests pass.
