import type { Snapshot } from '../domain/entities'
export async function exportWorkbook(data:Snapshot,vehicleId:string){
  const {default:writeExcel}=await import('write-excel-file/browser')
  const plate=(id?:string)=>data.vehicles.find(v=>v.id===id)?.plate??'Sin asignar'
  const rows=[['Fecha','Tipo','Vehículo','Kilometraje','Costo COP','Detalle'],
    ...data.incidents.filter(i=>!vehicleId||i.vehicleId===vehicleId).map(i=>[i.date,'Novedad: '+i.category,plate(i.vehicleId),i.km,'',i.notes]),
    ...data.inspections.filter(i=>!vehicleId||i.vehicleId===vehicleId).map(i=>[i.date,'Inspección',plate(i.vehicleId),i.km,'',i.notes]),
    ...data.maintenances.filter(i=>!vehicleId||i.vehicleId===vehicleId).map(i=>[i.date,i.kind,plate(i.vehicleId),i.km,i.cost,i.description])]
  return writeExcel(rows.map((row,index)=>row.map(value=>({value,type:typeof value==='number'?Number:String,fontWeight:index===0?'bold':undefined})))).toFile('SALBOVINA-reportes.xlsx')
}
