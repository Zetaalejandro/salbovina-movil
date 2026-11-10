begin;
-- Objetos inmutables; solamente son legibles a través de un registro autorizado.
update storage.buckets set public=false,file_size_limit=675000,
 allowed_mime_types=array['image/jpeg'] where id='fleet-evidence';
create policy evidence_insert on storage.objects for insert to authenticated with check (
 bucket_id='fleet-evidence' and split_part(name,'/',1)=auth.uid()::text
 and array_length(string_to_array(name,'/'),1)=4
 and split_part(name,'/',3) ~ '^[0-9a-f-]{36}$'
 and split_part(name,'/',4) ~ '^[0-9a-f-]{36}\.jpg$'
 and ((private.current_role()='conductor' and split_part(name,'/',2) in ('inspections','maintenances','incidents'))
 or (private.staff() and private.current_role() in ('administracion','sst') and split_part(name,'/',2) in ('documents','trainings')))
);
create policy evidence_read on storage.objects for select to authenticated using (
 bucket_id='fleet-evidence' and exists(select 1 from public.fleet_records r
 where r.payload->>'evidencePath'=name)
);
create function private.check_evidence_link() returns trigger language plpgsql security definer set search_path='' as $$
declare path text:=new.payload->>'evidencePath';
begin
 if nullif(path,'') is null then return new;end if;
 if TG_OP='UPDATE' and old.payload->>'evidencePath'=path then return new;end if;
 if split_part(path,'/',1)<>auth.uid()::text or split_part(path,'/',2)<>new.kind
 or split_part(path,'/',3)<>new.id::text or not exists(select 1 from storage.objects where bucket_id='fleet-evidence' and name=path)
 then raise exception 'invalid evidence reference' using errcode='42501';end if;
 return new;
