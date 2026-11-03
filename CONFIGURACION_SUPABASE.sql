-- LEGADO V0.5: NO usar con la aplicación V0.6. Ver supabase/migrations/202611030001_fleet.sql
-- SALBOVINA Móvil 0.5 - Ejecútalo UNA sola vez en un proyecto NUEVO de Supabase.
-- NO ejecutes este script en una base que ya contenga tablas con estos nombres.
-- Este script no crea usuarios ni asigna privilegios administrativos a nadie.
-- Crea usuarios desde Authentication > Users y promociona a un admin manualmente.

create schema if not exists private;

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  display_name text not null default '',
  role text not null default 'conductor' check (role in ('conductor','administracion')),
  created_at timestamptz not null default now()
);

create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists(select 1 from public.profiles p where p.user_id=(select auth.uid()) and p.role='administracion');
$$;
revoke all on function private.is_admin() from public;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

create or replace function private.provision_profile()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles(user_id,email,display_name,role)
  values(new.id,coalesce(new.email,''),coalesce(new.raw_user_meta_data->>'name',''), 'conductor');
  return new;
end;
$$;
revoke all on function private.provision_profile() from public;
create trigger on_auth_user_created_salbovina
  after insert on auth.users for each row execute function private.provision_profile();

create table public.vehicles (
 id uuid primary key,
 plate text not null unique,
 brand text not null,
 model text not null,
 year integer not null check (year between 1950 and 2100),
 category text not null default 'Camión',
 km bigint not null default 0 check(km>=0),
 soat_until date,
 tecnic_until date,
 notes text not null default '',
 created_at timestamptz not null default now()
);
create table public.drivers (
 id uuid primary key,
 name text not null,
 document text not null default '',
 phone text not null default '',
 vehicle_id uuid references public.vehicles(id) on delete set null,
 user_id uuid unique references public.profiles(user_id) on delete set null,
 created_at timestamptz not null default now()
);
create index on public.drivers(vehicle_id);

create table public.inspections (
 id uuid primary key,
 date timestamptz not null default now(),
 km bigint not null check (km>=0),
 results jsonb not null default '{}'::jsonb,
 notes text not null default '',
 has_fault boolean not null default false,
 vehicle_id uuid not null references public.vehicles(id),
 driver_id uuid not null references public.drivers(id),
 created_by uuid not null default auth.uid() references auth.users(id),
 created_at timestamptz not null default now()
);
create index on public.inspections(driver_id);
create index on public.inspections(vehicle_id);
create table public.maintenances (
 id uuid primary key,
 date timestamptz not null default now(),
 kind text not null,
 km bigint not null check(km>=0),
 cost numeric(14,2) not null check(cost>=0),
 description text not null default '',
 vehicle_id uuid not null references public.vehicles(id),
 driver_id uuid not null references public.drivers(id),
 created_by uuid not null default auth.uid() references auth.users(id),
 created_at timestamptz not null default now()
);
create index on public.maintenances(driver_id);
create table public.fault_reviews (
 inspection_id uuid primary key references public.inspections(id) on delete cascade,
 status text not null check(status in ('pendiente','en_revision','atendida')),
 note text not null default '',
 updated_at timestamptz not null default now(),
 history jsonb not null default '[]'::jsonb
);

-- RLS activada en TODAS las tablas con datos empresariales.
alter table public.profiles enable row level security;
alter table public.vehicles enable row level security;
alter table public.drivers enable row level security;
alter table public.inspections enable row level security;
alter table public.maintenances enable row level security;
alter table public.fault_reviews enable row level security;

-- No hay acceso de lectura/escritura por usuarios anónimos.
revoke all on all tables in schema public from anon;
grant select on public.profiles,public.vehicles,public.drivers,public.inspections,public.maintenances,public.fault_reviews to authenticated;
grant insert,update on public.vehicles,public.drivers,public.fault_reviews to authenticated;
grant insert on public.inspections,public.maintenances to authenticated;
-- Nadie puede actualizar su propio perfil ni elevarse a administrador desde la aplicación.

create policy profiles_read on public.profiles for select to authenticated
 using (user_id=(select auth.uid()) or (select private.is_admin()));

create policy vehicles_read on public.vehicles for select to authenticated
 using ((select private.is_admin()) or exists (
  select 1 from public.drivers d where d.vehicle_id=vehicles.id and d.user_id=(select auth.uid())
 ));
create policy vehicles_admin_insert on public.vehicles for insert to authenticated
 with check ((select private.is_admin()));
create policy vehicles_admin_update on public.vehicles for update to authenticated
 using ((select private.is_admin())) with check ((select private.is_admin()));

create policy drivers_read on public.drivers for select to authenticated
 using ((select private.is_admin()) or user_id=(select auth.uid()));
create policy drivers_admin_insert on public.drivers for insert to authenticated
 with check ((select private.is_admin()));
create policy drivers_admin_update on public.drivers for update to authenticated
 using ((select private.is_admin())) with check ((select private.is_admin()));

create policy inspections_read on public.inspections for select to authenticated
 using ((select private.is_admin()) or exists(
  select 1 from public.drivers d where d.id=inspections.driver_id and d.user_id=(select auth.uid())
 ));
create policy inspections_driver_insert on public.inspections for insert to authenticated
 with check (created_by=(select auth.uid()) and exists(
  select 1 from public.drivers d where d.id=inspections.driver_id and d.user_id=(select auth.uid()) and d.vehicle_id=inspections.vehicle_id
 ));

create policy maintenances_read on public.maintenances for select to authenticated
 using ((select private.is_admin()) or exists(
  select 1 from public.drivers d where d.id=maintenances.driver_id and d.user_id=(select auth.uid())
 ));
create policy maintenances_driver_insert on public.maintenances for insert to authenticated
 with check (created_by=(select auth.uid()) and exists(
  select 1 from public.drivers d where d.id=maintenances.driver_id and d.user_id=(select auth.uid()) and d.vehicle_id=maintenances.vehicle_id
 ));

create policy fault_reviews_read on public.fault_reviews for select to authenticated
 using ((select private.is_admin()) or exists (
   select 1 from public.inspections i join public.drivers d on d.id=i.driver_id
   where i.id=fault_reviews.inspection_id and d.user_id=(select auth.uid())
 ));
create policy fault_reviews_admin_insert on public.fault_reviews for insert to authenticated
 with check ((select private.is_admin()));
create policy fault_reviews_admin_update on public.fault_reviews for update to authenticated
 using ((select private.is_admin())) with check ((select private.is_admin()));

-- DESPUÉS de crear tu primer usuario en Authentication > Users:
-- 1) Abre Table Editor > profiles y comprueba que exista.
-- 2) Para convertir SOLO TU usuario en administrador, ejecuta una vez:
-- update public.profiles set role='administracion', display_name='Administrador SALBOVINA'
-- where email='TU_CORREO_REAL@EJEMPLO.COM';
-- 3) El resto de los usuarios nuevos serán conductores por defecto.
-- 4) En Authentication > Providers > Email, deshabilita el registro abierto
--    si solo administración creará cuentas para personal autorizado.
