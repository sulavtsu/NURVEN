create table public.staff_tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) between 1 and 200),
  description text not null check (length(trim(description)) between 1 and 4000),
  assigned_to uuid not null references auth.users (id) on delete restrict,
  created_by uuid not null references auth.users (id) on delete restrict,
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high', 'urgent')),
  status text not null default 'assigned' check (status in ('assigned', 'in_progress', 'submitted', 'revision_required', 'completed', 'cancelled')),
  due_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index staff_tasks_assigned_status_idx
  on public.staff_tasks (assigned_to, status, due_at);
create index staff_tasks_created_idx
  on public.staff_tasks (created_at desc);

create table public.task_submissions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.staff_tasks (id) on delete restrict,
  submitted_by uuid not null references auth.users (id) on delete restrict,
  summary text not null check (length(trim(summary)) between 1 and 4000),
  deliverable_url text check (deliverable_url is null or length(trim(deliverable_url)) <= 2000),
  status text not null default 'submitted' check (status in ('submitted', 'approved', 'revision_required')),
  review_note text check (review_note is null or length(trim(review_note)) <= 4000),
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index task_submissions_task_created_idx
  on public.task_submissions (task_id, created_at desc);
create index task_submissions_submitted_idx
  on public.task_submissions (submitted_by, created_at desc);

create table public.work_reports (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users (id) on delete restrict,
  period_start date not null,
  period_end date not null,
  summary text not null check (length(trim(summary)) between 1 and 4000),
  achievements text not null check (length(trim(achievements)) between 1 and 4000),
  blockers text not null check (length(trim(blockers)) <= 4000),
  next_steps text not null check (length(trim(next_steps)) <= 4000),
  status text not null default 'submitted' check (status in ('submitted', 'approved', 'revision_required')),
  review_note text check (review_note is null or length(trim(review_note)) <= 4000),
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (period_end >= period_start)
);

create index work_reports_author_created_idx
  on public.work_reports (author_id, created_at desc);
create index work_reports_status_created_idx
  on public.work_reports (status, created_at desc);

alter table public.staff_tasks enable row level security;
alter table public.task_submissions enable row level security;
alter table public.work_reports enable row level security;

revoke all on public.staff_tasks, public.task_submissions, public.work_reports
  from anon, authenticated;
grant select on public.staff_tasks, public.task_submissions, public.work_reports to authenticated;

create policy "Staff read assigned tasks and managers read all tasks"
  on public.staff_tasks for select to authenticated
  using (
    (assigned_to = (select auth.uid()) and (select public.is_active_user()))
    or (select public.has_staff_role(array['super_admin', 'administrator', 'project_manager']))
  );

create policy "Staff read own submissions and managers read all submissions"
  on public.task_submissions for select to authenticated
  using (
    (submitted_by = (select auth.uid()) and (select public.is_active_user()))
    or (select public.has_staff_role(array['super_admin', 'administrator', 'project_manager']))
  );

create policy "Staff read own reports and managers read all reports"
  on public.work_reports for select to authenticated
  using (
    (author_id = (select auth.uid()) and (select public.is_active_user()))
    or (select public.has_staff_role(array['super_admin', 'administrator', 'project_manager']))
  );

create trigger set_staff_tasks_updated_at
  before update on public.staff_tasks
  for each row execute function public.set_updated_at();

create trigger set_work_reports_updated_at
  before update on public.work_reports
  for each row execute function public.set_updated_at();

