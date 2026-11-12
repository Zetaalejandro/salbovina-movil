import { openDB, type DBSchema } from 'idb'
import type { Envelope, Operation, Snapshot } from '../domain/entities'
import type { LocalRepository, DraftRepository } from '../domain/repositories'
interface FleetDB extends DBSchema {
  records:{key:string;value:Envelope}
  outbox:{key:string;value:Operation}
  meta:{key:string;value:unknown}
}
const key=(r:Envelope)=>`${r.kind}:${r.id}`
export class IndexedRepository implements LocalRepository, DraftRepository {
  readonly db
  constructor(scope:string){this.db=openDB<FleetDB>(`salbovina-v06-${scope}`,1,{upgrade(db){db.createObjectStore('records');db.createObjectStore('outbox');db.createObjectStore('meta')}})}
  async snapshot():Promise<Snapshot> {
    const result:Snapshot={incidents:[],vehicles:[],drivers:[],inspections:[],maintenances:[],faultReviews:[],documents:[],trainings:[]}
    for(const r of await (await this.db).getAll('records')) (result[r.kind] as unknown[]).push({...r.payload,revision:r.revision})
    result.inspections.sort((a,b)=>b.date.localeCompare(a.date));result.maintenances.sort((a,b)=>b.date.localeCompare(a.date))
    return result
  }
  async save(record:Envelope,queue:boolean) {
    const db=await this.db,tx=db.transaction(['records','outbox'],'readwrite')
    try{
    const old=await tx.objectStore('records').get(key(record))
    const pending=await tx.objectStore('outbox').get(key(record))
    if(pending){await tx.done;throw Error('Hay una operación pendiente para este registro. Sincroniza o resuelve el conflicto antes de editar.')}
    if(record.revision!==(old?.revision??0)){await tx.done;throw Error('El registro cambió desde que abriste el formulario. Conserva tus cambios y vuelve a abrirlo para comparar.')}
    if(!queue)record={...record,revision:record.revision+1}
    await tx.objectStore('records').put(record,key(record))
    if(queue)await tx.objectStore('outbox').put({...record,operationId:crypto.randomUUID(),attempts:0,nextAttempt:0,state:'pending'},key(record))
    await tx.done
    }catch(error){try{tx.abort()}catch{/* Puede haber terminado o abortado. */}await tx.done.catch(()=>{});throw error}
  }
  async operations(){return (await this.db).getAll('outbox')}
  async readDraft(name:string){return await (await this.db).get('meta',`draft:${name}`) as {version:number;value:unknown}|undefined}
  async writeDraft(name:string,value:unknown,expectedVersion:number){
    const tx=(await this.db).transaction('meta','readwrite'),draftKey=`draft:${name}`
    const previous=await tx.store.get(draftKey) as {version:number}|undefined
    if((previous?.version??0)!==expectedVersion){await tx.done;throw Error('El borrador cambió en otra pestaña. Conserva tus respuestas y compara antes de continuar.')}
    const version=expectedVersion+1
    try{await tx.store.put({version,value},draftKey);await tx.done;return version}catch(error){try{tx.abort()}catch{/* transacción terminada */}await tx.done.catch(()=>{});throw error}
  }
  async clearDraft(name:string,expectedVersion:number){const tx=(await this.db).transaction('meta','readwrite');const previous=await tx.store.get(`draft:${name}`) as {version:number}|undefined;if(previous?.version===expectedVersion)await tx.store.delete(`draft:${name}`);await tx.done}
  async updateOperation(op:Operation){const tx=(await this.db).transaction(['outbox','meta'],'readwrite');const current=await tx.objectStore('outbox').get(key(op));if(current?.operationId===op.operationId){await tx.objectStore('outbox').put(op,key(op));if(op.error){const history=(await tx.objectStore('meta').get('sync-errors')??[]) as unknown[];await tx.objectStore('meta').put([...history,{at:new Date().toISOString(),operationId:op.operationId,state:op.state,attempts:op.attempts,error:op.error}].slice(-100),'sync-errors')}}await tx.done}
  async acknowledge(op:Operation,record:Envelope){const tx=(await this.db).transaction(['records','outbox'],'readwrite');const current=await tx.objectStore('outbox').get(key(op));if(current?.operationId===op.operationId){await tx.objectStore('records').put(record,key(record));await tx.objectStore('outbox').delete(key(op))}await tx.done}
  async merge(records:Envelope[],prune=false) {
    const tx=(await this.db).transaction(['records','outbox'],'readwrite')
    for(const r of records){const current=await tx.objectStore('records').get(key(r));if(!await tx.objectStore('outbox').get(key(r))&&(!current||r.revision>=current.revision))await tx.objectStore('records').put(r,key(r))}
    if(prune){const visible=new Set(records.map(key));for(const k of await tx.objectStore('records').getAllKeys())if(!visible.has(k)&&!await tx.objectStore('outbox').get(k))await tx.objectStore('records').delete(k)}
    await tx.done
  }
  async adoptRemote(op:Operation){if(!op.remote)throw Error('No hay versión remota.');await this.acknowledge(op,op.remote)}
  async migrateDemo(){
    const db=await this.db;if(await db.get('meta','legacy-imported'))return
    const names={vehicles:'vehiculos-v03',drivers:'conductores-v03',inspections:'inspecciones-v1',maintenances:'mantenimientos-v1',faultReviews:'seguimiento-novedades-v04'} as const
    const records:Envelope[]=[]
    for(const [kind,name] of Object.entries(names)){
      const raw=localStorage.getItem(`salbovina-demo-${name}`);if(!raw)continue
      const data:unknown=JSON.parse(raw)
      if(!Array.isArray(data))throw Error('No se pudo importar el almacenamiento anterior. Se conserva intacto.')
      for(const payload of data){if(!payload||typeof payload!=='object'||typeof (payload.id??payload.inspectionId)!=='string')throw Error('Registro anterior inválido. Se conserva el original.');records.push({kind:kind as Envelope['kind'],id:payload.id??payload.inspectionId,payload,revision:0})}
    }
    await this.merge(records);await db.put('meta',true,'legacy-imported')
  }
}
