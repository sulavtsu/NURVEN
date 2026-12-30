create table public.projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete restrict,
  name text not null check (length(trim(name)) between 1 and 200),
  summary text not null default '',
  status text not null default 'active' check (status in ('planning', 'active', 'on_hold', 'completed', 'cancelled')),
  start_at timestamptz,
  end_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.project_members (
  project_id uuid not null references public.projects (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'member' check (role in ('member', 'project_manager')),
  status text not null default 'active' check (status in ('active', 'revoked')),
  created_at timestamptz not null default now(),
  primary key (project_id, user_id)
);

create table public.project_milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 200),
  description text not null default '',
  due_at date,
  status text not null default 'planned' check (status in ('planned', 'in_progress', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.project_updates (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  author_id uuid not null references auth.users (id) on delete restrict,
  title text not null check (length(trim(title)) between 1 and 200),
  body text not null check (length(trim(body)) between 1 and 8000),
  created_at timestamptz not null default now()
);

create table public.project_feedback (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  author_id uuid not null references auth.users (id) on delete restrict,
  body text not null check (length(trim(body)) between 1 and 4000),
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create table public.stored_files (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  uploaded_by uuid not null references auth.users (id) on delete restrict,
  name text not null check (length(trim(name)) between 1 and 300),
  object_path text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes >= 0),
  status text not null default 'active' check (status in ('active', 'removed')),
  created_at timestamptz not null default now()
);

create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  idempotency_key text not null,
  schema_version text not null default 'v1',
  answers jsonb not null,
  score jsonb not null,
  consent_confirmed boolean not null default false,
  created_at timestamptz not null default now()
);

create unique index assessments_idempotency_idx on public.assessments (idempotency_key);
create index project_members_user_idx on public.project_members (user_id, status);
create index project_milestones_project_idx on public.project_milestones (project_id, status, due_at);
create index project_updates_project_idx on public.project_updates (project_id, created_at desc);
create index project_feedback_project_idx on public.project_feedback (project_id, status, created_at desc);
create index stored_files_project_idx on public.stored_files (project_id, status, created_at desc);

alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.project_milestones enable row level security;
alter table public.project_updates enable row level security;
alter table public.project_feedback enable row level security;
alter table public.stored_files enable row level security;
alter table public.assessments enable row level security;

revoke all on public.projects, public.project_members, public.project_milestones,
  public.project_updates, public.project_feedback, public.stored_files, public.assessments
  from anon, authenticated;
grant select on public.projects, public.project_members, public.project_milestones,
  public.project_updates, public.project_feedback, public.stored_files to authenticated;

create or replace function public.is_project_member(p_project_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.project_members pm
    join public.projects p on p.id = pm.project_id
    join public.client_memberships cm on cm.client_id = p.client_id
    where pm.project_id = p_project_id
      and pm.user_id = auth.uid()
      and pm.status = 'active'
      and cm.user_id = auth.uid()
      and cm.status = 'active'
  ) or exists (
    select 1 from public.project_members pm
    where pm.project_id = p_project_id
      and pm.user_id = auth.uid()
      and pm.status = 'active'
  );
$$;
revoke all on function public.is_project_member(uuid) from public, anon;
grant execute on function public.is_project_member(uuid) to authenticated;

create policy "Project members and project managers read projects"
  on public.projects for select to authenticated
  using (
    (select public.is_project_member(id))
    or (select public.has_staff_role(array['super_admin', 'administrator', 'project_manager']))
  );

create policy "Project participants read project records"
  on public.project_milestones for select to authenticated
  using (
    (select public.is_project_member(project_id))
    or (select public.has_staff_role(array['super_admin', 'administrator', 'project_manager']))
  );
create policy "Project participants read updates"
  on public.project_updates for select to authenticated
  using (
    (select public.is_project_member(project_id))
    or (select public.has_staff_role(array['super_admin', 'administrator', 'project_manager']))
  );
create policy "Project participants read feedback"
  on public.project_feedback for select to authenticated
  using (
    (select public.is_project_member(project_id))
    or (select public.has_staff_role(array['super_admin', 'administrator', 'project_manager']))
  );
create policy "Project participants read file metadata"
  on public.stored_files for select to authenticated
  using (
    (select public.is_project_member(project_id))
    or (select public.has_staff_role(array['super_admin', 'administrator', 'project_manager']))
  );

create function public.create_project_update(
  p_project_id uuid,
  p_title text,
  p_body text
) returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  update_id uuid;
begin
  if not (
    (select public.is_project_member(p_project_id))
    or (select public.has_staff_role(array['super_admin', 'administrator', 'project_manager']))
  ) then raise exception using errcode = '42501', message = 'Project access is required.'; end if;
  if p_title is null or length(trim(p_title)) not between 1 and 200
    or p_body is null or length(trim(p_body)) not between 1 and 8000 then
    raise exception using errcode = '22023', message = 'Enter valid update details.';
  end if;
  insert into public.project_updates (project_id, author_id, title, body)
  values (p_project_id, auth.uid(), trim(p_title), trim(p_body))
  returning id into update_id;
  return update_id;
end;
$$;
revoke all on function public.create_project_update(uuid, text, text) from public, anon;
grant execute on function public.create_project_update(uuid, text, text) to authenticated;

create function public.submit_project_feedback(
  p_project_id uuid,
  p_body text
) returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  feedback_id uuid;
begin
  if not (select public.is_project_member(p_project_id)) then
    raise exception using errcode = '42501', message = 'Project membership is required.';
  end if;
  if p_body is null or length(trim(p_body)) not between 1 and 4000 then
    raise exception using errcode = '22023', message = 'Enter a valid feedback message.';
  end if;
  insert into public.project_feedback (project_id, author_id, body)
  values (p_project_id, auth.uid(), trim(p_body))
  returning id into feedback_id;
  return feedback_id;
end;
$$;
revoke all on function public.submit_project_feedback(uuid, text) from public, anon;
grant execute on function public.submit_project_feedback(uuid, text) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('project-files', 'project-files', false, 10485760, array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','image/png','image/jpeg','text/plain'])
on conflict (id) do update set public = false;
