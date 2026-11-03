import type { Envelope, Operation, Snapshot } from './entities'
export interface DraftRepository {
  readDraft(key:string):Promise<{version:number;value:unknown}|undefined>
  writeDraft(key:string,value:unknown,expectedVersion:number):Promise<number>
  clearDraft(key:string,expectedVersion:number):Promise<void>
}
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
