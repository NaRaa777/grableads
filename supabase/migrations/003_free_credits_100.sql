-- Reduce signup welcome credits from 500 to 100
alter table public.profiles alter column credits set default 100;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, credits, plan)
  values (new.id, new.email, 100, 'free');

  insert into public.credit_transactions (user_id, delta, reason)
  values (new.id, 100, 'Crédits de bienvenue');

  return new;
end;
$$;
