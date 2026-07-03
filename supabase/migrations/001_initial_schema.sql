-- GrabeLeads schema
create type public.job_status as enum ('running', 'done', 'failed');
create type public.email_status as enum ('pending', 'checking', 'verified', 'invalid');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  credits int not null default 500,
  plan text not null default 'free',
  email_verification_api_key text,
  created_at timestamptz not null default now()
);

create table public.scrape_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  query text not null,
  departements text[] not null default '{}',
  status public.job_status not null default 'running',
  leads_found int not null default 0,
  created_at timestamptz not null default now()
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.scrape_jobs(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  business_name text not null,
  email text,
  phone text,
  website text,
  address text,
  departement_code text not null,
  lat float8,
  lng float8,
  email_status public.email_status not null default 'pending',
  created_at timestamptz not null default now()
);

create table public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  delta int not null,
  reason text not null,
  created_at timestamptz not null default now()
);

create table public.signup_codes (
  code text primary key,
  used_by uuid references public.profiles(id),
  expires_at timestamptz
);

-- Indexes
create index idx_leads_job_id on public.leads(job_id);
create index idx_leads_user_id on public.leads(user_id);
create index idx_scrape_jobs_user_id on public.scrape_jobs(user_id);
create index idx_credit_transactions_user_id on public.credit_transactions(user_id);

-- RLS
alter table public.profiles enable row level security;
alter table public.scrape_jobs enable row level security;
alter table public.leads enable row level security;
alter table public.credit_transactions enable row level security;
alter table public.signup_codes enable row level security;

create policy "Users read own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Users read own jobs" on public.scrape_jobs
  for select using (auth.uid() = user_id);

create policy "Users insert own jobs" on public.scrape_jobs
  for insert with check (auth.uid() = user_id);

create policy "Users read own leads" on public.leads
  for select using (auth.uid() = user_id);

create policy "Users read own transactions" on public.credit_transactions
  for select using (auth.uid() = user_id);

-- Service role handles inserts on leads/transactions via edge functions

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, credits, plan)
  values (new.id, new.email, 500, 'free');

  insert into public.credit_transactions (user_id, delta, reason)
  values (new.id, 500, 'Crédits de bienvenue');

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Realtime
alter publication supabase_realtime add table public.leads;
