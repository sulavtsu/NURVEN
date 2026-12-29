# NUVREN Codebase Audit

**Audit date:** 2026-12-29  
**Scope:** Repository source, project configuration, public assets, and the visible working tree. This is a static code audit; external provider accounts, production deployment settings, and live database/storage policies were not inspected.

## Executive summary

NUVREN is currently a small, server-rendered corporate website built with Next.js App Router, React, TypeScript, and Tailwind CSS. Its public pages and dark visual identity are established. Contact and career submissions are validated and delivered by email; optional career-file uploads use Supabase Storage. Uncommitted work in the inspected working tree adds Supabase Auth screens, a basic account page, a chat endpoint, and an AI chat widget.

There is no application database schema, migration history, CRM, admin dashboard, client-specific authorization, published job-management workflow, case-study CMS, Labs CMS, assessment flow, or automated test suite. An authenticated account currently has no business role or associated company data. The existing site is a foundation, not the requested operations platform.

The recommended direction is to extend the existing Next.js application and current Supabase integrations, preserving the existing brand and working public routes. Do not start a framework rewrite. Confirm the proposed data model, role provisioning, client onboarding, privacy/retention rules, and production providers before Phase 1 implementation.

## Existing stack and operational setup

| Area | Observed state |
| --- | --- |
| Frontend and server | Next.js 16 App Router, React 19, TypeScript in strict mode |
| Styling and assets | Tailwind CSS 4, global CSS, locally bundled Inter / Space Grotesk / JetBrains Mono fonts, NUVREN logo and favicon, six capability SVGs |
| Authentication | Supabase Auth via `@supabase/ssr` and `@supabase/supabase-js` in the working tree; email/password, email verification, password reset, and optional Google OAuth flows |
| Database | No application database client, schema, SQL migrations, or database-backed business records found |
| File storage | Optional CV upload via a server-side Supabase service-role credential to a configured Storage bucket; bucket privacy is an operator prerequisite, not verified here |
| Notifications | Server-side Resend HTTP API for enquiry and career email notifications |
| Rate limiting | Upstash Redis sliding-window limits in configured environments; in-memory development fallback |
| AI | Working-tree additions use the AI SDK/OpenAI integration at `/api/chat`; company guidance is a static system prompt |
| Deployment | README describes Vercel deployment. No deployment manifest or CI workflow was found in the repository inventory |
| Testing | `typecheck`, `lint`, and `build` scripts exist. No test script or automated application test files were found |

Configuration names and setup guidance are in `.env.example` and `README.md`. `.env.local` exists locally and is ignored by Git; its contents were deliberately not read. No secret values are included in this audit.

## Routes and current behavior

| Route | Current behavior |
| --- | --- |
| `/` | Corporate homepage, capabilities, divisions, sectors, illustrative concept, careers and contact calls to action |
| `/about`, `/services`, `/solutions`, `/divisions` | Static company, service, sector, and practice descriptions |
| `/projects`, `/research` | Clearly labeled concept work and exploratory themes; no verified client case studies or published research records |
| `/careers` | General interest form; no vacancy listings or application management |
| `/contact` | Enquiry form; POST to `/api/contact`, validate, apply rate limit, and send a Resend email |
| `/api/careers` | Validate candidate details; optionally validate and upload a PDF/DOCX CV; send a Resend email; attempt to delete the upload if notification fails |
| `/login`, `/signup`, `/forgot-password`, `/auth/callback` | Supabase Auth flows visible in uncommitted working-tree additions |
| `/account`, `/account/reset-password` | Authenticated account and password-reset pages; no client or staff workspace |
| `/api/chat` | Validates bounded conversation input, rate-limits, calls OpenAI using static company guidance, and returns generated text |
| `/privacy`, `/terms` | Starter policy and terms that explicitly require operator and legal review |
| `/robots.txt`, `/sitemap.xml` | Static metadata routes; current sitemap covers the existing public routes |

The global header/footer, reusable hero/feature/CTA components, page metadata, loading/error/not-found states, skip link, and focus-visible styling support the existing public experience. Responsive layouts are encoded with mobile-first Tailwind breakpoints and a mobile navigation menu. Reduced-motion preferences are respected in global CSS and the reveal component.

## Existing functionality and gaps

### Present or partially present

- Branded, responsive public marketing pages with locally hosted visual assets.
- Contact and career form input validation, text length limits, a honeypot, rate limiting, and explicit non-success responses on provider failures.
- Optional CV storage with PDF/DOCX declared-type and basic signature checks, a 4 MB limit, and no public URL creation in the upload implementation.
- Supabase account lifecycle screens and an account-only route guard in the working tree.
- AI chat endpoint input bounds and rate limiting in the working tree.
- Security response headers, server-only integration credentials, privacy/terms starter content, and environment variable examples.

### Not implemented

