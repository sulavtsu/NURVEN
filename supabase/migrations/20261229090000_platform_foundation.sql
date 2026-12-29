create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  status text not null default 'active' check (status in ('active', 'suspended')),
  created_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete restrict,
  role text not null check (
    role in ('super_admin', 'administrator', 'project_manager', 'content_manager', 'hr_manager', 'developer')
  ),
  active boolean not null default true,
  assigned_by uuid references auth.users (id) on delete set null,
  assigned_at timestamptz not null default now(),
  revoked_by uuid references auth.users (id) on delete set null,
  revoked_at timestamptz,
  primary key (user_id, role),
  check (
    (active and revoked_at is null and revoked_by is null)
    or (not active and revoked_at is not null)
  )
);

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 200),
  status text not null default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.client_memberships (
  client_id uuid not null references public.clients (id) on delete restrict,
  user_id uuid not null references auth.users (id) on delete restrict,
  status text not null default 'invited' check (status in ('invited', 'active', 'revoked')),
  invited_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (client_id, user_id)
);

create index client_memberships_user_status_idx
  on public.client_memberships (user_id, status);

create index user_roles_active_role_idx
  on public.user_roles (role)
  where active;

create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users (id) on delete set null,
  action text not null check (length(trim(action)) between 1 and 120),
  entity_type text not null check (length(trim(entity_type)) between 1 and 120),
  entity_id uuid,
  request_id text,
  changes jsonb,
  created_at timestamptz not null default now()
);

create index audit_events_created_at_idx on public.audit_events (created_at desc);
create index audit_events_entity_idx on public.audit_events (entity_type, entity_id, created_at desc);

insert into public.profiles (user_id)
select id
from auth.users
on conflict (user_id) do nothing;

create function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (user_id) values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_auth_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.set_updated_at() from public, anon, authenticated;

create trigger set_clients_updated_at
  before update on public.clients
  for each row execute function public.set_updated_at();

create trigger set_client_memberships_updated_at
  before update on public.client_memberships
  for each row execute function public.set_updated_at();

create function public.is_active_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where user_id = (select auth.uid())
      and status = 'active'
  );
$$;

revoke all on function public.is_active_user() from public, anon;
grant execute on function public.is_active_user() to authenticated;

create function public.has_staff_role(required_roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = (select auth.uid())
      and active
      and role = any(required_roles)
      and (select public.is_active_user())
  );
$$;

revoke all on function public.has_staff_role(text[]) from public, anon;
grant execute on function public.has_staff_role(text[]) to authenticated;

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.clients enable row level security;
alter table public.client_memberships enable row level security;
alter table public.audit_events enable row level security;

grant select on public.profiles, public.user_roles, public.audit_events to authenticated;
grant select, insert, update, delete on public.clients, public.client_memberships to authenticated;

create policy "Users read their active profile"
  on public.profiles for select to authenticated
  using (
    (user_id = (select auth.uid()) and status = 'active')
    or (select public.has_staff_role(array['super_admin']))
  );

create policy "Users read their role assignments"
  on public.user_roles for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select public.has_staff_role(array['super_admin']))
  );

create policy "Clients read their own organization"
  on public.clients for select to authenticated
  using (
    (
      exists (
        select 1
        from public.client_memberships
        where client_id = clients.id
          and user_id = (select auth.uid())
          and status = 'active'
      )
      and (select public.is_active_user())
    )
    or (select public.has_staff_role(array['super_admin', 'administrator']))
  );

create policy "Administrators manage clients"
  on public.clients for all to authenticated
  using ((select public.has_staff_role(array['super_admin', 'administrator'])))
  with check ((select public.has_staff_role(array['super_admin', 'administrator'])));

create policy "Users read their client memberships"
  on public.client_memberships for select to authenticated
  using (
    (user_id = (select auth.uid()) and (select public.is_active_user()))
    or (select public.has_staff_role(array['super_admin', 'administrator']))
  );

create policy "Administrators manage client memberships"
  on public.client_memberships for all to authenticated
  using ((select public.has_staff_role(array['super_admin', 'administrator'])))
  with check ((select public.has_staff_role(array['super_admin', 'administrator'])));

create policy "Super admins read audit events"
  on public.audit_events for select to authenticated
  using ((select public.has_staff_role(array['super_admin'])));
