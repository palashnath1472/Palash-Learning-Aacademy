-- Palash Learning Academy — Supabase PostgreSQL & Row-Level Security (RLS) Schema
-- Run this SQL in your Supabase Project SQL Editor after enabling Email Authentication.

-- 1. Profiles table (Strict separation between 'student' and 'admin' roles)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  academic_level text not null default 'HSC (একাদশ-দ্বাদশ)',
  institution text not null default '',
  phone text not null default '',
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Students can view only their own profile
create policy "Students can view own profile"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

-- Students can update only their own profile fields and NEVER elevate role to admin
create policy "Students can update own student profile"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id and role = 'student')
  with check (auth.uid() = id and role = 'student');

-- Trigger to safely provision a 'student' profile upon Supabase Auth signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, academic_level, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Student'),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'academic_level', 'HSC (একাদশ-দ্বাদশ)'),
    'student' -- Always enforce 'student' role on public registration
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Course Enrollments (ICT, Accounting, Finance)
create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  subject_id text not null check (subject_id in ('ICT', 'Accounting', 'Finance')),
  enrolled_at timestamptz not null default now(),
  unique (student_id, subject_id)
);

alter table public.enrollments enable row level security;

create policy "Students manage own enrollments"
  on public.enrollments
  for all
  to authenticated
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id);

-- 3. Lesson Completion Tracking
create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  subject_id text not null check (subject_id in ('ICT', 'Accounting', 'Finance')),
  completed boolean not null default true,
  completed_at timestamptz not null default now(),
  unique (student_id, lesson_id)
);

alter table public.lesson_progress enable row level security;

create policy "Students manage own lesson progress"
  on public.lesson_progress
  for all
  to authenticated
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id);

-- 4. Quiz Result History
create table if not exists public.quiz_results (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  lesson_title text not null,
  subject_id text not null check (subject_id in ('ICT', 'Accounting', 'Finance')),
  score integer not null check (score >= 0),
  total_questions integer not null check (total_questions > 0),
  submitted_at timestamptz not null default now()
);

alter table public.quiz_results enable row level security;

create policy "Students view and insert own quiz results"
  on public.quiz_results
  for select
  to authenticated
  using (auth.uid() = student_id);

create policy "Students insert own quiz results"
  on public.quiz_results
  for insert
  to authenticated
  with check (auth.uid() = student_id);

-- 5. Lesson Video URLs (Publicly readable; writable ONLY by verified 'admin' role)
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

create policy "Anyone can view lesson videos"
  on public.lesson_videos
  for select
  to anon, authenticated
  using (true);

create policy "Only admins can insert lesson videos"
  on public.lesson_videos
  for insert
  to authenticated
  with check (public.is_admin_user());

create policy "Only admins can update lesson videos"
  on public.lesson_videos
  for update
  to authenticated
  using (public.is_admin_user())
  with check (public.is_admin_user());

create policy "Only admins can delete lesson videos"
  on public.lesson_videos
  for delete
  to authenticated
  using (public.is_admin_user());

-- 6. Read-only Admin Panel Access Policies (Strictly gated by public.is_admin_user())
create policy "Admins can view all profiles"
  on public.profiles
  for select
  to authenticated
  using (public.is_admin_user());

create policy "Admins can view all enrollments"
  on public.enrollments
  for select
  to authenticated
  using (public.is_admin_user());

create policy "Admins can view all lesson progress"
  on public.lesson_progress
  for select
  to authenticated
  using (public.is_admin_user());

create policy "Admins can view all quiz results"
  on public.quiz_results
  for select
  to authenticated
  using (public.is_admin_user());