end $$;
revoke all on function private.check_evidence_link() from public;
create trigger check_evidence_link before insert or update on public.fleet_records
for each row execute function private.check_evidence_link();
create or replace function public.apply_fleet_operation(operation_id uuid,record_id uuid,record_kind text,body jsonb,expected_revision integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=auth.uid(); actor_role text:=private.current_role(); previous public.fleet_records;
 receipt public.operation_receipts; request_data jsonb; result jsonb; current_record jsonb;
 driver jsonb; vehicle jsonb; inspected jsonb; check_name text; fault boolean; minimum_km numeric;
begin
 if actor is null or actor_role is null then raise exception 'unauthorized' using errcode='42501';end if;
 if operation_id is null or record_id is null or record_kind is null or expected_revision is null then raise exception 'missing input';end if;
 if not ((actor_role='conductor' and record_kind in ('inspections','maintenances','incidents')) or
 (private.staff() and actor_role='administracion' and record_kind in ('vehicles','drivers','faultReviews','documents','trainings')) or
 (private.staff() and actor_role='sst' and record_kind in ('faultReviews','documents','trainings'))) then raise exception 'forbidden' using errcode='42501';end if;
 if body is null or jsonb_typeof(body)<>'object' or octet_length(body::text)>1050000 or expected_revision<0 then raise exception 'invalid payload';end if;
 if record_kind in ('vehicles','inspections','maintenances','incidents') and (jsonb_typeof(body->'km') is distinct from 'number' or (body->>'km')!~'^[0-9]+$') then raise exception 'invalid odometer';end if;
 if record_kind='vehicles' and jsonb_typeof(body->'year') is distinct from 'number' then raise exception 'invalid year';end if;
 if record_kind in ('inspections','maintenances','incidents','trainings') and coalesce(body->>'date','')='' then raise exception 'date required';end if;
 if record_kind='maintenances' and jsonb_typeof(body->'cost') is distinct from 'number' then raise exception 'cost required';end if;
 if record_kind='inspections' and (jsonb_typeof(body->'results') is distinct from 'object' or jsonb_typeof(body->'hasFault') is distinct from 'boolean') then raise exception 'invalid checklist';end if;
 if record_kind='documents' and (coalesce(body->>'expires','')='' or jsonb_typeof(body->'warningDays') is distinct from 'number') then raise exception 'invalid document';end if;
 request_data=jsonb_build_object('id',record_id,'kind',record_kind,'body',body,'revision',expected_revision);
 perform pg_advisory_xact_lock(hashtextextended(operation_id::text,0));
 select * into receipt from public.operation_receipts r where r.operation_id=apply_fleet_operation.operation_id;
 if found then
   if receipt.actor<>actor or receipt.request<>request_data then raise exception 'operation identity mismatch';end if;
   return receipt.response;
 end if;
 -- Serializa inspecciones y modificaciones de asignación para evitar carreras.
 perform pg_advisory_xact_lock(6006001);
 select * into previous from public.fleet_records where kind=record_kind and id=record_id for update;
 if found and not private.can_read(record_kind,previous.payload) then raise exception 'forbidden';end if;
 if coalesce(previous.revision,0)<>expected_revision then
   current_record=jsonb_build_object('id',previous.id,'kind',previous.kind,'payload',previous.payload,'revision',previous.revision);
   return jsonb_build_object('status','conflict','record',current_record);
 end if;
 if record_kind in ('inspections','maintenances','incidents') and previous.id is not null then raise exception 'immutable record';end if;
 if coalesce(body->>case when record_kind='faultReviews' then 'inspectionId' else 'id' end,'')<>record_id::text then raise exception 'id mismatch';end if;
 if body ? 'evidence' and coalesce(body->>'evidence','')<>'' and (length(body->>'evidence')>900000 or (body->>'evidence')!~'^data:image/jpeg;base64,[A-Za-z0-9+/=]+$') then raise exception 'invalid evidence';end if;
 if record_kind='vehicles' then
   if coalesce(body->>'plate','')!~'^[A-Z0-9-]{4,10}$' or coalesce(body->>'brand','')='' or coalesce(body->>'model','')='' or not(body ?& array['km','year']) then raise exception 'invalid vehicle';end if;
   if (body->>'km')::numeric<0 or (body->>'year')::integer not between 1950 and 2100 then raise exception 'invalid vehicle';end if;
   if previous.id is not null and (body->>'km')::numeric<(previous.payload->>'km')::numeric then raise exception 'odometer decreased';end if;
 elsif record_kind='drivers' then
   if coalesce(body->>'name','')='' then raise exception 'name required';end if;
   if nullif(body->>'vehicleId','') is not null and not exists(select 1 from public.fleet_records where kind='vehicles' and id::text=body->>'vehicleId') then raise exception 'vehicle missing';end if;
   if nullif(body->>'userId','') is not null and not exists(select 1 from public.profiles where user_id::text=body->>'userId' and role='conductor') then raise exception 'driver account missing';end if;
 elsif record_kind in ('inspections','maintenances','incidents') then
   select payload into driver from public.fleet_records where kind='drivers' and id::text=body->>'driverId';
   select payload into vehicle from public.fleet_records where kind='vehicles' and id::text=body->>'vehicleId';
   if driver is null or vehicle is null or driver->>'userId' is distinct from actor::text or driver->>'vehicleId' is distinct from vehicle->>'id' then raise exception 'invalid assignment';end if;
   if not(body ?& array['date','km']) or (body->>'km')!~'^[0-9]+$' then raise exception 'invalid odometer';end if;
   perform (body->>'date')::timestamptz;
   select greatest((vehicle->>'km')::numeric,coalesce(max((payload->>'km')::numeric),0)) into minimum_km from public.fleet_records where kind in ('inspections','maintenances','incidents') and payload->>'vehicleId'=vehicle->>'id';
   if (body->>'km')::numeric<minimum_km then raise exception 'odometer decreased';end if;
   if record_kind='inspections' then
     foreach check_name in array array['Frenos','Dirección','Llantas','Nivel de fluidos','Luces','Direccionales','Espejos','Limpiaparabrisas','Cinturones','Equipo de carretera','Extintor','Documentos del vehículo'] loop
       if coalesce(body->'results'->>check_name,'') not in ('bien','falla','na') then raise exception 'incomplete checklist';end if;
       if check_name in ('Frenos','Dirección','Llantas','Cinturones') and body->'results'->>check_name='na' then raise exception 'critical item not evaluated';end if;
     end loop;
     select exists(select 1 from jsonb_each_text(body->'results') where value='falla') into fault;
     if not(body?'hasFault') or (body->>'hasFault')::boolean is distinct from fault or (fault and length(trim(coalesce(body->>'notes','')))<8) then raise exception 'invalid fault report';end if;
   elsif record_kind='incidents' then
     if coalesce(body->>'category','')='' or coalesce(body->>'severity','') not in ('critica','alta','menor') or length(trim(coalesce(body->>'notes','')))<8 or (body->>'hasFault')::boolean is distinct from true then raise exception 'invalid incident';end if;
   else
     if not(body?'cost') or (body->>'cost')::numeric<0 or coalesce(body->>'kind','')='' then raise exception 'invalid maintenance';end if;
   end if;
 elsif record_kind='faultReviews' then
   select payload into inspected from public.fleet_records where kind in ('inspections','incidents') and id=record_id;
   if inspected is null or not (inspected->>'hasFault')::boolean or coalesce(body->>'status','') not in ('pendiente','en_revision','atendida') or length(trim(coalesce(body->>'note','')))<8 then raise exception 'invalid review';end if;
   body=jsonb_set(body,'{updatedAt}',to_jsonb(now()));
   body=jsonb_set(body,'{history}',coalesce(previous.payload->'history','[]'::jsonb)||jsonb_build_array(jsonb_build_object('date',now(),'status',body->>'status','note',body->>'note','actor',actor)));
 elsif record_kind='documents' then
   if body->>'kind'='Licencia de conducción' and not exists(select 1 from public.fleet_records where kind='drivers' and id::text=body->>'driverId') then raise exception 'license holder required';end if;
   if not exists(select 1 from public.fleet_records where kind='vehicles' and id::text=body->>'vehicleId') or coalesce(body->>'kind','')='' or not(body ?& array['expires','warningDays']) then raise exception 'invalid document';end if;
   perform (body->>'expires')::date;
   if (body->>'warningDays')::integer not between 0 and 365 then raise exception 'invalid alert';end if;
 elsif record_kind='trainings' then
   if coalesce(body->>'title','')='' or coalesce(body->>'participants','')='' or coalesce(body->>'content','')='' or not(body?'date') then raise exception 'invalid training';end if;
   perform (body->>'date')::date;
   if coalesce((body->>'completed')::boolean,false) and coalesce(body->>'evidence','')='' and coalesce(body->>'evidencePath','')='' then raise exception 'evidence required';end if;
 end if;
 insert into public.fleet_records(id,kind,payload,revision,created_by) values(record_id,record_kind,body,coalesce(previous.revision,0)+1,actor)
 on conflict(kind,id) do update set payload=excluded.payload,revision=excluded.revision,updated_at=now();
 current_record=jsonb_build_object('id',record_id,'kind',record_kind,'payload',body,'revision',coalesce(previous.revision,0)+1);
 result=jsonb_build_object('status','ok','record',current_record);
 insert into public.operation_receipts values(operation_id,actor,request_data,result,now());
 insert into public.audit_events(actor,operation_id,kind,record_id,revision,payload_hash) values(actor,operation_id,record_kind,record_id,coalesce(previous.revision,0)+1,encode(sha256(convert_to(body::text,'UTF8')),'hex'));
 return result;
end $$;

commit;

