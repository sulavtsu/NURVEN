create table public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(trim(title)) between 3 and 120),
  summary text not null check (length(trim(summary)) between 1 and 500),
  body text not null check (length(trim(body)) between 1 and 12000),
  kind text not null default 'concept' check (kind in ('concept', 'prototype', 'delivered')),
  image_path text check (
    image_path is null
    or (image_path ~ '^/images/[A-Za-z0-9._/-]+$' and image_path !~ '\.\.')
  ),
  status text not null default 'draft' check (status in ('draft', 'published')),
  publication_approved boolean not null default false,
  permission_verified boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'published' or publication_approved),
  check (kind <> 'delivered' or status <> 'published' or permission_verified)
);

create table public.case_studies (
  id uuid primary key default gen_random_uuid(),
  portfolio_item_id uuid references public.portfolio_items (id) on delete set null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(trim(title)) between 3 and 120),
  summary text not null check (length(trim(summary)) between 1 and 500),
  challenge text not null check (length(trim(challenge)) between 1 and 6000),
  approach text not null check (length(trim(approach)) between 1 and 6000),
  outcome text check (outcome is null or length(trim(outcome)) <= 6000),
  basis text not null default 'concept' check (basis in ('concept', 'prototype', 'delivered')),
  status text not null default 'draft' check (status in ('draft', 'published')),
  publication_approved boolean not null default false,
  permission_verified boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'published' or publication_approved),
  check (basis <> 'delivered' or status <> 'published' or permission_verified)
);

create table public.lab_projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(trim(title)) between 3 and 120),
  summary text not null check (length(trim(summary)) between 1 and 500),
  body text not null check (length(trim(body)) between 1 and 12000),
  stage text not null default 'question' check (stage in ('question', 'experiment', 'prototype')),
  image_path text check (
    image_path is null
    or (image_path ~ '^/images/[A-Za-z0-9._/-]+$' and image_path !~ '\.\.')
  ),
  status text not null default 'draft' check (status in ('draft', 'published')),
  publication_approved boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'published' or publication_approved)
);

create table public.job_openings (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(trim(title)) between 3 and 120),
  department text check (department is null or length(trim(department)) <= 100),
  location text check (location is null or length(trim(location)) <= 120),
  employment_type text not null check (employment_type in ('full_time', 'part_time', 'contract', 'internship')),
  description text not null check (length(trim(description)) between 1 and 12000),
  status text not null default 'draft' check (status in ('draft', 'open', 'closed')),
  closes_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique
    check (reference_code ~ '^NUV-CAREER-[0-9]{4}-[0-9a-f]{32}$'),
  idempotency_key uuid not null unique,
  opening_id uuid references public.job_openings (id) on delete set null,
  name text not null check (length(trim(name)) between 1 and 100),
  email text not null check (
    length(email) <= 254
    and email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  ),
  area_of_interest text not null check (length(trim(area_of_interest)) between 1 and 100),
  message text not null check (length(trim(message)) between 10 and 3000),
  cv_path text check (
    cv_path is null
    or cv_path ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}/[0-9a-f-]{36}\.(pdf|docx)$'
  ),
  cv_scan_status text not null default 'not_provided'
    check (cv_scan_status in ('not_provided', 'pending', 'clean', 'rejected')),
  status text not null default 'received'
    check (status in ('received', 'reviewing', 'interview', 'offer', 'rejected', 'withdrawn')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (cv_path is null and cv_scan_status = 'not_provided')
    or (cv_path is not null and cv_scan_status <> 'not_provided')
  )
);

create table public.application_events (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete cascade,
  actor_id uuid references auth.users (id) on delete set null,
  event_type text not null check (event_type in ('submitted', 'status_changed', 'cv_reviewed', 'note_added')),
  from_value text,
  to_value text,
  created_at timestamptz not null default now()
);

create table public.interview_notes (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete cascade,
  author_id uuid not null references auth.users (id) on delete restrict,
  body text not null check (length(trim(body)) between 1 and 4000),
  created_at timestamptz not null default now()
);

create index portfolio_items_publication_idx on public.portfolio_items (published_at desc) where status = 'published';
create index case_studies_publication_idx on public.case_studies (published_at desc) where status = 'published';
create index lab_projects_publication_idx on public.lab_projects (published_at desc) where status = 'published';
create index job_openings_publication_idx on public.job_openings (published_at desc) where status = 'open';
create index applications_status_created_idx on public.applications (status, created_at desc);
create index applications_opening_created_idx on public.applications (opening_id, created_at desc);
create index application_events_application_created_idx on public.application_events (application_id, created_at desc);
create index interview_notes_application_created_idx on public.interview_notes (application_id, created_at desc);