create function public.create_staff_task(
  p_title text,
  p_description text,
  p_assigned_to uuid,
  p_priority text,
  p_due_at timestamptz default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  task_id uuid;
begin
  if current_user_id is null
    or not (select public.has_staff_role(array['super_admin', 'administrator', 'project_manager'])) then
    raise exception using errcode = '42501', message = 'Manager access is required.';
  end if;
  if p_title is null or length(trim(p_title)) not between 1 and 200 then
    raise exception using errcode = '22023', message = 'Enter a valid task title.';
  end if;
  if p_description is null or length(trim(p_description)) not between 1 and 4000 then
    raise exception using errcode = '22023', message = 'Enter valid task instructions.';
  end if;
  if p_priority not in ('low', 'normal', 'high', 'urgent') then
    raise exception using errcode = '22023', message = 'Choose a valid priority.';
  end if;
  if not (select public.is_assignable_staff(p_assigned_to)) then
    raise exception using errcode = '22023', message = 'Choose an active staff member.';
  end if;

  insert into public.staff_tasks (
    title, description, assigned_to, created_by, priority, due_at
  )
  values (
    trim(p_title), trim(p_description), p_assigned_to, current_user_id, p_priority, p_due_at
  )
  returning id into task_id;

  insert into public.audit_events (actor_id, action, entity_type, entity_id, changes)
  values (
    current_user_id,
    'staff_task.assigned',
    'staff_task',
    task_id,
    jsonb_build_object('assigned_to', p_assigned_to, 'priority', p_priority)
  );

  return task_id;
end;
$$;

revoke all on function public.create_staff_task(text, text, uuid, text, timestamptz) from public, anon;
grant execute on function public.create_staff_task(text, text, uuid, text, timestamptz) to authenticated;

create function public.start_staff_task(p_task_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
begin
  if current_user_id is null or not (select public.is_active_user()) then
    raise exception using errcode = '42501', message = 'Active staff access is required.';
  end if;
  update public.staff_tasks
  set status = 'in_progress', updated_at = now()
  where id = p_task_id
    and assigned_to = current_user_id
    and status = 'assigned';
  if not found then
    raise exception using errcode = '22023', message = 'This task cannot be started.';
  end if;

  insert into public.audit_events (actor_id, action, entity_type, entity_id)
  values (current_user_id, 'staff_task.started', 'staff_task', p_task_id);
end;
$$;

revoke all on function public.start_staff_task(uuid) from public, anon;
grant execute on function public.start_staff_task(uuid) to authenticated;

create function public.submit_staff_task(
  p_task_id uuid,
  p_summary text,
  p_deliverable_url text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  submission_id uuid;
begin
  if current_user_id is null or not (select public.is_active_user()) then
    raise exception using errcode = '42501', message = 'Active staff access is required.';
  end if;
  if p_summary is null or length(trim(p_summary)) not between 1 and 4000 then
    raise exception using errcode = '22023', message = 'Enter a submission summary.';
  end if;
  if p_deliverable_url is not null
    and (length(trim(p_deliverable_url)) > 2000
      or p_deliverable_url !~* '^https?://') then
    raise exception using errcode = '22023', message = 'Enter a valid http(s) deliverable link.';
  end if;
  if not exists (
    select 1
    from public.staff_tasks
    where id = p_task_id
      and assigned_to = current_user_id
      and status in ('in_progress', 'revision_required')
  ) then
    raise exception using errcode = '22023', message = 'This task cannot be submitted.';
  end if;

  insert into public.task_submissions (
    task_id, submitted_by, summary, deliverable_url
  )
  values (
    p_task_id, current_user_id, trim(p_summary),
    nullif(trim(p_deliverable_url), '')
  )
  returning id into submission_id;

  update public.staff_tasks
  set status = 'submitted', updated_at = now()
  where id = p_task_id;

  insert into public.audit_events (actor_id, action, entity_type, entity_id)
  values (current_user_id, 'staff_task.submitted', 'staff_task', p_task_id);

  return submission_id;
end;
$$;

revoke all on function public.submit_staff_task(uuid, text, text) from public, anon;
grant execute on function public.submit_staff_task(uuid, text, text) to authenticated;

create function public.review_staff_task(
  p_submission_id uuid,
  p_decision text,
  p_review_note text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  submission public.task_submissions%rowtype;
  next_task_status text;
begin
  if current_user_id is null
    or not (select public.has_staff_role(array['super_admin', 'administrator', 'project_manager'])) then
    raise exception using errcode = '42501', message = 'Manager access is required.';
  end if;
  if p_decision not in ('approved', 'revision_required') then
    raise exception using errcode = '22023', message = 'Choose a valid review decision.';
  end if;
  if p_review_note is not null and length(trim(p_review_note)) > 4000 then
    raise exception using errcode = '22023', message = 'The review note is too long.';
  end if;

  select s.* into submission
  from public.task_submissions s
  where s.id = p_submission_id and s.status = 'submitted'
  for update;
  if not found then
    raise exception using errcode = '22023', message = 'This submission has already been reviewed.';
  end if;

  update public.task_submissions
  set status = p_decision,
      review_note = nullif(trim(p_review_note), ''),
      reviewed_by = current_user_id,
      reviewed_at = now()
  where id = p_submission_id;

  next_task_status := case when p_decision = 'approved' then 'completed' else 'revision_required' end;
  update public.staff_tasks
  set status = next_task_status, updated_at = now()
  where id = submission.task_id;

  insert into public.audit_events (
    actor_id, action, entity_type, entity_id, changes
  )
  values (
    current_user_id,
    'staff_task.' || p_decision,
    'staff_task',
    submission.task_id,
    jsonb_build_object('submission_id', p_submission_id)
  );
end;
$$;

revoke all on function public.review_staff_task(uuid, text, text) from public, anon;
grant execute on function public.review_staff_task(uuid, text, text) to authenticated;

create function public.submit_work_report(
  p_period_start date,
  p_period_end date,
  p_summary text,
  p_achievements text,
  p_blockers text,
  p_next_steps text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  report_id uuid;
begin
  if current_user_id is null or not (select public.is_active_user()) then
    raise exception using errcode = '42501', message = 'Active staff access is required.';
  end if;
  if p_period_end < p_period_start then
    raise exception using errcode = '22023', message = 'The report end date must follow the start date.';
  end if;
  if p_summary is null or length(trim(p_summary)) not between 1 and 4000
    or p_achievements is null or length(trim(p_achievements)) not between 1 and 4000 then
    raise exception using errcode = '22023', message = 'Enter a summary and achievements.';
  end if;
  if length(coalesce(p_blockers, '')) > 4000 or length(coalesce(p_next_steps, '')) > 4000 then
    raise exception using errcode = '22023', message = 'Report fields are too long.';
  end if;

  insert into public.work_reports (
    author_id, period_start, period_end, summary, achievements, blockers, next_steps
  )
  values (
    current_user_id, p_period_start, p_period_end, trim(p_summary),
    trim(p_achievements), trim(p_blockers), trim(p_next_steps)
  )
  returning id into report_id;

  insert into public.audit_events (actor_id, action, entity_type, entity_id)
  values (current_user_id, 'work_report.submitted', 'work_report', report_id);

  return report_id;
end;
$$;

revoke all on function public.submit_work_report(date, date, text, text, text, text) from public, anon;
grant execute on function public.submit_work_report(date, date, text, text, text, text) to authenticated;

create function public.review_work_report(
  p_report_id uuid,
  p_decision text,
  p_review_note text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
begin
  if current_user_id is null
    or not (select public.has_staff_role(array['super_admin', 'administrator', 'project_manager'])) then
    raise exception using errcode = '42501', message = 'Manager access is required.';
  end if;
  if p_decision not in ('approved', 'revision_required') then
    raise exception using errcode = '22023', message = 'Choose a valid review decision.';
  end if;
  if p_review_note is not null and length(trim(p_review_note)) > 4000 then
    raise exception using errcode = '22023', message = 'The review note is too long.';
  end if;

  update public.work_reports
  set status = p_decision,
      review_note = nullif(trim(p_review_note), ''),
      reviewed_by = current_user_id,
      reviewed_at = now()
  where id = p_report_id
    and status = 'submitted';
  if not found then
    raise exception using errcode = '22023', message = 'This report has already been reviewed.';
  end if;

  insert into public.audit_events (
    actor_id, action, entity_type, entity_id
  )
  values (
    current_user_id,
    'work_report.' || p_decision,
    'work_report',
    p_report_id
  );
end;
$$;

revoke all on function public.review_work_report(uuid, text, text) from public, anon;
grant execute on function public.review_work_report(uuid, text, text) to authenticated;

create or replace function public.is_assignable_staff(target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    (select public.has_staff_role(array['super_admin', 'administrator', 'project_manager']))
    and exists (
      select 1
      from public.profiles p
      join public.user_roles ur on ur.user_id = p.user_id
      where p.user_id = target_user_id
        and p.status = 'active'
        and ur.active
        and ur.role = any(array['super_admin', 'administrator', 'project_manager', 'content_manager', 'hr_manager', 'developer'])
    );
$$;

create or replace function public.list_assignable_staff()
returns table (user_id uuid, display_name text, role text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (select public.has_staff_role(array['super_admin', 'administrator', 'project_manager'])) then
    return;
  end if;

  return query
    select ur.user_id,
      coalesce(nullif(trim(p.display_name), ''), 'Staff ' || left(ur.user_id::text, 8)),
      ur.role
    from public.user_roles ur
    join public.profiles p on p.user_id = ur.user_id
    where ur.active
      and ur.role = any(array['super_admin', 'administrator', 'project_manager', 'content_manager', 'hr_manager', 'developer'])
      and p.status = 'active'
    order by p.display_name nulls last, ur.role, ur.user_id;
end;
$$;

revoke all on function public.is_assignable_staff(uuid) from public, anon;
grant execute on function public.is_assignable_staff(uuid) to authenticated;
revoke all on function public.list_assignable_staff() from public, anon;
grant execute on function public.list_assignable_staff() to authenticated;
