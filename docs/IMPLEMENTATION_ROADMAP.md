# NUVREN Implementation Roadmap

**Status:** Phase 0 and the Phase 2 scope are approved. Phase 1 foundation is deployed; Phase 1 CRM and Phase 2 migrations remain local and have not been applied to production.  
**Current state:** Portfolio, case studies, Labs, and Careers implementations are complete in the working tree and being validated locally. Initial Super Admin provisioning remains an operator step.

## Delivery rules

- Deliver one module at a time; keep each change small, reviewable, and covered by focused tests.
- Preserve the existing public design system, working routes, and truthful content. Do not fabricate customers, testimonials, results, metrics, or openings.
- Before a phase, state the intended change, affected files/routes and tables, test plan, configuration changes, demonstration, and known limitations.
- Validate all input and authorize every protected action on the server. Add schema migrations and RLS tests before persisting private data.
- Run focused tests plus typecheck, lint, and production build for each completed module; do not claim completion where a test or operational prerequisite is missing.
- Pause at major phase gates for founder approval. Approval to prepare this roadmap is not approval to deploy or to skip a gate.

## Phase 0 — Audit and architecture approval

**Status:** Complete; founder approved Phase 1.

**Deliverables**

- `docs/CODEBASE_AUDIT.md`
- `docs/SYSTEM_ARCHITECTURE.md`
- `docs/DATABASE_SCHEMA.md`
- `docs/IMPLEMENTATION_ROADMAP.md`
- `docs/SECURITY_PLAN.md`

**Work performed:** Inspected existing source, configuration, public assets, working-tree changes, routes, server flows, and deployment guidance. Ran typecheck, lint, and production build. No product code or database changes were made.

**Founder decisions recorded:** Supabase Postgres/Auth/Storage as the proposed provider; controlled manual bootstrap for the initial Super Admin; self-signup creates no application role; provisional inquiry retention of 12 months (subject to legal review); reference format `NUV-YYYY-<random token>`.

**Still open:** Client onboarding/offboarding, staff MFA and operational ownership, application/CV retention and scanning, production host and backups, inquiry retention automation/legal approval, and AI/content approval responsibilities.

**Exit gate:** Passed for the Phase 1 foundation scope. Continue to hold later modules/phases to their approval gates.

## Phase 1 — Database, authentication/authorization, inquiry and admin foundation

**Status:** Foundation module implemented and locally tested; its migration is applied to the linked production project and appears in remote migration history. The initial Super Admin still requires controlled provisioning.

### Module 1 — Platform foundation

**Added files:** `supabase/migrations/20261229090000_platform_foundation.sql`, `lib/authz/roles.ts`, `lib/authz/server.ts`, `lib/supabase/database.types.ts`, and `tests/authz.test.ts`.

**Updated files:** `lib/supabase/server.ts`, `proxy.ts`, `package.json`, `package-lock.json`, `README.md`, and `supabase/config.jsonc`.

**Tables and policies:** `profiles`, `user_roles`, `clients`, `client_memberships`, and `audit_events`; RLS, own-profile/role visibility, active client membership reads, administrator client/membership management, and Super Admin audit-read policy.

**Validation:** Role unit tests (2 passed), PostgreSQL migration reset, and all 17 pgTAP RLS assertions passed locally; TypeScript, lint, and production build passed. The linked production migration history was verified after deployment. A subsequent remote dry-run could not authenticate its temporary database role, so no additional remote database inspection was completed.

**Known limitations:** No staff-role assignment UI or automatic Super Admin bootstrap; the initial Super Admin assignment remains a controlled operator procedure. Full remote policy/configuration verification is still outstanding.

### Modules 2 and 3 — Inquiry/CRM and admin inquiry workflows

**Status:** Implemented and locally validated. The migration is not applied to production. The founder confirmed the proposed lead statuses, existing `CONTACT_TO_EMAIL` setting, durable outbox with manual retry, and draft privacy wording with legal review before launch.

**Added files:** `supabase/migrations/20261229095000_inquiry_crm.sql`, `lib/supabase/admin.ts`, `lib/inquiries/validation.ts`, `lib/inquiries/notifications.ts`, `lib/inquiries/action-state.ts`, `app/admin/layout.tsx`, `app/admin/page.tsx`, `app/admin/inquiries/page.tsx`, `app/admin/inquiries/[id]/page.tsx`, `app/admin/inquiries/actions.ts`, `components/admin/inquiry-forms.tsx`, `tests/inquiries.test.ts`, and `supabase/tests/database/inquiry_crm.test.sql`.

