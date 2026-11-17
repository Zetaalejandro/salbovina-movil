import type { Inspection, Snapshot } from '../domain/entities'
import { inspectionSections } from '../domain/rules'

/** Exporta exclusivamente inspecciones preoperacionales, nunca mantenimientos. */
export type PreopReportData = Pick<Snapshot, 'inspections' | 'vehicles' | 'drivers'>
export type PreopFilters = { vehicleId?: string; from?: string; to?: string }

const checklist = inspectionSections.flatMap(section => section.items)
const descriptions: Record<string, string> = { bien: 'Bien', falla: 'Falla', na: 'No aplica' }

function bogotaParts(iso: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Bogota',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(new Date(iso))
  const part = (type: string) => parts.find(p => p.type === type)?.value ?? ''
  return { date: `${part('year')}-${part('month')}-${part('day')}`, time: `${part('hour')}:${part('minute')}` }
}
const excelText = (value: unknown) => {
  const s = String(value ?? '')
  // Defiende contra inyección de fórmulas al abrir celdas con texto del conductor.
  return /^\s*[=+@-]/.test(s) ? `'${s}` : s
}
const response = (value?: string) => descriptions[value ?? ''] ?? 'Sin respuesta'

export function selectPreoperationalInspections(data: PreopReportData, filters: PreopFilters = {}): Inspection[] {
  return data.inspections
    .filter(item => {
      const date = bogotaParts(item.date).date
      return (!filters.vehicleId || item.vehicleId === filters.vehicleId) &&
        (!filters.from || date >= filters.from) &&
        (!filters.to || date <= filters.to)
    })
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
}

function plate(data: PreopReportData, id?: string) {
  return data.vehicles.find(vehicle => vehicle.id === id)?.plate ?? 'Sin vehículo asignado'
}
function driver(data: PreopReportData, id?: string) {
  return data.drivers.find(person => person.id === id)?.name ?? 'Sin conductor asignado'
}

/** Matriz comprobable sin acceso a navegador, Supabase ni descarga de archivos. */
export function preoperationalSummaryRows(data: PreopReportData, filters: PreopFilters = {}) {
  return [
    ['Fecha (Bogotá)', 'Hora (Bogotá)', 'Placa', 'Conductor', 'Kilometraje',
      'Resultado', ...checklist, 'Observaciones', 'Foto adjunta', 'ID del registro'],
    ...selectPreoperationalInspections(data, filters).map(item => {
      const date = bogotaParts(item.date)
      return [date.date, date.time, plate(data, item.vehicleId), driver(data, item.driverId),
        item.km, item.hasFault ? 'Fallas reportadas' : 'Sin fallas reportadas',
        ...checklist.map(key => response(item.results[key])),
        excelText(item.notes), item.evidence ? 'Sí (consultar en la app)' : 'No', item.id]
    })
  ]
}

/** Ficha Excel vertical para imprimir una inspección, sin simular firmas ni fotos. */
export function preoperationalPrintableRows(data: PreopReportData, item: Inspection) {
  const date = bogotaParts(item.date)
  const rows: Array<Array<string | number>> = [
    ['SALES MINERALIZADAS LA ESPECIAL S.A.S.', ''],
    ['INSPECCIÓN PREOPERACIONAL DIARIA', ''],
    ['Fecha (Bogotá)', date.date],
    ['Hora (Bogotá)', date.time],
    ['Placa', plate(data, item.vehicleId)],
    ['Conductor', driver(data, item.driverId)],
    ['Kilometraje', item.km],
    ['Resultado', item.hasFault ? 'Fallas reportadas' : 'Sin fallas reportadas'],
    ['ID del registro', item.id],
    ['ELEMENTO REVISADO', 'RESULTADO']
  ]
  for (const section of inspectionSections) {
    rows.push([section.section.toUpperCase(), ''])
    for (const name of section.items) rows.push([name, response(item.results[name])])
  }
  rows.push(['OBSERVACIONES', excelText(item.notes) || 'Sin observaciones'])
  rows.push(['Foto adjunta', item.evidence ? 'Sí. Consultar archivo original en SALBOVINA Móvil.' : 'No'])
  rows.push(['Firma del conductor', '________________________________'])
  rows.push(['Firma de quien revisa', '________________________________'])
  rows.push(['Nota', 'Las firmas en blanco deben completarse físicamente; este archivo no certifica una firma digital.'])
  return rows
}


