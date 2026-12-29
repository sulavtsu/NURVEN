# NUVREN System Architecture

**Status:** Phase 0 is complete; Phase 1 foundation is deployed. The Phase 1 CRM and Phase 2 content/career migrations are locally implemented and validated but not deployed. Phase 2 public/admin code is implemented; later modules remain proposed.  
**Baseline:** See [CODEBASE_AUDIT.md](./CODEBASE_AUDIT.md).

## Current architecture

```text
Browser
  └─ Next.js App Router (React / TypeScript / Tailwind)
       ├─ Static corporate pages and client-side forms
       ├─ Route handlers: contact, careers, chat
       ├─ Server actions / proxy: Supabase Auth (working-tree additions)
       └─ Server integrations
            ├─ Resend: email notifications
            ├─ Upstash Redis: shared rate limits (in-memory in development)
            ├─ Supabase Postgres: CRM (pending production migration), content, jobs, applications, and HR notes
            ├─ Supabase Storage: private career CV objects (Phase 2 migration pending production)
            └─ OpenAI: public chat generation (working-tree additions)

The foundation migration is applied to the linked production project. Inquiry/CRM and Phase 2 content/career migrations are locally tested but not deployed. Portfolio, case-study, Labs, and career pages/admin workflows are present in the working tree. Careers use a service-role-only durable submission function and a private Storage bucket; uploaded CVs still require manual scanning and have no automated retention job. No CI deployment configuration was found.
```

The README documents Vercel as the intended host. Actual production configuration and live service policies were not inspected.

## Proposed architecture principles

1. **Extend, do not replace, the existing website.** Keep the Next.js App Router, TypeScript, Tailwind design system, public routes, typography, and content conventions. Add product areas as cohesive route groups and reusable components.
2. **Keep trusted operations on the server.** Route handlers and server actions validate inputs, authenticate, authorize, and use server-only providers. Client-side visibility is never an authorization boundary.
3. **Use Supabase as the approved managed data foundation.** Supabase Postgres with versioned SQL migrations extends the current Supabase Auth/Storage integration. Enable Row Level Security (RLS) on every table reachable through client credentials; default to deny.
4. **Minimize privileged access.** Prefer user-scoped Supabase access with RLS. Keep service-role use server-only, narrowly scoped, logged, and limited to operations that cannot safely use user-scoped access. Never expose a service key to a browser or public API response.
5. **Separate public content, operational records, and private files.** Public pages read published records only; staff workflows operate on leads, applications, and projects; client sessions see only linked client/project records and explicitly approved files.
6. **Use approved source material for AI.** Keep the public assistant isolated from operational data. Ground answers in published/approved company content, cite or link public sources when feasible, and respond with an explicit handoff when no approved answer exists.
7. **Preserve provenance and auditability.** Track actor, action, entity, and timestamp for sensitive administrative changes. Avoid logging credentials, full CV contents, private notes, or unnecessary personal data.

## Proposed logical request flow

```text
Public visitor ──> Next.js public routes ──> published content
       ├─────────> inquiry/career/assessment endpoints
       │                ├─ server validation + abuse controls
       │                ├─ Supabase Postgres: durable records
       │                └─ notification/outbox ──> Resend
       └─────────> public AI endpoint ──> approved public knowledge only

Staff ──> authenticated Next.js admin routes/actions
       └─ server session + role check + record-level permission
              └─ Supabase Postgres/RLS + audit events

Client ──> authenticated client portal
       └─ server session + active client membership + project/file check
              ├─ own project, milestone, update, and feedback records
              └─ private Supabase Storage objects via short-lived access
```

## Application boundaries

| Boundary | Responsibility |
| --- | --- |
| Public site | Existing company pages plus future Insights, portfolio/case studies, Labs, Careers, Contact, and Assessment pages. Only approved/published content is anonymous-readable. |
| Public write endpoints | Contact, applications, and assessment intake. Validate shape and size server-side; apply abuse controls; persist through narrowly scoped server logic; return only a reference/status safe for the submitter. |
| Authentication | Supabase Auth for identity/session lifecycle. Public signup may create an unprivileged identity only; it must not grant a product role. |
| Authorization | A shared server-side policy layer checks role and record relationship on every protected action. RLS independently enforces row boundaries. `proxy.ts` may improve navigation but cannot be the only control. |
| Admin | Staff-only application routes with permission-checked operations and audit trail. Keep administrative APIs private; never return unrelated leads, application notes, or file paths. |
| Client portal | Client users link to a client organization through an explicit membership record. Every query and file operation verifies that membership and project relationship. |
| File storage | Private buckets and opaque object paths. Store metadata/ownership in Postgres; use short-lived authorized links or authenticated streaming. No public object URLs for CVs or client files. |
| AI assistant | Separate public endpoint with approved public content only, request limits, short retention/no application-side transcript by default, and clear provider disclosure. |
| Notifications | Provider calls happen server-side. Contact uses an idempotent transactional outbox; authorized administrators can manually retry failed or stale attempts. Career notifications are best-effort after durable application persistence and do not yet have a retry queue. |

