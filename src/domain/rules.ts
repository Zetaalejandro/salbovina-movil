import type { Inspection, FaultReview, Role, Kind } from './entities'
export const inspectionSections = [
  {section:'Seguridad mecánica',items:['Frenos','Dirección','Llantas','Nivel de fluidos']},
  {section:'Luces y visibilidad',items:['Luces','Direccionales','Espejos','Limpiaparabrisas']},
  {section:'Seguridad y documentos',items:['Cinturones','Equipo de carretera','Extintor','Botiquín','Documentos del vehículo']},
]
export class DomainError extends Error {}
export function mayWrite(role:Role,kind:Kind):boolean {
  if(role==='gerencia') return false
  if(kind==='inspections'||kind==='maintenances'||kind==='incidents')return role==='conductor'
  if(kind==='vehicles'||kind==='drivers')return role==='administracion'
  return role==='sst'||role==='administracion'
}
export function blockedVehicle(vehicleId:string, inspections:Inspection[],reviews:FaultReview[]) {
  return inspections.some(i=>i.vehicleId===vehicleId && i.hasFault && !reviews.some(r=>r.inspectionId===i.id&&r.status==='atendida'))
}
export function validateInspection(i:Inspection, minimumKm:number) {
  if(!Number.isSafeInteger(i.km)||i.km<minimumKm)throw new DomainError('El kilometraje no puede disminuir y debe ser entero.')
  if(inspectionSections.some(s=>s.items.some(k=>!['bien','falla','na'].includes(i.results[k]))))throw new DomainError('Completa todos los elementos de la inspección.')
  if(['Frenos','Dirección','Llantas','Cinturones'].some(k=>i.results[k]==='na'))throw new DomainError('Los elementos críticos deben evaluarse: no admiten No aplica.')
  const fault=Object.values(i.results).includes('falla')
  if(i.hasFault!==fault || (fault&&i.notes.trim().length<8))throw new DomainError('Describe la falla con al menos 8 caracteres.')
}
