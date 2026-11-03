import { useMemo, useState, type FormEvent } from 'react'
import { AlertTriangle, CalendarClock, CheckCircle2, ChevronDown, ChevronUp, ClipboardCheck, FileDown, Save, ShieldAlert, Truck, Wrench, X } from 'lucide-react'

/** Estado administrativo de una novedad. No certifica que un vehículo esté apto para circular. */
import type { FaultReview, ReviewStatus, ReviewEvent } from '../domain/entities'
export type { FaultReview } from '../domain/entities'

type FaultInspection = {
  id: string
  date: string
  km: number
  results: Record<string, 'bien' | 'falla' | 'na'>
  notes: string
  hasFault: boolean
  vehicleId?: string
  driverId?: string
}
type FleetVehicle = { id: string; plate: string; brand: string; model: string }
type FleetDriver = { id: string; name: string }

type Props = {
  inspections: FaultInspection[]
  vehicles: FleetVehicle[]
  drivers: FleetDriver[]
  reviews: FaultReview[]
  readOnly?: boolean
  onSave: (review: FaultReview) => Promise<void>
}

const statusText: Record<ReviewStatus,string> = {
  pendiente: 'Pendiente',
  en_revision: 'En revisión',
  atendida: 'Atendida'
}

function fmtDate(iso: string) {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? 'Fecha desconocida' : d.toLocaleString('es-CO', { dateStyle:'medium', timeStyle:'short' })
}

