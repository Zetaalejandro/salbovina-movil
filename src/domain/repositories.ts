import type { Envelope, Operation, Snapshot } from './entities'
export interface LocalRepository {
  snapshot():Promise<Snapshot>
  save(record:Envelope,queue:boolean):Promise<void>
  operations():Promise<Operation[]>
  updateOperation(op:Operation):Promise<void>
  acknowledge(op:Operation,record:Envelope):Promise<void>
  merge(records:Envelope[],prune?:boolean):Promise<void>
}
export interface RemoteRepository {
  pull():Promise<Envelope[]>
  push(op:Operation):Promise<{status:'ok'|'conflict';record:Envelope}>
}
