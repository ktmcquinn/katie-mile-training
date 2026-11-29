-- Kadence (Katie's training app) - Supabase schema
-- Run this once in your Supabase project's SQL Editor (New query → paste → Run).
-- Creates five tables and Row Level Security policies so each authenticated
-- user can only read/write their own training data.
-- Re-running this script is safe — it uses "create if not exists" and
-- drops/recreates the RLS policies so it's idempotent.

-- =========================================================================
-- 1) workouts: one row per logged workout (date, distance, pace, RPE, etc.)
-- Includes bike-specific metrics: avg_speed_mph, avg_speed_label, avg_power.
-- =========================================================================
create table if not exists public.workouts (
  user_id                uuid not null references auth.users(id) on delete cascade,
  date                   date not null,
  distance               numeric,
  duration_seconds       integer,
  pace_seconds_per_mile  numeric,
  pace_label             text,
  avg_speed_mph          numeric,
  avg_speed_label        text,
  avg_power              integer,
  rpe                    smallint check (rpe between 1 and 10),
  heart_rate             integer,
  notes                  text,
  logged_at              timestamptz default now(),
  primary key (user_id, date)
);
-- Add columns if upgrading an existing project (safe to re-run)
alter table public.workouts add column if not exists avg_speed_mph numeric;
alter table public.workouts add column if not exists avg_speed_label text;
alter table public.workouts add column if not exists avg_power integer;

-- =========================================================================
-- 2) completions: per-day section checkmarks (sections stored as JSONB)
-- =========================================================================
create table if not exists public.completions (
  user_id    uuid not null references auth.users(id) on delete cascade,
  date       date not null,
  sections   jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now(),
  primary key (user_id, date)
);

-- =========================================================================
-- 3) weights: weight log entries
-- =========================================================================
create table if not exists public.weights (
  user_id    uuid not null references auth.users(id) on delete cascade,
  date       date not null,
  weight     numeric not null,
  body_fat   numeric,
  logged_at  timestamptz default now(),
  primary key (user_id, date)
);

-- =========================================================================
-- 4) day_overrides: workout swaps (when you drag-and-drop to rearrange)
-- =========================================================================
create table if not exists public.day_overrides (
  user_id    uuid not null references auth.users(id) on delete cascade,
  date       date not null,
  title      text,
  detail     text,
  routines   jsonb,
  strength   text,
  updated_at timestamptz default now(),
  primary key (user_id, date)
);

-- =========================================================================
-- 5) exercise_logs: per-exercise tracking inside strength + mobility routines.
-- routine_key examples: "strength_A_full_gym", "strength_B_home", "pre_run".
-- exercise_key examples: "back_squat", "single_leg_rdl", "couch_stretch".
-- =========================================================================
create table if not exists public.exercise_logs (
  user_id       uuid not null references auth.users(id) on delete cascade,
  date          date not null,
  routine_key   text not null,
  exercise_key  text not null,
  completed     boolean default false,
  weight        numeric,
  reps          integer,
  notes         text,
  updated_at    timestamptz default now(),
  primary key (user_id, date, routine_key, exercise_key)
);
-- Per-set tracking for strength workouts. Each element is an object
-- { reps, weight, weightUnit, completed }. Older rows have null here,
-- which the client treats as "no per-set data yet, fall back to the
-- exercise-level fields above."
alter table public.exercise_logs add column if not exists sets jsonb;

-- =========================================================================
-- 8) strava_tokens: OAuth tokens for the user's Strava connection.
-- One row per user. expires_at is unix epoch seconds (Strava's format).
-- =========================================================================
create table if not exists public.strava_tokens (
  user_id        uuid primary key references auth.users(id) on delete cascade,
  access_token   text not null,
  refresh_token  text not null,
  expires_at     bigint not null,
  athlete_id     bigint,
  athlete_name   text,
  updated_at     timestamptz default now()
);

-- =========================================================================
-- 7) meals: food log entries (one row per meal/snack — multiple per day OK).
-- =========================================================================
create table if not exists public.meals (
  id          uuid primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  date        date not null,
  name        text,
  calories    integer,
  protein     numeric,
  carbs       numeric,
  fat         numeric,
  fiber       numeric,
  logged_at   timestamptz default now()
);
create index if not exists meals_user_date_idx on public.meals(user_id, date);
-- Columns added when wiring FatSecret nutrition lookups (safe to re-run):
--   sodium               — milligrams (FatSecret returns this for every food)
--   food_id              — FatSecret's stable food identifier (text), so we
--                          can re-fetch / refresh nutrition later if needed
--   brand                — brand name for branded items ("Pepperidge Farm")
--   serving_description  — human-readable serving ("1 oz", "30 pieces")
--   source               — origin of the row ("fatsecret" | "manual"), so we
--                          know what was looked up vs. hand-entered
alter table public.meals add column if not exists sodium               numeric;
alter table public.meals add column if not exists food_id              text;
alter table public.meals add column if not exists brand                text;
alter table public.meals add column if not exists serving_description  text;
alter table public.meals add column if not exists source               text default 'manual';

