// Solo servidor de desarrollo. Nunca importar desde src ni publicar .tools.
import {createClient} from '@supabase/supabase-js'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {randomBytes,randomUUID,createHmac} from 'node:crypto'
import assert from 'node:assert/strict'
const url='https://sfhrxqkgifivuohzlppo.supabase.co'
const keys=JSON.parse(readFileSync('.tools/supabase-keys.json','utf8').replace(/^\uFEFF/,''))
const publicKey=keys.find(k=>k.type==='publishable').api_key
const secret=keys.find(k=>k.type==='secret').api_key
const client=key=>createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}})
const service=client(secret)
const file='.tools/test-accounts.json'
const accounts=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):[]
function ok(result,label){assert.equal(result.error,null,`${label}: ${result.error?.message}`);return result.data}
if(process.argv.includes('--setup')){
 for(const role of ['administracion','conductor','conductor','sst','gerencia']){
  const index=accounts.length
  if(index>=5)break
  const email=`salbovina.qa.${Date.now()}.${index}@example.invalid`,password=randomBytes(32).toString('base64url')
  const {user}=ok(await service.auth.admin.createUser({email,password,email_confirm:true}),'crear usuario ficticio')
  accounts.push({id:user.id,email,password,role});writeFileSync(file,JSON.stringify(accounts,null,2))
 }
 writeFileSync('.tools/test-roles.sql',accounts.map(a=>`update public.profiles set role='${a.role}',display_name='Prueba ${a.role}' where user_id='${a.id}';`).join('\n'))
 console.log('5 cuentas ficticias preparadas; secretos solo en .tools.');process.exit(0)
}
function totp(secret){
 let bits='';for(const c of secret.toUpperCase().replace(/=+$/,''))bits+='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5,'0')
 const key=Buffer.from(bits.match(/.{8}/g).map(b=>parseInt(b,2)))
 const counter=Buffer.alloc(8);counter.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)))
 const hash=createHmac('sha1',key).update(counter).digest(),offset=hash[19]&15
 return ((hash.readUInt32BE(offset)&0x7fffffff)%1000000).toString().padStart(6,'0')
}
const sessions=[]
for(const a of accounts){
 const c=client(publicKey);ok(await c.auth.signInWithPassword({email:a.email,password:a.password}),'login '+a.role)
 if(a.role!=='conductor'){
  const denied=ok(await c.from('fleet_records').select('id'),'consulta sin MFA');assert.equal(denied.length,0)
  if(!a.factor){const f=ok(await c.auth.mfa.enroll({factorType:'totp',friendlyName:'QA controlada'}),'enrolar MFA');a.factor=f.id;a.totp=f.totp.secret;writeFileSync(file,JSON.stringify(accounts,null,2))}
  ok(await c.auth.mfa.challengeAndVerify({factorId:a.factor,code:totp(a.totp)}),'verificar MFA')
 }
 sessions.push(c)
}
const [admin,driver,other,sst,manager]=sessions
async function push(c,kind,id,body,revision=0,operation=randomUUID()){
 return c.rpc('apply_fleet_operation',{operation_id:operation,record_id:id,record_kind:kind,body,expected_revision:revision})
}
const vehicle=randomUUID(),driverId=randomUUID(),plate='Q'+randomBytes(3).toString('hex').toUpperCase()
const vehicleBody={id:vehicle,plate,brand:'Ficticia',model:'QA',year:2026,km:100}
const operation=randomUUID()
const first=ok(await push(admin,'vehicles',vehicle,vehicleBody,0,operation),'crear vehículo')
assert.equal(first.record.revision,1)
assert.deepEqual(ok(await push(admin,'vehicles',vehicle,vehicleBody,0,operation),'reintento idempotente'),first)
assert.equal(ok(await push(admin,'vehicles',vehicle,{...vehicleBody,km:110}),'conflicto').status,'conflict')
// Desasignar únicamente perfiles ficticios previos para permitir repetir la suite.
const oldDrivers=ok(await admin.from('fleet_records').select('id,payload,revision').eq('kind','drivers'),'perfiles QA')
for(const r of oldDrivers.filter(r=>r.payload.userId===accounts[1].id))ok(await push(admin,'drivers',r.id,{...r.payload,userId:'',vehicleId:''},r.revision),'retirar asignación QA anterior')
ok(await push(admin,'drivers',driverId,{id:driverId,name:'Conductor ficticio QA',vehicleId:vehicle,userId:accounts[1].id}),'asignar conductor')
assert.ok((await push(driver,'vehicles',vehicle,vehicleBody,1)).error,'conductor no administra flota')
assert.ok((await push(sst,'vehicles',randomUUID(),vehicleBody)).error,'SST no administra flota')
assert.ok((await push(manager,'vehicles',randomUUID(),vehicleBody)).error,'gerencia solo consulta')
assert.equal(ok(await other.from('fleet_records').select('id').eq('id',vehicle),'aislamiento').length,0)
assert.equal(ok(await driver.from('fleet_records').select('id').eq('id',vehicle),'vehículo asignado').length,1)
assert.ok((await driver.from('profiles').update({role:'administracion'}).eq('user_id',accounts[1].id)).error,'no escalar privilegios')
const maintenance=randomUUID(),photoOp=randomUUID(),path=`${accounts[1].id}/maintenances/${maintenance}/${photoOp}.jpg`
// JPEG mínimo de prueba; sin contenido personal.
const jpeg=Buffer.from('/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAX/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCfAAr/2Q==','base64')
ok(await driver.storage.from('fleet-evidence').upload(path,jpeg,{contentType:'image/jpeg'}),'cargar foto privada')
assert.ok((await other.storage.from('fleet-evidence').download(path)).error,'foto ajena denegada')
const body={id:maintenance,date:new Date().toISOString(),km:101,cost:10000,kind:'Preventivo',description:'Prueba ficticia',driverId,vehicleId:vehicle,evidencePath:path}
ok(await push(driver,'maintenances',maintenance,body,0,photoOp),'guardar mantenimiento con foto')
assert.ok((await driver.storage.from('fleet-evidence').upload(path,jpeg,{contentType:'image/jpeg',upsert:true})).error,'foto inmutable')
assert.equal((ok(await driver.storage.from('fleet-evidence').download(path),'leer foto propia')).size,jpeg.length)
assert.ok((await client(publicKey).storage.from('fleet-evidence').download(path)).error,'foto anónima denegada')
assert.ok((await push(other,'maintenances',randomUUID(),{...body,id:randomUUID()})).error,'escritura ajena denegada')
const inspection=randomUUID(),incident=randomUUID(),document=randomUUID(),training=randomUUID()
const results=Object.fromEntries(['Frenos','Dirección','Llantas','Nivel de fluidos','Luces','Direccionales','Espejos','Limpiaparabrisas','Cinturones','Equipo de carretera','Extintor','Documentos del vehículo'].map(k=>[k,k==='Frenos'?'falla':'bien']))
ok(await push(driver,'inspections',inspection,{id:inspection,date:new Date().toISOString(),km:102,results,notes:'Falla ficticia para revisión',hasFault:true,driverId,vehicleId:vehicle}),'inspección real')
assert.equal(ok(await driver.rpc('vehicle_blocked',{vehicle_id:vehicle}),'bloqueo interno'),true)
ok(await push(sst,'faultReviews',inspection,{inspectionId:inspection,status:'atendida',note:'Revisión ficticia autorizada',history:[]}),'seguimiento SST')
assert.equal(ok(await driver.rpc('vehicle_blocked',{vehicle_id:vehicle}),'desbloqueo revisado'),false)
ok(await push(driver,'incidents',incident,{id:incident,date:new Date().toISOString(),km:103,results:{Falla:'falla'},notes:'Novedad ficticia de prueba',category:'Mecánica',severity:'alta',hasFault:true,driverId,vehicleId:vehicle}),'novedad real')
ok(await push(admin,'documents',document,{id:document,vehicleId:vehicle,kind:'SOAT',expires:'2027-12-01',warningDays:30,notes:'Documento ficticio'}),'documento real')
const trainingPath=`${accounts[0].id}/trainings/${training}/${randomUUID()}.jpg`
ok(await admin.storage.from('fleet-evidence').upload(trainingPath,jpeg,{contentType:'image/jpeg'}),'evidencia capacitación')
ok(await push(admin,'trainings',training,{id:training,title:'Capacitación ficticia',date:'2026-11-04',participants:'Participante ficticio',content:'Prueba de formación PESV',completed:true,evidencePath:trainingPath}),'capacitación con evidencia')
const signup=await client(publicKey).auth.signUp({email:`disabled.${randomUUID()}@example.invalid`,password:randomBytes(24).toString('hex')});assert.ok(signup.error,'registro público desactivado')
const second=client(publicKey);ok(await second.auth.signInWithPassword({email:accounts[1].email,password:accounts[1].password}),'segundo dispositivo')
assert.equal(ok(await second.from('fleet_records').select('id').eq('id',maintenance),'consulta segundo dispositivo').length,1)
console.log('PASS: Auth 4 roles, MFA, RLS entre conductores, escritura remota, idempotencia, conflicto, Storage privado/inmutable y segunda sesión.')
writeFileSync('.tools/remote-verification.json',JSON.stringify({date:new Date().toISOString(),project:'sfhrxqkgifivuohzlppo',passed:true,vehicle,maintenance},null,2))
for(const c of [...sessions,second])await c.auth.signOut({scope:'local'})
