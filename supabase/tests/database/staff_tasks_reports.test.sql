create extension if not exists pgtap with schema extensions;

begin;

select extensions.plan(12);

insert into auth.users (
  id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
values
  ('40000000-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'task-manager@example.test', '', now(), '{}', '{}', now(), now()),
  ('40000000-0000-0000-0000-000000000002', 'authenticated', 'authenticated', 'task-staff@example.test', '', now(), '{}', '{}', now(), now()),
  ('40000000-0000-0000-0000-000000000003', 'authenticated', 'authenticated', 'task-other@example.test', '', now(), '{}', '{}', now(), now());

insert into public.user_roles (user_id, role, assigned_by)
values
  ('40000000-0000-0000-0000-000000000001', 'project_manager', '40000000-0000-0000-0000-000000000001'),
  ('40000000-0000-0000-0000-000000000002', 'developer', '40000000-0000-0000-0000-000000000001'),
  ('40000000-0000-0000-0000-000000000003', 'developer', '40000000-0000-0000-0000-000000000001');

set local role authenticated;
select set_config('request.jwt.claim.sub', '40000000-0000-0000-0000-000000000001', true);
select set_config('request.jwt.claims', '{"sub":"40000000-0000-0000-0000-000000000001","email":"task-manager@example.test","role":"authenticated"}', true);

select extensions.lives_ok(
  $$select public.create_staff_task(
    'Review security findings',
    'Review the authorized test environment and prepare findings.',
    '40000000-0000-0000-0000-000000000002',
    'high',
    null
  )$$,
  'A project manager can assign a task to an active developer'
);

select extensions.is(
  (select count(*)::integer from public.staff_tasks),
  1,
  'The task assignment is stored'
);

select extensions.throws_ok(
  $$insert into public.staff_tasks (title, description, assigned_to, created_by)
    values ('Forged', 'A direct insert must fail', '40000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000001')$$,
  '42501',
  'permission denied for table staff_tasks',
  'Staff tasks cannot be inserted directly'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '40000000-0000-0000-0000-000000000002', true);
select set_config('request.jwt.claims', '{"sub":"40000000-0000-0000-0000-000000000002","email":"task-staff@example.test","role":"authenticated"}', true);

select extensions.lives_ok(
  $$select public.start_staff_task(
    (select id from public.staff_tasks limit 1)
  )$$,
  'The assigned staff member can start the task'
);

select extensions.lives_ok(
  $$select public.submit_staff_task(
    (select id from public.staff_tasks limit 1),
    'Completed the review and documented findings.',
    'https://example.test/report.pdf'
  )$$,
  'The assigned staff member can submit the task'
);

select extensions.is(
  (select count(*)::integer from public.task_submissions),
  1,
  'Task submission is stored'
);

select extensions.lives_ok(
  $$select public.submit_work_report(
    '2026-12-24',
    '2026-12-30',
    'Weekly security work summary.',
    'Completed the authorized findings review.',
    'No blockers.',
    'Prepare the final report.'
  )$$,
  'The staff member can submit a work report'
);

select extensions.is(
  (select count(*)::integer from public.work_reports where author_id = '40000000-0000-0000-0000-000000000002'),
  1,
  'The work report belongs to the submitting staff member'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '40000000-0000-0000-0000-000000000001', true);
select set_config('request.jwt.claims', '{"sub":"40000000-0000-0000-0000-000000000001","email":"task-manager@example.test","role":"authenticated"}', true);

select extensions.lives_ok(
  $$select public.review_staff_task(
    (select id from public.task_submissions limit 1),
    'approved',
    'Complete and well documented.'
  )$$,
  'The project manager can approve the submission'
);

select extensions.is(
  (select status from public.staff_tasks limit 1),
  'completed',
  'Approval completes the assigned task'
);

select extensions.lives_ok(
  $$select public.review_work_report(
    (select id from public.work_reports limit 1),
    'approved',
    'Report accepted.'
  )$$,
  'The project manager can approve the work report'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '40000000-0000-0000-0000-000000000003', true);
select set_config('request.jwt.claims', '{"sub":"40000000-0000-0000-0000-000000000003","email":"task-other@example.test","role":"authenticated"}', true);

select extensions.is(
  (select count(*)::integer from public.staff_tasks),
  0,
  'A staff member cannot read another staff member task'
);

reset role;
select * from extensions.finish();
rollback;