- Inquiry persistence, reference numbers, lead status, assignment, private notes, reminders, or follow-up history.
- Staff identities/roles and any role-based server authorization.
- Admin dashboard or management interfaces.
- Client profiles, project access, milestones, updates, approved file exchange, or client feedback.
- Job posting and application lifecycle records, interview notes, or administrative career operations.
- Database-backed portfolio, case-study, Labs, Insights, settings, or content publishing.
- Technology assessment questionnaire, scoring, report, or consultation conversion.
- AI grounding in a maintained, approved company knowledge source; AI evaluation/privacy tests.
- Database migrations, business-record audit logs, retention automation, or critical-workflow tests.

## Security and technical-debt findings

These are static-review observations, not proof of exploitability. Resolve or validate the relevant controls before the associated module is released.

1. **High — No role authorization or client-data boundary exists yet.** The current guard protects `/account` from unauthenticated access; it does not define staff roles or authorize business records. Do not treat login or route middleware as permission enforcement. Every future server action, route handler, query, and file access must authorize the requested record and role server-side.
2. **High — No durable business-record store or migration baseline exists.** Email-only submissions are not a CRM and cannot safely support lead workflows, client isolation, auditability, or retention operations. Establish versioned migrations and default-deny database policies before storing the new records.
3. **High — CV privacy depends on deployment configuration.** Uploads use a privileged service credential, so a public/misconfigured bucket would defeat the intended privacy model. Confirm private bucket policy, storage access design, retention/deletion, and service-role isolation; no live storage policy was verified. File signature checks cover only leading bytes and there is no malware scanning.
4. **Medium — Rate-limit identity trusts forwarded headers.** `requestKey` chooses the first `x-forwarded-for` value (or `x-real-ip`). Confirm the production ingress overwrites/trusts these headers; otherwise callers may influence the limiter key. Production correctly fails closed if Upstash is missing or unavailable.
5. **Medium — Contact/career submission is notification-only.** Successful email delivery is the only durable outcome; there is no reference number or workflow record. Email delivery and a future database insert need an explicit transaction/retry/outbox policy to avoid lost or duplicated enquiries.
6. **Medium — Public signup is available in the working tree.** Sign-up does not assign application roles, which is essential: a self-created account must never acquire staff or client privileges. Define controlled staff/client provisioning and account suspension before protected product modules.
7. **Medium — AI grounding is prompt-only.** The endpoint receives client-supplied conversation history and static instructions, without retrieval from a curated approved content source. It has no private-data context today, but its responses are not guaranteed to be grounded. Do not connect private CRM/client context to the public assistant; add source-bound answers, privacy tests, and approved content publishing first.
8. **Medium — The chat client presents a stream but the server awaits `generateText`.** The response is returned after generation, so token streaming is not currently established. This is a behavior/performance gap, not an authorization control.
9. **Low — Repository documentation contains literal conflict markers.** `README.md` includes `<<<<<<<`, `=======`, and `>>>>>>>` lines. They are present in the baseline (the README is unchanged in the worktree); reconcile the source-of-truth documentation before relying on it as clean setup guidance.
10. **Medium — Baseline Node.js documentation was stale for the working-tree dependencies.** The audited README said Node 20.9+, while added AI SDK packages in the lockfile declare Node 22 or later. The Phase 1 follow-up corrected the README minimum to Node 22; confirm production uses a supported runtime.
11. **Low — Policy and release assurance are incomplete.** Privacy/terms text is explicitly starter material, and no automated tests or CI pipeline existed in the audited snapshot. Confirm real provider, legal entity, jurisdiction, retention periods, and accessible contact details before launch.

## Working-tree and preservation notes

At audit time the worktree was already substantially modified: `.env.example`, package manifests, public pages/styles/components, and `lib/content.ts` / `lib/submission.ts` had tracked edits; authentication, account, AI chat, proxy, Supabase helpers, and public images were untracked additions. These changes were treated as existing work and preserved. The audit added only the requested documentation.

After the founder approved the Phase 0 documents and Phase 1 foundation, the platform foundation migration was applied to the linked production project and its remote migration history was verified. The inquiry/CRM migration, role-gated admin inquiry workflows, and focused application/database tests were subsequently added and validated locally; the CRM migration has not been applied to production. These follow-ups are not part of the original baseline findings above; their current status is recorded in `IMPLEMENTATION_ROADMAP.md`.

## Validation performed

| Check | Result |
| --- | --- |
| `npm run typecheck` | Passed |
| `npm run lint` | Passed |
| `npm run build` | Passed; Next.js generated the current public, auth, and API route set |
| Automated tests | Not available; no test script or test files found |
| Live-provider, storage-policy, authorization-boundary, mobile-device, accessibility, and performance tests | Not performed; require configured services, implemented features, or browser/device validation |

## Audit decision

**Phase 0 documents are ready for founder review. No application code, database, authentication policy, or deployment architecture has been changed by this audit.** Treat the architecture, schema, and roadmap in the companion documents as proposals pending approval. Start Phase 1 only after approval and resolution of the decisions identified there.
