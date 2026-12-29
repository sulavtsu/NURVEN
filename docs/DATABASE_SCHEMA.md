# Proposed Database Schema

**Status:** The platform foundation migration has been applied and tested locally, then applied to the linked production Supabase project on 2026-12-29. The inquiry/CRM and Phase 2 migrations have been applied and tested locally but have not been applied to production. Client portal, assessment, and AI knowledge entities remain proposals.  
**Provider:** Supabase Postgres, approved for Phase 1. The schema remains subject to review where specifically marked provisional.

## Design goals

- Version all schema changes as reviewed SQL migrations.
- Use UUID primary keys for application records and reference Supabase Auth users with `auth.users.id`.
- Store timestamps in UTC (`timestamptz`), use `created_at` / `updated_at`, and add indexes for actual query and policy paths.
- Use foreign keys and restrictive deletion behavior for operational history; use explicit retention/deletion procedures for personal data and file objects.
- Enable RLS on every table exposed to Supabase client access. Default to no access until a specific policy is defined and tested.
- Keep personal data, private notes, CV metadata, client file paths, and audit events out of public content APIs.
- Treat not-yet-implemented tables below as a starting model. Exact columns, status transitions, retention, and role semantics require founder approval before migrations are authored.

## Identity and authorization

### `profiles`

One application profile per `auth.users` identity.

- `user_id uuid primary key references auth.users(id)`
- `display_name text null`
- `status text not null` — proposed values: `active`, `suspended`
- `created_at`, `updated_at timestamptz not null`

Do not use client-editable profile metadata as authority for staff roles.

### `user_roles`

Staff roles assigned through a trusted administrative process.

- `user_id uuid references auth.users(id)`
- `role text` — `super_admin`, `administrator`, `project_manager`, `content_manager`, `hr_manager`, `developer`
- `assigned_by uuid references auth.users(id)`
- `assigned_at timestamptz not null`
- Composite primary key: (`user_id`, `role`)

Only a protected server-side workflow may assign or revoke roles. A self-signup must create no row here.

### `clients`

- `id uuid primary key`
- `name text not null`
- `status text not null` — proposed `active`, `inactive`
- `created_at`, `updated_at timestamptz not null`

### `client_memberships`

Explicit identity-to-organization relationship used to establish client data boundaries.

- `client_id uuid references clients(id)`
- `user_id uuid references auth.users(id)`
- `status text not null` — proposed `invited`, `active`, `revoked`
- `invited_by uuid references auth.users(id) null`
- `created_at`, `updated_at timestamptz not null`
- Composite primary key: (`client_id`, `user_id`)

Membership must be validated on each client request and in corresponding RLS policies; never infer membership from email domain.

## Inquiry and CRM

### `inquiries`

- `id uuid primary key`
- `reference_code text unique not null` — generated server-side as `NUV-YYYY-<32 hex chars>`; do not use sequential IDs as public references
- `idempotency_key uuid unique not null` — prevents duplicate records after a retried form request
- `name text not null`, `email text not null`
- `organization text null`, `interest text not null`, `message text not null`
- `status text not null` — `new`, `qualified`, `in_progress`, `won`, `lost`, `spam`
- `assigned_to uuid references auth.users(id) null`
- `source text not null` — server-set source label
- `created_at`, `updated_at timestamptz not null`
- `closed_at timestamptz null`

Anonymous users submit through a server endpoint that calls a service-role-only, narrow database function. The function atomically creates the inquiry and notification outbox record and returns only the generated reference. Anonymous and authenticated clients have no direct table access. Staff access is enforced by RLS; administrators can manage all inquiries and project managers can manage only assigned inquiries.

The approved provisional retention window is 12 months, subject to legal/privacy review before production. When implemented, deletion must account for notification-provider copies, backups, logs, and related attachments.

The approved public reference format is `NUV-YYYY-<random token>`. Generate it server-side with cryptographically secure randomness; never expose a sequential database identifier or provide record lookup based on the reference alone.

