create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique
    check (reference_code ~ '^NUV-[0-9]{4}-[0-9a-f]{32}$'),
  idempotency_key uuid not null unique,
  name text not null check (length(trim(name)) between 1 and 100),
  email text not null check (
    length(email) <= 254
    and email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  ),
  organization text check (organization is null or length(trim(organization)) <= 200),
  interest text not null check (length(trim(interest)) between 1 and 100),
  message text not null check (length(trim(message)) between 10 and 3000),
  status text not null default 'new'
    check (status in ('new', 'qualified', 'in_progress', 'won', 'lost', 'spam')),
  assigned_to uuid references auth.users (id) on delete set null,
  source text not null default 'website' check (length(trim(source)) between 1 and 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  closed_at timestamptz
);

create index inquiries_status_created_at_idx on public.inquiries (status, created_at desc);
create index inquiries_assigned_created_at_idx on public.inquiries (assigned_to, created_at desc);
create index inquiries_created_at_idx on public.inquiries (created_at desc);

create table public.inquiry_notes (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.inquiries (id) on delete restrict,
  author_id uuid not null references auth.users (id) on delete restrict,
  body text not null check (length(trim(body)) between 1 and 4000),
  created_at timestamptz not null default now()
);

create index inquiry_notes_inquiry_created_at_idx
  on public.inquiry_notes (inquiry_id, created_at desc);

create table public.inquiry_follow_ups (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.inquiries (id) on delete restrict,
  owner_id uuid not null references auth.users (id) on delete restrict,
  due_at timestamptz not null,
  status text not null default 'open' check (status in ('open', 'done', 'cancelled')),
  summary text not null check (length(trim(summary)) between 1 and 300),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (status = 'done' and completed_at is not null)
    or (status <> 'done' and completed_at is null)
  )
);

create index inquiry_follow_ups_owner_due_idx
  on public.inquiry_follow_ups (owner_id, due_at)
  where status = 'open';
create index inquiry_follow_ups_inquiry_created_at_idx
  on public.inquiry_follow_ups (inquiry_id, created_at desc);