**Updated files:** `app/api/contact/route.ts`, `components/contact-form.tsx`, `components/site-header.tsx`, `components/site-footer.tsx`, `components/chat-support.tsx`, `app/contact/page.tsx`, `app/privacy/page.tsx`, `lib/supabase/database.types.ts`, `.env.example`, `README.md`, and this roadmap/schema documentation.

**Tables and controls:** `inquiries`, `inquiry_notes`, `inquiry_follow_ups`, and `notification_outbox`; server-only durable submission function, non-sequential `NUV-YYYY-<random token>` references, idempotency, RLS-scoped staff access, private notes, role-limited assignment/status actions, follow-up management, safe audit events, and atomic manual email retry.

**Validation:** TypeScript, ESLint, unit tests (5 passed), production build, and local migration reset passed. Local pgTAP tests passed (34 inquiry/CRM assertions plus 17 foundation assertions). No production CRM migration was applied.

**Known limitations:** The initial Super Admin must still be provisioned manually. The production database only has the foundation migration; this CRM migration needs a separate reviewed dry run and explicit release approval. Email retry is manual, and the provisional 12-month inquiry retention is disclosed in draft policy but has no automated purge job. The selected production host and trusted client-IP forwarding configuration must be verified before enabling public production intake. The policy requires legal review before launch.

**Next release gate:** Verify the initial staff identity and production environment settings, review the CRM migration against a backup/restore plan, and obtain explicit approval before applying it to production. Demonstrate enquiry-to-follow-up operation after applying it, then wait for founder approval before Phase 2.

## Phase 2 — Portfolio, case studies, Labs, Careers

**Status:** Implemented locally; local database migration and focused authorization/validation tests are included. No Phase 2 migration has been applied to production.

**Scope delivered**

- Managed portfolio items and case studies with publication approval and permission checks for delivered/client work.
- Managed Labs experiments and prototypes, preserving clear status and avoiding unsupported outcome claims.
- HR-managed job openings, public open-role listings, durable general-interest/job applications, generated references, idempotency, application status history, private notes, and HR-only CV downloads/review status.
- Public content pages continue to use RLS-filtered reads; private application records and files use explicit HR authorization.

**Affected files and database tables**

- Public routes and data: `app/projects/`, `app/case-studies/`, `app/labs/`, `app/careers/page.tsx`, `lib/content/public.ts`, `components/contact-form.tsx`, navigation, and sitemap.
- Admin routes/actions: `app/admin/portfolio/`, `app/admin/labs/`, `app/admin/careers/`, `components/admin/`, and the protected CV download route.
- Validation and persistence: `lib/content/validation.ts`, `lib/careers/`, `lib/submission.ts`, `app/api/careers/route.ts`, Supabase database types, and `supabase/migrations/20261229110000_phase2_content_careers.sql`.
- Tables: `portfolio_items`, `case_studies`, `lab_projects`, `job_openings`, `applications`, `application_events`, and `interview_notes`; CV bytes use the private `applications` Storage bucket. No `stored_files` or revision-history table is included.
- Focused checks: content/career unit tests and `supabase/tests/database/phase2_content_careers.test.sql`.

**Validation and release boundary**

- Local pgTAP covers published-vs-draft visibility, private-bucket privacy, HR access, client/content-role denial, application idempotency, status changes, and interview notes. Unit tests cover content and career input validation.
- Validation completed: 14 unit tests passed; all 75 local pgTAP assertions passed (platform foundation, inquiry/CRM, and Phase 2); TypeScript, ESLint, production build, and `git diff --check` passed. Build output includes the public portfolio/case-study/Labs/Careers routes and protected Careers admin/CV endpoints.
- No production migration command is authorized by this phase request. Production rollout requires backup/release review and separate explicit approval.
- CV uploads have no automated malware scanner or automated retention/deletion process. HR must scan them in an approved isolated environment before opening and record the manual review result.
- Email notification is best-effort after durable application storage; there is no career-notification retry/outbox workflow.

**Gate:** Demonstrate content publishing and the career application lifecycle; pause for founder approval before Phase 3.

## Phase 3 — Client portal and AI assistant

**Status:** Role-aware account routing, portal access requests, and client project workspaces are implemented locally. The project workspace migration and assessment route are included; the migrations require local Docker validation and production rollout approval.

**Portal access requests:** Account holders can request client or staff access from their account page. The new `portal_access_requests` migration stores requests; Super Admins/Administrators can approve client membership or assign an allowed staff role, or reject a request. Requests never grant access until an authorized administrator approves them. The migration is local only and must be applied to the target database before the request controls work there.