-- =========================================================================
-- 6) checkins: daily morning check-in (Body Battery, RHR, energy, period).
-- One row per day. cycle_phase is a free-form text — typical values:
-- 'none', 'spotting', 'light', 'medium', 'heavy'. (Tracks bleeding + flow
-- intensity, which is more useful than phase guesses for irregular cycles.)
-- =========================================================================
create table if not exists public.checkins (
  user_id      uuid not null references auth.users(id) on delete cascade,
  date         date not null,
  body_battery integer,
  resting_hr   integer,
  energy       smallint,
  cycle_phase  text,
  updated_at   timestamptz default now(),
  primary key (user_id, date)
);

-- =========================================================================
-- 8) saved_foods: searchable pantry of scanned/looked-up foods. One row per
-- product so a scan or USDA pick made on any device can be searched and
-- re-logged later without re-photographing the label. `key` is a stable
-- identity (lowercased name|brand|basis|calories) so re-scanning the same
-- product updates a single row. Values are the BASE nutrition (per_100g or
-- per_serving — see `basis`), which the app scales at log time.
-- =========================================================================
create table if not exists public.saved_foods (
  user_id    uuid not null references auth.users(id) on delete cascade,
  key        text not null,
  name       text,
  brand      text,
  serving    text,
  basis      text default 'unknown',   -- 'per_100g' | 'per_serving' | 'unknown'
  calories   integer,
  protein    numeric,
  carbs      numeric,
  fat        numeric,
  fiber      numeric,
  sodium     numeric,
  source     text default 'scan',      -- 'label_scan' | 'barcode' | 'usda' | 'scan'
  food_id    text,
  use_count  integer default 1,
  saved_at   timestamptz default now(),
  last_used  timestamptz default now(),
  primary key (user_id, key)
);
create index if not exists saved_foods_user_idx on public.saved_foods(user_id);

-- =========================================================================
-- Row Level Security (RLS): each user sees only their own data
-- =========================================================================
alter table public.workouts      enable row level security;
alter table public.completions   enable row level security;
alter table public.weights       enable row level security;
alter table public.day_overrides enable row level security;
alter table public.exercise_logs enable row level security;
alter table public.checkins      enable row level security;
alter table public.meals         enable row level security;
alter table public.saved_foods   enable row level security;
alter table public.strava_tokens enable row level security;

-- Drop any existing policies so this script is idempotent
drop policy if exists "own_workouts_select" on public.workouts;
drop policy if exists "own_workouts_modify" on public.workouts;
drop policy if exists "own_completions_select" on public.completions;
drop policy if exists "own_completions_modify" on public.completions;
drop policy if exists "own_weights_select" on public.weights;
drop policy if exists "own_weights_modify" on public.weights;
drop policy if exists "own_overrides_select" on public.day_overrides;
drop policy if exists "own_overrides_modify" on public.day_overrides;
drop policy if exists "own_exercise_logs_select" on public.exercise_logs;
drop policy if exists "own_exercise_logs_modify" on public.exercise_logs;
drop policy if exists "own_checkins_select" on public.checkins;
drop policy if exists "own_checkins_modify" on public.checkins;
drop policy if exists "own_meals_select" on public.meals;
drop policy if exists "own_meals_modify" on public.meals;
drop policy if exists "own_saved_foods_select" on public.saved_foods;
drop policy if exists "own_saved_foods_modify" on public.saved_foods;
drop policy if exists "own_strava_select" on public.strava_tokens;
drop policy if exists "own_strava_modify" on public.strava_tokens;

-- Recreate policies: users can SELECT their own rows and INSERT/UPDATE/DELETE
-- only rows where user_id matches their auth uid.
create policy "own_workouts_select" on public.workouts
  for select using (auth.uid() = user_id);
create policy "own_workouts_modify" on public.workouts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own_completions_select" on public.completions
  for select using (auth.uid() = user_id);
create policy "own_completions_modify" on public.completions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own_weights_select" on public.weights
  for select using (auth.uid() = user_id);
create policy "own_weights_modify" on public.weights
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own_overrides_select" on public.day_overrides
  for select using (auth.uid() = user_id);
create policy "own_overrides_modify" on public.day_overrides
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own_exercise_logs_select" on public.exercise_logs
  for select using (auth.uid() = user_id);
create policy "own_exercise_logs_modify" on public.exercise_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own_checkins_select" on public.checkins
  for select using (auth.uid() = user_id);
create policy "own_checkins_modify" on public.checkins
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own_meals_select" on public.meals
  for select using (auth.uid() = user_id);
create policy "own_meals_modify" on public.meals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own_saved_foods_select" on public.saved_foods
  for select using (auth.uid() = user_id);
create policy "own_saved_foods_modify" on public.saved_foods
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own_strava_select" on public.strava_tokens
  for select using (auth.uid() = user_id);
create policy "own_strava_modify" on public.strava_tokens
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- =========================================================================
-- Done! You can now connect the app from the Cloud Sync section.
-- =========================================================================

-- Daily calorie targets (read by the habit app to check "stayed under goal")
create table if not exists public.daily_targets (
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  calorie_goal integer,
  calories_eaten integer,
  updated_at timestamptz default now(),
  primary key (user_id, date)
);
alter table public.daily_targets enable row level security;
create policy "daily_targets_select_own" on public.daily_targets for select using (auth.uid() = user_id);
create policy "daily_targets_insert_own" on public.daily_targets for insert with check (auth.uid() = user_id);
create policy "daily_targets_update_own" on public.daily_targets for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "daily_targets_delete_own" on public.daily_targets for delete using (auth.uid() = user_id);
