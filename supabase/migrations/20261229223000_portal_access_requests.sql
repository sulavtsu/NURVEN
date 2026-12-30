create table public.portal_access_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete restrict,
  email text not null check (length(email) <= 254),
  request_type text not null check (request_type in ('client', 'staff')),
  organization_name text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  review_note text check (review_note is null or length(trim(review_note)) <= 500),
  created_at timestamptz not null default now(),
  check (
    (request_type = 'client' and organization_name is not null and length(trim(organization_name)) between 1 and 200)
    or (request_type = 'staff' and organization_name is null)
  ),
  check (
    (status = 'pending' and reviewed_by is null and reviewed_at is null)
    or (status <> 'pending' and reviewed_at is not null)
  )
);

create unique index portal_access_requests_pending_user_type_idx
  on public.portal_access_requests (user_id, request_type)
  where status = 'pending';
create index portal_access_requests_status_created_idx
  on public.portal_access_requests (status, created_at desc);

alter table public.portal_access_requests enable row level security;
revoke all on public.portal_access_requests from anon, authenticated;
grant select on public.portal_access_requests to authenticated;

create policy "Users read their own portal access requests"
  on public.portal_access_requests for select to authenticated
  using (
    (user_id = (select auth.uid()) and (select public.is_active_user()))
    or (select public.has_staff_role(array['super_admin', 'administrator']))
  );