### `inquiry_notes`

- `id uuid primary key`
- `inquiry_id uuid references inquiries(id)`
- `author_id uuid references auth.users(id)`
- `body text not null`
- `created_at timestamptz not null`

Private staff-only; never returned to the public site or AI assistant.

### `inquiry_follow_ups`

- `id uuid primary key`
- `inquiry_id uuid references inquiries(id)`
- `owner_id uuid references auth.users(id)`
- `due_at timestamptz not null`
- `status text not null` — proposed `open`, `done`, `cancelled`
- `summary text not null`
- `completed_at timestamptz null`
- `created_at`, `updated_at timestamptz not null`

## Projects and client portal

### `projects`

- `id uuid primary key`
- `client_id uuid references clients(id)`
- `name text not null`, `summary text null`
- `status text not null` — proposed lifecycle to be finalized with delivery workflow
- `manager_id uuid references auth.users(id) null`
- `visibility text not null` — proposed `internal`, `client`
- `created_at`, `updated_at timestamptz not null`

### `project_members`

- `project_id uuid references projects(id)`
- `user_id uuid references auth.users(id)`
- `access_level text not null` — proposed `staff`, `client`
- `created_at timestamptz not null`
- Composite primary key: (`project_id`, `user_id`)

Membership supplements, but does not replace, the project’s client-organization relationship and role checks.

### `project_milestones`

- `id uuid primary key`
- `project_id uuid references projects(id)`
- `title text not null`, `description text null`
- `status text not null`, `due_at timestamptz null`, `completed_at timestamptz null`
- `sort_order integer not null`
- `client_visible boolean not null default false`
- `created_at`, `updated_at timestamptz not null`

### `project_updates`

- `id uuid primary key`
- `project_id uuid references projects(id)`
- `author_id uuid references auth.users(id)`
- `body text not null`
- `client_visible boolean not null default false`
- `created_at timestamptz not null`

### `project_feedback`

- `id uuid primary key`
- `project_id uuid references projects(id)`
- `author_id uuid references auth.users(id)`
- `body text not null`
- `status text not null` — proposed `open`, `reviewed`, `resolved`
- `created_at`, `updated_at timestamptz not null`

Clients may create feedback only for a project they are authorized to access and may read only their own organization’s permitted project feedback.

## Private files and careers

### `stored_files` (proposed; not implemented)

Metadata for objects held in private storage; file bytes stay out of Postgres.

- `id uuid primary key`
- `bucket text not null`, `object_path text not null`
- `owner_user_id uuid references auth.users(id) null`
- `client_id uuid references clients(id) null`
- `project_id uuid references projects(id) null`
- `application_id uuid null` — FK added after `applications` is created
- `category text not null`
- `original_name text not null`, `media_type text not null`, `size_bytes bigint not null`
- `scan_status text not null` — proposed `pending`, `clean`, `rejected`, `failed`
- `created_by uuid references auth.users(id) null`
- `created_at timestamptz not null`, `deleted_at timestamptz null`

Keep object paths opaque. File download authorization must check the linked inquiry/application/project/client and role before returning a short-lived URL or streaming bytes. A metadata row alone must never expose a public object.

### `job_openings` (Phase 2 migration; local only)

- `id uuid primary key`
- `slug text unique not null`, `title text not null`, `department text null`, `location text null`
- `employment_type text not null` — `full_time`, `part_time`, `contract`, `internship`
- `description text not null`, `status text not null` — `draft`, `open`, `closed`
- `published_at timestamptz null`, `closes_at timestamptz null`, `created_at`, `updated_at timestamptz not null`

HR Managers, Administrators, and Super Admins can manage openings. Anonymous users can read open records whose closing date has not passed. There are no seeded real openings.

### `applications` (Phase 2 migration; local only)

