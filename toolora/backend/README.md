# Toolora backend foundation

## Purpose
This directory defines the backend boundary for email-based identity, free-task enforcement, temporary document jobs, email delivery and paid entitlements. The public website remains a Cloudflare Pages static export. The API is a separate Cloudflare Worker so secrets and enforcement never live in browser JavaScript.

## Non-negotiable product rules
- Require a verified email before a processing job is accepted.
- Free allowance: 3 completed or reserved tasks per verified email, with an atomic reservation. Failed jobs refund their reservation.
- Browser/device signals may be used only as a secondary abuse signal, never as the sole identity or a covert fingerprint. Provide a transparent, privacy-respecting rate limit.
- Marketing consent is separate, optional and unchecked by default. A service email needed to deliver a requested file is not marketing consent.
- Free results are delivered through a short-lived, single-use signed link. Do not expose a permanent direct download URL.
- Paid entitlements are verified server-side from signed provider events and provider APIs; never trust a client-supplied plan.
- Temporary input/output objects expire within 2 hours. Signed result links expire within 1 hour. The cleanup worker must also delete expired objects and database references.
- Do not put filenames, document text, document bytes, passwords or signed URLs in analytics or routine logs.

## Proposed Cloudflare services
- Pages: static frontend and SEO pages.
- Workers: API, job orchestration and signed-link delivery.
- D1: users, usage reservations, jobs and entitlement metadata (schema.sql).
- R2: encrypted-at-rest temporary input/output objects with a 2-hour lifecycle rule.
- Queues: asynchronous job dispatch and retry/dead-letter handling.
- Cron Trigger: cleanup safety net for expired objects and stale jobs.
- Turnstile: abuse protection on email verification and job submission.

## Day-one MVP deployment scope
The first public release should use local browser processing for the currently supported PDF operations. Do not route documents through a server merely to simulate email delivery or temporary cloud storage. The API can initially provide verified identity and account usage only after the Worker has been deployed and its D1/Resend configuration has been tested. Server-side task enforcement must not be advertised until job reservation and processing routes are implemented and integrated into the frontend.

## API contract to implement
- POST /v1/email/challenge — validate email, send one-time verification code/link.
- POST /v1/email/verify — verify challenge and establish short-lived session.
- POST /v1/session/revoke — revoke the current bearer session on logout.
- GET /v1/usage — return free uses remaining and active entitlement.
- POST /v1/jobs — verify session, reserve quota atomically, validate tool/file limits, write temporary R2 object and enqueue job.
- GET /v1/jobs/:id — return status only to the owning session.
- GET /v1/jobs/:id/result — issue an expiring signed link only after delivery authorization.
- POST /v1/billing/checkout — create provider checkout for a server-defined plan.
- POST /v1/billing/webhook — verify signature, persist idempotent event and update entitlements.
- POST /v1/marketing/consent — record explicit opt-in or opt-out with timestamp and source.

## Job lifecycle
1. Verify email and obtain session token.
2. Check quota and entitlement; atomically reserve one free task if needed.
3. Validate MIME, extension, actual file signature, page count, size and tool-specific constraints.
4. Upload to private R2 bucket using a random object key; enqueue a job.
5. Worker processes the file, writes result to private R2, emails a one-hour signed link.
6. Delete input/output objects after delivery or at the 2-hour hard expiry. Failed jobs refund reserved quota.
7. Record metadata-only status and timings; never log document content.

## Security notes for the current Worker draft
- CORS is restricted to the configured APP_ORIGIN; requests carrying a different Origin are rejected.
- Verification codes are consumed with a conditional update so concurrent valid requests cannot both establish sessions.
- Session revocation is available through an authenticated endpoint; frontend logout integration remains to be completed.
- The Worker uses a minimal D1 interface type locally; install Cloudflare Worker type definitions and add a dedicated Worker typecheck before production deployment.
- The current per-email challenge throttle is not an IP/Turnstile abuse control. Add edge-level abuse protection before public release.
- Email challenge rows should be expired and periodically pruned. Provider/domain verification is still required for branded production sending.

## Not production-ready yet
This is an architecture and data-schema foundation, not a deployed API. It does not yet process jobs, send email, verify email addresses, enforce quotas, charge cards or delete R2 objects. Those capabilities require the Worker implementation, Cloudflare bindings, a transactional email provider, payment-provider account/configuration, secrets and integration tests. Do not display the proposed privacy retention promises on the live site until the deletion worker and provider retention behavior have been verified.

## Payment approach
Stripe is the initial global card/subscription integration candidate. PayPal and local gateways should be added only after country-specific demand, fees, tax and compliance review. The proposed prices are hypotheses, not validated willingness-to-pay. Use localized currency display only after pricing and tax handling are configured.

## Operational launch gates
- Email verification, abuse/rate limiting and account recovery tested.
- Dedicated Worker typecheck included in CI; D1 migration applied to a non-production database first.
- Atomic quota reservation and refund tests pass under concurrency.
- Payment webhooks signature-verified and idempotent.
- R2 lifecycle and scheduled deletion tested with object-level evidence.
- Transactional email deliverability, bounce handling and unsubscribe flow tested.
- Security review, privacy notice, terms, refund policy and data-processing agreements completed.
- Load, failure, retry and dead-letter tests completed.
