-- Solo lectura: repetir después de cada migración.
select c.relname,c.relrowsecurity,
 has_table_privilege('anon',c.oid,'SELECT') as anon_select,
 has_table_privilege('authenticated',c.oid,'INSERT') as direct_insert,
 has_table_privilege('authenticated',c.oid,'UPDATE') as direct_update
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in ('profiles','fleet_records','operation_receipts','audit_events');
select id,public,file_size_limit,allowed_mime_types from storage.buckets where id='fleet-evidence';
select policyname,cmd,roles from pg_policies where schemaname='storage' and tablename='objects';
