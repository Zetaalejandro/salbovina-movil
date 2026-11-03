import type { LocalRepository, RemoteRepository } from '../domain/repositories'
export class SyncService {
  private running=false
  constructor(private local:LocalRepository,private remote:RemoteRepository){}
  async run(now=Date.now()) {
    if(this.running)return
    this.running=true
    try {
      for(const op of await this.local.operations()) {
        if(op.state!=='pending'||op.nextAttempt>now)continue
        try {
          const result=await this.remote.push(op)
          if(result.status==='conflict')await this.local.updateOperation({...op,state:'conflict',remote:result.record,error:'La versión del servidor cambió. Revisión manual requerida.'})
          else await this.local.acknowledge(op,result.record)
        }catch {
          const attempts=op.attempts+1
          await this.local.updateOperation({...op,attempts,state:attempts>=5?'error':'pending',nextAttempt:now+Math.min(300000,2000*2**attempts),error:'No se confirmó el envío. Revisa conexión, sesión y permisos.'})
        }
      }
      await this.local.merge(await this.remote.pull(),true)
    }finally{this.running=false}
  }
}
