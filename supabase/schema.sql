-- AI Trend Monitor Schema

create table if not exists repositories (
  id text primary key,
  name text not null,
  owner text not null,
  description text,
  star_count integer not null default 0,
  fork_count integer not null default 0,
  growth_rate float not null default 0,
  growth_delta integer not null default 0,
  topics text[] not null default '{}',
  language text,
  ai_summary text,
  homepage text,
  github_url text not null,
  avatar_url text,
  last_updated timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists star_history (
  id uuid primary key default gen_random_uuid(),
  repo_id text not null references repositories(id) on delete cascade,
  star_count integer not null,
  recorded_at timestamptz not null default now()
);

create index if not exists idx_star_history_repo_id on star_history(repo_id);
create index if not exists idx_star_history_recorded_at on star_history(recorded_at);

create table if not exists user_watchlists (
  user_id uuid not null references auth.users(id) on delete cascade,
  repo_id text not null references repositories(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, repo_id)
);

create index if not exists idx_watchlist_user_id on user_watchlists(user_id);

-- RLS
alter table repositories enable row level security;
alter table star_history enable row level security;
alter table user_watchlists enable row level security;

-- Public read on repositories and star_history
create policy "Public read repositories"
  on repositories for select using (true);

create policy "Public read star history"
  on star_history for select using (true);

-- Service role can insert/update repositories
create policy "Service role write repositories"
  on repositories for all using (auth.role() = 'service_role');

create policy "Service role write star history"
  on star_history for all using (auth.role() = 'service_role');

-- Users manage their own watchlist
create policy "Users read own watchlist"
  on user_watchlists for select using (auth.uid() = user_id);

create policy "Users insert own watchlist"
  on user_watchlists for insert with check (auth.uid() = user_id);

create policy "Users delete own watchlist"
  on user_watchlists for delete using (auth.uid() = user_id);
