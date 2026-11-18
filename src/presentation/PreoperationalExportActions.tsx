import { useState } from 'react'
import type { PreopFilters, PreopReportData } from '../application/preoperational-report'
import { selectPreoperationalInspections } from '../application/preoperational-report'
import { exportCompanyInspectionSheet, exportPreoperationalSummary } from '../infrastructure/inspection-export'

export function PreoperationalExportActions({data,filters,onFilter}:{data:PreopReportData;filters:PreopFilters;onFilter:(filters:PreopFilters)=>void}) {
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const invalid=Boolean(filters.from&&filters.to&&filters.from>filters.to)
  const count=invalid?0:selectPreoperationalInspections(data,filters).length
  async function exportFile(detailed:boolean){
    setBusy(true);setError('')
    try{await (detailed?exportPreoperationalSummary:exportCompanyInspectionSheet)(data,filters)}
    catch(e){setError(e instanceof Error?e.message:'No se pudo generar el Excel. Tus registros se conservan.')}
    finally{setBusy(false)}
  }
  return <section className="panel" aria-label="Exportar inspecciones preoperacionales">
    <div className="form-row">
      <label className="form-label">Vehículo del informe<select className="text-input" value={filters.vehicleId??''} onChange={e=>onFilter({...filters,vehicleId:e.target.value})}><option value="">Todos</option>{data.vehicles.map(v=><option key={v.id} value={v.id}>{v.plate}</option>)}</select></label>
      <label className="form-label">Desde<input className="text-input" type="date" value={filters.from??''} max={filters.to||undefined} onChange={e=>onFilter({...filters,from:e.target.value})}/></label>
      <label className="form-label">Hasta<input className="text-input" type="date" value={filters.to??''} min={filters.from||undefined} onChange={e=>onFilter({...filters,to:e.target.value})}/></label>
    </div>
    <div className="form-actions"><button type="button" className="primary-button" disabled={busy||!count} onClick={()=>void exportFile(false)}>{busy?'Generando Excel…':'Exportar Excel'}</button><button type="button" className="secondary-button" disabled={busy||!count} onClick={()=>void exportFile(true)}>Exportar checklist completo</button><span>{count} inspección(es)</span></div>
    <p>Formato empresarial de ocho columnas. Fechas de Colombia; los datos antiguos ausentes aparecen como «Sin registrar».</p>
    {(error||invalid)&&<p role="alert">{invalid?'Revisa el rango de fechas.':error}</p>}
  </section>
}
