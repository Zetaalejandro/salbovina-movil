import type { Envelope, Operation } from '../domain/entities'
import type { RemoteRepository } from '../domain/repositories'
import { supabase } from './supabase-auth'
export class SupabaseRepository implements RemoteRepository {
  private async hydrate(record:Envelope):Promise<Envelope>{
    const payload=record.payload as typeof record.payload & {evidencePath?:string;evidence?:string}
    if(!payload.evidencePath)return record
    const {data,error}=await supabase!.storage.from('fleet-evidence').download(payload.evidencePath)
    if(error)throw Error('No se pudo descargar la evidencia privada. Se conserva la copia local.')
    const evidence=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(Error('No se pudo leer la evidencia'));reader.readAsDataURL(data)})
    return {...record,payload:{...payload,evidence}}
  }
  async pull():Promise<Envelope[]> {
    if(!supabase)throw Error('Servidor sin configurar')
    const records=new Map<string,Envelope>()
    const pageSize=100
    for(let offset=0;;offset+=pageSize){
      const {data,error}=await supabase.from('fleet_records').select('id,kind,payload,revision').order('created_at').order('id').range(offset,offset+pageSize-1)
      if(error)throw Error('No se pudieron descargar todos los datos autorizados. Se conserva la caché anterior.')
      for(const record of (data??[]) as Envelope[])records.set(`${record.kind}:${record.id}`,await this.hydrate(record))
      if(!data||data.length<pageSize)break
    }
    return [...records.values()]
  }
  async push(op:Operation):Promise<{status:'ok'|'conflict';record:Envelope}> {
    if(!supabase)throw Error('Servidor sin configurar')
    const body={...op.payload} as typeof op.payload & {evidence?:string;evidencePath?:string}
    if(body.evidence){
      const {data:{user},error:authError}=await supabase.auth.getUser()
      if(authError||!user)throw Error('La sesión debe renovarse antes de sincronizar.')
      const path=`${user.id}/${op.kind}/${op.id}/${op.operationId}.jpg`
      const encoded=body.evidence.split(',')[1]
      const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
      const {error:uploadError}=await supabase.storage.from('fleet-evidence').upload(path,bytes,{contentType:'image/jpeg',upsert:false})
      // Un reintento usa el mismo objeto inmutable y UUID de operación.
      if(uploadError&& !['409','Duplicate'].includes(String(uploadError.statusCode)))throw Error('No se confirmó la carga de la fotografía.')
      body.evidencePath=path
      delete body.evidence
    }else delete body.evidencePath
    const {data,error}=await supabase.rpc('apply_fleet_operation',{operation_id:op.operationId,record_id:op.id,record_kind:op.kind,body,expected_revision:op.revision})
    if(error)throw Error('Operación no confirmada por el servidor.')
    return {...data,record:await this.hydrate(data.record)}
  }
}
