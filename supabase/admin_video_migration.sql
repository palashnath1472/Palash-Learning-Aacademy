-- Palash Learning Academy — Incremental Migration for Admin Video Management
-- Run this SQL in your Supabase Dashboard -> SQL Editor if you already ran supabase/schema.sql earlier.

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

create table if not exists public.lesson_videos (
  lesson_id text primary key,
  subject_id text not null check (subject_id in ('ICT', 'Accounting', 'Finance')),
  video_url text null,
  updated_by uuid null references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint lesson_videos_valid_url_check check (
    video_url is null
    or video_url ~* '^https?://.+'
  )
);

alter table public.lesson_videos enable row level security;

drop policy if exists "Anyone can view lesson videos" on public.lesson_videos;
create policy "Anyone can view lesson videos"
  on public.lesson_videos
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Only admins can insert lesson videos" on public.lesson_videos;
create policy "Only admins can insert lesson videos"
  on public.lesson_videos
  for insert
  to authenticated
  with check (public.is_admin_user());

drop policy if exists "Only admins can update lesson videos" on public.lesson_videos;
create policy "Only admins can update lesson videos"
  on public.lesson_videos
  for update
  to authenticated
  using (public.is_admin_user())
  with check (public.is_admin_user());

drop policy if exists "Only admins can delete lesson videos" on public.lesson_videos;
create policy "Only admins can delete lesson videos"
  on public.lesson_videos
  for delete
  to authenticated
  using (public.is_admin_user());

-- To promote your own registered instructor account to Admin (run manually with your registered email):
-- update public.profiles set role = 'admin' where email = 'your-admin-email@example.com';