/** CSV compatible con Excel, escapando fórmulas que pudieran introducirse en campos libres. */
function quoteCsv(input: unknown) {
  let s = String(input ?? '').replace(/\r?\n/g, ' ')
  if (/^\s*[=+@\-]/.test(s)) s = "'" + s
  return '"' + s.replace(/"/g, '""') + '"'
}

export function FaultManager({ inspections, vehicles, drivers, reviews, onSave, readOnly=false }: Props) {
  const [filter, setFilter] = useState<'todas'|ReviewStatus>('todas')
  const [expanded, setExpanded] = useState<string | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [draftStatus, setDraftStatus] = useState<ReviewStatus>('en_revision')
  const [draftRevision,setDraftRevision]=useState(0)
  const [draftNote, setDraftNote] = useState('')
  const [severity,setSeverity]=useState<'critica'|'alta'|'menor'>('critica')
  const [responsible,setResponsible]=useState('')
  const [confirmChecked, setConfirmChecked] = useState(false)
  const [error, setError] = useState('')
  const faults = useMemo(() => inspections.filter(i => i.hasFault), [inspections])
  const reviewMap = useMemo(() => new Map(reviews.map(r => [r.inspectionId, r])), [reviews])
  const statusOf = (inspectionId: string): ReviewStatus => reviewMap.get(inspectionId)?.status ?? 'pendiente'
  const shown = faults.filter(r => filter==='todas' || statusOf(r.id)===filter)
  const pending = faults.filter(r => statusOf(r.id)==='pendiente').length
  const inReview = faults.filter(r => statusOf(r.id)==='en_revision').length
  const attended = faults.filter(r => statusOf(r.id)==='atendida').length
  const plateOf = (id?: string) => vehicles.find(v=>v.id===id)?.plate ?? 'Vehículo sin asignar'
  const nameOf = (id?: string) => drivers.find(d=>d.id===id)?.name ?? 'Conductor no asignado'

  function startReview(id: string) {
    if(readOnly)return
    const old = reviewMap.get(id)
    setEditing(id)
    setDraftStatus(old?.status ?? 'en_revision')
    setDraftRevision(old?.revision??0);setDraftNote('');setSeverity(old?.severity??'critica');setResponsible(old?.responsible??'')
    setConfirmChecked(false)
    setError('')
  }
  async function save(e: FormEvent) {
    e.preventDefault()
    if (!editing) return
    if(!responsible.trim()){setError('Indica el responsable de la acción.');return}
    if (draftNote.trim().length < 8) {setError('Escribe qué se revisó o corrigió (mínimo 8 caracteres).');return}
    if (draftStatus === 'atendida' && !confirmChecked) {setError('Confirma que verificaste el seguimiento antes de marcarla como atendida.');return}
    const previous = reviewMap.get(editing)
    const date = new Date().toISOString()
    const event: ReviewEvent = { date, status: draftStatus, note: draftNote.trim() }
    try{await onSave({ severity,responsible:responsible.trim(),revision:draftRevision, inspectionId:editing, status:draftStatus, note:draftNote.trim(), updatedAt:date, history:[...(previous?.history ?? []), event] })}catch{setError('No se pudo guardar. Revisa el mensaje de almacenamiento.');return}
    setEditing(null)
    setExpanded(editing)
  }
  function downloadCsv() {
    const header = ['Fecha inspección','Placa','Conductor','Kilometraje','Elementos con falla','Observación conductor','Estado seguimiento','Última acción','Último comentario']
    const rows = faults.map(r => {
      const rev = reviewMap.get(r.id)
      const failures = Object.entries(r.results ?? {}).filter(([,v])=>v==='falla').map(([k])=>k).join(' / ')
      return [fmtDate(r.date),plateOf(r.vehicleId),nameOf(r.driverId),r.km,failures,r.notes,statusText[statusOf(r.id)],rev?.updatedAt ? fmtDate(rev.updatedAt):'',rev?.note ?? '']
    })
    const csv = '\ufeff' + [header,...rows].map(r=>r.map(quoteCsv).join(';')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'SALBOVINA_novedades_demo.csv'
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    window.setTimeout(()=>URL.revokeObjectURL(url),1000)
  }

  return <>
    <div className="page-heading"><div><span className="eyebrow">PESV / SEGUIMIENTO</span><h1>Novedades de inspección</h1><p>Consulta las fallas reportadas por los conductores y documenta qué acciones se tomaron.</p></div><button type="button" className="secondary-button" onClick={downloadCsv} disabled={faults.length===0}><FileDown size={17}/> Exportar CSV</button></div>
    <div className="fault-safety"><ShieldAlert size={24}/><div><b>Seguimiento administrativo, no autorización para circular</b><p>Una inspección con falla requiere valoración competente. Marcar una novedad como «atendida» solo documenta el seguimiento; no certifica que el vehículo está en condiciones seguras.</p></div></div>
    <div className="fault-stats">
      <div><span>Reportes con fallas</span><strong>{faults.length}</strong></div>
      <div><span>Pendientes</span><strong>{pending}</strong></div>
      <div><span>En revisión</span><strong>{inReview}</strong></div>
      <div><span>Atendidas</span><strong>{attended}</strong></div>
    </div>
    <div className="fault-filters" aria-label="Filtrar novedades">
      {(['todas','pendiente','en_revision','atendida'] as const).map(value=><button type="button" key={value} className={filter===value?'selected':''} onClick={()=>setFilter(value)}>{value==='todas'?'Todas':statusText[value]}</button>)}
    </div>
    {faults.length===0?<section className="panel fault-empty"><CheckCircle2 size={37}/><h2>No hay reportes con fallas</h2><p>Cuando se guarde una inspección con una novedad aparecerá aquí.</p></section>:
      shown.length===0?<section className="panel fault-empty"><ClipboardCheck size={35}/><h2>No hay novedades en este estado</h2></section>:
      <div className="fault-list">{shown.map(r=>{
        const currentStatus = statusOf(r.id)
        const review = reviewMap.get(r.id)
        const failures = Object.entries(r.results ?? {}).filter(([,v])=>v==='falla').map(([k])=>k)
        return <section className="panel fault-card" key={r.id}>
          <div className="fault-card-head"><div className="fault-card-heading"><span className="fault-icon"><AlertTriangle size={20}/></span><div><h2>{plateOf(r.vehicleId)}</h2><p>{nameOf(r.driverId)} · {fmtDate(r.date)}</p></div></div><span className={`fault-status fault-${currentStatus}`}>{statusText[currentStatus]}</span></div>
          <div className="fault-chips"><span><Truck size={14}/>{r.km.toLocaleString('es-CO')} km</span>{failures.map(f=><span key={f} className="fault-chip-bad">{f}</span>)}</div>
          <div className="fault-conductor-note"><b>Observación del conductor</b><p>{r.notes || 'Este registro anterior no contiene observaciones.'}</p></div>
          {review && <div className="fault-review-summary"><CalendarClock size={16}/><span>Último seguimiento: {fmtDate(review.updatedAt)} · {review.note}</span></div>}
          <div className="fault-card-actions"><button className="secondary-button" type="button" onClick={()=>setExpanded(expanded===r.id?null:r.id)}>{expanded===r.id?<ChevronUp size={16}/>:<ChevronDown size={16}/>} {expanded===r.id?'Ocultar historial':'Ver checklist e historial'}</button>{!readOnly&&<button className="primary-button" type="button" onClick={()=>startReview(r.id)}><Wrench size={16}/> Registrar seguimiento</button>}</div>
          {expanded===r.id && <div className="fault-details"><h3>Inspección original</h3><div className="fault-checks">{Object.entries(r.results ?? {}).map(([label,value])=><div key={label}><span>{label}</span><b className={value==='falla'?'fault-text-danger':''}>{value==='bien'?'Bien':value==='falla'?'Falla':'No aplica'}</b></div>)}</div><h3>Historial de seguimiento</h3>{!review?.history?.length?<p className="fault-muted">Aún no se ha registrado seguimiento.</p>:<div className="fault-history">{review.history.map((event,i)=><div key={i}><span className={`fault-status fault-${event.status}`}>{statusText[event.status]}</span><small>{fmtDate(event.date)}</small><p>{event.note}</p></div>)}</div>}</div>}
        </section>
      })}</div>}
    <div className="local-banner"><ShieldAlert size={20}/><span><b>Prototipo V0.4:</b> información guardada solo en este navegador; no se envían notificaciones ni se comunica con otros celulares. Utiliza datos de prueba.</span></div>
    {editing && <div className="fleet-modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setEditing(null)}}><section className="fleet-modal" role="dialog" aria-modal="true" aria-label="Registrar seguimiento de novedad"><div className="fleet-modal-heading"><div><span className="eyebrow">SEGUIMIENTO DE NOVEDADES</span><h2>Registrar acción realizada</h2></div><button className="fleet-close" type="button" onClick={()=>setEditing(null)} aria-label="Cerrar"><X size={22}/></button></div><form onSubmit={save}>
      <label className="form-label" htmlFor="fault-severity">Clasificación</label><select id="fault-severity" className="text-input" value={severity} onChange={e=>setSeverity(e.target.value as typeof severity)}><option value="critica">Crítica</option><option value="alta">Alta</option><option value="menor">Menor</option></select><label className="form-label" htmlFor="fault-responsible">Responsable de la acción</label><input id="fault-responsible" className="text-input" maxLength={200} value={responsible} onChange={e=>setResponsible(e.target.value)} required/><label htmlFor="fault-status" className="form-label">Estado de seguimiento</label><select id="fault-status" className="text-input" value={draftStatus} onChange={e=>{setDraftStatus(e.target.value as ReviewStatus);setConfirmChecked(false)}}><option value="pendiente">Pendiente</option><option value="en_revision">En revisión</option><option value="atendida">Atendida (seguimiento verificado)</option></select>
      <label htmlFor="fault-note" className="form-label">Descripción de lo revisado o corregido *</label><textarea id="fault-note" className="text-input" rows={4} value={draftNote} onChange={e=>setDraftNote(e.target.value)} placeholder="Ej. Se informó al responsable y se verificó el estado del sistema de frenos..."/>
      {draftStatus==='atendida' && <label className="fault-confirm"><input type="checkbox" checked={confirmChecked} onChange={e=>setConfirmChecked(e.target.checked)}/><span>Confirmo que se verificó el seguimiento de esta novedad. Entiendo que esto no certifica la aptitud del vehículo.</span></label>}
      {error&&<p className="form-error"><AlertTriangle size={16}/>{error}</p>}
      <p className="fleet-hint">El registro de inspección original no se modifica. Se guarda un historial separado de acciones.</p>
      <div className="fleet-modal-actions"><button type="button" className="secondary-button" onClick={()=>setEditing(null)}>Cancelar</button><button type="submit" className="primary-button"><Save size={17}/> Guardar seguimiento</button></div>
    </form></section></div>}
  </>
}
