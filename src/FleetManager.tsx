import { useState, type FormEvent } from 'react'
import type { CloudProfile } from './cloud'
import { AlertCircle, Plus, Save, Truck, UserRound, Users, X } from 'lucide-react'

// Los datos de esta demostración permanecen únicamente en el navegador.
// No usar aún como registro oficial de PESV o como base de datos corporativa.
export type Vehicle = {
  id: string
  plate: string
  brand: string
  model: string
  year: number
  category: string
  km: number
  soatUntil: string
  tecnicUntil: string
  notes: string
}
export type Driver = {
  id: string
  name: string
  document: string
  phone: string
  vehicleId: string
  userId?: string
}

type VehicleFields = Omit<Vehicle, 'id'>
type DriverFields = Omit<Driver, 'id'>

const emptyVehicle: VehicleFields = {
  plate: '', brand: '', model: '', year: new Date().getFullYear(),
  category: 'Camión', km: 0, soatUntil: '', tecnicUntil: '', notes: ''
}
const emptyDriver: DriverFields = { name: '', document: '', phone: '', vehicleId: '', userId: '' }
const newId = () => `demo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

function formatDate(date: string) {
  if (!date) return 'Sin registrar'
  const [year, month, day] = date.split('-').map(Number)
  if (!year || !month || !day) return date
  return new Date(year, month - 1, day).toLocaleDateString('es-CO')
}
function Validity({ title, value }: { title: string, value: string }) {
  if (!value) return <div className="summary-row"><span>{title}</span><strong>Por definir</strong></div>
  const today = new Date(); today.setHours(0,0,0,0)
  const exp = new Date(`${value}T12:00:00`)
  const overdue = exp.getTime() < today.getTime()
  return <div className="summary-row"><span>{title}</span><strong style={{color:overdue?'#c11c2d':undefined}}>{formatDate(value)}{overdue?' · Vencido':''}</strong></div>
}

export function FleetVehicles({
  vehicles, drivers, onUpsert, cloudMode=false
}: { vehicles: Vehicle[], drivers: Driver[], onUpsert: (vehicle: Vehicle) => void, cloudMode?:boolean }) {
  const [form, setForm] = useState<VehicleFields>(emptyVehicle)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isFormOpen, setFormOpen] = useState(false)
  const [error, setError] = useState('')
  const field = <K extends keyof VehicleFields>(key: K, value: VehicleFields[K]) => setForm(p => ({...p, [key]: value}))
  function startEdit(vehicle?: Vehicle) {
    setEditingId(vehicle?.id ?? null)
    setForm(vehicle ? {plate:vehicle.plate, brand:vehicle.brand, model:vehicle.model, year:vehicle.year, category:vehicle.category, km:vehicle.km, soatUntil:vehicle.soatUntil, tecnicUntil:vehicle.tecnicUntil, notes:vehicle.notes} : {...emptyVehicle})
    setError(''); setFormOpen(true)
  }
  function submit(event: FormEvent) {
    event.preventDefault()
    const plate = form.plate.trim().toUpperCase().replace(/\s+/g, '')
    if (!/^[A-Z0-9-]{4,10}$/.test(plate)) {setError('Escribe una placa válida de 4 a 10 caracteres.');return}
    if (vehicles.some(v => v.plate===plate && v.id!==editingId)) {setError('Ya existe un vehículo con esa placa.');return}
    if (!form.brand.trim() || !form.model.trim()) {setError('La marca y el modelo son obligatorios.');return}
    if (form.year < 1950 || form.year > new Date().getFullYear()+1) {setError('Revisa el año del vehículo.');return}
    if (!Number.isFinite(form.km) || form.km < 0) {setError('Revisa el kilometraje.');return}
    onUpsert({...form, plate, brand:form.brand.trim(), model:form.model.trim(), id:editingId ?? newId()})
    setFormOpen(false); setEditingId(null); setForm(emptyVehicle)
  }
  return <>
    <div className="page-heading"><div><span className="eyebrow">FLOTA / ADMINISTRACIÓN</span><h1>Vehículos</h1><p>Registra y actualiza los vehículos de la empresa.</p></div><button className="primary-button" onClick={()=>startEdit()}><Plus size={17}/> Nuevo vehículo</button></div>
    {!cloudMode&&<div className="local-banner"><AlertCircle size={18}/><span><b>Demostración local.</b> Usa datos de prueba. La información todavía no está respaldada ni compartida con otros dispositivos.</span></div>}
    {vehicles.length===0 ? <section className="panel fleet-empty"><Truck size={38}/><h2>Todavía no hay vehículos registrados</h2><p>Comienza agregando el primer vehículo. Después podrás asignar un conductor y asociar inspecciones o mantenimientos.</p><button className="primary-button" onClick={()=>startEdit()}><Plus size={17}/> Agregar vehículo</button></section>
    : <div className="vehicle-grid fleet-grid">{vehicles.map(vehicle=>{
      const assigned = drivers.filter(d=>d.vehicleId===vehicle.id)
      return <section className="panel fleet-card" key={vehicle.id}>
        <div className="vehicle-card-top"><div className="stat-icon blue"><Truck size={25}/></div><span className="fleet-pill">{cloudMode?'En Supabase':'Registrado localmente'}</span></div>
        <h2>{vehicle.brand} {vehicle.model}</h2><p className="vehicle-plate">{vehicle.plate} · {vehicle.category}</p>
        <div className="summary-row"><span>Año</span><b>{vehicle.year}</b></div>
        <div className="summary-row"><span>Kilometraje inicial</span><b>{vehicle.km.toLocaleString('es-CO')} km</b></div>
        <div className="summary-row"><span>Conductores</span><b>{assigned.length ? assigned.map(d=>d.name).join(', ') : 'Sin asignar'}</b></div>
        <Validity title="SOAT" value={vehicle.soatUntil}/><Validity title="Técnico-mecánica" value={vehicle.tecnicUntil}/>
        <button className="secondary-button fleet-edit" onClick={()=>startEdit(vehicle)}>Editar vehículo</button>
      </section>
    })}</div>}
    {isFormOpen && <div className="fleet-modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setFormOpen(false)}}>
      <section className="fleet-modal" role="dialog" aria-modal="true" aria-label={editingId?'Editar vehículo':'Nuevo vehículo'}>
        <div className="fleet-modal-heading"><div><span className="eyebrow">ADMINISTRACIÓN DE FLOTA</span><h2>{editingId?'Editar vehículo':'Nuevo vehículo'}</h2></div><button className="fleet-close" aria-label="Cerrar" onClick={()=>setFormOpen(false)}><X size={22}/></button></div>
        <form onSubmit={submit}>
          <div className="fleet-fields">
            <div><label className="form-label" htmlFor="v-plate">Placa *</label><input id="v-plate" className="text-input" maxLength={10} required value={form.plate} onChange={e=>field('plate',e.target.value.toUpperCase())} placeholder="ABC123"/></div>
            <div><label className="form-label" htmlFor="v-category">Tipo de vehículo</label><select id="v-category" className="text-input" value={form.category} onChange={e=>field('category',e.target.value)}><option>Camión</option><option>Camioneta</option><option>Furgón</option><option>Automóvil</option><option>Otro</option></select></div>
            <div><label className="form-label" htmlFor="v-brand">Marca *</label><input id="v-brand" className="text-input" required value={form.brand} onChange={e=>field('brand',e.target.value)} placeholder="Ej. Chevrolet"/></div>
            <div><label className="form-label" htmlFor="v-model">Línea / modelo *</label><input id="v-model" className="text-input" required value={form.model} onChange={e=>field('model',e.target.value)} placeholder="Ej. NHR"/></div>
            <div><label className="form-label" htmlFor="v-year">Año *</label><input id="v-year" className="text-input" required type="number" min="1950" max={new Date().getFullYear()+1} value={form.year} onChange={e=>field('year',Number(e.target.value))}/></div>
            <div><label className="form-label" htmlFor="v-km">Kilometraje inicial *</label><input id="v-km" className="text-input" type="number" min="0" required value={form.km} onChange={e=>field('km',Number(e.target.value))}/></div>
            <div><label className="form-label" htmlFor="v-soat">Vencimiento SOAT</label><input id="v-soat" className="text-input" type="date" value={form.soatUntil} onChange={e=>field('soatUntil',e.target.value)}/></div>
            <div><label className="form-label" htmlFor="v-rtm">Vencimiento técnico-mecánica</label><input id="v-rtm" className="text-input" type="date" value={form.tecnicUntil} onChange={e=>field('tecnicUntil',e.target.value)}/></div>
          </div>
          <label className="form-label" htmlFor="v-notes">Observaciones</label><textarea id="v-notes" className="text-input" rows={2} value={form.notes} onChange={e=>field('notes',e.target.value)} placeholder="Información complementaria"/>
          {error && <p className="form-error"><AlertCircle size={16}/>{error}</p>}
          <div className="fleet-modal-actions"><button type="button" className="secondary-button" onClick={()=>setFormOpen(false)}>Cancelar</button><button className="primary-button" type="submit"><Save size={17}/> Guardar vehículo</button></div>
        </form>
      </section>
    </div>}
  </>
}

export function FleetDrivers({
  drivers, vehicles, onUpsert, profiles=[], cloudMode=false
}: {drivers:Driver[], vehicles:Vehicle[], onUpsert:(driver:Driver)=>void, profiles?:CloudProfile[], cloudMode?:boolean}) {
  const [form,setForm]=useState<DriverFields>(emptyDriver)
  const [editingId,setEditingId]=useState<string|null>(null)
  const [isFormOpen,setFormOpen]=useState(false)
  const [error,setError]=useState('')
  function startEdit(driver?:Driver){setEditingId(driver?.id??null);setForm(driver?{name:driver.name,document:driver.document,phone:driver.phone,vehicleId:driver.vehicleId,userId:driver.userId??''}:{...emptyDriver});setError('');setFormOpen(true)}
  function submit(event:FormEvent){event.preventDefault();if(form.name.trim().length<3){setError('Escribe el nombre completo.');return}if(form.vehicleId&&!vehicles.some(v=>v.id===form.vehicleId)){setError('Selecciona un vehículo existente.');return}onUpsert({...form,name:form.name.trim(),document:form.document.trim(),phone:form.phone.trim(),id:editingId??newId()});setFormOpen(false);setForm(emptyDriver);setEditingId(null)}
  return <>
    <div className="page-heading"><div><span className="eyebrow">PERSONAL / ADMINISTRACIÓN</span><h1>Conductores</h1><p>Registra los perfiles y asigna un vehículo a cada conductor.</p></div><button className="primary-button" onClick={()=>startEdit()}><Plus size={17}/> Nuevo conductor</button></div>
    {!cloudMode&&<div className="local-banner"><AlertCircle size={18}/><span><b>Demostración local.</b> Evita ingresar números de cédula y teléfonos reales hasta activar autenticación y almacenamiento seguros.</span></div>}
    {drivers.length===0?<section className="panel fleet-empty"><Users size={38}/><h2>Aún no hay conductores registrados</h2><p>Después de añadir un vehículo, crea un conductor y asígnaselo.</p><button className="primary-button" onClick={()=>startEdit()}><Plus size={17}/> Agregar conductor</button></section>
    :<div className="vehicle-grid fleet-grid">{drivers.map(driver=>{const v=vehicles.find(v=>v.id===driver.vehicleId);return <section key={driver.id} className="panel fleet-card"><div className="vehicle-card-top"><div className="stat-icon aqua"><UserRound size={25}/></div><span className="fleet-pill">{cloudMode?'Perfil en nube':'Perfil demo'}</span></div><h2>{driver.name}</h2><p className="vehicle-plate">{v ? `Asignado: ${v.plate}`:'Sin vehículo asignado'}</p><div className="summary-row"><span>Identificación</span><b>{driver.document||'Sin registrar'}</b></div><div className="summary-row"><span>Teléfono</span><b>{driver.phone||'Sin registrar'}</b></div><button className="secondary-button fleet-edit" onClick={()=>startEdit(driver)}>Editar conductor</button></section>})}</div>}
    {isFormOpen&&<div className="fleet-modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setFormOpen(false)}}><section className="fleet-modal" role="dialog" aria-modal="true" aria-label={editingId?'Editar conductor':'Nuevo conductor'}><div className="fleet-modal-heading"><div><span className="eyebrow">PERSONAL / CONDUCTORES</span><h2>{editingId?'Editar conductor':'Nuevo conductor'}</h2></div><button className="fleet-close" aria-label="Cerrar" onClick={()=>setFormOpen(false)}><X size={22}/></button></div><form onSubmit={submit}>
      <label className="form-label" htmlFor="d-name">Nombre completo *</label><input id="d-name" className="text-input" required value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} placeholder="Nombre de ejemplo"/>
      <div className="fleet-fields"><div><label className="form-label" htmlFor="d-document">Identificación (opcional)</label><input id="d-document" className="text-input" value={form.document} onChange={e=>setForm(p=>({...p,document:e.target.value}))} placeholder="Usa dato ficticio"/></div><div><label className="form-label" htmlFor="d-phone">Teléfono (opcional)</label><input id="d-phone" className="text-input" type="tel" value={form.phone} onChange={e=>setForm(p=>({...p,phone:e.target.value}))} placeholder="Usa dato ficticio"/></div></div>
      {cloudMode&&<><label className="form-label" htmlFor="d-account">Cuenta del conductor</label><select id="d-account" className="text-input" value={form.userId??''} onChange={e=>setForm(p=>({...p,userId:e.target.value}))}><option value="">Sin cuenta vinculada</option>{profiles.filter(p=>p.role==='conductor' && (!drivers.some(d=>d.userId===p.user_id) || editingId===drivers.find(d=>d.userId===p.user_id)?.id)).map(p=><option key={p.user_id} value={p.user_id}>{p.display_name||p.email} · {p.email}</option>)}</select><p className="fleet-hint">Crea antes el usuario en Supabase → Authentication → Users. La cuenta no se crea aquí.</p></>}
      <label className="form-label" htmlFor="d-vehicle">Vehículo asignado</label><select id="d-vehicle" className="text-input" value={form.vehicleId} onChange={e=>setForm(p=>({...p,vehicleId:e.target.value}))}><option value="">Sin asignar</option>{vehicles.map(v=><option key={v.id} value={v.id}>{v.plate} · {v.brand} {v.model}</option>)}</select>
      {vehicles.length===0&&<p className="fleet-hint">Primero registra un vehículo en el módulo Vehículos para poder asignarlo.</p>}
      {error&&<p className="form-error"><AlertCircle size={16}/>{error}</p>}
      <div className="fleet-modal-actions"><button type="button" className="secondary-button" onClick={()=>setFormOpen(false)}>Cancelar</button><button type="submit" className="primary-button"><Save size={17}/> Guardar conductor</button></div>
    </form></section></div>}
  </>
}

export function DemoDriverPicker({drivers, vehicles, activeId, onChange}: {drivers:Driver[],vehicles:Vehicle[],activeId:string,onChange:(id:string)=>void}){
  if(drivers.length===0) return <div className="local-banner"><AlertCircle size={18}/><span>No hay conductores configurados. Ingresa como administrador y registra un vehículo y un conductor de prueba antes de hacer inspecciones.</span></div>
  return <div className="fleet-picker"><div><UserRound size={21}/><div><b>Conductor seleccionado</b><small>Selección de prueba. En la versión final se identificará automáticamente al iniciar sesión.</small></div></div><select aria-label="Seleccionar conductor de prueba" className="text-input" value={activeId} onChange={e=>onChange(e.target.value)}>{drivers.map(d=><option key={d.id} value={d.id}>{d.name} · {vehicles.find(v=>v.id===d.vehicleId)?.plate??'Sin vehículo'}</option>)}</select></div>
}

export function MissingAssignment(){return <section className="panel fleet-empty"><AlertCircle size={37}/><h2>Falta asignar un vehículo</h2><p>Entra como administrador, registra un vehículo y crea un conductor asignado. Después selecciona ese conductor en el entorno de prueba para realizar inspecciones y mantenimientos asociados al vehículo correcto.</p><p className="fleet-hint">Las inspecciones que guardaste en la versión anterior siguen conservadas como registros antiguos sin vehículo asignado.</p></section>}
