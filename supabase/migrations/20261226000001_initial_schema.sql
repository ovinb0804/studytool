-- Migration 001: GCE A/L StudyTool Schema + Storage + RLS (Idempotent)
-- Safe to run via `npx supabase db push` OR in the Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- 1. Profiles (extends auth.users from Google OAuth)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  medium text not null default 'english',
  exam_year integer not null default 2027,
  theme text not null default 'light' check (theme in ('light', 'dark', 'night')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Ensure theme column exists if table was created earlier
alter table public.profiles
  add column if not exists theme text not null default 'light';

-- 2. Syllabus Units & Pre-seeded Resource Book Excerpts
create table if not exists public.syllabus_units (
  id text primary key,
  subject text not null check (subject in ('combined_maths', 'physics', 'chemistry')),
  paper_part text,
  unit_number integer not null,
  title text not null,
  grade integer not null check (grade in (12, 13)),
  term_label text not null,
  primary_term integer not null check (primary_term in (1, 2, 3)),
  periods integer not null default 0,
  competency_code text,
  learning_outcomes text[] not null default '{}',
  key_formulas text[] not null default '{}',
  resource_book_summary text not null default '',
  resource_book_full_text text not null default '',
  question_styles text[] not null default '{}',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 3. Weekly Tuition Timetable Slots
create table if not exists public.timetable_slots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  subject text not null check (subject in ('combined_maths', 'physics', 'chemistry')),
  class_name text not null,
  teacher_name text not null default '',
  day_of_week integer not null check (day_of_week between 0 and 6),
  start_time text not null,
  end_time text not null,
  default_mode text not null default 'handwritten_notes' check (default_mode in ('handwritten_notes', 'pdf_and_sums', 'worked_sums')),
  created_at timestamptz not null default now()
);

-- 4. Daily Class Sessions
create table if not exists public.class_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  slot_id uuid references public.timetable_slots (id) on delete set null,
  subject text not null check (subject in ('combined_maths', 'physics', 'chemistry')),
  session_date date not null,
  status text not null default 'pending' check (status in ('pending', 'submitted', 'skipped')),
  unit_id text references public.syllabus_units (id) on delete set null,
  skip_reason text,
  created_at timestamptz not null default now(),
  unique (user_id, slot_id, session_date)
);

-- 5. Note / PDF / Sums Submissions + AI Analysis
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  session_id uuid references public.class_sessions (id) on delete set null,
  subject text not null check (subject in ('combined_maths', 'physics', 'chemistry')),
  unit_id text references public.syllabus_units (id) on delete set null,
  submission_mode text not null default 'handwritten_notes' check (submission_mode in ('handwritten_notes', 'pdf_and_sums', 'worked_sums')),
  title text not null,
  media_files jsonb not null default '[]'::jsonb,
  ai_summary_md text not null default '',
  worked_sums_md text not null default '',
  detected_topics text[] not null default '{}',
  coverage_gaps text[] not null default '{}',
  legibility_warnings text[] not null default '{}',
  student_notes text not null default '',
  ai_model text,
  submitted_at timestamptz not null default now()
);

-- 6. User Unit Progress
create table if not exists public.unit_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  unit_id text not null references public.syllabus_units (id) on delete cascade,
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'completed')),
  completed_at timestamptz,
  primary key (user_id, unit_id)
);

-- 7. User Custom Resource Book Excerpts (per user so students don't overwrite each other)
create table if not exists public.user_resource_notes (
  user_id uuid not null references auth.users (id) on delete cascade,
  unit_id text not null references public.syllabus_units (id) on delete cascade,
  content text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, unit_id)
);

-- 8. Past A/L Papers Metadata
create table if not exists public.past_papers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  subject text not null check (subject in ('combined_maths', 'physics', 'chemistry')),
  year integer not null,
  paper_label text not null,
  paper_storage_path text,
  marking_scheme_path text,
  question_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- 9. Unified Question Pool
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users (id) on delete cascade,
  source_type text not null check (source_type in ('daily_note', 'unit_ai', 'past_paper', 'term_test_ai')),
  subject text not null check (subject in ('combined_maths', 'physics', 'chemistry')),
  unit_id text not null references public.syllabus_units (id) on delete cascade,
  submission_id uuid references public.submissions (id) on delete cascade,
  past_paper_id uuid references public.past_papers (id) on delete set null,
  paper_part text not null default 'MCQ',
  question_type text not null check (question_type in ('mcq', 'structured')),
  difficulty text not null default 'medium' check (difficulty in ('easy', 'medium', 'hard')),
  year integer,
  marks integer not null default 1,
  prompt_md text not null,
  options_json jsonb,
  correct_option_index integer,
  hint_md text,
  answer_md text not null,
  explanation_md text not null,
  concept_tag text,
  diagram_url text,
  created_at timestamptz not null default now()
);

