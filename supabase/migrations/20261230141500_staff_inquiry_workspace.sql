drop policy if exists "Inquiry staff read" on public.inquiries;
create policy "Staff read inquiries"
  on public.inquiries for select to authenticated
  using (
    (select public.has_staff_role(array[
      'super_admin', 'administrator', 'project_manager',
      'content_manager', 'hr_manager', 'developer'
    ]))
  );

drop policy if exists "Inquiry notes staff read" on public.inquiry_notes;
create policy "Staff read inquiry notes"
  on public.inquiry_notes for select to authenticated
  using (
    (select public.has_staff_role(array[
      'super_admin', 'administrator', 'project_manager',
      'content_manager', 'hr_manager', 'developer'
    ]))
    and exists (
      select 1 from public.inquiries i where i.id = inquiry_notes.inquiry_id
    )
  );

drop policy if exists "Assigned staff add inquiry notes" on public.inquiry_notes;
create policy "Staff add inquiry notes"
  on public.inquiry_notes for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and (select public.has_staff_role(array[
      'super_admin', 'administrator', 'project_manager',
      'content_manager', 'hr_manager', 'developer'
    ]))
    and exists (
      select 1 from public.inquiries i where i.id = inquiry_notes.inquiry_id
    )
  );

drop policy if exists "Inquiry follow-up staff read" on public.inquiry_follow_ups;
create policy "Staff read inquiry follow-ups"
  on public.inquiry_follow_ups for select to authenticated
  using (
    (select public.has_staff_role(array[
      'super_admin', 'administrator', 'project_manager',
      'content_manager', 'hr_manager', 'developer'
    ]))
    and exists (
      select 1 from public.inquiries i where i.id = inquiry_follow_ups.inquiry_id
    )
  );

drop policy if exists "Assigned staff add inquiry follow-ups" on public.inquiry_follow_ups;
create policy "Staff add inquiry follow-ups"
  on public.inquiry_follow_ups for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and (select public.has_staff_role(array[
      'super_admin', 'administrator', 'project_manager',
      'content_manager', 'hr_manager', 'developer'
    ]))
    and exists (
      select 1 from public.inquiries i where i.id = inquiry_follow_ups.inquiry_id
    )
  );

drop policy if exists "Assigned staff update inquiry follow-ups" on public.inquiry_follow_ups;
create policy "Staff update own inquiry follow-ups"
  on public.inquiry_follow_ups for update to authenticated
  using (
    (select public.has_staff_role(array[
      'super_admin', 'administrator', 'project_manager',
      'content_manager', 'hr_manager', 'developer'
    ]))
    and (
      owner_id = (select auth.uid())
      or (select public.has_staff_role(array['super_admin', 'administrator']))
    )
    and exists (
      select 1 from public.inquiries i where i.id = inquiry_follow_ups.inquiry_id
    )
  )
  with check (
    (select public.has_staff_role(array[
      'super_admin', 'administrator', 'project_manager',
      'content_manager', 'hr_manager', 'developer'
    ]))
    and (
      owner_id = (select auth.uid())
      or (select public.has_staff_role(array['super_admin', 'administrator']))
    )
    and exists (
      select 1 from public.inquiries i where i.id = inquiry_follow_ups.inquiry_id
    )
  );

create function public.update_inquiry_status(
  p_inquiry_id uuid,
  p_status text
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
    raise exception using errcode = '42501', message = 'Inquiry management access is required.';
  end if;
  if p_status not in ('new', 'qualified', 'in_progress', 'won', 'lost', 'spam') then
    raise exception using errcode = '22023', message = 'Choose a valid inquiry status.';
  end if;

  update public.inquiries
  set status = p_status,
      closed_at = case when p_status in ('won', 'lost', 'spam') then now() else null end,
      updated_at = now()
  where id = p_inquiry_id;
  if not found then
    raise exception using errcode = 'P0002', message = 'The inquiry was not found.';
  end if;
end;
$$;

revoke all on function public.update_inquiry_status(uuid, text) from public, anon;
grant execute on function public.update_inquiry_status(uuid, text) to authenticated;
