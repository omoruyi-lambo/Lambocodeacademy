-- Instructor invitations, approval, profiles and many-to-many course assignments.

create table if not exists public.instructor_profiles (
  id uuid primary key references public.profiles(id) on delete cascade,
  expertise text[] not null default '{}',
  professional_experience text not null default '',
  approval_status text not null default 'pending' check (approval_status in ('pending','approved','rejected')),
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  deactivated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.instructor_invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  invited_by uuid not null references public.profiles(id) on delete restrict,
  status text not null default 'pending' check (status in ('pending','accepted','expired','revoked')),
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists instructor_invitations_pending_email_idx on public.instructor_invitations(lower(email)) where status = 'pending';

create table if not exists public.instructor_course_assignments (
  id uuid primary key default gen_random_uuid(),
  instructor_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  permission_level text not null default 'editor' check (permission_level in ('viewer','editor')),
  assigned_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  unique (instructor_id, course_id)
);
create index if not exists instructor_course_assignments_course_idx on public.instructor_course_assignments(course_id);

insert into public.instructor_profiles(id, approval_status, approved_at)
select id, 'approved', now() from public.profiles p
where p.role = 'instructor'
on conflict (id) do nothing;

create or replace function public.is_course_instructor(target_course_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    left join public.instructor_profiles ip on ip.id = p.id
    where p.id = auth.uid() and p.role = 'instructor' and not p.is_suspended
      and ip.approval_status = 'approved'
      and (exists (select 1 from public.courses c where c.id = target_course_id and c.instructor_id = p.id)
        or exists (select 1 from public.instructor_course_assignments ica where ica.course_id = target_course_id and ica.instructor_id = p.id))
  );
$$;
grant execute on function public.is_course_instructor(uuid) to authenticated;

create or replace function public.is_instructor_or_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.current_user_role() = 'admin' or exists (
    select 1 from public.profiles p join public.instructor_profiles ip on ip.id = p.id
    where p.id = auth.uid() and p.role = 'instructor' and not p.is_suspended and ip.approval_status = 'approved'
  ), false);
$$;

alter table public.instructor_profiles enable row level security;
alter table public.instructor_invitations enable row level security;
alter table public.instructor_course_assignments enable row level security;

drop policy if exists "instructor profiles: owner read" on public.instructor_profiles;
create policy "instructor profiles: owner read" on public.instructor_profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists "instructor profiles: owner update" on public.instructor_profiles;
create policy "instructor profiles: owner update" on public.instructor_profiles for update using (id = auth.uid()) with check (id = auth.uid() and approval_status = (select approval_status from public.instructor_profiles where id = auth.uid()));
drop policy if exists "instructor profiles: admin manage" on public.instructor_profiles;
create policy "instructor profiles: admin manage" on public.instructor_profiles for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "instructor invitations: admin manage" on public.instructor_invitations;
create policy "instructor invitations: admin manage" on public.instructor_invitations for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "instructor assignments: staff read" on public.instructor_course_assignments;
create policy "instructor assignments: staff read" on public.instructor_course_assignments for select using (public.is_admin() or instructor_id = auth.uid() or public.is_course_instructor(course_id));
drop policy if exists "instructor assignments: admin manage" on public.instructor_course_assignments;
create policy "instructor assignments: admin manage" on public.instructor_course_assignments for all using (public.is_admin()) with check (public.is_admin());

create or replace function public.prevent_instructor_course_privilege_changes()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.current_user_role() = 'instructor' then
    new.instructor_id := old.instructor_id;
    new.price := old.price;
    new.status := old.status;
    new.is_featured := old.is_featured;
  end if;
  return new;
end;
$$;
drop trigger if exists prevent_instructor_course_privilege_changes on public.courses;
create trigger prevent_instructor_course_privilege_changes before update on public.courses for each row execute function public.prevent_instructor_course_privilege_changes();

drop policy if exists "courses: staff manage" on public.courses;
create policy "courses: admin manage" on public.courses for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "courses: instructor update assigned" on public.courses;
create policy "courses: instructor update assigned" on public.courses for update using (public.is_course_instructor(id)) with check (public.is_course_instructor(id));
drop policy if exists "courses: public read catalogue" on public.courses;
create policy "courses: public read catalogue" on public.courses for select using (status in ('coming-soon', 'available') or public.is_admin() or public.is_course_instructor(id));

drop policy if exists "enrollments: owner read" on public.enrollments;
create policy "enrollments: owner read" on public.enrollments for select using (student_id = auth.uid() or public.is_admin() or public.is_course_instructor(course_id));

drop policy if exists "submissions: owner manage" on public.assignment_submissions;
create policy "submissions: owner manage" on public.assignment_submissions for all using (student_id = auth.uid() or public.is_admin() or exists (select 1 from public.assignments a where a.id = assignment_id and public.is_course_instructor(a.course_id))) with check (student_id = auth.uid() or public.is_admin() or exists (select 1 from public.assignments a where a.id = assignment_id and public.is_course_instructor(a.course_id)));

drop policy if exists "modules: staff manage" on public.course_modules;
create policy "modules: staff manage" on public.course_modules for all using (public.is_admin() or public.is_course_instructor(course_id)) with check (public.is_admin() or public.is_course_instructor(course_id));
drop policy if exists "modules: public read published" on public.course_modules;
create policy "modules: authorised read" on public.course_modules for select using (public.is_admin() or public.is_course_instructor(course_id) or exists (select 1 from public.courses c where c.id = course_id and c.status = 'available'));
drop policy if exists "lessons: staff manage" on public.lessons;
create policy "lessons: staff manage" on public.lessons for all using (public.is_admin() or public.is_course_instructor(course_id)) with check (public.is_admin() or public.is_course_instructor(course_id));
drop policy if exists "lessons: enrolled or staff read" on public.lessons;
create policy "lessons: authorised read" on public.lessons for select using (public.is_admin() or public.is_course_instructor(course_id) or (is_published = true and exists (select 1 from public.enrollments e where e.course_id = lessons.course_id and e.student_id = auth.uid() and e.enrollment_status in ('enrolled','completed'))));
drop policy if exists "assignments: staff manage" on public.assignments;
create policy "assignments: staff manage" on public.assignments for all using (public.is_admin() or public.is_course_instructor(course_id)) with check (public.is_admin() or public.is_course_instructor(course_id));