create trigger set_portfolio_items_updated_at
  before update on public.portfolio_items
  for each row execute function public.set_updated_at();
create trigger set_case_studies_updated_at
  before update on public.case_studies
  for each row execute function public.set_updated_at();
create trigger set_lab_projects_updated_at
  before update on public.lab_projects
  for each row execute function public.set_updated_at();
create trigger set_job_openings_updated_at
  before update on public.job_openings
  for each row execute function public.set_updated_at();
create trigger set_applications_updated_at
  before update on public.applications
  for each row execute function public.set_updated_at();

create function public.set_published_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'published' then
    if tg_op = 'INSERT' or old.status <> 'published' then
      new.published_at := now();
    end if;
  else
    new.published_at := null;
  end if;
  return new;
end;
$$;
revoke all on function public.set_published_at() from public, anon, authenticated;

create trigger set_portfolio_published_at
  before insert or update of status on public.portfolio_items
  for each row execute function public.set_published_at();
create trigger set_case_study_published_at
  before insert or update of status on public.case_studies
  for each row execute function public.set_published_at();
create trigger set_lab_project_published_at
  before insert or update of status on public.lab_projects
  for each row execute function public.set_published_at();
create trigger set_job_opening_published_at
  before insert or update of status on public.job_openings
  for each row execute function public.set_published_at();

create function public.audit_phase2_content_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  item_id uuid;
  item_status text;
  item_approved boolean;
begin
  if tg_op = 'DELETE' then
    item_id := old.id;
    item_status := old.status;
    item_approved := old.publication_approved;
  else
    item_id := new.id;
    item_status := new.status;
    item_approved := new.publication_approved;
  end if;

  insert into public.audit_events (actor_id, action, entity_type, entity_id, changes)
  values (
    auth.uid(),
    lower(tg_table_name) || '.' || lower(tg_op),
    tg_table_name,
    item_id,
    jsonb_build_object('status', item_status, 'publication_approved', item_approved)
  );
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;
revoke all on function public.audit_phase2_content_change() from public, anon, authenticated;

create trigger audit_portfolio_item_change
  after insert or update or delete on public.portfolio_items
  for each row execute function public.audit_phase2_content_change();
create trigger audit_case_study_change
  after insert or update or delete on public.case_studies
  for each row execute function public.audit_phase2_content_change();
create trigger audit_lab_project_change
  after insert or update or delete on public.lab_projects
  for each row execute function public.audit_phase2_content_change();

create function public.audit_job_opening_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  item_id uuid;
  item_status text;
begin
  if tg_op = 'DELETE' then
    item_id := old.id;
    item_status := old.status;
  else
    item_id := new.id;
    item_status := new.status;
  end if;
  insert into public.audit_events (actor_id, action, entity_type, entity_id, changes)
  values (
    auth.uid(),
    'job_openings.' || lower(tg_op),
    'job_openings',
    item_id,
    jsonb_build_object('status', item_status)
  );
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;
revoke all on function public.audit_job_opening_change() from public, anon, authenticated;

create trigger audit_job_opening_change
  after insert or update or delete on public.job_openings
  for each row execute function public.audit_job_opening_change();

create function public.record_application_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.application_events (application_id, event_type, to_value)
    values (new.id, 'submitted', new.status);
    return new;
  end if;

  if old.status is distinct from new.status then
    insert into public.application_events (application_id, actor_id, event_type, from_value, to_value)
    values (new.id, auth.uid(), 'status_changed', old.status, new.status);
    insert into public.audit_events (actor_id, action, entity_type, entity_id, changes)
    values (
      auth.uid(),
      'application.status_changed',
      'applications',
      new.id,
      jsonb_build_object('from', old.status, 'to', new.status)
    );
  end if;
  if old.cv_scan_status is distinct from new.cv_scan_status then
    insert into public.application_events (application_id, actor_id, event_type, from_value, to_value)
    values (new.id, auth.uid(), 'cv_reviewed', old.cv_scan_status, new.cv_scan_status);
    insert into public.audit_events (actor_id, action, entity_type, entity_id, changes)
    values (
      auth.uid(),
      'application.cv_reviewed',
      'applications',
      new.id,
      jsonb_build_object('from', old.cv_scan_status, 'to', new.cv_scan_status)
    );
  end if;
  return new;
end;
$$;
revoke all on function public.record_application_event() from public, anon, authenticated;

create trigger record_application_event
  after insert or update of status, cv_scan_status on public.applications
  for each row execute function public.record_application_event();

