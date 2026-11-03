import type { Envelope, Operation } from '../domain/entities'
import type { RemoteRepository } from '../domain/repositories'
import { supabase } from './supabase-auth'
export class SupabaseRepository implements RemoteRepository {
  async pull():Promise<Envelope[]> {
    if(!supabase)throw Error('Servidor sin configurar')
    const records=new Map<string,Envelope>()
    const pageSize=100
    for(let offset=0;;offset+=pageSize){
      const {data,error}=await supabase.from('fleet_records').select('id,kind,payload,revision').order('created_at').order('id').range(offset,offset+pageSize-1)
      if(error)throw Error('No se pudieron descargar todos los datos autorizados. Se conserva la caché anterior.')
      for(const record of (data??[]) as Envelope[])records.set(`${record.kind}:${record.id}`,record)
      if(!data||data.length<pageSize)break
    }
    return [...records.values()]
  }
  async push(op:Operation):Promise<{status:'ok'|'conflict';record:Envelope}> {
    if(!supabase)throw Error('Servidor sin configurar')
    const {data,error}=await supabase.rpc('apply_fleet_operation',{operation_id:op.operationId,record_id:op.id,record_kind:op.kind,body:op.payload,expected_revision:op.revision})
    if(error)throw Error('Operación no confirmada por el servidor.')
    return data
  }
}
