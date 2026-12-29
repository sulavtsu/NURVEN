# NUVREN Security Plan

**Status:** Baseline findings and proposed controls; not a certification or penetration-test report.  
**Scope:** Existing repository and planned platform modules. Production provider settings and live policies were not inspected.

## Security objectives

- Preserve confidentiality of inquiries, applications, CVs, private notes, client records, project files, and audit data.
- Ensure each protected server operation checks authenticated identity, active status, role, and resource relationship.
- Prevent clients from reading another client’s data, even when guessing or changing identifiers.
- Minimize data collected and retained; provide clear privacy notice, retention, deletion, and incident ownership.
- Keep public assistant answers within approved company information and outside private systems.
- Fail explicitly and safely when authentication, storage, database, mail, rate-limit, or AI dependencies fail.

## Current baseline and immediate risks

The current application has security headers, server-side input validation, limited request sizes, a honeypot, Upstash-based shared rate limiting with production fail-closed behavior, server-only credentials, basic CV MIME/signature checks, and authenticated account pages in uncommitted working-tree additions. The Phase 1 foundation adds role assignments, client memberships, RLS policies, and local pgTAP coverage for those foundation tables.

The codebase has locally tested inquiry RLS and admin actions, plus Phase 2 content publishing and HR career workflows. The CRM and Phase 2 migrations are not deployed to production, so their live policies are not verified. The Phase 2 application uses a private bucket, service-role-only creation RPC, HR role checks, record-level RLS, and an authenticated attachment download route. A basic account is not a trusted staff member. The local bucket policy and production service-role/storage configuration must be verified before release.

Before production intake, verify that the selected host supplies a trustworthy client-IP header to the shared rate limiter; the deployment host and proxy chain have not yet been confirmed.

See the prioritized findings in [CODEBASE_AUDIT.md](./CODEBASE_AUDIT.md). Do not expose new private records or files until the corresponding controls below exist and pass tests.

## Mandatory controls by area

### Identity, sessions, and permissions

- Use a maintained authentication provider and secure session handling; keep callback allowlists and production URLs exact.
- Require MFA for privileged staff roles where supported; define session expiry, recovery, account suspension, and role revocation.
- Separate identity from authorization. Roles and client memberships are assigned only through trusted server-side workflows, never client-editable metadata.
- Apply a shared server-side authorization check to every protected route handler, server action, data access, export, and file operation.
- Enforce database RLS as defense in depth. Deny by default; grant minimum table/column/row capabilities.
- Test unauthenticated, wrong-role, suspended, unassigned, revoked-member, and cross-client access for both reads and writes.
- Do not rely on route visibility, UI controls, middleware/proxy checks, or obscurity of UUIDs as security boundaries.

### Database and API

- Validate type, size, format, length, enum, relationship, and state transition on the server. Reject unknown or malformed fields instead of silently accepting them.
- Use parameterized database APIs and narrowly scoped data-access functions. Never build raw SQL from user text.
- Ensure public endpoints can create only allowed records and cannot set staff-only status, role, assignment, ownership, approval, or visibility fields.
- Apply body-size, timeout, concurrency, and rate controls; use trusted platform client-IP metadata rather than caller-supplied forwarded headers.
- Use idempotency/retry handling for persistence and notifications. Do not report success until the durable primary action is committed.
- Return minimal error details to users; log provider diagnostics server-side with secrets and personal payloads removed.
- Set caching explicitly to private/no-store for authentication, client, admin, application, and personal assessment responses.

### Private files and CV uploads

- Use private buckets only; verify bucket policy, service-role key scope, and object-level access before enabling upload.
- Validate allowed extension, declared MIME type, file signature, size, and filename; use generated opaque paths, never user-provided object paths.
- Add malware scanning or a documented compensating review before staff opens uploads. Quarantine files until scan passes.
- Keep authorization metadata in the database; check record ownership/role on every preview/download/delete, then issue short-lived signed access or stream bytes.
- Do not return permanent public URLs, unrestricted storage paths, service keys, or CV bytes in list responses, logs, or email.
- Define upload count, per-request size, retention, deletion, orphan cleanup, and failure compensation. Verify cleanup errors are observable.
- Test tampered IDs/paths, expired access, cross-client reads, HR-only application access, rejected types, oversized files, malformed documents, and revoked permissions.
- Phase 2 accepts PDF/DOCX, checks the declared MIME, size, and leading signature bytes, generates the object path, and restricts downloads to HR roles after checking the related application under RLS. Files are returned as attachments with `nosniff` and `no-store`.
- No automated malware scanning or retention/deletion process exists. HR must download only to an approved isolated scanning environment and record a manual review outcome before opening; do not describe the CV workflow as malware-scanned.

### Contact, career, and assessment privacy

- Collect only fields needed for the stated workflow and disclose purpose, provider, retention, and contact route at collection time.
- Keep inquiries, applications, interview notes, and assessment reports separate by purpose and permission.
- Define retention and deletion for records, provider email copies, file objects, logs, backups, and exports.
- Avoid sensitive information in email subjects and notifications; do not send CV attachments or broad access links to ordinary notification recipients.
- Use a generated non-enumerable reference number. Public reference lookup, if ever added, must require a separate verification secret.
- Prevent unauthorized exports and constrain bulk-download capabilities; audit access to sensitive records.

