-- AI scoring & pitch columns on leads
alter table public.leads
  add column if not exists ai_score int,
  add column if not exists ai_score_reason text,
  add column if not exists ai_pitch text,
  add column if not exists ai_pitch_generated_at timestamptz;

-- AI credits (Pro plans only)
alter table public.profiles
  add column if not exists ai_credits int not null default 0;

-- Grant initial AI credits to existing Pro subscribers
update public.profiles
set ai_credits = 20
where plan in ('pro', 'enterprise', 'business') and ai_credits = 0;
