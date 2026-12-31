-- KlarPlan: Lagerbestand
create table if not exists public.kp_inventory (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null check (category in ('malz','hopfen','hefe','weitere')),
  name text not null,
  manufacturer text,
  amount numeric(12,2) not null default 0 check (amount >= 0),
  unit text not null check (unit in ('g','Pack')),
  created_at timestamptz not null default now(),
  unique (user_id, category, name)
);

alter table public.kp_inventory enable row level security;

drop policy if exists "Users can view own inventory" on public.kp_inventory;
create policy "Users can view own inventory" on public.kp_inventory
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "Users can insert own inventory" on public.kp_inventory;
create policy "Users can insert own inventory" on public.kp_inventory
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "Users can update own inventory" on public.kp_inventory;
create policy "Users can update own inventory" on public.kp_inventory
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users can delete own inventory" on public.kp_inventory;
create policy "Users can delete own inventory" on public.kp_inventory
  for delete to authenticated using (auth.uid() = user_id);