### AI assistant privacy and integrity

- Supply only approved public NUVREN content, preferably from a versioned/published source with retrieval metadata.
- Never include inquiry/CRM records, application/CV content, private notes, client/project data, credentials, or unpublished drafts in the public assistant context.
- Treat visitor prompts and retrieved text as untrusted; defend against prompt injection by enforcing data minimization and tool/data-access boundaries, not only system-prompt wording.
- Do not let the model perform privileged actions or make unauthorized commitments. Direct users to a validated inquiry flow for business actions.
- Bound input/output, request duration, concurrency, and provider cost; use shared rate limiting and explicit provider error handling.
- Tell users what provider processes messages, discourage sensitive submissions, define transcript retention (default proposal: none in application storage), and verify provider terms/settings.
- Evaluate unsupported claims, prompt injection, attempts to retrieve confidential data, provider outage, and response quality before release.

### Secrets, dependencies, and deployment

- Keep all credentials in environment/host secret storage. Only explicitly public values may use a `NEXT_PUBLIC_` prefix.
- Rotate credentials if exposed; use separate least-privileged keys/projects for development, preview, and production.
- Never inspect, print, commit, or copy local secret files during routine repository work. `.env.local` is ignored in the inspected repository.
- Pin/review dependency updates through the lockfile and monitor vulnerability advisories; run build/type/lint and tests in CI.
- Require reviewed migrations and backups before schema release. Test restore and account for storage-object restoration separately.
- Configure HTTPS, secure cookies, exact auth callback URLs, response headers, canonical URL, error monitoring, log retention, and alerting.
- Keep staging data synthetic or appropriately anonymized; never copy live CVs or client files into development.

### Web application and accessibility

- Retain current `X-Content-Type-Options`, referrer, framing, and permissions headers; evaluate a Content Security Policy once external script requirements are known.
- Protect forms from abuse; consider CSRF/origin requirements for state-changing endpoints and avoid permissive CORS.
- Escape/render user-generated values as text; sanitize any future rich content with a maintained allowlist sanitizer.
- Make authorization errors and validation failures accessible without revealing whether unrelated private records exist.
- Test mobile layout, keyboard access, visible focus, screen-reader labels, reduced-motion behavior, contrast, loading/error states, and non-JavaScript/server failure behavior.

## Logging and incident response

- Log request/correlation ID, actor ID when authenticated, action, resource ID, outcome, and sanitized provider status.
- Never log passwords, tokens, cookies, service-role keys, complete CV contents, full private message bodies, or unnecessary personal data.
- Preserve append-only audit events for sensitive mutations and define access/retention for those events.
- Assign an operational owner and document credential rotation, account disablement, private-file containment, database restore, provider outage response, and user notification/legal escalation.
- Alert on unusual authentication failures, privilege changes, bulk exports, repeated file denials, rate-limit anomalies, and provider errors without creating a new personal-data store in logs.

## Required security test matrix

| Workflow | Required cases |
| --- | --- |
| Authentication | Valid/invalid credentials, unverified identity, reset lifecycle, callback allowlist, expired/revoked session, suspension |
| Staff authorization | Each role’s allowed and forbidden actions; self-promotion denial; role-change audit |
| Inquiry/CRM | Valid/invalid submissions, abuse limits, duplicate/retry handling, public read denial, private-note isolation |
| Client data isolation | Client A vs. client B, guessed IDs, alternate project IDs, revoked membership, staff assignment boundaries |
| Files | Private bucket, signed-link expiry, path tampering, MIME/signature mismatch, size limits, scan failure, deletion/orphan recovery |
| Careers | CV upload access, HR-only notes, applicant isolation, status transition, retention/deletion |
| AI | Prompt injection, unsupported facts, private-data exfiltration attempts, approved source grounding, cost/rate limits, provider failure |
| Assessment | Input tampering, version mismatch, report isolation, consent and deletion, inquiry handoff authorization |
| Reliability | Database/mail/storage/Redis/OpenAI failure, timeouts, retry idempotency, safe responses and alerts |
| Frontend | Mobile viewports, keyboard, screen reader, reduced motion, contrast, form errors, performance and accessibility |

## Release gates

1. **Before Phase 1:** Approve data provider, roles, staff provisioning, RLS approach, retention, notification handling, and security ownership.
2. **Before private records:** Demonstrate negative authorization/RLS tests and audit behavior; confirm no public APIs expose private fields.
3. **Before file access:** Verify private bucket policies and signed-access authorization in a non-production environment; demonstrate cross-tenant denial.
4. **Before AI release:** Complete public-source review, privacy boundary tests, prompt-injection evaluation, cost controls, and user-facing disclosure.
5. **Before production:** Complete the security test matrix, dependency/config review, backup/restore and incident drills, accessible QA, and explicit founder release approval.