create function public.audit_interview_note_added()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.application_events (application_id, actor_id, event_type)
  values (new.application_id, new.author_id, 'note_added');
  insert into public.audit_events (actor_id, action, entity_type, entity_id)
  values (new.author_id, 'application.note_added', 'applications', new.application_id);
  return new;
end;
$$;
revoke all on function public.audit_interview_note_added() from public, anon, authenticated;

create trigger audit_interview_note_added
  after insert on public.interview_notes
  for each row execute function public.audit_interview_note_added();

alter table public.portfolio_items enable row level security;
alter table public.case_studies enable row level security;
alter table public.lab_projects enable row level security;
alter table public.job_openings enable row level security;
alter table public.applications enable row level security;
alter table public.application_events enable row level security;
alter table public.interview_notes enable row level security;

revoke all on public.portfolio_items, public.case_studies, public.lab_projects, public.job_openings,
  public.applications, public.application_events, public.interview_notes
  from anon, authenticated;

grant select (id, slug, title, summary, body, kind, image_path, status, published_at, created_at, updated_at),
  insert (slug, title, summary, body, kind, image_path, status, publication_approved, permission_verified),
  update (slug, title, summary, body, kind, image_path, status, publication_approved, permission_verified),
  delete on public.portfolio_items to authenticated;
grant select (publication_approved, permission_verified) on public.portfolio_items to authenticated;
grant select (id, portfolio_item_id, slug, title, summary, challenge, approach, outcome, basis, status, published_at, created_at, updated_at),
  insert (portfolio_item_id, slug, title, summary, challenge, approach, outcome, basis, status, publication_approved, permission_verified),
  update (portfolio_item_id, slug, title, summary, challenge, approach, outcome, basis, status, publication_approved, permission_verified),
  delete on public.case_studies to authenticated;
grant select (publication_approved, permission_verified) on public.case_studies to authenticated;
grant select (id, slug, title, summary, body, stage, image_path, status, published_at, created_at, updated_at),
  insert (slug, title, summary, body, stage, image_path, status, publication_approved),
  update (slug, title, summary, body, stage, image_path, status, publication_approved),
  delete on public.lab_projects to authenticated;
grant select (publication_approved) on public.lab_projects to authenticated;
grant select (id, slug, title, department, location, employment_type, description, status, closes_at, published_at, created_at, updated_at),
  insert (slug, title, department, location, employment_type, description, status, closes_at),
  update (slug, title, department, location, employment_type, description, status, closes_at),
  delete on public.job_openings to authenticated;
grant select (id, reference_code, opening_id, name, email, area_of_interest, message, cv_path, cv_scan_status, status, created_at, updated_at),
  update (status, cv_scan_status),
  delete on public.applications to authenticated;
grant select (id, application_id, actor_id, event_type, from_value, to_value, created_at) on public.application_events to authenticated;
grant select (id, application_id, author_id, body, created_at), insert (application_id, author_id, body)
  on public.interview_notes to authenticated;

grant select (id, slug, title, summary, body, kind, image_path, published_at, created_at, updated_at)
  on public.portfolio_items to anon;
grant select (id, portfolio_item_id, slug, title, summary, challenge, approach, outcome, basis, published_at, created_at, updated_at)
  on public.case_studies to anon;
grant select (id, slug, title, summary, body, stage, image_path, published_at, created_at, updated_at)
  on public.lab_projects to anon;
grant select (id, slug, title, department, location, employment_type, description, closes_at, published_at, created_at, updated_at)
  on public.job_openings to anon;

create policy "Public reads approved portfolio items"
  on public.portfolio_items for select to anon, authenticated
  using (status = 'published' and publication_approved);
create policy "Content staff manage portfolio items"
  on public.portfolio_items for all to authenticated
  using ((select public.has_staff_role(array['super_admin', 'administrator', 'content_manager'])))
  with check ((select public.has_staff_role(array['super_admin', 'administrator', 'content_manager'])));

create policy "Public reads approved case studies"
  on public.case_studies for select to anon, authenticated
  using (status = 'published' and publication_approved);
create policy "Content staff manage case studies"
  on public.case_studies for all to authenticated
  using ((select public.has_staff_role(array['super_admin', 'administrator', 'content_manager'])))
  with check ((select public.has_staff_role(array['super_admin', 'administrator', 'content_manager'])));

create policy "Public reads approved Labs projects"
  on public.lab_projects for select to anon, authenticated
  using (status = 'published' and publication_approved);
create policy "Content staff manage Labs projects"
  on public.lab_projects for all to authenticated
  using ((select public.has_staff_role(array['super_admin', 'administrator', 'content_manager'])))
  with check ((select public.has_staff_role(array['super_admin', 'administrator', 'content_manager'])));