create table public.notification_outbox (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null unique references public.inquiries (id) on delete restrict,
  event_type text not null default 'inquiry.received'
    check (event_type = 'inquiry.received'),
  status text not null default 'pending'
    check (status in ('pending', 'sending', 'sent', 'failed')),
  attempt_count integer not null default 0 check (attempt_count >= 0),
  last_attempt_at timestamptz,
  sent_at timestamptz,
  last_error_code text check (last_error_code is null or length(last_error_code) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index notification_outbox_retry_idx
  on public.notification_outbox (created_at)
  where status in ('pending', 'failed');

create trigger set_inquiries_updated_at
  before update on public.inquiries
  for each row execute function public.set_updated_at();

create trigger set_inquiry_follow_ups_updated_at
  before update on public.inquiry_follow_ups
  for each row execute function public.set_updated_at();

alter table public.inquiries enable row level security;
alter table public.inquiry_notes enable row level security;
alter table public.inquiry_follow_ups enable row level security;
alter table public.notification_outbox enable row level security;

revoke all on public.inquiries, public.inquiry_notes, public.inquiry_follow_ups, public.notification_outbox
  from anon, authenticated;
grant select, update (status, assigned_to, closed_at, updated_at)
  on public.inquiries to authenticated;
grant select, insert on public.inquiry_notes to authenticated;
grant select, insert, update on public.inquiry_follow_ups to authenticated;
grant select on public.notification_outbox to authenticated;

create function public.is_assignable_staff(target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    (select public.has_staff_role(array['super_admin', 'administrator']))
    and exists (
      select 1
      from public.profiles p
      join public.user_roles ur on ur.user_id = p.user_id
      where p.user_id = target_user_id
        and p.status = 'active'
        and ur.active
        and ur.role = any(array['super_admin', 'administrator', 'project_manager'])
    );
$$;

revoke all on function public.is_assignable_staff(uuid) from public, anon;
grant execute on function public.is_assignable_staff(uuid) to authenticated;

create function public.list_assignable_staff()
returns table (user_id uuid, display_name text, role text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (select public.has_staff_role(array['super_admin', 'administrator'])) then
    return;
  end if;

  return query
    select ur.user_id,
      coalesce(nullif(trim(p.display_name), ''), 'Staff ' || left(ur.user_id::text, 8)),
      ur.role
    from public.user_roles ur
    join public.profiles p on p.user_id = ur.user_id
    where ur.active
      and ur.role = any(array['super_admin', 'administrator', 'project_manager'])
      and p.status = 'active'
    order by p.display_name nulls last, ur.role, ur.user_id;
end;
$$;

revoke all on function public.list_assignable_staff() from public, anon;
grant execute on function public.list_assignable_staff() to authenticated;

create function public.submit_website_inquiry(
  p_idempotency_key uuid,
  p_name text,
  p_email text,
  p_organization text,
  p_interest text,
  p_message text
)
returns table (inquiry_id uuid, reference_code text, inserted boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_inquiry_id uuid;
  new_reference_code text;
begin
  insert into public.inquiries (
    idempotency_key, reference_code, name, email, organization, interest, message
  )
  values (
    p_idempotency_key,
    'NUV-' || to_char(now() at time zone 'UTC', 'YYYY') || '-' ||
      replace(gen_random_uuid()::text, '-', ''),
    trim(p_name),
    lower(trim(p_email)),
    nullif(trim(p_organization), ''),
    trim(p_interest),
    trim(p_message)
  )
  on conflict (idempotency_key) do nothing
  returning id, inquiries.reference_code into new_inquiry_id, new_reference_code;

  if new_inquiry_id is null then
    select i.id, i.reference_code
      into new_inquiry_id, new_reference_code
      from public.inquiries i
      where i.idempotency_key = p_idempotency_key;

    return query select new_inquiry_id, new_reference_code, false;
    return;
  end if;

  insert into public.notification_outbox (inquiry_id)
  values (new_inquiry_id);

  return query select new_inquiry_id, new_reference_code, true;
end;
$$;

revoke all on function public.submit_website_inquiry(uuid, text, text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.submit_website_inquiry(uuid, text, text, text, text, text)
  to service_role;

create function public.claim_inquiry_notification(p_outbox_id uuid)
returns table (outbox_id uuid, inquiry_id uuid)
language plpgsql
security definer
set search_path = ''
as $$
declare
  claimed_inquiry_id uuid;
begin
  update public.notification_outbox o
    set status = 'sending',
        attempt_count = o.attempt_count + 1,
        last_attempt_at = now(),
        last_error_code = null,
        updated_at = now()
    where o.id = p_outbox_id
      and (
        o.status in ('pending', 'failed')
        or (o.status = 'sending' and o.last_attempt_at < now() - interval '10 minutes')
      )
    returning o.inquiry_id into claimed_inquiry_id;

  if claimed_inquiry_id is not null then
    return query select p_outbox_id, claimed_inquiry_id;
  end if;
end;
$$;

revoke all on function public.claim_inquiry_notification(uuid) from public, anon, authenticated;
grant execute on function public.claim_inquiry_notification(uuid) to service_role;

create function public.complete_inquiry_notification(
  p_outbox_id uuid,
  p_sent boolean,
  p_error_code text default null
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  updated_count integer;
begin
  update public.notification_outbox
    set status = case when p_sent then 'sent' else 'failed' end,
        sent_at = case when p_sent then now() else null end,
        last_error_code = case when p_sent then null else left(coalesce(p_error_code, 'delivery_unavailable'), 80) end,
        updated_at = now()
    where id = p_outbox_id
      and status = 'sending';

  get diagnostics updated_count = row_count;
  return updated_count = 1;
end;
$$;

revoke all on function public.complete_inquiry_notification(uuid, boolean, text)
  from public, anon, authenticated;
grant execute on function public.complete_inquiry_notification(uuid, boolean, text)
  to service_role;

create function public.audit_inquiry_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  changed_fields jsonb := '{}'::jsonb;
begin
  if old.status is distinct from new.status then
    changed_fields := changed_fields || jsonb_build_object(
      'status', jsonb_build_object('from', old.status, 'to', new.status)
    );
  end if;
  if old.assigned_to is distinct from new.assigned_to then
    changed_fields := changed_fields || jsonb_build_object(
      'assigned_to', jsonb_build_object('from', old.assigned_to, 'to', new.assigned_to)
    );
  end if;
  if old.closed_at is distinct from new.closed_at then
    changed_fields := changed_fields || jsonb_build_object(
      'closed_at', jsonb_build_object('from', old.closed_at, 'to', new.closed_at)
    );
  end if;

  if changed_fields <> '{}'::jsonb then
    insert into public.audit_events (actor_id, action, entity_type, entity_id, changes)
    values (auth.uid(), 'inquiry.updated', 'inquiries', new.id, changed_fields);
  end if;
  return new;
end;
$$;

revoke all on function public.audit_inquiry_update() from public, anon, authenticated;

create trigger audit_inquiry_update
  after update on public.inquiries
  for each row execute function public.audit_inquiry_update();

create function public.audit_inquiry_note_added()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.audit_events (actor_id, action, entity_type, entity_id, changes)
  values (
    new.author_id,
    'inquiry.note_added',
    'inquiry_notes',
    new.id,
    jsonb_build_object('inquiry_id', new.inquiry_id)
  );
  return new;
end;
$$;

revoke all on function public.audit_inquiry_note_added() from public, anon, authenticated;

create trigger audit_inquiry_note_added
  after insert on public.inquiry_notes
  for each row execute function public.audit_inquiry_note_added();

create function public.audit_inquiry_follow_up_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  changed_fields jsonb;
begin
  if tg_op = 'INSERT' then
    changed_fields := jsonb_build_object(
      'inquiry_id', new.inquiry_id,
      'owner_id', new.owner_id,
      'due_at', new.due_at,
      'status', new.status
    );
    insert into public.audit_events (actor_id, action, entity_type, entity_id, changes)
    values (new.owner_id, 'inquiry.follow_up_added', 'inquiry_follow_ups', new.id, changed_fields);
    return new;
  end if;

  if old.status is distinct from new.status or old.owner_id is distinct from new.owner_id or old.due_at is distinct from new.due_at then
    changed_fields := jsonb_build_object(
      'inquiry_id', new.inquiry_id,
      'owner_id', jsonb_build_object('from', old.owner_id, 'to', new.owner_id),
      'due_at', jsonb_build_object('from', old.due_at, 'to', new.due_at),
      'status', jsonb_build_object('from', old.status, 'to', new.status)
    );
    insert into public.audit_events (actor_id, action, entity_type, entity_id, changes)
    values (auth.uid(), 'inquiry.follow_up_updated', 'inquiry_follow_ups', new.id, changed_fields);
  end if;
  return new;
end;
$$;

revoke all on function public.audit_inquiry_follow_up_change() from public, anon, authenticated;

create trigger audit_inquiry_follow_up_change
  after insert or update on public.inquiry_follow_ups
  for each row execute function public.audit_inquiry_follow_up_change();

create policy "Inquiry staff read"
  on public.inquiries for select to authenticated
  using (
    (select public.has_staff_role(array['super_admin', 'administrator']))
    or (
      (select public.has_staff_role(array['project_manager']))
      and assigned_to = (select auth.uid())
    )
  );

create policy "Inquiry staff update"
  on public.inquiries for update to authenticated
  using (
    (select public.has_staff_role(array['super_admin', 'administrator']))
    or (
      (select public.has_staff_role(array['project_manager']))
      and assigned_to = (select auth.uid())
    )
  )
  with check (
    (
      (select public.has_staff_role(array['super_admin', 'administrator']))
      and (assigned_to is null or (select public.is_assignable_staff(assigned_to)))
    )
    or (
      (select public.has_staff_role(array['project_manager']))
      and assigned_to = (select auth.uid())
    )
  );

create policy "Inquiry notes staff read"
  on public.inquiry_notes for select to authenticated
  using (
    exists (
      select 1 from public.inquiries i
      where i.id = inquiry_notes.inquiry_id
    )
  );

create policy "Assigned staff add inquiry notes"
  on public.inquiry_notes for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and exists (
      select 1 from public.inquiries i
      where i.id = inquiry_notes.inquiry_id
        and (
          (select public.has_staff_role(array['super_admin', 'administrator']))
          or (
            (select public.has_staff_role(array['project_manager']))
            and i.assigned_to = (select auth.uid())
          )
        )
    )
  );

create policy "Inquiry follow-up staff read"
  on public.inquiry_follow_ups for select to authenticated
  using (
    exists (
      select 1 from public.inquiries i
      where i.id = inquiry_follow_ups.inquiry_id
    )
  );

create policy "Assigned staff add inquiry follow-ups"
  on public.inquiry_follow_ups for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.inquiries i
      where i.id = inquiry_follow_ups.inquiry_id
        and (
          (select public.has_staff_role(array['super_admin', 'administrator']))
          or (
            (select public.has_staff_role(array['project_manager']))
            and i.assigned_to = (select auth.uid())
          )
        )
    )
  );

create policy "Assigned staff update inquiry follow-ups"
  on public.inquiry_follow_ups for update to authenticated
  using (
    exists (
      select 1 from public.inquiries i
      where i.id = inquiry_follow_ups.inquiry_id
        and (
          (select public.has_staff_role(array['super_admin', 'administrator']))
          or (
            (select public.has_staff_role(array['project_manager']))
            and i.assigned_to = (select auth.uid())
          )
        )
    )
  )
  with check (
    exists (
      select 1 from public.inquiries i
      where i.id = inquiry_follow_ups.inquiry_id
        and (
          (select public.has_staff_role(array['super_admin', 'administrator']))
          or (
            (select public.has_staff_role(array['project_manager']))
            and i.assigned_to = (select auth.uid())
            and owner_id = (select auth.uid())
          )
        )
    )
  );

create policy "Administrators read inquiry notifications"
  on public.notification_outbox for select to authenticated
  using ((select public.has_staff_role(array['super_admin', 'administrator'])));