- `id uuid primary key`
- `reference_code text unique not null`, `idempotency_key uuid unique not null`
- `opening_id uuid references job_openings(id) null` — null supports unsolicited interest
- `name text not null`, `email text not null`, `area_of_interest text not null`, `message text not null`
- `cv_path text null` — generated opaque path in the private `applications` bucket; never returned to public callers
- `cv_scan_status text not null` — `not_provided`, `pending`, `clean`, `rejected`
- `status text not null` — `received`, `reviewing`, `interview`, `offer`, `rejected`, `withdrawn`
- `created_at`, `updated_at timestamptz not null`

Only a server-side service-role RPC can create an application; HR roles can read and update allowed workflow columns. CV objects are limited to PDF/DOCX and 4 MiB. No automated malware scanner or retention process is implemented.

### `application_events`

- `id uuid primary key`
- `application_id uuid references applications(id)`
- `actor_id uuid references auth.users(id) null`
- `event_type text not null` — `submitted`, `status_changed`, `cv_reviewed`, `note_added`
- `from_value text null`, `to_value text null`
- `created_at timestamptz not null`

Database triggers create submission, status-change, and CV-review events; note additions are recorded without copying private note content.

### `interview_notes`

- `id uuid primary key`
- `application_id uuid references applications(id)`
- `author_id uuid references auth.users(id)`
- `body text not null`
- `created_at timestamptz not null`

HR-only. Do not expose interview notes to applicants or client users.

The `applications` Storage bucket is private and has a local RLS policy allowing HR roles to retrieve objects. The application CV route authenticates and role-checks HR, verifies the application row through session RLS, and returns the file as an attachment with `no-store` and `nosniff` headers. A manual isolated scan is required before opening; retention, automated scanning, rejected-object deletion, and orphan cleanup remain open.

## Public content, Labs, and AI source material

Proposed entities:

- `portfolio_items`: approved public project/concept items, including an explicit status such as concept, prototype, or delivered and permission/provenance metadata.
- `case_studies`: approved narrative and metrics linked to a portfolio item; publication requires documented permission and verifiable claims.
- `lab_projects`: Labs-specific experiments, publication status, contributors, and non-confidential public summaries.
- `insights`: public articles and publication metadata.
- `content_revisions`: draft/review/publish history and actor attribution for managed content.
- `knowledge_documents`: approved public-source text or references, version, publisher, and active/review status for AI retrieval.

For small initial content volume, these may share a typed content model if the founder approves it; keep access controls and publication state explicit. The public AI retrieval layer must query only approved public knowledge records, never CRM, applications, private notes, client records, or unpublished drafts.

## Business assessment

### `assessments`

- `id uuid primary key`
- `version text not null`
- `status text not null` — proposed `draft`, `published`, `retired`
- `definition jsonb not null` — versioned question and scoring definition
- `published_at timestamptz null`
- `created_by uuid references auth.users(id)`, `created_at`, `updated_at timestamptz not null`

### `assessment_responses`

- `id uuid primary key`
- `reference_code text unique not null`
- `assessment_id uuid references assessments(id)`
- `answers jsonb not null` — schema-validated against the selected published version
- `preliminary_report jsonb not null` — computed server-side, explicitly non-binding
- `contact_name text null`, `contact_email text null`, `organization text null`
- `consent_at timestamptz null`
- `created_at timestamptz not null`

If a respondent requests consultation, create a linked inquiry through the same validated inquiry workflow rather than giving the assessment endpoint broad CRM permissions.

## Administration and audit

### `audit_events`

- `id uuid primary key`
- `actor_id uuid references auth.users(id) null`
- `action text not null`
- `entity_type text not null`, `entity_id uuid null`
- `request_id text null`
- `changes jsonb null` — allowlisted metadata/diffs only; never credentials or file contents
- `created_at timestamptz not null`

Append-only to ordinary application roles; define access and retention carefully. Avoid duplicating sensitive data in event payloads.

### `app_settings`

- `key text primary key`
- `value jsonb not null`
- `updated_by uuid references auth.users(id)`
- `updated_at timestamptz not null`

Restrict all reads/writes to explicitly permitted administrators; keep secrets in the host’s secret manager, not this table.

