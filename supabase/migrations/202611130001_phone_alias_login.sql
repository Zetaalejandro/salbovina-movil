-- Private aliases for phone + password login, no SMS provider.
create table if not exists public.phone_login_aliases (
  user_id uuid primary key references auth.users(id) on delete cascade,
  phone_e164 text not null unique check (phone_e164 ~ '^\+573[0-9]{9}$'),
  created_at timestamptz not null default now()
);
alter table public.phone_login_aliases enable row level security;
revoke all on public.phone_login_aliases from public, anon, authenticated;
grant select, insert, update, delete on public.phone_login_aliases to service_role;

create table if not exists public.phone_login_attempts (
  attempt_key text primary key check (length(attempt_key) between 16 and 128),
  attempts integer not null check (attempts >= 0),
  expires_at timestamptz not null
);
alter table public.phone_login_attempts enable row level security;
revoke all on public.phone_login_attempts from public, anon, authenticated;
grant select, insert, update, delete on public.phone_login_attempts to service_role;

create or replace function public.claim_phone_login_attempt(
  p_key text, p_window_seconds integer, p_limit integer
) returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare n integer;
begin
  if p_key is null or length(p_key)<16 or length(p_key)>128 or
     p_window_seconds<60 or p_window_seconds>86400 or
     p_limit<1 or p_limit>200 then
    return false;
  end if;
  insert into public.phone_login_attempts as t(attempt_key,attempts,expires_at)
  values(p_key,1,now()+make_interval(secs=>p_window_seconds))
  on conflict(attempt_key) do update
    set attempts=case when t.expires_at<=now() then 1 else t.attempts+1 end,
        expires_at=case when t.expires_at<=now()
                        then now()+make_interval(secs=>p_window_seconds)
                        else t.expires_at end
  returning attempts into n;
  return n<=p_limit;
end
$$;
revoke all on function public.claim_phone_login_attempt(text,integer,integer)
  from public, anon, authenticated;
grant execute on function public.claim_phone_login_attempt(text,integer,integer)
  to service_role;
