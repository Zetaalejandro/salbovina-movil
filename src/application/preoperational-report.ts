import type { Inspection, Snapshot } from '../domain/entities'
import { inspectionSections } from '../domain/rules'

/** Exporta exclusivamente inspecciones preoperacionales, nunca mantenimientos. */
export type PreopReportData = Pick<Snapshot, 'inspections' | 'vehicles' | 'drivers'>
export type PreopFilters = { vehicleId?: string; from?: string; to?: string }

const checklist = inspectionSections.flatMap(section => section.items)
const descriptions: Record<string, string> = { bien: 'Bien', falla: 'Falla', na: 'No aplica' }

export function bogotaParts(iso: string) {
  if (!iso || !Number.isFinite(Date.parse(iso))) return {date:'Sin registrar',time:'Sin registrar'}
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Bogota',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(new Date(iso))
  const part = (type: string) => parts.find(p => p.type === type)?.value ?? ''
  return { date: `${part('year')}-${part('month')}-${part('day')}`, time: `${part('hour')}:${part('minute')}` }
}
export const excelText = (value: unknown) => {
  const s = String(value ?? '')
  // Defiende contra inyección de fórmulas al abrir celdas con texto del conductor.
  return /^\s*[=+@-]/.test(s) ? `'${s}` : s
}
const response = (value?: string) => descriptions[value ?? ''] ?? 'Sin registrar'

export function selectPreoperationalInspections(data: PreopReportData, filters: PreopFilters = {}): Inspection[] {
  if (filters.from && filters.to && filters.from > filters.to) throw Error('La fecha inicial no puede ser posterior a la final.')
  return data.inspections
    .filter(item => {
      const date = bogotaParts(item.date).date
      if (date === 'Sin registrar' && (filters.from || filters.to)) return false
      return (!filters.vehicleId || item.vehicleId === filters.vehicleId) &&
        (!filters.from || date >= filters.from) &&
        (!filters.to || date <= filters.to)
    })
    .sort((a, b) => String(a.date ?? '').localeCompare(String(b.date ?? '')) || a.id.localeCompare(b.id))
}

export function plate(data: PreopReportData, id?: string) {
  return data.vehicles.find(vehicle => vehicle.id === id)?.plate ?? 'Sin registrar'
}
function driver(data: PreopReportData, id?: string) {
  return data.drivers.find(person => person.id === id)?.name ?? 'Sin registrar'
}

/** Matriz comprobable sin acceso a navegador, Supabase ni descarga de archivos. */
export function preoperationalSummaryRows(data: PreopReportData, filters: PreopFilters = {}) {
  return [
    ['Fecha (Bogotá)', 'Hora (Bogotá)', 'Placa', 'Conductor', 'Kilometraje',
      'Resultado', ...checklist, 'Observaciones', 'Foto adjunta', 'ID del registro'],
    ...selectPreoperationalInspections(data, filters).map(item => {
      const date = bogotaParts(item.date)
      return [date.date, date.time, plate(data, item.vehicleId), driver(data, item.driverId),
        item.km ?? 'Sin registrar', item.hasFault === true ? 'Fallas reportadas' : item.hasFault === false ? 'Sin fallas reportadas' : 'Sin registrar',
        ...checklist.map(key => response(item.results?.[key])),
        excelText(item.notes || 'Sin registrar'), item.evidence ? 'Sí (consultar en la app)' : 'No', item.id]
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
    ['Kilometraje', item.km ?? 'Sin registrar'],
    ['Resultado', item.hasFault === true ? 'Fallas reportadas' : item.hasFault === false ? 'Sin fallas reportadas' : 'Sin registrar'],
    ['ID del registro', item.id],
    ['ELEMENTO REVISADO', 'RESULTADO']
  ]
  for (const section of inspectionSections) {
    rows.push([section.section.toUpperCase(), ''])
    for (const name of section.items) rows.push([name, response(item.results?.[name])])
  }
  rows.push(['OBSERVACIONES', excelText(item.notes || 'Sin registrar') || 'Sin observaciones'])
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
    response(item.results?.['Frenos']),
    response(item.results?.['Luces']),
    response(item.results?.['Llantas']),
    response(item.results?.['Botiquín']),
    response(item.results?.['Extintor']),
    excelText(item.notes || 'Sin registrar')
  ])
}