### `notification_outbox`

- `id uuid primary key`
- `inquiry_id uuid unique references inquiries(id)`, `event_type text not null`
- `status text not null` — `pending`, `sending`, `sent`, `failed`
- `attempt_count integer not null default 0`, `last_attempt_at timestamptz null`
- `sent_at timestamptz null`, `last_error_code text null`
- `created_at`, `updated_at timestamptz not null`

The outbox stores delivery state only, not contact fields or message bodies. An atomic claim prevents concurrent duplicate delivery; a `sending` claim becomes retryable after ten minutes if completion could not be recorded. Automatic background retries are not configured; authorized administrators can manually retry failed/pending/stale notification attempts.

## Relationships (overview)

```text
auth.users ── profiles
     ├─────── user_roles
     ├─────── client_memberships ── clients ── projects
     └─────── project_members ────────────────┘

inquiries ── inquiry_notes
     └────── inquiry_follow_ups

clients ── projects ── milestones / updates / feedback / stored_files
job_openings ── applications ── application_events / interview_notes / stored_files
portfolio_items ── case_studies
assessments ── assessment_responses ── optional linked inquiry
all protected mutations ── audit_events
```

## Index, retention, and policy requirements

- Index status/date/assignee columns used by admin queues; foreign keys and memberships used by RLS; unique public slugs and reference codes.
- Avoid public indexes/queries over applicant contact data, internal notes, or private status.
- Prefer deletion/anonymization policies with documented retention periods for enquiries, applications, CV objects, assessments, and logs.
- Define object deletion alongside metadata deletion and verify orphan cleanup.
- Test RLS for anonymous, each staff role, client A, client B, revoked membership, and suspended user. Include negative cross-tenant cases.
- Add migration-level tests or repeatable policy tests before launch.

## Migration order proposal

1. Profiles, role assignments, client organizations/memberships, audit foundation, shared RLS helpers.
2. Inquiries, notes, assignments, follow-ups, notification outbox.
3. Jobs, applications, interview notes, and private CV metadata/storage policy.
4. Projects, project memberships, milestones, updates, feedback, and client files.
5. Content/portfolio/case studies/Labs/Insights and AI-approved knowledge records.
6. Assessment definitions/responses and consultation linkage.

Do not apply this sequence until the architecture and field-level privacy requirements are approved.

## Initial migration operations

The approved foundation is in `supabase/migrations/20261229090000_platform_foundation.sql`; it creates the five foundation tables described above and their initial RLS policies. It was applied to a local Supabase Postgres instance and the RLS tests passed, then applied to the linked production project after explicit release approval. The remote migration history was verified.

The inquiry/CRM module is in `supabase/migrations/20261229095000_inquiry_crm.sql`. It has passed local migration and pgTAP RLS tests, but is not yet applied to production. It adds `inquiries`, `inquiry_notes`, `inquiry_follow_ups`, and `notification_outbox`, plus restricted creation/delivery functions and staff policies. Review the migration and production target, verify backups, preview with `npx supabase db push --dry-run --remote --skip-vault`, and obtain separate explicit approval before applying it.

Repeat local validation with `npx supabase start`, `npx supabase db reset`, and `npm run test:db`. Stop the local stack with `npx supabase stop` when finished. Review the migration and target project before linking. Apply to a linked remote project only after environment/backup checks and explicit release approval. Never use a production SQL editor as a substitute for repeatable migration history.

The first Super Admin is provisioned manually: create/invite and verify the intended identity in the trusted Supabase Auth administration flow, then have an authorized operator insert the matching `auth.users.id` into `public.user_roles` with role `super_admin` and an attributed `assigned_by` where available. Do not place an email, user UUID, or secret in a committed seed file. Public signup creates a profile only and cannot assign a staff role.

The Supabase CLI is linked to the hosted production project. Use `--remote` explicitly for hosted operations and verify the target before any change. Never send an access token or database password through chat or commit it to the repository.
