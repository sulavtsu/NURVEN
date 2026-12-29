create extension if not exists pgtap with schema extensions;

begin;

select extensions.plan(34);

insert into auth.users (
  id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
values
  ('30000000-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'admin@example.test', '', now(), '{}', '{}', now(), now()),
  ('30000000-0000-0000-0000-000000000002', 'authenticated', 'authenticated', 'pm@example.test', '', now(), '{}', '{}', now(), now()),
  ('30000000-0000-0000-0000-000000000003', 'authenticated', 'authenticated', 'superadmin@example.test', '', now(), '{}', '{}', now(), now()),
  ('30000000-0000-0000-0000-000000000004', 'authenticated', 'authenticated', 'client@example.test', '', now(), '{}', '{}', now(), now());

update public.profiles
set display_name = case user_id
  when '30000000-0000-0000-0000-000000000001' then 'Admin User'
  when '30000000-0000-0000-0000-000000000002' then 'Project Manager'
  when '30000000-0000-0000-0000-000000000003' then 'Super Admin'
  else null
end
where user_id in (
  '30000000-0000-0000-0000-000000000001',
  '30000000-0000-0000-0000-000000000002',
  '30000000-0000-0000-0000-000000000003'
);

insert into public.user_roles (user_id, role, assigned_by)
values
  ('30000000-0000-0000-0000-000000000001', 'administrator', '30000000-0000-0000-0000-000000000003'),
  ('30000000-0000-0000-0000-000000000002', 'project_manager', '30000000-0000-0000-0000-000000000003'),
  ('30000000-0000-0000-0000-000000000003', 'super_admin', '30000000-0000-0000-0000-000000000003');

insert into public.inquiries (
  id, reference_code, idempotency_key, name, email, interest, message, assigned_to
)
values
  ('40000000-0000-4000-8000-000000000001', 'NUV-2026-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    '50000000-0000-4000-8000-000000000001', 'Assigned Person', 'assigned@example.test',
    'Software and platforms', 'A sufficiently detailed test enquiry.', '30000000-0000-0000-0000-000000000002'),
  ('40000000-0000-4000-8000-000000000002', 'NUV-2026-bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
    '50000000-0000-4000-8000-000000000002', 'Unassigned Person', 'unassigned@example.test',
    'Other', 'Another sufficiently detailed test enquiry.', null);

insert into public.inquiry_notes (inquiry_id, author_id, body)
values
  ('40000000-0000-4000-8000-000000000001', '30000000-0000-0000-0000-000000000001', 'Private assigned note'),
  ('40000000-0000-4000-8000-000000000002', '30000000-0000-0000-0000-000000000001', 'Private unassigned note');

insert into public.notification_outbox (inquiry_id)
values
  ('40000000-0000-4000-8000-000000000001'),
  ('40000000-0000-4000-8000-000000000002');

select extensions.ok(
  not has_function_privilege('anon', 'public.submit_website_inquiry(uuid,text,text,text,text,text)', 'EXECUTE'),
  'Anonymous callers cannot invoke the privileged inquiry creation function'
);
select extensions.ok(
  has_function_privilege('service_role', 'public.submit_website_inquiry(uuid,text,text,text,text,text)', 'EXECUTE'),
  'The server service role can invoke inquiry creation'
);

set local role service_role;
select * from public.submit_website_inquiry(
  '50000000-0000-4000-8000-000000000003',
  'Retry Safe',
  'retry@example.test',
  null,
  'Other',
  'A sufficiently detailed retry test enquiry.'
);
select * from public.submit_website_inquiry(
  '50000000-0000-4000-8000-000000000003',
  'Retry Safe',
  'retry@example.test',
  null,
  'Other',
  'A sufficiently detailed retry test enquiry.'
);
reset role;

select extensions.is(
  (select count(*)::integer from public.inquiries where idempotency_key = '50000000-0000-4000-8000-000000000003'),
  1,
  'Idempotent submission creates only one inquiry'
);
select extensions.is(
  (select count(*)::integer from public.notification_outbox o join public.inquiries i on i.id = o.inquiry_id
    where i.idempotency_key = '50000000-0000-4000-8000-000000000003'),
  1,
  'Inquiry and notification outbox are created exactly once'
);
select extensions.ok(
  (select reference_code ~ '^NUV-[0-9]{4}-[0-9a-f]{32}$' from public.inquiries
    where idempotency_key = '50000000-0000-4000-8000-000000000003'),
  'Public reference has the approved non-sequential format'
);
select extensions.ok(
  not has_function_privilege('authenticated', 'public.claim_inquiry_notification(uuid)', 'EXECUTE'),
  'Signed-in users cannot claim notification attempts directly'
);
select extensions.ok(
  not has_table_privilege('anon', 'public.inquiries', 'SELECT')
  and not has_table_privilege('anon', 'public.inquiries', 'INSERT'),
  'Anonymous users have no direct table access to inquiries'
);

set local role authenticated;
select set_config('request.jwt.claim.sub', '30000000-0000-0000-0000-000000000002', true);
select extensions.is((select count(*)::integer from public.inquiries), 1, 'Project manager reads only assigned inquiries');
select extensions.is((select count(*)::integer from public.inquiry_notes), 1, 'Project manager reads notes for assigned inquiries');
select extensions.is((select count(*)::integer from public.list_assignable_staff()), 0, 'Project manager cannot enumerate other staff accounts');
select extensions.is(
  (select count(*)::integer from public.inquiry_notes where inquiry_id = '40000000-0000-4000-8000-000000000002'),
  0,
  'Project manager cannot read notes for an unassigned inquiry'
);
select extensions.lives_ok(
  $$update public.inquiries set status = 'qualified' where id = '40000000-0000-4000-8000-000000000001'$$,
  'Project manager can update an assigned inquiry'
);
select extensions.throws_ok(
  $$update public.inquiries set assigned_to = '30000000-0000-0000-0000-000000000001' where id = '40000000-0000-4000-8000-000000000001'$$,
  '42501',
  'new row violates row-level security policy for table "inquiries"',
  'Project manager cannot reassign an inquiry'
);
select extensions.throws_ok(
  $$insert into public.inquiry_notes (inquiry_id, author_id, body) values ('40000000-0000-4000-8000-000000000002', '30000000-0000-0000-0000-000000000002', 'Forbidden note')$$,
  '42501',
  'new row violates row-level security policy for table "inquiry_notes"',
  'Project manager cannot add notes to an unassigned inquiry'
);
select extensions.lives_ok(
  $$insert into public.inquiry_notes (inquiry_id, author_id, body) values ('40000000-0000-4000-8000-000000000001', '30000000-0000-0000-0000-000000000002', 'Private follow-up context')$$,
  'Project manager can add a private note to an assigned inquiry'
);
select extensions.lives_ok(
  $$insert into public.inquiry_follow_ups (inquiry_id, owner_id, due_at, summary) values ('40000000-0000-4000-8000-000000000001', '30000000-0000-0000-0000-000000000002', now() + interval '1 day', 'Contact the lead')$$,
  'Project manager can schedule a follow-up for an assigned inquiry'
);
select extensions.is((select count(*)::integer from public.inquiry_follow_ups), 1, 'Project manager reads only assigned inquiry follow-ups');
select extensions.lives_ok(
  $$update public.inquiry_follow_ups set status = 'done', completed_at = now() where summary = 'Contact the lead'$$,
  'Project manager can complete an assigned follow-up'
);
select extensions.throws_ok(
  $$insert into public.inquiry_follow_ups (inquiry_id, owner_id, due_at, summary) values ('40000000-0000-4000-8000-000000000002', '30000000-0000-0000-0000-000000000002', now() + interval '1 day', 'Forbidden follow-up')$$,
  '42501',
  'new row violates row-level security policy for table "inquiry_follow_ups"',
  'Project manager cannot schedule follow-ups for an unassigned inquiry'
);
select extensions.is((select count(*)::integer from public.notification_outbox), 0, 'Project manager cannot read notification delivery metadata');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '30000000-0000-0000-0000-000000000001', true);
select extensions.is((select count(*)::integer from public.inquiries), 3, 'Administrator can read all inquiries');
select extensions.is((select count(*)::integer from public.notification_outbox), 3, 'Administrator can inspect notification delivery state');
select extensions.lives_ok(
  $$update public.inquiries set assigned_to = '30000000-0000-0000-0000-000000000002' where id = '40000000-0000-4000-8000-000000000002'$$,
  'Administrator can assign an inquiry to an active project manager'
);
select extensions.is(
  (select count(*)::integer from public.list_assignable_staff()),
  3,
  'Administrator receives only active assignable staff'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '30000000-0000-0000-0000-000000000004', true);
select extensions.is((select count(*)::integer from public.inquiries), 0, 'Client cannot read CRM inquiries');
select extensions.is((select count(*)::integer from public.inquiry_notes), 0, 'Client cannot read private inquiry notes');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '30000000-0000-0000-0000-000000000003', true);
select extensions.is(
  (select count(*)::integer from public.audit_events where entity_type in ('inquiries', 'inquiry_notes', 'inquiry_follow_ups')),
  7,
  'Super Admin can review status, assignment, note, and follow-up audit events'
);
select extensions.ok(
  not exists (
    select 1 from public.audit_events
    where changes::text ~* '(name|email|message|body)'
  ),
  'Inquiry audit events do not copy contact details or private note bodies'
);
reset role;