create function public.submit_portal_access_request(
  p_request_type text,
  p_organization_name text default null
)
returns table (request_id uuid, created boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  current_email text := lower(trim(auth.jwt() ->> 'email'));
  new_request_id uuid;
begin
  if current_user_id is null or not (select public.is_active_user()) then
    raise exception using errcode = '42501', message = 'An active account is required.';
  end if;
  if p_request_type not in ('client', 'staff') then
    raise exception using errcode = '22023', message = 'Choose a valid access request type.';
  end if;
  if current_email is null or current_email = '' then
    raise exception using errcode = '22023', message = 'A verified account email is required.';
  end if;
  if p_request_type = 'client'
    and (p_organization_name is null or length(trim(p_organization_name)) not between 1 and 200) then
    raise exception using errcode = '22023', message = 'Enter a valid organization name.';
  end if;

  insert into public.portal_access_requests (user_id, email, request_type, organization_name)
  values (
    current_user_id,
    current_email,
    p_request_type,
    case when p_request_type = 'client' then trim(p_organization_name) else null end
  )
  on conflict (user_id, request_type) where status = 'pending' do nothing
  returning id into new_request_id;

  if new_request_id is not null then
    return query select new_request_id, true;
    return;
  end if;

  select r.id into new_request_id
  from public.portal_access_requests r
  where r.user_id = current_user_id
    and r.request_type = p_request_type
    and r.status = 'pending';

  return query select new_request_id, false;
end;
$$;

revoke all on function public.submit_portal_access_request(text, text) from public, anon;
grant execute on function public.submit_portal_access_request(text, text) to authenticated;

create function public.review_staff_access_request(
  p_request_id uuid,
  p_role text,
  p_review_note text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  access_request public.portal_access_requests%rowtype;
begin
  if current_user_id is null
    or not (select public.has_staff_role(array['super_admin', 'administrator'])) then
    raise exception using errcode = '42501', message = 'Administrator access is required.';
  end if;
  if p_role not in ('project_manager', 'content_manager', 'hr_manager', 'developer', 'administrator', 'super_admin') then
    raise exception using errcode = '22023', message = 'Choose a valid staff role.';
  end if;
  if p_role in ('administrator', 'super_admin')
    and not (select public.has_staff_role(array['super_admin'])) then
    raise exception using errcode = '42501', message = 'Super Admin access is required for this role.';
  end if;
  if p_review_note is not null and length(trim(p_review_note)) > 500 then
    raise exception using errcode = '22023', message = 'Review note is too long.';
  end if;

  select r.* into access_request
  from public.portal_access_requests r
  where r.id = p_request_id and r.request_type = 'staff' and r.status = 'pending'
  for update;
  if not found or access_request.user_id = current_user_id then
    raise exception using errcode = '22023', message = 'This request cannot be approved.';
  end if;
  if not exists (
    select 1 from public.profiles p
    where p.user_id = access_request.user_id and p.status = 'active'
  ) then
    raise exception using errcode = '22023', message = 'The requester account is not active.';
  end if;

  insert into public.user_roles (user_id, role, assigned_by)
  values (access_request.user_id, p_role, current_user_id)
  on conflict (user_id, role) do update
    set active = true,
        assigned_by = current_user_id,
        assigned_at = now(),
        revoked_by = null,
        revoked_at = null;

  update public.portal_access_requests
  set status = 'approved',
      reviewed_by = current_user_id,
      reviewed_at = now(),
      review_note = nullif(trim(p_review_note), '')
  where id = access_request.id;

  insert into public.audit_events (actor_id, action, entity_type, entity_id, changes)
  values (
    current_user_id,
    'portal_access.staff_approved',
    'portal_access_request',
    access_request.id,
    jsonb_build_object('role', p_role)
  );
end;
$$;

revoke all on function public.review_staff_access_request(uuid, text, text) from public, anon;
grant execute on function public.review_staff_access_request(uuid, text, text) to authenticated;

create function public.review_client_access_request(
  p_request_id uuid,
  p_client_id uuid default null,
  p_review_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  access_request public.portal_access_requests%rowtype;
  target_client_id uuid;
begin
  if current_user_id is null
    or not (select public.has_staff_role(array['super_admin', 'administrator'])) then
    raise exception using errcode = '42501', message = 'Administrator access is required.';
  end if;
  if p_review_note is not null and length(trim(p_review_note)) > 500 then
    raise exception using errcode = '22023', message = 'Review note is too long.';
  end if;

  select r.* into access_request
  from public.portal_access_requests r
  where r.id = p_request_id and r.request_type = 'client' and r.status = 'pending'
  for update;
  if not found or access_request.user_id = current_user_id then
    raise exception using errcode = '22023', message = 'This request cannot be approved.';
  end if;
  if not exists (
    select 1 from public.profiles p
    where p.user_id = access_request.user_id and p.status = 'active'
  ) then
    raise exception using errcode = '22023', message = 'The requester account is not active.';
  end if;

  if p_client_id is null then
    insert into public.clients (name)
    values (access_request.organization_name)
    returning id into target_client_id;
  else
    select c.id into target_client_id
    from public.clients c
    where c.id = p_client_id and c.status = 'active';
    if target_client_id is null then
      raise exception using errcode = '22023', message = 'Choose an active client organization.';
    end if;
  end if;

  insert into public.client_memberships (client_id, user_id, status, invited_by)
  values (target_client_id, access_request.user_id, 'active', current_user_id)
  on conflict (client_id, user_id) do update
    set status = 'active',
        invited_by = current_user_id,
        updated_at = now();

  update public.portal_access_requests
  set status = 'approved',
      reviewed_by = current_user_id,
      reviewed_at = now(),
      review_note = nullif(trim(p_review_note), '')
  where id = access_request.id;

  insert into public.audit_events (actor_id, action, entity_type, entity_id, changes)
  values (
    current_user_id,
    'portal_access.client_approved',
    'portal_access_request',
    access_request.id,
    jsonb_build_object('client_id', target_client_id)
  );

  return target_client_id;
end;
$$;

revoke all on function public.review_client_access_request(uuid, uuid, text) from public, anon;
grant execute on function public.review_client_access_request(uuid, uuid, text) to authenticated;

create function public.reject_portal_access_request(
  p_request_id uuid,
  p_review_note text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  access_request public.portal_access_requests%rowtype;
begin
  if current_user_id is null
    or not (select public.has_staff_role(array['super_admin', 'administrator'])) then
    raise exception using errcode = '42501', message = 'Administrator access is required.';
  end if;
  if p_review_note is not null and length(trim(p_review_note)) > 500 then
    raise exception using errcode = '22023', message = 'Review note is too long.';
  end if;

  select r.* into access_request
  from public.portal_access_requests r
  where r.id = p_request_id and r.status = 'pending'
  for update;
  if not found or access_request.user_id = current_user_id then
    raise exception using errcode = '22023', message = 'This request cannot be rejected.';
  end if;

  update public.portal_access_requests
  set status = 'rejected',
      reviewed_by = current_user_id,
      reviewed_at = now(),
      review_note = nullif(trim(p_review_note), '')
  where id = access_request.id;

  insert into public.audit_events (actor_id, action, entity_type, entity_id, changes)
  values (
    current_user_id,
    'portal_access.rejected',
    'portal_access_request',
    access_request.id,
    jsonb_build_object('request_type', access_request.request_type)
  );
end;
$$;

revoke all on function public.reject_portal_access_request(uuid, text) from public, anon;
grant execute on function public.reject_portal_access_request(uuid, text) to authenticated;