create policy "Public reads open job listings"
  on public.job_openings for select to anon, authenticated
  using (status = 'open' and (closes_at is null or closes_at > now()));
create policy "HR staff manage job listings"
  on public.job_openings for all to authenticated
  using ((select public.has_staff_role(array['super_admin', 'administrator', 'hr_manager'])))
  with check ((select public.has_staff_role(array['super_admin', 'administrator', 'hr_manager'])));

create policy "HR staff read applications"
  on public.applications for select to authenticated
  using ((select public.has_staff_role(array['super_admin', 'administrator', 'hr_manager'])));
create policy "HR staff update application workflow"
  on public.applications for update to authenticated
  using ((select public.has_staff_role(array['super_admin', 'administrator', 'hr_manager'])))
  with check ((select public.has_staff_role(array['super_admin', 'administrator', 'hr_manager'])));
create policy "HR staff delete applications"
  on public.applications for delete to authenticated
  using ((select public.has_staff_role(array['super_admin', 'administrator', 'hr_manager'])));

create policy "HR staff read application events"
  on public.application_events for select to authenticated
  using ((select public.has_staff_role(array['super_admin', 'administrator', 'hr_manager'])));
create policy "HR staff read interview notes"
  on public.interview_notes for select to authenticated
  using ((select public.has_staff_role(array['super_admin', 'administrator', 'hr_manager'])));
create policy "HR staff add interview notes"
  on public.interview_notes for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and (select public.has_staff_role(array['super_admin', 'administrator', 'hr_manager']))
  );

create function public.submit_career_application(
  p_idempotency_key uuid,
  p_opening_id uuid,
  p_name text,
  p_email text,
  p_area_of_interest text,
  p_message text,
  p_cv_path text
)
returns table (application_id uuid, reference_code text, inserted boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_application_id uuid;
  new_reference_code text;
begin
  if p_idempotency_key is null
    or p_name is null or length(trim(p_name)) not between 1 and 100
    or p_email is null or length(trim(p_email)) > 254
      or trim(p_email) !~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or p_area_of_interest is null or length(trim(p_area_of_interest)) not between 1 and 100
    or p_message is null or length(trim(p_message)) not between 10 and 3000
    or (p_cv_path is not null and p_cv_path !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}/[0-9a-f-]{36}\.(pdf|docx)$')
  then
    raise exception 'Invalid career application' using errcode = '22023';
  end if;

  if p_opening_id is not null and not exists (
    select 1
    from public.job_openings opening
    where opening.id = p_opening_id
      and opening.status = 'open'
      and (opening.closes_at is null or opening.closes_at > now())
  ) then
    raise exception 'This opening is no longer available' using errcode = '22023';
  end if;

  insert into public.applications (
    reference_code, idempotency_key, opening_id, name, email, area_of_interest, message,
    cv_path, cv_scan_status
  )
  values (
    'NUV-CAREER-' || to_char(now() at time zone 'UTC', 'YYYY') || '-' ||
      replace(gen_random_uuid()::text, '-', ''),
    p_idempotency_key,
    p_opening_id,
    trim(p_name),
    lower(trim(p_email)),
    trim(p_area_of_interest),
    trim(p_message),
    p_cv_path,
    case when p_cv_path is null then 'not_provided' else 'pending' end
  )
  on conflict (idempotency_key) do nothing
  returning id, applications.reference_code into new_application_id, new_reference_code;

  if new_application_id is null then
    select application.id, application.reference_code
      into new_application_id, new_reference_code
      from public.applications application
      where application.idempotency_key = p_idempotency_key;
    return query select new_application_id, new_reference_code, false;
    return;
  end if;

  return query select new_application_id, new_reference_code, true;
end;
$$;
revoke all on function public.submit_career_application(uuid, uuid, text, text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.submit_career_application(uuid, uuid, text, text, text, text, text)
  to service_role;

insert into public.portfolio_items (
  slug, title, summary, body, kind, status, publication_approved
)
values (
  'human-centered-workflow-exploration',
  'Human-centered workflow exploration',
  'An illustrative, non-client concept exploring how an AI-assisted workflow might present context, evidence, and human review.',
  'This concept study explores a possible workflow interface for presenting context and supporting human review. It is not a deployed system, client project, or performance claim.',
  'concept',
  'published',
  true
)
on conflict (slug) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'applications',
  'applications',
  false,
  4194304,
  array['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
)
on conflict (id) do update
set public = false,
    file_size_limit = 4194304,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "HR staff read application CV files" on storage.objects;
create policy "HR staff read application CV files"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'applications'
    and (select public.has_staff_role(array['super_admin', 'administrator', 'hr_manager']))
  );
