export type Role = 'conductor' | 'administracion' | 'sst' | 'gerencia'
export type Vehicle = {
  revision?: number
  id: string
  plate: string
  brand: string
  model: string
  year: number
  category: string
  km: number
  soatUntil: string
  tecnicUntil: string
  notes: string
}
export type Driver = {
  revision?: number
  id: string
  name: string
  document: string
  phone: string
  vehicleId: string
  userId?: string
}


export type ReviewStatus = 'pendiente' | 'en_revision' | 'atendida'
export type ReviewEvent = { date: string; status: ReviewStatus; note: string }
export type FaultReview = {
  severity?: 'critica' | 'alta' | 'menor'
  responsible?: string
  revision?: number
  inspectionId: string
  status: ReviewStatus
  note: string
  updatedAt: string
  history: ReviewEvent[]
}


type CheckValue = 'bien' | 'falla' | 'na'
export type Inspection = {
  revision?: number
  evidence?: string
  id: string
  date: string
  km: number
  results: Record<string, CheckValue>
  notes: string
  hasFault: boolean
  vehicleId?: string
  driverId?: string
}
export type Maintenance = {
  revision?: number
  evidence?: string
  workshop?: string
  nextDate?: string
  id: string
  date: string
  kind: string
  km: number
  cost: number
  description: string
  vehicleId?: string
  driverId?: string
}


export type DocumentRecord = {revision?:number; driverId?:string; id:string; vehicleId:string; kind:string; expires:string; warningDays:number; notes:string; evidence?:string}
export type Training = {revision?:number; id:string; title:string; date:string; participants:string; content:string; completed:boolean; evidence:string}
export type Incident = Inspection & {category:string;severity:'critica'|'alta'|'menor'}
export type Collections = {incidents:Incident;vehicles:Vehicle; drivers:Driver; inspections:Inspection; maintenances:Maintenance; faultReviews:FaultReview; documents:DocumentRecord; trainings:Training}
export type Kind = keyof Collections
export type Envelope = { id:string; kind:Kind; payload:Collections[Kind]; revision:number}
export type Operation = Envelope & {operationId:string; attempts:number; nextAttempt:number; state:'pending'|'conflict'|'error'; error?:string; remote?:Envelope}
export type Snapshot = {[K in Kind]:Collections[K][]}
