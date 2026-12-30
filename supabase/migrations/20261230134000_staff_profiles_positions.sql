alter table public.profiles
  add column if not exists position text,
  add column if not exists department text,
  add column if not exists phone text,
  add column if not exists bio text,
  add column if not exists avatar_path text,
  add column if not exists joined_at timestamptz;

alter table public.profiles
  add constraint profiles_position_limit check (position is null or length(trim(position)) <= 100),
  add constraint profiles_department_limit check (department is null or length(trim(department)) <= 100),
  add constraint profiles_phone_limit check (phone is null or length(trim(phone)) <= 30),
  add constraint profiles_bio_limit check (bio is null or length(trim(bio)) <= 2000);

create function public.update_own_staff_profile(
  p_display_name text,
  p_phone text default null,
  p_bio text default null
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
    or not (select public.is_active_user())
    or not exists (
      select 1
      from public.user_roles ur
      where ur.user_id = current_user_id
        and ur.active
    ) then
    raise exception using errcode = '42501', message = 'Active staff access is required.';
  end if;
  if p_display_name is null or length(trim(p_display_name)) not between 1 and 100 then
    raise exception using errcode = '22023', message = 'Enter a valid display name.';
  end if;
  if p_phone is not null and length(trim(p_phone)) > 30 then
    raise exception using errcode = '22023', message = 'Phone number is too long.';
  end if;
  if p_bio is not null and length(trim(p_bio)) > 2000 then
    raise exception using errcode = '22023', message = 'Bio is too long.';
  end if;

  update public.profiles
  set display_name = trim(p_display_name),
      phone = nullif(trim(p_phone), ''),
      bio = nullif(trim(p_bio), '')
  where user_id = current_user_id;

  insert into public.audit_events (actor_id, action, entity_type, entity_id)
  values (current_user_id, 'staff_profile.updated', 'staff_profile', current_user_id);
end;
$$;

revoke all on function public.update_own_staff_profile(text, text, text) from public, anon;
grant execute on function public.update_own_staff_profile(text, text, text) to authenticated;

create function public.update_staff_profile(
  p_user_id uuid,
  p_display_name text,
  p_position text,
  p_department text,
  p_phone text default null,
  p_bio text default null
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
    or not (select public.has_staff_role(array['super_admin', 'administrator'])) then
    raise exception using errcode = '42501', message = 'Administrator access is required.';
  end if;
  if p_display_name is null or length(trim(p_display_name)) not between 1 and 100 then
    raise exception using errcode = '22023', message = 'Enter a valid display name.';
  end if;
  if p_position is not null and length(trim(p_position)) > 100 then
    raise exception using errcode = '22023', message = 'Position is too long.';
  end if;
  if p_department is not null and length(trim(p_department)) > 100 then
    raise exception using errcode = '22023', message = 'Department is too long.';
  end if;
  if p_phone is not null and length(trim(p_phone)) > 30 then
    raise exception using errcode = '22023', message = 'Phone number is too long.';
  end if;
  if p_bio is not null and length(trim(p_bio)) > 2000 then
    raise exception using errcode = '22023', message = 'Bio is too long.';
  end if;
  if not exists (
    select 1
    from public.user_roles ur
    join public.profiles p on p.user_id = ur.user_id
    where ur.user_id = p_user_id
      and ur.active
      and p.status = 'active'
  ) then
    raise exception using errcode = '22023', message = 'Choose an active staff member.';
  end if;

  update public.profiles
  set display_name = trim(p_display_name),
      position = nullif(trim(p_position), ''),
      department = nullif(trim(p_department), ''),
      phone = nullif(trim(p_phone), ''),
      bio = nullif(trim(p_bio), '')
  where user_id = p_user_id;

  insert into public.audit_events (
    actor_id, action, entity_type, entity_id, changes
  )
  values (
    current_user_id,
    'staff_profile.admin_updated',
    'staff_profile',
    p_user_id,
    jsonb_build_object(
      'position', nullif(trim(p_position), ''),
      'department', nullif(trim(p_department), '')
    )
  );
end;
$$;

revoke all on function public.update_staff_profile(uuid, text, text, text, text, text) from public, anon;
grant execute on function public.update_staff_profile(uuid, text, text, text, text, text) to authenticated;

create function public.list_staff_profiles()
returns table (
  user_id uuid,
  display_name text,
  position text,
  department text,
  phone text,
  bio text,
  status text,
  role text,
  joined_at timestamptz
)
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
      p.display_name,
      p.position,
      p.department,
      p.phone,
      p.bio,
      p.status,
      ur.role,
      coalesce(p.joined_at, p.created_at)
    from public.profiles p
    join public.user_roles ur on ur.user_id = p.user_id
    where ur.active
      and p.status = 'active'
    order by p.display_name nulls last, ur.role, ur.user_id;
end;
$$;

revoke all on function public.list_staff_profiles() from public, anon;
grant execute on function public.list_staff_profiles() to authenticated;
