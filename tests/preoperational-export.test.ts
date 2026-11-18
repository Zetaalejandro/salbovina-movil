import { describe, expect, it } from 'vitest'
import { preoperationalPrintableRows, preoperationalSummaryRows, selectPreoperationalInspections, companyInspectionHeaders, companyInspectionRows } from '../src/infrastructure/inspection-export'
import { inspectionSections } from '../src/domain/rules'
import type { Inspection, Snapshot } from '../src/domain/entities'
import { companyInspectionSheet, createCompanyInspectionWorkbook } from '../src/infrastructure/inspection-export'
import { unzipSync, strFromU8 } from 'fflate'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'

const values=Object.fromEntries(inspectionSections.flatMap(s=>s.items).map(k=>[k,'bien' as const]))
const inspections: Inspection[]=[
  { id:'test-1', date:'2026-11-17T04:30:00.000Z',km:45500,results:{...values,'Frenos':'falla'},notes:'Revisar frenos antes de salir.',hasFault:true,vehicleId:'v1',driverId:'d1' },
  { id:'test-2', date:'2026-11-17T14:15:00.000Z',km:45510,results:values,notes:'=SUM(1,2)',hasFault:false,vehicleId:'v2',driverId:'d2' }
]
const sample: Pick<Snapshot,'vehicles'|'drivers'|'inspections'>={
  vehicles:[
    {id:'v1',plate:'ABC123',brand:'Chevrolet',model:'NHR',year:2024,category:'Camión',km:45500,soatUntil:'',tecnicUntil:'',notes:''},
    {id:'v2',plate:'DEF456',brand:'Chevrolet',model:'NPR',year:2024,category:'Camión',km:45510,soatUntil:'',tecnicUntil:'',notes:''}
  ],
  drivers:[
    {id:'d1',name:'Conductor Ficticio Uno',document:'',phone:'',vehicleId:'v1'},
    {id:'d2',name:'Conductor Ficticio Dos',document:'',phone:'',vehicleId:'v2'}
  ],
  inspections
}
describe('exportación de inspecciones preoperacionales',()=>{
  it('filtra por fecha en Bogotá (UTC puede pertenecer al día anterior) y placa',()=>{
    expect(selectPreoperationalInspections(sample,{from:'2026-11-17',to:'2026-11-17'}).map(x=>x.id)).toEqual(['test-2'])
    expect(selectPreoperationalInspections(sample,{vehicleId:'v1'}).map(x=>x.id)).toEqual(['test-1'])
  })
  it('incluye todos los ítems reales del checklist y no mantenimientos',()=>{
    const rows=preoperationalSummaryRows(sample)
    const head=rows[0]
    for(const section of inspectionSections)for(const name of section.items)expect(head).toContain(name)
    expect(rows.length).toBe(3)
    expect(rows[1][head.indexOf('Frenos')]).toBe('Falla')
    expect(rows[1][head.indexOf('Conductor')]).toBe('Conductor Ficticio Uno')
    expect(rows[1][head.indexOf('Placa')]).toBe('ABC123')
  })
  it('crea ficha individual con secciones, kilometraje y espacio de firma',()=>{
    const rows=preoperationalPrintableRows(sample,inspections[0])
    expect(rows).toContainEqual(['Placa','ABC123'])
    expect(rows).toContainEqual(['Kilometraje',45500])
    expect(rows).toContainEqual(['Frenos','Falla'])
    expect(rows.some(row=>row[0]==='Firma del conductor')).toBe(true)
    expect(rows.some(row=>row[0]==='Firma de quien revisa')).toBe(true)
  })
  it('conserva las ocho columnas de la hoja real e identifica Botiquín pendiente en datos anteriores',()=>{
    expect(companyInspectionHeaders).toEqual(['Fecha','Nombre del conductor','Estado de frenos','Luces','Llantas','Botiquín','Extintor','Observaciones'])
    const oldInspection={...inspections[0],results:{...inspections[0].results}}
    delete oldInspection.results['Botiquín']
    const rows=companyInspectionRows({...sample,inspections:[oldInspection]})
    expect(rows[0]).toHaveLength(8)
    expect(rows[0][5]).toBe('Sin registrar')
    expect(rows[0][2]).toBe('Falla')
  })
  it('neutraliza las fórmulas ingresadas en observaciones',()=>{
    const rows=preoperationalPrintableRows(sample,inspections[1])
    expect(rows).toContainEqual(['OBSERVACIONES',"'=SUM(1,2)"])
  })
  it('no inventa respuestas ni fechas para registros antiguos incompletos',()=>{
    const old={...inspections[0],date:'',driverId:undefined,results:undefined,notes:undefined} as unknown as Inspection
    expect(companyInspectionRows({...sample,inspections:[old]})[0]).toEqual(Array(8).fill('Sin registrar'))
    expect(selectPreoperationalInspections({...sample,inspections:[old]},{from:'2026-11-17'})).toEqual([])
    expect(()=>selectPreoperationalInspections(sample,{from:'2026-12-01',to:'2026-11-01'})).toThrow(/fecha inicial/)
  })
  it('conserva la plantilla y continúa notas largas sin cortar contenido',()=>{
    const notes='Observación extensa veraz. '.repeat(100)
    const sheet=companyInspectionSheet({...sample,inspections:[{...inspections[0],notes}]})
    expect(sheet.length).toBeGreaterThanOrEqual(47)
    expect(sheet.every(row=>row.length===8)).toBe(true)
    expect(sheet[0][0]).toMatchObject({columnSpan:3,height:62.1})
    expect(sheet[0][3]).toMatchObject({columnSpan:5})
    const cells=sheet.slice(2).map(row=>row[7] as {value:string;height:number})
    expect(cells.map(c=>c.value).join('')).toBe(notes)
    expect(cells.every(c=>c.height<=409)).toBe(true)
    expect(sheet[2][0]).toMatchObject({type:Date,format:'dd/mm/yyyy'})
  })
  it('incluye más de 45 inspecciones en la misma hoja y rechaza un filtro vacío',()=>{
    const many={...sample,inspections:Array.from({length:60},(_,i)=>({...inspections[0],id:`many-${i}`}))}
    expect(companyInspectionSheet(many)).toHaveLength(62)
    expect(()=>companyInspectionSheet(sample,{vehicleId:'missing'})).toThrow(/No hay inspecciones/)
  })
  it('genera un XLSX real con logo original, ocho columnas, fechas y ajuste de impresión',async()=>{
    const workbook=await createCompanyInspectionWorkbook(sample)
    const bytes=new Uint8Array(await (await workbook.toBlob()).arrayBuffer())
    const files=unzipSync(bytes)
    const sheet=strFromU8(files['xl/worksheets/sheet1.xml'])
    const book=strFromU8(files['xl/workbook.xml'])
    expect(sheet).toContain('A1:C1');expect(sheet).toContain('D1:H1')
    expect(sheet).toContain('orientation="portrait"');expect(sheet).toContain('fitToWidth="1"');expect(sheet).toContain('fitToHeight="0"')
    expect(sheet).toContain('r="H47"');expect(sheet).not.toContain('r="I47"')
    // Print the used range, as in the original template; avoid custom reserved names.
    expect(book).not.toContain('_xlnm.Print_')
    expect(book.match(/<definedNames[\s/>]/g)).toHaveLength(1)
    expect(sheet).not.toMatch(/<f[ >]/)
    const images=Object.keys(files).filter(k=>k.startsWith('xl/media/'))
    expect(images).toHaveLength(1)
    expect(Buffer.from(files[images[0]])).toEqual(readFileSync('src/assets/inspection-logo.png'))
    mkdirSync('test-results',{recursive:true});writeFileSync('test-results/preoperacional.xlsx',bytes)
  })
})
