// Solo lecturas remotas; el destino de verificación debe ser PostgreSQL local.
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {createHash} from 'node:crypto'
const folder=resolve(process.argv[2]||'backups/2026-11-12-integral')
const pg=resolve('.tools/postgresql17/pgsql/bin/psql.exe')
const source={host:'aws-1-sa-east-1.pooler.supabase.com',port:'5432',user:'postgres.sfhrxqkgifivuohzlppo',db:'postgres',pass:resolve('.tools/pgpass.conf')}
const target={host:'127.0.0.1',port:'55437',user:'restore_admin',db:'salbovina_restore',pass:resolve('.tools/restore-sandbox/pgpass.conf')}
function query(conn,sql){return JSON.parse(execFileSync(pg,['-X','-q','-w','-h',conn.host,'-p',conn.port,'-U',conn.user,'-d',conn.db,'-At','-v','ON_ERROR_STOP=1','-c',sql],{env:{...process.env,PGPASSFILE:conn.pass,PGSSLMODE:conn===source?'require':'disable',PGCONNECT_TIMEOUT:'15',PGOPTIONS:'-c timezone=UTC -c default_transaction_read_only=on'},encoding:'utf8',stdio:['ignore','pipe','pipe'],maxBuffer:64*1024*1024}).trim())}
const quote=s=>'"'+s.replaceAll('"','""')+'"'
const tables=query(target,"select json_agg(t order by n,c) from (select n.nspname n,c.relname c from pg_class c join pg_namespace n on n.oid=c.relnamespace where c.relkind in ('r','p') and n.nspname not in ('pg_catalog','information_schema','vault') and n.nspname not like 'pg_toast%' and n.nspname not like 'pg_temp%')t")
const parts=tables.map(t=>`select '${t.n}.${t.c}' as name,count(*) as rows,md5(coalesce(string_agg(row_to_json(r)::text,E'\\n' order by convert_to(row_to_json(r)::text,'UTF8')),'')) as digest from ${quote(t.n)}.${quote(t.c)} r`)
const hashQuery='select json_agg(t order by name) from ('+parts.join(' union all ')+')t'
const remote=query(source,hashQuery),local=query(target,hashQuery)
const mismatches=remote.filter((r,i)=>JSON.stringify(r)!==JSON.stringify(local[i]))
const policyQuery="select coalesce(json_agg(t order by schemaname,tablename,policyname),'[]') from (select schemaname,tablename,policyname,permissive,roles,cmd,qual,with_check from pg_policies where schemaname in ('public','storage','auth'))t"
const policyMatch=JSON.stringify(query(source,policyQuery))===JSON.stringify(query(target,policyQuery))
const rlsQuery="select json_agg(t order by n,c) from (select n.nspname n,c.relname c,c.relrowsecurity,c.relforcerowsecurity from pg_class c join pg_namespace n on n.oid=c.relnamespace where c.relkind in ('r','p') and n.nspname in ('public','storage','auth'))t"
const rlsMatch=JSON.stringify(query(source,rlsQuery))===JSON.stringify(query(target,rlsQuery))
const functionQuery="select coalesce(json_agg(t order by schema,name,args),'[]') from (select n.nspname as schema,p.proname as name,pg_get_function_identity_arguments(p.oid) as args,md5(pg_get_functiondef(p.oid)) as definition,p.prosecdef,array(select unnest(p.proacl)::text order by 1) as grants,pg_get_userbyid(p.proowner) as owner from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in ('public','private','auth','storage') and p.prokind='f')t"
const sourceFunctions=query(source,functionQuery),targetFunctions=query(target,functionQuery)
const functionDifferences=sourceFunctions.flatMap((f,i)=>JSON.stringify(f)===JSON.stringify(targetFunctions[i])?[]:[{schema:f.schema,name:f.name,differingKeys:Object.keys(f).filter(k=>JSON.stringify(f[k])!==JSON.stringify(targetFunctions[i]?.[k]))}])
const functionsMatch=functionDifferences.length===0
const objects=JSON.parse(readFileSync(join(folder,'storage-index.json'),'utf8'))
const storageDir=resolve('.tools/restore-sandbox/storage');mkdirSync(storageDir,{recursive:true})
for(const object of objects){const original=join(folder,object.file),restored=join(storageDir,object.id+'.bin');copyFileSync(original,restored);if(createHash('sha256').update(readFileSync(restored)).digest('hex')!==object.sha256)throw Error('Restored Storage hash mismatch')}
const accounts=JSON.parse(readFileSync('.tools/test-accounts.json','utf8'));const qaIds=new Set(accounts.map(a=>a.id))
const profiles=query(target,'select json_agg(t) from (select user_id,role from public.profiles order by user_id)t')
const records=query(target,"select json_agg(t) from (select id,kind,created_by,payload->>'userId' as assigned_user,payload->>'vehicleId' as vehicle_id,payload->>'driverId' as driver_id,payload->>'evidencePath' as evidence_path from public.fleet_records order by kind,id)t")
const audit=query(target,"select coalesce(json_agg(t),'[]') from (select distinct kind,record_id,actor from public.audit_events)t")
const touchedByReal=new Set(audit.filter(a=>!qaIds.has(a.actor)).map(a=>a.kind+':'+a.record_id))
const realReferences=new Set(records.filter(r=>!qaIds.has(r.created_by)).flatMap(r=>[r.vehicle_id,r.driver_id,r.assigned_user]).filter(Boolean))
const requiresIndividualReview=records.filter(r=>qaIds.has(r.created_by)&&(touchedByReal.has(r.kind+':'+r.id)||realReferences.has(r.id)||profiles.some(p=>!qaIds.has(p.user_id)&&p.user_id===r.assigned_user))).map(r=>({id:r.id,kind:r.kind,reason:'real audit actor, real assignment or dependency'}))
const inventory={requiresIndividualReview,status:'REVIEW ONLY — NOT AUTHORIZED FOR DELETION',protectedAccounts:profiles.filter(p=>!qaIds.has(p.user_id)),qaAccounts:profiles.filter(p=>qaIds.has(p.user_id)),candidateRecords:records.filter(r=>qaIds.has(r.created_by)),protectedRecords:records.filter(r=>!qaIds.has(r.created_by)),requiresReview:'QA authorship is insufficient: review shared vehicles, all audit actors, real assignments and device queues before approving exact UUIDs.'}
writeFileSync(join(folder,'qa-review.json'),JSON.stringify(inventory,null,2))
const report={verifiedAt:new Date().toISOString(),tables:local,tableMismatches:mismatches,policiesEqual:policyMatch,rlsFlagsEqual:rlsMatch,functionsEqual:functionsMatch,storageFilesRestored:objects.length,limitations:['Vault extension omitted locally (empty in source)','Role-membership grantor adapted locally; original roles.sql unchanged','Auth/Storage HTTP services not running locally; SQL rows and file bytes verified','Auth settings export contains public settings only; private management/SMTP settings pending'],fullPlatformRestoration:false,functionDifferences}
writeFileSync(join(folder,'restore-verification.json'),JSON.stringify(report,null,2))
console.log(JSON.stringify({tables:tables.length,mismatches:mismatches.map(t=>t.name),policiesEqual:policyMatch,rlsFlagsEqual:rlsMatch,functionsEqual:functionsMatch,storageFiles:objects.length,qaAccounts:inventory.qaAccounts.length,protectedAccounts:inventory.protectedAccounts.length,qaCandidateRecords:inventory.candidateRecords.length,protectedRecords:inventory.protectedRecords.length,fullPlatformRestoration:false}))
if(mismatches.length||!policyMatch||!rlsMatch||!functionsMatch)process.exitCode=1