/**
 * Reproduce la hoja empresarial recibida: logo a la izquierda, título a la
 * derecha y ocho columnas fijas, con varias inspecciones en la misma hoja.
 * El formato de la empresa no requiere placa ni kilometraje; permanecen
 * disponibles en el informe detallado separado.
 */
export const companyInspectionHeaders = [
  'Fecha', 'Nombre del conductor', 'Estado de frenos', 'Luces',
  'Llantas', 'Botiquín', 'Extintor', 'Observaciones'
] as const

export function companyInspectionRows(data: PreopReportData, filters: PreopFilters = {}) {
  return selectPreoperationalInspections(data, filters).map(item => [
    bogotaParts(item.date).date,
    excelText(driver(data, item.driverId)),
    response(item.results['Frenos']),
    response(item.results['Luces']),
    response(item.results['Llantas']),
    response(item.results['Botiquín']),
    response(item.results['Extintor']),
    excelText(item.notes || '')
  ])
}

export async function exportCompanyInspectionSheet(data: PreopReportData, filters: PreopFilters = {}) {
  const records = companyInspectionRows(data, filters)
  if (!records.length) throw Error('No hay inspecciones preoperacionales para el período seleccionado.')
  const { default: writeExcel } = await import('write-excel-file/browser')
  const normal = {borderStyle:'thin' as const,borderColor:'#AAAAAA',wrap:true,alignVertical:'center' as const,fontSize:10}
  // La plantilla física tiene 45 renglones para inspecciones (filas 3–47).
  const header = [
    {value:'',columnSpan:3,height:65},null,null,
    {value:'Formato Inspección Vehicular',columnSpan:5,fontWeight:'bold' as const,align:'center' as const,alignVertical:'center' as const,fontSize:16,wrap:true,height:65},
    null,null,null,null
  ]
  const headings = companyInspectionHeaders.map(value=>({
    value,fontWeight:'bold' as const,backgroundColor:'#E5E5E5',
    borderStyle:'thin' as const,borderColor:'#777777',wrap:true,
    align:'center' as const,alignVertical:'center' as const,height:39
  }))
  const body = records.map(row=>row.map(value=>({
    ...normal,value,
    height:20
  })))
  while(body.length < 45) {
    body.push(companyInspectionHeaders.map(()=>({...normal,value:'' as string,height:20})))
  }
  const dataRows = [header,headings,...body]
  const widths=[14,24,18,15,15,15,15,38].map(width=>({width}))
  const images: Array<{content:Blob;contentType:string;width:number;height:number;anchor:{row:number;column:number}}> = []
  // El logo es un recurso público del mismo proyecto, nunca de un tercero.
  try{
    const url=new URL('/logos/la-especial-logo.png',window.location.origin)
    const response=await fetch(url.href)
    if(response.ok){
      const blob=await response.blob()
      if(blob.type.startsWith('image/') && blob.size < 500000) images.push({
        content:blob,contentType:blob.type,width:160,height:65,anchor:{row:1,column:1}
      })
    }
  }catch{ /* Archivo Excel usable incluso sin señal o sin imagen en caché. */ }
  await writeExcel(dataRows,{columns:widths,images}).toFile('SALBOVINA-Formato-Inspeccion-Vehicular.xlsx')
}

function styledRows(rows: Array<Array<string | number>>) {
  return rows.map((row, index) => row.map(value => ({
    value: typeof value === 'number' ? value : excelText(value),
    type: typeof value === 'number' ? Number : String,
    fontWeight: index === 0 ? ('bold' as const) : undefined
  })))
}

export async function exportPreoperationalSummary(data: PreopReportData, filters: PreopFilters = {}) {
  if (selectPreoperationalInspections(data, filters).length === 0) {
    throw new Error('No hay inspecciones preoperacionales para los filtros seleccionados.')
  }
  const { default: writeExcel } = await import('write-excel-file/browser')
  await writeExcel(styledRows(preoperationalSummaryRows(data, filters))).toFile('SALBOVINA-inspecciones-preoperacionales.xlsx')
}

export async function exportPreoperationalPrintable(data: PreopReportData, item: Inspection) {
  const { default: writeExcel } = await import('write-excel-file/browser')
  const cleanDate = bogotaParts(item.date).date
  const safePlate = plate(data, item.vehicleId).replace(/[^A-Za-z0-9-]/g, '_')
  await writeExcel(styledRows(preoperationalPrintableRows(data, item))).toFile(
    `SALBOVINA-preoperacional-${cleanDate}-${safePlate}.xlsx`
  )
}
