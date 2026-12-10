-- Palash Learning Academy — Admin Panel Read-Only RLS Migration
-- Run this SQL in Supabase Dashboard -> SQL Editor to enable Admin Panel analytics
-- (Student Roster, Course Enrollments, Lesson Progress, and Quiz History).
-- Requires public.is_admin_user() from supabase/admin_video_migration.sql or supabase/schema.sql.

create or replace function public.is_admin_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles"
  on public.profiles
  for select
  to authenticated
  using (public.is_admin_user());

drop policy if exists "Admins can view all enrollments" on public.enrollments;
create policy "Admins can view all enrollments"
  on public.enrollments
  for select
  to authenticated
  using (public.is_admin_user());

drop policy if exists "Admins can view all lesson progress" on public.lesson_progress;
create policy "Admins can view all lesson progress"
  on public.lesson_progress
  for select
  to authenticated
  using (public.is_admin_user());

drop policy if exists "Admins can view all quiz results" on public.quiz_results;
create policy "Admins can view all quiz results"
  on public.quiz_results
  for select
  to authenticated
  using (public.is_admin_user());
