# Toolora privacy and file-handling policy — implementation specification

This is an implementation specification, not a legal privacy notice. Publish a user-facing policy only after the actual infrastructure and vendor contracts match it and counsel has reviewed it.

## Proposed document lifecycle
- Uploads and generated outputs are stored only in a private temporary object bucket.
- Hard retention limit: 2 hours from job creation, including failed or abandoned jobs.
- Result links expire after 1 hour and are single-use where technically feasible.
- A scheduled cleanup job deletes expired input/output objects and stale job metadata. An object-store lifecycle rule is a second safety net.
- Document content, filenames, passwords and extracted text are excluded from logs and analytics.
- Backups, provider queues, email delivery systems and security logs must be reviewed for any copies or metadata retention. Never promise deletion until all relevant copies and vendor retention periods are understood.

## Email and consent
- Verify email before accepting a job or releasing its result.
- Keep the email address as account identity and retain it while the account is active or as legally required for billing/security records.
- Send transactional emails necessary to deliver the user's requested result.
- Marketing opt-in is separate, explicit, optional, timestamped and revocable. No prechecked box, bundled consent or automatic newsletter enrolment.
- Every marketing message contains a working unsubscribe link and sender identity.
- Minimize device signals. Do not use invasive fingerprinting as identity. Explain anti-abuse controls in the privacy notice.

## Suggested concise UI copy (use only after implementation is verified)
"Your document is processed for the task you request. Temporary files are automatically deleted within 2 hours. We do not keep copies of your documents. Your email is used to verify your request and deliver your result. Product updates are optional — you can unsubscribe at any time."

## Required disclosures
Identify the legal entity and contact address; purposes and legal bases; processors and subprocessors; processing regions and cross-border transfers; retention for account, billing, security and support data; user rights and request process; cookies/analytics; children's data; complaint authority; and effective date.

## Launch checklist
- Map every data flow, including R2, queue, worker memory, email provider, payment provider, logs, analytics, backups and support tooling.
- Verify automatic deletion with integration tests and scheduled-job monitoring.
- Confirm provider data-processing agreements and data-region behavior.
- Implement access control, encryption, least privilege, rate limits, CSRF/origin controls, malware/file validation and incident response.
- Separate service email from marketing consent and implement unsubscribe/suppression.
- Review GDPR/UK GDPR, ePrivacy, CAN-SPAM, CASL, India's DPDP Act/rules and other applicable local requirements with qualified counsel.
