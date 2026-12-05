create extension if not exists pgcrypto;

create table if not exists public.tasks (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 title text not null, minutes integer not null default 30 check(minutes between 1 and 1440),
 priority integer not null default 2 check(priority between 1 and 3), category text, due_date date,
 completed_at timestamptz, completed_date date, created_at timestamptz not null default now()
);
create table if not exists public.beers (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 name text not null, style text, recipe text, status text not null default 'planned' check(status in ('planned','brewed')),
 rating integer check(rating between 1 and 10), created_at timestamptz not null default now()
);
create table if not exists public.daily_reviews (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 review_date date not null, answer1 text, answer2 text, answer3 text, answer4 text, answer5 text,
 created_at timestamptz not null default now(), unique(user_id,review_date)
);
create table if not exists public.ideas (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 text text not null, created_at timestamptz not null default now()
);

alter table public.tasks enable row level security;
alter table public.beers enable row level security;
alter table public.daily_reviews enable row level security;
alter table public.ideas enable row level security;

drop policy if exists "owner tasks" on public.tasks;
drop policy if exists "owner beers" on public.beers;
drop policy if exists "owner reviews" on public.daily_reviews;
drop policy if exists "owner ideas" on public.ideas;
create policy "owner tasks" on public.tasks for all to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "owner beers" on public.beers for all to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "owner reviews" on public.daily_reviews for all to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "owner ideas" on public.ideas for all to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);

grant select,insert,update,delete on public.tasks,public.beers,public.daily_reviews,public.ideas to authenticated;
