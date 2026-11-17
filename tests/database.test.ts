import { beforeAll,afterAll,it,expect } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { readFileSync, readdirSync } from 'node:fs'
const db=new PGlite()
const admin='00000000-0000-4000-8000-000000000001',driver='00000000-0000-4000-8000-000000000002',other='00000000-0000-4000-8000-000000000003'
const vehicleId='00000000-0000-4000-8000-000000000010'
const payload={id:vehicleId,plate:'SQL001',brand:'Ficticia',model:'Prueba',year:2026,km:100}
async function actor(id:string,aal='aal2'){await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.aal',$2,false)",[id,aal]);await db.exec('set role authenticated')}
async function push(kind:string,id:string,body:unknown,revision=0,operationId=crypto.randomUUID()){return db.query<{result:{status:string;record:{revision:number}}}>('select public.apply_fleet_operation($1,$2,$3,$4,$5) as result',[operationId,id,kind,JSON.stringify(body),revision])}
beforeAll(async()=>{
 await db.exec(`create role anon;create role service_role bypassrls;create role authenticated;create schema auth;create schema storage;
 create table auth.users(id uuid primary key,email text);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('aal',current_setting('request.jwt.claim.aal',true))$$;
 grant usage on schema auth to authenticated;grant execute on all functions in schema auth to authenticated;
 create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
 create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text);
 alter table storage.objects enable row level security;
 grant usage on schema storage to authenticated;grant select,insert,update,delete on storage.objects to authenticated;`)
 for(const file of readdirSync('supabase/migrations').filter(f=>f.endsWith('.sql')).sort())await db.exec(readFileSync(`supabase/migrations/${file}`,'utf8'))
 await db.query('insert into auth.users values($1,$2),($3,$4),($5,$6)',[admin,'admin@example.invalid',driver,'driver@example.invalid',other,'other@example.invalid'])
 await db.query("update public.profiles set role='administracion' where user_id=$1",[admin])
},30000)
afterAll(async()=>{await db.close()})
it('Storage: rechaza rutas ajenas y no expone objetos sin registro',async()=>{
 await actor(driver,'aal1');const path=`${driver}/maintenances/${crypto.randomUUID()}/${crypto.randomUUID()}.jpg`
 await db.query("insert into storage.objects(bucket_id,name) values('fleet-evidence',$1)",[path])
 expect((await db.query('select * from storage.objects')).rows).toHaveLength(0)
 await expect(db.query("insert into storage.objects(bucket_id,name) values('fleet-evidence',$1)",[`${other}/maintenances/${crypto.randomUUID()}/${crypto.randomUUID()}.jpg`])).rejects.toThrow()
})
it('migración: exige MFA y rechaza escritura directa',async()=>{await actor(admin,'aal1');await expect(push('vehicles',vehicleId,payload)).rejects.toThrow();await actor(admin);await expect(db.query("insert into public.fleet_records(id,kind,payload,created_by) values($1,'vehicles',$2,$3)",[vehicleId,JSON.stringify(payload),admin])).rejects.toThrow()})
it('RPC: idempotencia, CAS y recibos atómicos',async()=>{await actor(admin);const operationId=crypto.randomUUID();expect((await push('vehicles',vehicleId,payload,0,operationId)).rows[0].result.record.revision).toBe(1);expect((await push('vehicles',vehicleId,payload,0,operationId)).rows[0].result.record.revision).toBe(1);await expect(push('vehicles',vehicleId,{...payload,km:200},0,operationId)).rejects.toThrow();expect((await push('vehicles',vehicleId,{...payload,km:200},0)).rows[0].result.status).toBe('conflict')})
it('RLS: conductor no ve vehículo ajeno ni modifica flota',async()=>{await actor(other,'aal1');expect((await db.query('select * from public.fleet_records')).rows).toHaveLength(0);await expect(push('vehicles',vehicleId,payload,1)).rejects.toThrow();await expect(db.query("update public.profiles set role='administracion' where user_id=$1",[other])).rejects.toThrow()})
it('RPC: asignación, checklist, bloqueo y cierre autorizado',async()=>{
 await actor(admin);const driverId=crypto.randomUUID();await push('drivers',driverId,{id:driverId,name:'Ficticio',vehicleId,userId:driver})
 await actor(driver,'aal1');const id=crypto.randomUUID();const results=Object.fromEntries(['Frenos','Dirección','Llantas','Nivel de fluidos','Luces','Direccionales','Espejos','Limpiaparabrisas','Cinturones','Equipo de carretera','Extintor','Documentos del vehículo'].map(k=>[k,k==='Frenos'?'falla':'bien']))
 const inspection={id,vehicleId,driverId,date:new Date().toISOString(),km:101,results,hasFault:true,notes:'Falla ficticia de frenos'}
 await expect(push('inspections',id,{...inspection,km:null})).rejects.toThrow();await expect(push('inspections',id,{...inspection,results:{}})).rejects.toThrow();await push('inspections',id,inspection)
 expect((await db.query<{blocked:boolean}>('select public.vehicle_blocked($1) as blocked',[vehicleId])).rows[0].blocked).toBe(true)
 const review={inspectionId:id,status:'atendida',note:'Revisión técnica ficticia',history:[]}
 await expect(push('faultReviews',id,review)).rejects.toThrow();await actor(admin);await push('faultReviews',id,review)
 expect((await db.query<{blocked:boolean}>('select public.vehicle_blocked($1) as blocked',[vehicleId])).rows[0].blocked).toBe(false)
 expect((await db.query('select * from public.audit_events')).rows.length).toBeGreaterThanOrEqual(4)
})
it('RPC: novedad independiente bloquea sin inspección ficticia',async()=>{await actor(admin);const rows=await db.query<{id:string}>("select id from public.fleet_records where kind='drivers'");await actor(driver,'aal1');const id=crypto.randomUUID();await push('incidents',id,{id,vehicleId,driverId:rows.rows[0].id,date:new Date().toISOString(),km:102,category:'Falla mecánica',severity:'critica',notes:'Novedad ficticia posterior',hasFault:true,results:{'Falla mecánica':'falla'}});expect((await db.query<{blocked:boolean}>('select public.vehicle_blocked($1) as blocked',[vehicleId])).rows[0].blocked).toBe(true)})
