-- Explicit, account-specific exception authorized by the owner. No Auth factors changed.
begin;
create table public.username_login_aliases (
 user_id uuid primary key references auth.users(id) on delete cascade,
 username text not null unique check (username ~ '^[a-z][a-z0-9_]{2,31}$'),
 created_at timestamptz not null default now()
);
alter table public.username_login_aliases enable row level security;
revoke all on public.username_login_aliases from public, anon, authenticated;
grant select on public.username_login_aliases to service_role;

-- UUID verified against auth.users and profiles before applying this migration.
-- Fresh local installations do not create an account or assign any roles.
insert into public.username_login_aliases(user_id,username)
select user_id,'salbovina' from public.profiles
where user_id='4b0d4fa0-a75a-4f7a-88d3-f689eeb895f1'::uuid and role='administracion';

create function private.mfa_exempt() returns boolean
language sql stable security invoker set search_path='' as $$
 select coalesce(auth.uid()='4b0d4fa0-a75a-4f7a-88d3-f689eeb895f1'::uuid
   and private.current_role()='administracion',false)
$$;
revoke all on function private.mfa_exempt() from public, anon, authenticated;
grant execute on function private.mfa_exempt() to authenticated;

-- Existing RLS, Storage and mutation RPCs all use this gate. Their role/ownership
-- restrictions remain unchanged; only this UUID may act as staff at AAL1.
create or replace function private.staff() returns boolean
language sql stable security definer set search_path='' as $$
 select private.current_role() in ('administracion','sst','gerencia') and
 (coalesce(auth.jwt()->>'aal','')='aal2' or
  (coalesce(auth.jwt()->>'aal','')='aal1' and private.mfa_exempt()))
$$;

-- No user_id/email argument: callers can inspect only their own requirement.
create function public.requires_mfa() returns boolean
language sql stable security invoker set search_path='' as $$
 select case when auth.uid() is null then true
 else coalesce(private.current_role()<>'conductor',true) and not private.mfa_exempt() end
$$;
revoke all on function public.requires_mfa() from public, anon, authenticated;
grant execute on function public.requires_mfa() to authenticated;
commit;
