create extension if not exists pgtap with schema extensions;

begin;

select extensions.plan(17);

insert into auth.users (
  id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
values
  ('30000000-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'portal-admin@example.test', '', now(), '{}', '{}', now(), now()),
  ('30000000-0000-0000-0000-000000000002', 'authenticated', 'authenticated', 'client-request@example.test', '', now(), '{}', '{}', now(), now()),
  ('30000000-0000-0000-0000-000000000003', 'authenticated', 'authenticated', 'staff-request@example.test', '', now(), '{}', '{}', now(), now()),
  ('30000000-0000-0000-0000-000000000004', 'authenticated', 'authenticated', 'content-staff@example.test', '', now(), '{}', '{}', now(), now());

insert into public.user_roles (user_id, role, assigned_by)
values
  ('30000000-0000-0000-0000-000000000001', 'administrator', '30000000-0000-0000-0000-000000000001'),
  ('30000000-0000-0000-0000-000000000004', 'content_manager', '30000000-0000-0000-0000-000000000001');

set local role authenticated;
select set_config('request.jwt.claim.sub', '30000000-0000-0000-0000-000000000002', true);
select set_config('request.jwt.claims', '{"sub":"30000000-0000-0000-0000-000000000002","email":"client-request@example.test","role":"authenticated"}', true);
select extensions.lives_ok(
  $$select * from public.submit_portal_access_request('client', 'Example Client')$$,
  'An active user can request client access'
);
select extensions.lives_ok(
  $$select * from public.submit_portal_access_request('client', 'Example Client')$$,
  'Repeated client access request reuses the pending request'
);
select extensions.throws_ok(
  $$select * from public.submit_portal_access_request('client', null)$$,
  '22023',
  'Enter a valid organization name.',
  'Client access requests require an organization name'
);
select extensions.throws_ok(
  $$select * from public.submit_portal_access_request('administrator', null)$$,
  '22023',
  'Choose a valid access request type.',
  'Users cannot request an arbitrary staff role'
);
select extensions.is(
  (select count(*)::integer from public.portal_access_requests),
  1,
  'Repeated clicks do not create duplicate pending requests'
);
select extensions.throws_ok(
  $$insert into public.portal_access_requests (user_id, email, request_type, organization_name) values ('30000000-0000-0000-0000-000000000002', 'client-request@example.test', 'client', 'Forged Client')$$,
  '42501',
  'permission denied for table portal_access_requests',
  'Users cannot write access requests directly'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '30000000-0000-0000-0000-000000000003', true);
select set_config('request.jwt.claims', '{"sub":"30000000-0000-0000-0000-000000000003","email":"staff-request@example.test","role":"authenticated"}', true);
select extensions.lives_ok(
  $$select * from public.submit_portal_access_request('staff', null)$$,
  'An active user can request staff access without choosing a role'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '30000000-0000-0000-0000-000000000004', true);
select set_config('request.jwt.claims', '{"sub":"30000000-0000-0000-0000-000000000004","email":"content-staff@example.test","role":"authenticated"}', true);
select extensions.is(
  (select count(*)::integer from public.portal_access_requests),
  0,
  'A regular staff member cannot read another user access request'
);
select extensions.throws_ok(
  $$select public.reject_portal_access_request('30000000-0000-0000-0000-000000000001', null)$$,
  '42501',
  'Administrator access is required.',
  'A non-administrator cannot review access requests'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '30000000-0000-0000-0000-000000000001', true);
select set_config('request.jwt.claims', '{"sub":"30000000-0000-0000-0000-000000000001","email":"portal-admin@example.test","role":"authenticated"}', true);
select extensions.is(
  (select count(*)::integer from public.portal_access_requests),
  2,
  'An administrator can read pending access requests'
);
select extensions.lives_ok(
  $$select public.review_staff_access_request(
    (select id from public.portal_access_requests where user_id = '30000000-0000-0000-0000-000000000003' and status = 'pending'),
    'project_manager',
    null
  )$$,
  'An administrator can approve staff access with an explicit role'
);
select extensions.throws_ok(
  $$select public.review_staff_access_request(
    (select id from public.portal_access_requests where user_id = '30000000-0000-0000-0000-000000000002' and status = 'pending'),
    'super_admin',
    null
  )$$,
  '42501',
  'Super Admin access is required for this role.',
  'An administrator cannot grant Super Admin access'
);
select extensions.lives_ok(
  $$select public.review_client_access_request(
    (select id from public.portal_access_requests where user_id = '30000000-0000-0000-0000-000000000002' and status = 'pending'),
    null,
    null
  )$$,
  'An administrator can approve a client request and create its organization membership'
);
reset role;

select extensions.is(
  (select count(*)::integer from public.user_roles where user_id = '30000000-0000-0000-0000-000000000003' and role = 'project_manager' and active),
  1,
  'Approved staff request creates the selected active role'
);
select extensions.is(
  (select count(*)::integer from public.portal_access_requests where status = 'approved'),
  2,
  'Approved requests are recorded as reviewed'
);
select extensions.is(
  (select count(*)::integer from public.client_memberships where user_id = '30000000-0000-0000-0000-000000000002' and status = 'active'),
  1,
  'Approved client request creates an active organization membership'
);
select extensions.is(
  (select count(*)::integer from public.clients where name = 'Example Client'),
  1,
  'Client approval creates the requested organization'
);

select * from extensions.finish();
rollback;