**Proposed modules, in order**

1. Client identity invitation and explicit organization membership.
2. Project views, milestones, client-visible updates, approved file sharing, and feedback.
3. Public assistant grounded only in approved, public NUVREN content; bounded disclosure and handoff to contact.

**Likely affected areas**

- New client-facing routes/components and protected APIs/server actions.
- Supabase policies and private Storage access; AI endpoint, approved knowledge ingestion/publishing, privacy disclosure, and evaluation tests.
- New migration(s), provider configuration, operational documentation.

**Proposed tables:** `client_memberships`, `projects`, `project_members`, `project_milestones`, `project_updates`, `project_feedback`, `stored_files`, and approved `knowledge_documents`.

**Acceptance checks**

- Cross-client record and object access denied for every query and download path, including manipulated IDs and revoked membership.
- Staff access is scoped to role/assignment; client permissions cannot reach HR/CRM internals.
- Client-file links expire or are streamed after authorization; no public bucket or permanent public URLs.
- Assistant answers only from approved public sources, refuses unsupported company claims, and reveals no private records.
- Prompt injection, oversized history, provider outage, and rate-limit behavior are tested.

**Gate:** Demonstrate separate client accounts and adversarial privacy tests; wait for approval before Phase 4.

## Phase 4 — Business technology assessment

**Likely affected areas**

- Public assessment route/form, server validation/scoring/report generation, optional consultation inquiry handoff.
- Versioned assessment schema, consent/privacy text, migrations, tests, and reporting documentation.

**Proposed tables:** `assessments`, `assessment_responses`, and optional link to `inquiries`.

**Acceptance checks**

- Responses validated against the published assessment version; scoring computed server-side.
- Report clearly labeled preliminary, avoids presenting a diagnosis or guarantee, and matches submitted answers.
- Optional contact/consultation permission is explicit; public responses disclose only the submitter’s own report.
- Retention, deletion, and unauthorized-report access tests pass.

**Gate:** Approve the assessment content, scoring language, privacy notice, and demo before Phase 5.

## Phase 5 — Security testing, QA, and production deployment

**Work**

- Authorization/RLS matrix, file-access tests, API abuse/error tests, and dependency/config review.
- Mobile viewport and keyboard/screen-reader usability checks; reduced motion, contrast, focus, forms, and error states.
- Performance and SEO checks for the public site and protected product routes.
- Backups/restore rehearsal, migration release procedure, alerting, retention jobs, incident ownership, and production secret review.
- Stage deployment, verify auth callbacks, email deliverability, shared rate limits, private storage, and recovery paths; obtain explicit release approval before production rollout.

**Acceptance checks**

- All critical workflow and privacy boundary tests pass; no unresolved high-severity security findings.
- Build and migration are reproducible; rollback/restore path is documented and exercised.
- No development secrets or test accounts are present in production configuration.
- Public content, legal copy, domain, operators, and contact details are verified.
- Production smoke tests and a rollback owner are identified.

## Cross-phase setup and configuration

The current `.env.example` documents provider names without secret values. Inquiry and career persistence require `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (server-only); private CV upload uses the private `applications` bucket created by the Phase 2 migration. Production public submissions require shared Upstash rate-limit settings; email notifications use `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, and `CONTACT_TO_EMAIL`. Confirm exact provider configuration per environment before release.

## Current known limitations

- The account screen routes active staff and client memberships to their role-aware portal entry pages. The client page can identify active organizations, but project milestones, updates, file sharing, and feedback have not been implemented.
- Staff portal cards expose only the existing tools permitted by assigned roles. Developer-only tools and a staff/client invitation UI are not implemented; initial staff role provisioning remains controlled.
- The Phase 1 CRM migration remains undeployed; the production database does not yet include CRM or Phase 2 tables.
- Career CV malware scanning, retention/deletion, rejected-file cleanup, and notification retry require operational processes or later implementation.
- No real job openings are seeded. Public listings remain empty until HR publishes approved roles.
- AI chat is not grounded through a managed source library; do not treat it as a trusted company knowledge system yet.
- The client portal, grounded AI knowledge system, assessment, retention automation, and production security/QA release remain unimplemented.

## Approval and pause points

1. Approve Phase 0 audit and architecture before Phase 1.
2. Phase 2 was started after explicit founder request; production migration release remains separately gated.
3. Approve Phase 2 content/career behavior before Phase 3.
4. Approve Phase 3 client data boundaries and AI privacy demonstration before Phase 4.
5. Approve assessment content and privacy before Phase 5.
6. Approve release evidence and deployment checklist before production deployment.