set local role service_role;
select extensions.is(
  (select count(*)::integer from public.claim_inquiry_notification(
    (select o.id from public.notification_outbox o
      join public.inquiries i on i.id = o.inquiry_id
      where i.idempotency_key = '50000000-0000-4000-8000-000000000003')
  )),
  1,
  'Notification outbox permits one active delivery claim'
);
select extensions.is(
  (select count(*)::integer from public.claim_inquiry_notification(
    (select o.id from public.notification_outbox o
      join public.inquiries i on i.id = o.inquiry_id
      where i.idempotency_key = '50000000-0000-4000-8000-000000000003')
  )),
  0,
  'A concurrent or duplicate retry cannot claim a sending notification'
);
update public.notification_outbox
  set last_attempt_at = now() - interval '11 minutes'
  where inquiry_id = (
    select id from public.inquiries
    where idempotency_key = '50000000-0000-4000-8000-000000000003'
  );
select extensions.is(
  (select count(*)::integer from public.claim_inquiry_notification(
    (select o.id from public.notification_outbox o
      join public.inquiries i on i.id = o.inquiry_id
      where i.idempotency_key = '50000000-0000-4000-8000-000000000003')
  )),
  1,
  'An expired notification claim can be retried'
);
select extensions.is(
  (select attempt_count from public.notification_outbox o
    join public.inquiries i on i.id = o.inquiry_id
    where i.idempotency_key = '50000000-0000-4000-8000-000000000003'),
  2,
  'Notification retry attempts are counted'
);
select extensions.is(
  public.complete_inquiry_notification(
    (select o.id from public.notification_outbox o
      join public.inquiries i on i.id = o.inquiry_id
      where i.idempotency_key = '50000000-0000-4000-8000-000000000003'),
    true,
    null
  ),
  true,
  'Successful notification delivery is recorded'
);
select extensions.is(
  (select o.status from public.notification_outbox o
    join public.inquiries i on i.id = o.inquiry_id
    where i.idempotency_key = '50000000-0000-4000-8000-000000000003'),
  'sent',
  'A sent notification cannot be claimed again'
);
reset role;

select * from extensions.finish();
rollback;
