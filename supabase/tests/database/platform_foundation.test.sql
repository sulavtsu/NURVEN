create extension if not exists pgtap with schema extensions;

begin;

select extensions.plan(17);

insert into auth.users (
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at
)
values
  ('10000000-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'superadmin@example.test', '', now(), '{}', '{}', now(), now()),
  ('10000000-0000-0000-0000-000000000002', 'authenticated', 'authenticated', 'administrator@example.test', '', now(), '{}', '{}', now(), now()),
  ('10000000-0000-0000-0000-000000000003', 'authenticated', 'authenticated', 'client-a@example.test', '', now(), '{}', '{}', now(), now()),
  ('10000000-0000-0000-0000-000000000004', 'authenticated', 'authenticated', 'client-b@example.test', '', now(), '{}', '{}', now(), now()),
  ('10000000-0000-0000-0000-000000000005', 'authenticated', 'authenticated', 'suspended@example.test', '', now(), '{}', '{}', now(), now());

insert into public.user_roles (user_id, role, assigned_by)
values
  ('10000000-0000-0000-0000-000000000001', 'super_admin', '10000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000002', 'administrator', '10000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000005', 'administrator', '10000000-0000-0000-0000-000000000001');

update public.profiles
set status = 'suspended'
where user_id = '10000000-0000-0000-0000-000000000005';

insert into public.clients (id, name)
values
  ('20000000-0000-0000-0000-000000000001', 'Client A'),
  ('20000000-0000-0000-0000-000000000002', 'Client B');

insert into public.client_memberships (client_id, user_id, status)
values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000003', 'active'),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000004', 'active');

insert into public.audit_events (actor_id, action, entity_type)
values ('10000000-0000-0000-0000-000000000001', 'test.foundation', 'test');

select extensions.is(
  (select count(*)::integer from public.profiles),
  5,
  'Auth user trigger creates a profile for every new user'
);

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000001', true);
select extensions.ok(public.has_staff_role(array['super_admin']), 'Super Admin role is recognized');
select extensions.is(
  (select count(*)::integer from public.audit_events where action = 'test.foundation'),
  1,
  'Super Admin can read audit events'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000002', true);
select extensions.ok(public.has_staff_role(array['administrator']), 'Administrator role is recognized');
select extensions.ok(not public.has_staff_role(array['super_admin']), 'Administrator cannot satisfy Super Admin checks');
select extensions.is((select count(*)::integer from public.user_roles), 1, 'Staff can read only their own role assignments');
select extensions.is((select count(*)::integer from public.clients), 2, 'Administrator can read client organizations');
select extensions.is((select count(*)::integer from public.audit_events), 0, 'Administrator cannot read Super Admin audit events');
select extensions.lives_ok(
  $$insert into public.clients (name) values ('Created by Administrator')$$,
  'Administrator can create a client organization'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000003', true);
select extensions.is((select count(*)::integer from public.clients), 1, 'Client sees only its own organization');
select extensions.is(
  (select count(*)::integer from public.clients where id = '20000000-0000-0000-0000-000000000002'),
  0,
  'Client cannot read another organization'
);
select extensions.is((select count(*)::integer from public.client_memberships), 1, 'Client sees only its own membership');
select extensions.throws_ok(
  $$insert into public.user_roles (user_id, role) values ('10000000-0000-0000-0000-000000000003', 'super_admin')$$,
  '42501',
  'new row violates row-level security policy for table "user_roles"',
  'Client cannot self-assign a staff role'
);
select extensions.throws_ok(
  $$insert into public.client_memberships (client_id, user_id, status) values ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000003', 'active')$$,
  '42501',
  'new row violates row-level security policy for table "client_memberships"',
  'Client cannot add its own cross-organization membership'
);
select extensions.throws_ok(
  $$insert into public.clients (name) values ('Unauthorized client')$$,
  '42501',
  'new row violates row-level security policy for table "clients"',
  'Client cannot create organizations'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000005', true);
select extensions.ok(not public.has_staff_role(array['administrator']), 'Suspended profile invalidates active staff roles');
select extensions.is((select count(*)::integer from public.clients), 0, 'Suspended staff cannot read client organizations');
reset role;

select * from extensions.finish();
rollback;