## Role and permission proposal

Role names are required by the product brief. The matrix below is an initial least-privilege proposal; founder approval is needed for final scope and assignment rules.

| Role | Proposed scope |
| --- | --- |
| Super Admin | All administrative operations, role provisioning, settings, and audit-log access |
| Administrator | Operational records and settings; cannot grant Super Admin or change privileged role assignments |
| Project Manager | Assigned projects, linked clients, milestones, updates, approved file sharing, and relevant inquiry follow-up |
| Content Manager | Draft/review/publish public content, portfolio, case studies, Insights, and Labs content |
| HR Manager | Job openings, applications, CV access, interview notes, and application status |
| Developer | Explicitly assigned technical project records and approved project files; no default HR or broad lead access |
| Client | Own organization’s explicitly linked projects, milestones, published updates, approved files, and feedback only |

Permission checks should be resource- and action-specific, not only role-name checks. Sensitive notes and uploaded files need narrower permissions than general project visibility. Define break-glass and account suspension procedures before production use.

## Proposed domain modules

1. **Core platform:** users/profiles, staff role assignments, client memberships, migrations, audit events, shared validation and permission helpers.
2. **Inquiry/CRM:** inquiry intake, reference generation, status, assignment, private notes, follow-ups, email notification/outbox.
3. **Administration:** protected workspace shell and permission-aware views over the above domains; not a separate client-side trust domain.
4. **Public content:** published portfolio items, case studies, Labs work, Insights, careers listings, and company knowledge approved for AI use.
5. **Careers:** opening records, applicant records, private CV metadata/storage, status history, and HR-only interview notes.
6. **Client delivery:** client memberships, projects, milestones, updates, feedback, and private approved files.
7. **AI assistant:** public retrieval limited to approved content; privacy and response-quality evaluation.
8. **Business assessment:** versioned questions/scoring, assessment response/report, and optional linked consultation inquiry.

## Deployment and configuration proposal

- Continue with a managed Next.js host consistent with the README’s Vercel guidance, subject to the founder’s deployment decision.
- Provision separate development, preview/staging, and production provider resources and secrets.
- Use environment variables/host secret storage; keep `NEXT_PUBLIC_*` to values explicitly safe for browser exposure. Never expose Resend, OpenAI, Upstash tokens, or Supabase service-role credentials.
- Apply SQL migrations as a reviewed release step; do not rely on manual dashboard-only schema changes.
- Add CI for typecheck, lint, focused tests, migration checks, and production build before enabling protected workflows.
- Set canonical URL, email sender/recipient, rate-limiter, auth callback allowlist, private storage policies, backups, logs, retention, and alerting per environment.

## Decisions and operational prerequisites

- Supabase Postgres, staff role names, inquiry status set, reference format, notification recipient setting, manual retry behavior, and draft privacy language were approved for Phase 1.
- The initial Super Admin identity still requires controlled provisioning; role-assignment UI, staff deactivation, and MFA requirements are not implemented.
- Phase 2 content, job, application, and CV policies are only validated against local Supabase; the migrations are not deployed to production.
- CV uploads have no automated malware scanner, retention/deletion automation, or orphan cleanup job. HR must use an approved isolated scanning process before opening a file.
- Define how a client organization and client users are created, verified, linked, and offboarded.
- Review the provisional 12-month inquiry retention, legal entity/jurisdiction, and privacy-policy owner before public launch; no automated retention job exists yet.
- Confirm private storage provider, file retention/scanning requirements, and allowed client-shared file types/size.
- Confirm public content approval and AI knowledge ownership, attribution/citation behavior, and whether any conversation retention is permitted.
- Approve the scope of client feedback and assessment data, report retention, and consultation handoff.
- Confirm production host, deployment environments, backup/restore expectations, and operational owners.

## Approval gate

The founder approved the architecture and later requested Phase 2 implementation. The foundation migration is applied to production; the CRM and Phase 2 migrations passed local validation but are not deployed. Open operational decisions remain release blockers where noted; Phase 3 and subsequent phases still require their own approval gates.
