# Toolora — freemium platform foundation

## Product promise
Make common document tasks easy for the public, with a free tier that is genuinely useful and paid plans that save frequent users time. Trust, reliable output and transparent limits are product features.

## Freemium policy
- 3 free tasks per verified email address, subject to fair abuse controls.
- A task is counted when a job is successfully accepted/reserved, not on every click. A failed processing job refunds the reservation.
- Email verification is required before processing or result delivery.
- Marketing consent is optional, separate and unchecked by default. Transactional delivery messages are sent because the user requested a result; they must not silently subscribe the user to marketing.
- Free result delivery uses an expiring secure link sent to the verified email. No permanent public result URL.
- Proposed free caps: 100 MB and 200 pages, with lower tool-specific caps where browser/server resource needs require them. Validate actual limits with load tests.
- No watermark on free output. Do not degrade document fidelity to force an upgrade.
- After quota exhaustion, explain the limit, show remaining/used tasks, offer transparent plans, and keep privacy messaging visible.

## Proposed paid plans (validation required)
| Plan | Initial price hypothesis | Benefits |
|---|---:|---|
| Week Pass | US$5.99 / 7 days | No task-count cap during pass, direct downloads, normal fair-use controls |
| Monthly | US$9.99 / month | Higher limits, batch, advanced tools, higher OCR allowance, priority queue |
| Annual | US$69.99 / year | Monthly benefits plus desktop/offline companion when released |
| Team / Enterprise | Quote | Seats, admin, API, volume, support and custom workflow options |

Prices are hypotheses. Test willingness-to-pay, payment fees, taxes, refunds, chargebacks and regional purchasing power before launch. "Unlimited" must always be qualified by published fair-use and technical limits.

## Growth flywheel
1. Build individual, useful, fast tool pages for high-intent search queries.
2. Help users finish a real task without confusing upsells.
3. Offer a verified-email delivery service and show clear quota status.
4. Convert repeat/heavy users with transparent plans and genuine premium benefits.
5. Improve tools using aggregate, privacy-preserving success/error and funnel metrics.
6. Invest revenue in reliability, more formats, language quality and support.

## Metrics
- Tool landing page → upload start → verified email → job accepted → job completed → result delivered.
- Completion and failure rates by tool and device class.
- Free quota exhaustion → checkout start → paid conversion.
- 7-day and 30-day returning users.
- Revenue per active user, refunds, payment fees and processing cost per completed job.
- SEO impressions/clicks and organic landing-page task completion.
Never send document contents, filenames, extracted text or passwords to analytics.

## Delivery phases
### Phase A — trustworthy foundation
Email verification, consent separation, secure session, quota reservation/refund, job status, temporary storage, deletion worker, transactional result delivery and privacy/terms pages.

### Phase B — core processing
Server job adapters for Merge, Split, Compress, Convert, Rotate/Crop, Extract/Delete, Protect/Unlock and editor operations. Add per-tool fixture tests and fidelity checks. Keep local processing only where the selected product flow can still enforce quota and result delivery correctly.

### Phase C — billing
Week Pass, monthly and annual checkout; verified webhooks; entitlement checks on every job; billing portal, cancellation, refunds and receipts.

### Phase D — growth
SEO tool pages, localized UI, consent-aware analytics, carefully placed ads for free users, premium upsell tests and business plans.

### Phase E — expansion
OCR, advanced editing, desktop/offline companion, API and team management after demand and quality are proven.

## Critical architecture decision
The existing Pages site is a static export and the current PDF tools run locally in the browser. A secure email/quota/payment model requires a separate server-side API and job infrastructure. Do not simulate enforcement with localStorage, browser fingerprinting alone, or client-supplied entitlement values. Until the backend is deployed, existing browser-local tools should remain clearly labelled as a prototype/preview and must not claim email delivery, server-side deletion or enforced quotas.