-- 10. Quiz & Term Test Attempts
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  mode text not null default 'tutor' check (mode in ('tutor', 'exam')),
  quiz_kind text not null check (quiz_kind in ('daily_note', 'unit_unlock', 'term_test')),
  subject text not null check (subject in ('combined_maths', 'physics', 'chemistry')),
  unit_ids text[] not null default '{}',
  question_ids uuid[] not null default '{}',
  answers_json jsonb not null default '{}'::jsonb,
  score integer not null default 0,
  total_marks integer not null default 0,
  duration_seconds integer,
  started_at timestamptz not null default now(),
  completed_at timestamptz
);

-- Indexes
create index if not exists idx_syllabus_subject on public.syllabus_units (subject, sort_order);
create index if not exists idx_timetable_user on public.timetable_slots (user_id, day_of_week);
create index if not exists idx_sessions_user_date on public.class_sessions (user_id, session_date desc);
create index if not exists idx_submissions_user on public.submissions (user_id, submitted_at desc);
create index if not exists idx_questions_unit_source on public.questions (unit_id, source_type);
create index if not exists idx_attempts_user on public.quiz_attempts (user_id, started_at desc);

-- Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.syllabus_units enable row level security;
alter table public.timetable_slots enable row level security;
alter table public.class_sessions enable row level security;
alter table public.submissions enable row level security;
alter table public.unit_progress enable row level security;
alter table public.user_resource_notes enable row level security;
alter table public.past_papers enable row level security;
alter table public.questions enable row level security;
alter table public.quiz_attempts enable row level security;

drop policy if exists "profiles_own" on public.profiles;
create policy "profiles_own" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "syllabus_read_all" on public.syllabus_units;
create policy "syllabus_read_all" on public.syllabus_units
  for select using (true);

drop policy if exists "timetable_own" on public.timetable_slots;
create policy "timetable_own" on public.timetable_slots
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "sessions_own" on public.class_sessions;
create policy "sessions_own" on public.class_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "submissions_own" on public.submissions;
create policy "submissions_own" on public.submissions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "unit_progress_own" on public.unit_progress;
create policy "unit_progress_own" on public.unit_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "user_resource_notes_own" on public.user_resource_notes;
create policy "user_resource_notes_own" on public.user_resource_notes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "past_papers_read" on public.past_papers;
create policy "past_papers_read" on public.past_papers
  for select using (user_id is null or auth.uid() = user_id);

drop policy if exists "past_papers_write" on public.past_papers;
create policy "past_papers_write" on public.past_papers
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "questions_read" on public.questions;
create policy "questions_read" on public.questions
  for select using (owner_id is null or auth.uid() = owner_id);

drop policy if exists "questions_write" on public.questions;
create policy "questions_write" on public.questions
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "attempts_own" on public.quiz_attempts;
create policy "attempts_own" on public.quiz_attempts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Auto-create profile on Google Sign-Up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture', '')
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = coalesce(nullif(excluded.full_name, ''), public.profiles.full_name),
    avatar_url = coalesce(nullif(excluded.avatar_url, ''), public.profiles.avatar_url),
    updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Private Storage bucket for uploaded notebook photos and Physics PDFs
insert into storage.buckets (id, name, public)
values ('study-media', 'study-media', false)
on conflict (id) do nothing;

drop policy if exists "study_media_select_own" on storage.objects;
create policy "study_media_select_own" on storage.objects
  for select using (bucket_id = 'study-media' and auth.uid()::text = (storage.foldername(name))[1]);

drop policy if exists "study_media_insert_own" on storage.objects;
create policy "study_media_insert_own" on storage.objects
  for insert with check (bucket_id = 'study-media' and auth.uid()::text = (storage.foldername(name))[1]);

drop policy if exists "study_media_delete_own" on storage.objects;
create policy "study_media_delete_own" on storage.objects
  for delete using (bucket_id = 'study-media' and auth.uid()::text = (storage.foldername(name))[1]);
