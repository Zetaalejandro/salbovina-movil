import type { Inspection } from '../domain/entities'
import type { SheetData } from 'write-excel-file/browser'
import { bogotaParts, excelText, plate, companyInspectionHeaders, companyInspectionRows, preoperationalSummaryRows, preoperationalPrintableRows, selectPreoperationalInspections, type PreopReportData, type PreopFilters } from '../application/preoperational-report'
import { inspectionPrintLayout } from './inspection-print-layout'
import logoUrl from '../assets/inspection-logo.png?inline'
export { companyInspectionHeaders, companyInspectionRows, preoperationalSummaryRows, preoperationalPrintableRows, selectPreoperationalInspections } from '../application/preoperational-report'

// Widths, merges, logo and fonts measured from Inspeccion Vehicular FORMATO.xlsx.
export const companyColumnWidths = [12.6640625,13.1640625,13.5,12.6640625,13.1640625,12.6640625,12.83203125,19.5]
export function companyInspectionSheet(data: PreopReportData, filters: PreopFilters = {}): SheetData {
  const records = companyInspectionRows(data, filters)
  if (!records.length) throw Error('No hay inspecciones preoperacionales para el período seleccionado.')
  const border = {borderStyle:'thin' as const,borderColor:'#232323'}
  const rows: SheetData = [
    [{value:'',type:String,columnSpan:3,height:62.1,...border},null,null,{value:'Formato Inspección Vehicular',type:String,columnSpan:5,fontFamily:'Segoe UI Black',fontSize:11,fontWeight:'bold',align:'center',alignVertical:'center',wrap:true,...border},null,null,null,null],
    companyInspectionHeaders.map(value=>({value,type:String,fontFamily:'Arial',fontSize:8,fontWeight:'bold',align:'center',alignVertical:'center',wrap:true,height:27,...border}))
  ]
  for (const record of records) {
    // Long observations continue on extra rows, without losing text or exceeding Excel's row height limit.
    const notes = record[7].match(/[\s\S]{1,350}/g) ?? ['']
    for (let part=0;part<notes.length;part++) {
      const values = part===0 ? [...record.slice(0,7),notes[part]] : ['Continuación','','','','','','',notes[part]]
      const lines = Math.max(...values.map((v,c)=>v.split('\n').reduce((n,line)=>n+Math.max(1,Math.ceil(line.length/(companyColumnWidths[c]-3))),0)))
      rows.push(values.map((value,column)=>({
        value:column===0&&part===0&&value!=='Sin registrar'?new Date(value+'T00:00:00Z'):value,
        type:column===0&&part===0&&value!=='Sin registrar'?Date:String,
        format:column===0&&part===0&&value!=='Sin registrar'?'dd/mm/yyyy':undefined,
        fontFamily:'Times New Roman',fontSize:10,wrap:true,alignVertical:'top',height:Math.max(24,Math.min(409,lines*12+4)),...border
      })))
    }
  }
  while(rows.length<47) rows.push(Array.from({length:8},()=>({value:'',type:String,height:12.2,...border})))
  return rows
}

export async function createCompanyInspectionWorkbook(data: PreopReportData, filters: PreopFilters = {}) {
  const rows = companyInspectionSheet(data,filters)
  const {default:writeExcel}=await import('write-excel-file/browser')
  const content=new Blob([Uint8Array.from(atob(logoUrl.split(',')[1]),c=>c.charCodeAt(0))],{type:'image/png'})
  return writeExcel(rows,{
    sheet:'Inspecciones',columns:companyColumnWidths.map(width=>({width})),showGridLines:false,stickyRowsCount:2,
    images:[{content,contentType:'image/png',width:148,height:72,dpi:96,anchor:{row:1,column:1},offsetX:41,offsetY:6}]
  },{features:[inspectionPrintLayout()]})
}

export async function exportCompanyInspectionSheet(data: PreopReportData, filters: PreopFilters = {}) {
  const workbook=await createCompanyInspectionWorkbook(data,filters)
  await workbook.toFile('SALBOVINA-Formato-Inspeccion-Vehicular.xlsx')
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
