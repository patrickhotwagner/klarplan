-- KlarPlan: separate alcohol tracking table
create table if not exists public.kp_alcohol_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_date date not null,
  drink text not null check (drink in ('Bier','Wein','Met','Whisky/Gin','Likör','Aperol/Suser','Heute nichts getrunken')),
  amount_dl numeric(7,2) not null default 0 check (amount_dl >= 0),
  created_at timestamptz not null default now(),
  constraint kp_alcohol_zero_check check (drink <> 'Heute nichts getrunken' or amount_dl = 0)
);

create index if not exists kp_alcohol_entries_user_date_idx
  on public.kp_alcohol_entries (user_id, entry_date desc);

alter table public.kp_alcohol_entries enable row level security;

drop policy if exists "Users can read own alcohol entries" on public.kp_alcohol_entries;
create policy "Users can read own alcohol entries"
  on public.kp_alcohol_entries for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can add own alcohol entries" on public.kp_alcohol_entries;
create policy "Users can add own alcohol entries"
  on public.kp_alcohol_entries for insert to authenticated
  with check (auth.uid() = user_id);

-- Deliberately no UPDATE or DELETE policy: existing records cannot be reduced or deleted in the app.
grant select, insert on public.kp_alcohol_entries to authenticated;
