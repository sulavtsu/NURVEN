<<<<<<< HEAD
# NUVREN Corporate Website

A responsive Next.js App Router website for NUVREN. Public copy is intentionally careful not to claim unverified registrations, customers, partnerships, awards, employees, research outcomes, or production projects.

## Requirements

- Node.js 22 or later
- npm

## Local setup

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000). The public site works without optional provider configuration. Contact submissions require server-side Supabase credentials; team email notifications require the configured Resend credentials.

## Configuration

Set these values in `.env.local` or your hosting provider's secret settings:

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production | Confirmed canonical URL for metadata, sitemap, and robots |
| `RESEND_API_KEY` | For email notifications | Server-only Resend API credential |
| `CONTACT_TO_EMAIL` | For email notifications | Recipient for enquiries and career applications |
| `CONTACT_FROM_EMAIL` | For email notifications | Verified sender identity in Resend |
| `UPSTASH_REDIS_REST_URL` | Production | Shared server-side rate limiting |
| `UPSTASH_REDIS_REST_TOKEN` | Production | Shared server-side rate limiting credential |
| `SUPABASE_URL` | For inquiry persistence and CV uploads | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | For inquiry persistence and CV uploads | Server-only service-role key; never expose to the browser |
| `SUPABASE_CV_BUCKET` | Optional | Existing **private** Storage bucket (defaults to `applications`) |

Contact enquiries are persisted before notification email is attempted. If email delivery fails, the inquiry remains available to authorized staff and its notification can be retried from the admin inquiry view. Career applications still use the existing email-only workflow. To enable CV attachments, create a private Supabase Storage bucket, restrict access through server-side service credentials, and configure the variables above. Uploaded files are limited to PDF/DOCX and 4 MB. No public object URL is created.

## Forms and abuse controls

- Contact and career endpoints validate required fields and email format server-side, constrain text, reject overly short messages, and include a honeypot. Contact enquiries use a server-only service role to write through a narrow database function and receive an idempotent public reference.
- A shared Upstash sliding-window limit allows five requests per address per 15-minute window. Production submissions fail closed unless both Upstash variables are configured. Local development uses a process-local fallback.
- Resend delivery is server-side. Contact email failures are tracked in a minimal notification outbox without discarding the saved inquiry. Career email or upload failures return non-success responses.
- CV storage uses only the server-side service role key; keep all `.env*` secrets out of source control.
- The site does not include analytics or advertising trackers.

## Checks

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

For local Supabase schema and RLS checks, start Docker Desktop and run:

```bash
npx supabase start
npx supabase db reset
npm run test:db
npx supabase stop
```

These commands use only the local Supabase stack. For a hosted migration, verify the linked target, preview with `npx supabase db push --dry-run --remote --skip-vault`, review the exact migration list, and obtain explicit release approval before applying it.

## Deployment

Deploy to Vercel by importing the project, setting the environment variables for the target environment, and running the production build. Set `NEXT_PUBLIC_SITE_URL` to the confirmed deployment URL, configure a verified Resend sender identity and recipient, provision Upstash Redis for the shared production limiter, and test contact and career submissions end to end. If CV upload is enabled, verify the bucket is private and test access controls.

The Privacy Policy and Terms are starter copy, not legal advice. Have them reviewed for the operating entity, actual providers, retention practices, and applicable jurisdiction before launch. The domain, legal identity, and contact information must be confirmed by the operator.
=======
# NURVEN
>>>>>>> 237d6ab9c0293fde44a12587038e59b623a47094
