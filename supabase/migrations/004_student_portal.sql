-- Lambo Code Academy — Migration 004: student portal

alter table public.profiles add column if not exists display_name text;
alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists country text;
alter table public.profiles add column if not exists bio text;
alter table public.profiles add column if not exists date_of_birth date;
alter table public.profiles add column if not exists portfolio_url text;

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  message text not null default '',
  type text not null default 'account' check (type in ('enrolment', 'lesson', 'assignment', 'announcement', 'account')),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_created_idx on public.notifications(user_id, created_at desc);
create index if not exists notifications_user_unread_idx on public.notifications(user_id, is_read);
alter table public.notifications enable row level security;

drop policy if exists "notifications: owner read" on public.notifications;
create policy "notifications: owner read" on public.notifications for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "notifications: owner update" on public.notifications;
create policy "notifications: owner update" on public.notifications for update using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "notifications: staff create" on public.notifications;
create policy "notifications: staff create" on public.notifications for insert with check (public.is_admin() or public.is_instructor_or_admin());
drop policy if exists "notifications: admin delete" on public.notifications;
create policy "notifications: admin delete" on public.notifications for delete using (public.is_admin());

insert into storage.buckets (id, name, public) values ('profile-avatars', 'profile-avatars', false)
on conflict (id) do update set public = false;
drop policy if exists "storage: owner upload avatar" on storage.objects;
create policy "storage: owner upload avatar" on storage.objects for insert to authenticated with check (bucket_id = 'profile-avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "storage: owner read avatar" on storage.objects;
create policy "storage: owner read avatar" on storage.objects for select to authenticated using (bucket_id = 'profile-avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "storage: owner update avatar" on storage.objects;
create policy "storage: owner update avatar" on storage.objects for update to authenticated using (bucket_id = 'profile-avatars' and (storage.foldername(name))[1] = auth.uid()::text) with check (bucket_id = 'profile-avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "storage: owner delete avatar" on storage.objects;
create policy "storage: owner delete avatar" on storage.objects for delete to authenticated using (bucket_id = 'profile-avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "submissions: owner manage" on public.assignment_submissions;
create policy "submissions: owner manage" on public.assignment_submissions for all using (
  (student_id = auth.uid() and exists (select 1 from public.assignments a join public.enrollments e on e.course_id = a.course_id where a.id = assignment_id and e.student_id = auth.uid()))
  or public.is_admin()
  or (public.is_instructor_or_admin() and exists (select 1 from public.assignments a join public.courses c on c.id = a.course_id where a.id = assignment_id and c.instructor_id = auth.uid()))
) with check (student_id = auth.uid() and exists (select 1 from public.assignments a join public.enrollments e on e.course_id = a.course_id where a.id = assignment_id and e.student_id = auth.uid()));
