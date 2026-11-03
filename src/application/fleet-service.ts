import type { Collections, Kind, Role } from '../domain/entities'
import type { LocalRepository } from '../domain/repositories'
import { DomainError, mayWrite, validateInspection } from '../domain/rules'
import { validateRecord } from './validation'
export class FleetService {
  constructor(private local:LocalRepository,private role:Role,private connected:boolean,private userId?:string){}
  async save<K extends Kind>(kind:K,payload:Collections[K]) {
    if(!mayWrite(this.role,kind))throw new DomainError('Tu rol no permite esta operación.')
    validateRecord(kind,payload)
    const snapshot=await this.local.snapshot()
    if(kind==='inspections'||kind==='maintenances'||kind==='incidents') {
      const record=payload as Collections['inspections']|Collections['maintenances']
      const driver=snapshot.drivers.find(d=>d.id===record.driverId)
      const vehicle=snapshot.vehicles.find(v=>v.id===record.vehicleId)
      if(!driver||!vehicle||driver.vehicleId!==vehicle.id||(this.userId&&driver.userId!==this.userId))throw new DomainError('Asignación no válida para esta cuenta.')
      const min=Math.max(vehicle.km,...[...snapshot.inspections,...snapshot.maintenances,...snapshot.incidents].filter(i=>i.vehicleId===vehicle.id).map(i=>i.km))
      if(kind==='inspections')validateInspection(payload as Collections['inspections'],min)
      else if(kind==='incidents'){if(record.km<min)throw new DomainError('El kilometraje no puede disminuir.')}
      else if(!Number.isSafeInteger(record.km)||record.km<min||!Number.isFinite((record as Collections['maintenances']).cost)||(record as Collections['maintenances']).cost<0)throw new DomainError('Revisa el kilometraje y el costo.')
    }
    if(kind==='drivers') {
      const d=payload as Collections['drivers']
      if(d.vehicleId && snapshot.drivers.some(x=>x.id!==d.id&&x.vehicleId===d.vehicleId))throw new DomainError('Este vehículo ya tiene conductor asignado.')
    }
    if(kind==='vehicles'){
      const v=payload as Collections['vehicles'],old=snapshot.vehicles.find(x=>x.id===v.id)
      if(snapshot.vehicles.some(x=>x.id!==v.id&&x.plate===v.plate)||old&&v.km<old.km)throw new DomainError('Placa duplicada o kilometraje inferior al registrado.')
    }
    if(kind==='faultReviews'&&(payload as Collections['faultReviews']).note.trim().length<8)throw new DomainError('Describe la acción realizada.')
    const id='inspectionId' in payload?payload.inspectionId:payload.id
    await this.local.save({id,kind,payload,revision:payload.revision??0},this.connected)
  }
}
