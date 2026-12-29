create extension if not exists pgtap with schema extensions;

begin;

select extensions.plan(24);

insert into auth.users (
  id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
values
  ('60000000-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'hr@example.test', '', now(), '{}', '{}', now(), now()),
  ('60000000-0000-0000-0000-000000000002', 'authenticated', 'authenticated', 'content@example.test', '', now(), '{}', '{}', now(), now()),
  ('60000000-0000-0000-0000-000000000003', 'authenticated', 'authenticated', 'client@example.test', '', now(), '{}', '{}', now(), now());

insert into public.user_roles (user_id, role, assigned_by)
values
  ('60000000-0000-0000-0000-000000000001', 'hr_manager', '60000000-0000-0000-0000-000000000001'),
  ('60000000-0000-0000-0000-000000000002', 'content_manager', '60000000-0000-0000-0000-000000000001');

insert into public.portfolio_items (
  id, slug, title, summary, body, kind, status, publication_approved
)
values
  ('61000000-0000-4000-8000-000000000001', 'published-phase-two', 'Published work', 'Approved public item', 'Public item body', 'concept', 'published', true),
  ('61000000-0000-4000-8000-000000000002', 'draft-phase-two', 'Draft work', 'Private draft item', 'Draft body', 'concept', 'draft', false);

insert into public.lab_projects (
  id, slug, title, summary, body, stage, status, publication_approved
)
values
  ('62000000-0000-4000-8000-000000000001', 'published-lab-phase-two', 'Published lab', 'Approved lab', 'Research body', 'experiment', 'published', true),
  ('62000000-0000-4000-8000-000000000002', 'draft-lab-phase-two', 'Draft lab', 'Private lab', 'Draft research', 'question', 'draft', false);

insert into public.job_openings (
  id, slug, title, employment_type, description, status
)
values
  ('63000000-0000-4000-8000-000000000001', 'open-phase-two', 'Open role', 'full_time', 'An approved role.', 'open'),
  ('63000000-0000-4000-8000-000000000002', 'draft-phase-two', 'Draft role', 'internship', 'A private draft role.', 'draft');

select extensions.ok(
  has_function_privilege('service_role', 'public.submit_career_application(uuid,uuid,text,text,text,text,text)', 'EXECUTE'),
  'Only the server service role is granted career submission RPC access'
);
select extensions.ok(
  not has_function_privilege('anon', 'public.submit_career_application(uuid,uuid,text,text,text,text,text)', 'EXECUTE'),
  'Anonymous clients cannot invoke career persistence directly'
);
select extensions.ok(
  not has_table_privilege('anon', 'public.applications', 'SELECT'),
  'Anonymous clients have no direct application table access'
);
select extensions.is(
  (select count(*)::integer from storage.buckets where id = 'applications' and public = false),
  1,
  'Application file bucket is private'
);

set local role anon;
select extensions.is((select count(*)::integer from public.portfolio_items), 2, 'Public readers see only published portfolio including the illustrative seed');
select extensions.is((select count(*)::integer from public.portfolio_items where slug = 'draft-phase-two'), 0, 'Public readers cannot see draft portfolio content');
select extensions.is((select count(*)::integer from public.lab_projects), 1, 'Public readers see approved Labs content only');
select extensions.is((select count(*)::integer from public.lab_projects where slug = 'draft-lab-phase-two'), 0, 'Public readers cannot see draft Labs content');
select extensions.is((select count(id)::integer from public.job_openings), 1, 'Public readers see open job listings only');
select extensions.is((select count(id)::integer from public.job_openings where slug = 'draft-phase-two'), 0, 'Public readers cannot see draft jobs');
reset role;

set local role service_role;
select * from public.submit_career_application(
  '64000000-0000-4000-8000-000000000001',
  '63000000-0000-4000-8000-000000000001',
  'Test Candidate',
  'candidate@example.test',
  'Software engineering',
  'A sufficiently detailed application message.',
  null
);
select * from public.submit_career_application(
  '64000000-0000-4000-8000-000000000001',
  '63000000-0000-4000-8000-000000000001',
  'Test Candidate',
  'candidate@example.test',
  'Software engineering',
  'A sufficiently detailed application message.',
  null
);
insert into storage.objects (bucket_id, name)
values ('applications', '2030-01-02/65000000-0000-4000-8000-000000000001.pdf');
select set_config(
  'test.application_id',
  (select id::text from public.applications where idempotency_key = '64000000-0000-4000-8000-000000000001'),
  true
);
reset role;

select extensions.is(
  (select count(*)::integer from public.applications where idempotency_key = '64000000-0000-4000-8000-000000000001'),
  1,
  'Career submission retries create only one application'
);

set local role authenticated;
select set_config('request.jwt.claim.sub', '60000000-0000-0000-0000-000000000001', true);
select extensions.is((select count(*)::integer from public.applications), 1, 'HR can read applications');
select extensions.lives_ok(
  $$update public.applications set status = 'reviewing' where id = current_setting('test.application_id')::uuid$$,
  'HR can update the application workflow'
);
select extensions.lives_ok(
  $$insert into public.interview_notes (application_id, author_id, body)
    values (current_setting('test.application_id')::uuid, '60000000-0000-0000-0000-000000000001', 'Private interview note')$$,
  'HR can add a private interview note'
);
select extensions.is((select count(*)::integer from public.interview_notes), 1, 'HR can read private interview notes');
select extensions.is(
  (select count(*)::integer from storage.objects where bucket_id = 'applications'),
  1,
  'HR can read objects in the private application bucket'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '60000000-0000-0000-0000-000000000002', true);
select extensions.is((select count(*)::integer from public.applications), 0, 'Content managers cannot read applications');
select extensions.is((select count(*)::integer from public.job_openings where status = 'draft'), 0, 'Content managers cannot read draft job records');
select extensions.throws_ok(
  $$insert into public.job_openings (slug, title, employment_type, description, status)
    values ('unauthorized-role', 'Unauthorized role', 'full_time', 'A job created by a content manager.', 'open')$$,
  '42501',
  'new row violates row-level security policy for table "job_openings"',
  'Content managers cannot create job openings'
);
select extensions.is(
  (select count(*)::integer from storage.objects where bucket_id = 'applications'),
  0,
  'Content managers cannot read private application files'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '60000000-0000-0000-0000-000000000003', true);
select extensions.is((select count(*)::integer from public.applications), 0, 'Client users cannot read applicant records');
select extensions.is((select count(*)::integer from public.application_events), 0, 'Client users cannot read application activity');
select extensions.throws_ok(
  $$insert into public.interview_notes (application_id, author_id, body)
    values (current_setting('test.application_id')::uuid, '60000000-0000-0000-0000-000000000003', 'Unauthorized note')$$,
  '42501',
  'new row violates row-level security policy for table "interview_notes"',
  'Client users cannot add interview notes'
);
select extensions.is(
  (select count(*)::integer from storage.objects where bucket_id = 'applications'),
  0,
  'Client users cannot read private application files'
);
reset role;

select * from extensions.finish();
rollback;
