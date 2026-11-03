import { createClient } from '@supabase/supabase-js'
import type { Vehicle, Driver } from './FleetManager'
import type { FaultReview } from './FaultManager'

export type Role = 'conductor' | 'administracion'
export type CloudProfile = { user_id: string; email: string; display_name: string; role: Role }
export type CloudIdentity = { userId: string; email: string; role: Role; displayName: string }
export type Inspection = {
  id: string; date: string; km: number; results: Record<string, 'bien'|'falla'|'na'>;
  notes: string; hasFault: boolean; vehicleId?: string; driverId?: string
}
export type Maintenance = {
  id: string; date: string; kind: string; km: number; cost: number;
  description: string; vehicleId?: string; driverId?: string
}

const url = import.meta.env.VITE_SUPABASE_URL?.trim() || ''
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() || ''
export const cloudConfigured = /^https:\/\/[^ ]+\.supabase\.co\/?$/.test(url) && key.startsWith('sb_publishable_')
export const supabase = cloudConfigured ? createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
}) : null

function unwrap<T>({data,error}: {data:T|null,error: {message:string}|null}): T {
  if(error) throw Error(error.message)
  if(data===null) throw Error('El servidor no devolvió datos.')
  return data
}
function required() { if(!supabase) throw Error('Supabase no está configurado.'); return supabase }

export async function getProfile(userId: string): Promise<CloudProfile> {
  return unwrap(await required().from('profiles').select('user_id,email,display_name,role').eq('user_id', userId).single()) as CloudProfile
}
export type CloudSnapshot = {
  vehicles: Vehicle[]; drivers: Driver[]; profiles: CloudProfile[];
  inspections: Inspection[]; maintenances: Maintenance[]; faultReviews: FaultReview[]
}
export async function loadCloud(role: Role): Promise<CloudSnapshot> {
  const db=required()
  // Cada consulta está protegida con RLS. Conductores solo reciben sus registros.
  const [vr,dr,ir,mr,fr,pr] = await Promise.all([
    db.from('vehicles').select('*').order('plate'),
    db.from('drivers').select('*').order('name'),
    db.from('inspections').select('*').order('date',{ascending:false}),
    db.from('maintenances').select('*').order('date',{ascending:false}),
    db.from('fault_reviews').select('*'),
    role==='administracion'?db.from('profiles').select('user_id,email,display_name,role').order('email'):Promise.resolve({data:[],error:null})
  ])
  for(const result of [vr,dr,ir,mr,fr,pr]) if(result.error) throw Error(result.error.message)
  return {
    vehicles:(vr.data??[]).map(v=>({id:v.id,plate:v.plate,brand:v.brand,model:v.model,year:v.year,category:v.category,km:v.km,soatUntil:v.soat_until??'',tecnicUntil:v.tecnic_until??'',notes:v.notes??''})),
    drivers:(dr.data??[]).map(d=>({id:d.id,name:d.name,document:d.document??'',phone:d.phone??'',vehicleId:d.vehicle_id??'',userId:d.user_id??''})),
    inspections:(ir.data??[]).map(i=>({id:i.id,date:i.date,km:i.km,results:i.results??{},notes:i.notes??'',hasFault:i.has_fault,vehicleId:i.vehicle_id,driverId:i.driver_id})),
    maintenances:(mr.data??[]).map(m=>({id:m.id,date:m.date,km:m.km,cost:m.cost,kind:m.kind,description:m.description??'',vehicleId:m.vehicle_id,driverId:m.driver_id})),
    faultReviews:(fr.data??[]).map(f=>({inspectionId:f.inspection_id,status:f.status,note:f.note??'',updatedAt:f.updated_at,history:f.history??[]})),
    profiles:(pr.data??[]) as CloudProfile[]
  }
}
export async function upsertVehicle(v:Vehicle) {
  const {error}=await required().from('vehicles').upsert({id:v.id,plate:v.plate,brand:v.brand,model:v.model,year:v.year,category:v.category,km:v.km,soat_until:v.soatUntil||null,tecnic_until:v.tecnicUntil||null,notes:v.notes},{onConflict:'id'})
  if(error) throw Error(error.message)
}
export async function upsertDriver(d:Driver) {
  const {error}=await required().from('drivers').upsert({id:d.id,name:d.name,document:d.document,phone:d.phone,vehicle_id:d.vehicleId||null,user_id:d.userId||null},{onConflict:'id'})
  if(error) throw Error(error.message)
}
export async function insertInspection(i:Inspection) {
  const {error}=await required().from('inspections').insert({id:i.id,date:i.date,km:i.km,results:i.results,notes:i.notes,has_fault:i.hasFault,vehicle_id:i.vehicleId,driver_id:i.driverId})
  if(error) throw Error(error.message)
}
export async function insertMaintenance(m:Maintenance) {
  const {error}=await required().from('maintenances').insert({id:m.id,date:m.date,km:m.km,cost:m.cost,kind:m.kind,description:m.description,vehicle_id:m.vehicleId,driver_id:m.driverId})
  if(error) throw Error(error.message)
}
export async function upsertFaultReview(r:FaultReview) {
  const {error}=await required().from('fault_reviews').upsert({inspection_id:r.inspectionId,status:r.status,note:r.note,updated_at:r.updatedAt,history:r.history},{onConflict:'inspection_id'})
  if(error) throw Error(error.message)
}
