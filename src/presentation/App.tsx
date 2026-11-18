import { PreoperationalExportActions } from './PreoperationalExportActions'
import { selectPreoperationalInspections, type PreopFilters } from '../application/preoperational-report'
import { useOfflineDraft } from './useOfflineDraft'
import { inspectionDraft, maintenanceDraft } from '../application/validation'
import type { DraftRepository } from '../domain/repositories'
import { UpdateNotice } from './UpdateNotice'
import { IncidentForm } from './IncidentForm'
import { EvidenceInput } from './EvidenceInput'
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import {
  ArrowLeft, ArrowRight, CalendarDays, CarFront,
  Check, CheckCircle2, ChevronRight, ClipboardCheck, Clock3, CloudOff,
  FileClock, FileText, Gauge, LayoutDashboard, LockKeyhole, LogOut, Menu,
  Plus, Save, ShieldCheck, Sparkles, TriangleAlert, Truck, UserRound, Users,
  Wrench, X, Eye, EyeOff
} from 'lucide-react'
import { type Vehicle, type Driver, FleetVehicles, FleetDrivers, DemoDriverPicker, MissingAssignment } from './FleetManager'
import { FaultManager, type FaultReview } from './FaultManager'
import { type CloudIdentity, type CloudProfile, supabase } from '../infrastructure/supabase-auth'

import type { Incident, Operation, Collections, Kind, Role, Inspection, Maintenance } from '../domain/entities'
type CheckValue = 'bien' | 'falla' | 'na'


const INSPECTION_ITEMS = inspectionSections
import { inspectionSections, mayWrite, blockedVehicle } from '../domain/rules'
import { IndexedRepository } from '../infrastructure/local-repository'
import { SupabaseRepository } from '../infrastructure/remote-repository'
import { FleetService } from '../application/fleet-service'
import { SyncService } from '../application/sync'
import { SyncPanel } from './SyncPanel'
import { download } from '../infrastructure/download'
import { WorkspaceModules } from './WorkspaceModules'

function Brand({ compact = false }: { compact?: boolean }) {
  return <div className="brand">
    <div className="brand-symbol"><img src="/logos/salbovina-simbolo.png" alt="" width={compact ? 37 : 46} height={compact ? 34 : 43} /></div>
    <div className="brand-copy"><b>SALBOVINA</b><span>MÓVIL <span className="brand-dot">•</span> PESV</span></div>
  </div>
}

function Tag({ children, tone = 'neutral' }: { children: ReactNode, tone?: 'neutral'|'success'|'warning'|'danger'|'blue' }) {
  return <span className={`tag tag-${tone}`}>{children}</span>
}

function Panel({ title, subtitle, action, children, className = '' }: { title?: string, subtitle?: string, action?: ReactNode, children: ReactNode, className?: string }) {
  return <section className={`panel ${className}`}>
    {(title || action) && <div className="panel-head"><div>{title && <h3>{title}</h3>}{subtitle && <p>{subtitle}</p>}</div>{action}</div>}
    {children}
  </section>
}

function Login({ onLogin }: { onLogin: (role: Role) => void }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  function submit(e: FormEvent) {
    e.preventDefault()
    const user = username.trim().toLowerCase()
    if ((['conductor','admin','sst','gerencia'].includes(user)) && password === '123456') {
      onLogin(user === 'admin' ? 'administracion' : user as Role)
      return
    }
    setError('Usuario o contraseña incorrectos. Utiliza los accesos de prueba.')
  }

  return <div className="login-layout">
    <div className="login-art">
      <div className="login-orb orb-one"/><div className="login-orb orb-two"/>
      <div className="login-art-top"><Brand /></div>
      <div className="login-art-content">
        <div className="login-eyebrow"><Sparkles size={15}/> UNA NUEVA FORMA DE TRABAJAR</div>
        <h1>La seguridad vial,<br/><em>en tus manos.</em></h1>
        <p>Inspecciones, mantenimientos y control de flota en un mismo lugar. Una experiencia diseñada para conductores y administración.</p>
        <div className="login-pill-group"><span><CheckCircle2 size={16}/> Más organización</span><span><ShieldCheck size={16}/> Mejor seguimiento</span></div>
      </div>
      <div className="login-art-bottom"><span>PROTOTIPO 0.6 · DEMOSTRACIÓN</span><span>Seguridad vial y gestión de flota</span></div>
    </div>
    <main className="login-form-area">
      <div className="mobile-only-login-brand"><Brand compact/></div>
      <div className="login-form-card">
        <div className="login-icon"><LockKeyhole size={25}/></div>
        <span className="eyebrow">BIENVENIDO DE NUEVO</span>
        <h2>Inicia sesión</h2>
        <p className="login-description">Ingresa a tu espacio de trabajo.</p>
        <form onSubmit={submit}>
          <label className="form-label" htmlFor="login-user">Usuario</label>
          <div className="input-wrap"><UserRound size={19}/><input id="login-user" autoComplete="username" value={username} onChange={e=>{setUsername(e.target.value);setError('')}} placeholder="Tu usuario"/></div>
          <label className="form-label" htmlFor="login-password">Contraseña</label>
          <div className="input-wrap"><LockKeyhole size={19}/><input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={e=>{setPassword(e.target.value);setError('')}} placeholder="Tu contraseña"/><button type="button" className="icon-button" onClick={()=>setShowPassword(!showPassword)} aria-label={showPassword?'Ocultar contraseña':'Mostrar contraseña'}>{showPassword?<EyeOff size={19}/>:<Eye size={19}/>}</button></div>
          {error && <p className="form-error"><TriangleAlert size={16}/>{error}</p>}
          <button className="primary-button login-submit" type="submit">Ingresar a SALBOVINA <ArrowRight size={18}/></button>
        </form>
        <div className="demo-box"><div className="demo-box-header"><Sparkles size={16}/> <strong>Accesos de demostración</strong></div><p>Usuarios: conductor, admin, sst y gerencia. Contraseña demo: <b>123456</b></p><div className="demo-buttons"><button type="button" onClick={()=>{setUsername('conductor');setPassword('123456');setError('')}}><Truck size={16}/> Conductor</button><button type="button" onClick={()=>{setUsername('admin');setPassword('123456');setError('')}}><LayoutDashboard size={16}/> Administración</button></div></div>
        <div className="company-attribution"><span>UNA HERRAMIENTA PARA</span><img src="/logos/la-especial-logo.png" alt="Sales Mineralizadas La Especial S.A.S." /></div>
        <p className="privacy-note">Esta versión es un prototipo local. No ingreses datos empresariales reales ni contraseñas personales.</p>
      </div>
    </main>
  </div>
}

type NavItem = { key: string, label: string, icon: typeof LayoutDashboard }
const driverNav: NavItem[] = [
  { key: 'inicio', label: 'Inicio', icon: LayoutDashboard },
  { key: 'inspeccion', label: 'Inspección diaria', icon: ClipboardCheck },
  { key: 'mantenimientos', label: 'Mantenimientos', icon: Wrench },
  { key: 'novedad', label: 'Novedad', icon: TriangleAlert },
  { key: 'vehiculo', label: 'Mi vehículo', icon: Truck },
]
const adminNav: NavItem[] = [
  { key: 'inicio', label: 'Panel general', icon: LayoutDashboard },
  { key: 'inspecciones', label: 'Inspecciones', icon: ClipboardCheck },
  { key: 'novedades', label: 'Novedades', icon: TriangleAlert },
  { key: 'mantenimientos', label: 'Mantenimientos', icon: Wrench },
  { key: 'vehiculos', label: 'Vehículos', icon: Truck },
  { key: 'conductores', label: 'Conductores', icon: Users },
  { key: 'pesv', label: 'Gestión PESV', icon: ShieldCheck },
]

export default function App({cloud,onCloudLogout,onRevokeOthers}: {cloud?:CloudIdentity,onCloudLogout?:()=>void,onRevokeOthers?:()=>Promise<void>} = {}) {
  const [role, setRole] = useState<Role | null>(cloud?.role??null)
  const [page, setPage] = useState('inicio')
  const [menuOpen, setMenuOpen] = useState(false)
  const [incidents,setIncidents]=useState<Incident[]>([])
  const [inspections, setInspections] = useState<Inspection[]>([])
  const [maintenances, setMaintenances] = useState<Maintenance[]>([])
  const [faultReviews, setFaultReviews] = useState<FaultReview[]>([])
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [selectedDriverId, setSelectedDriverId] = useState('')
  const [notice, setNotice] = useState('')
  const [cloudProfiles,setCloudProfiles]=useState<CloudProfile[]>([])
  const [cloudLoading,setCloudLoading]=useState(true)
  const [cloudError,setCloudError]=useState('')
  const [saving,setSaving]=useState(false)
  const activeDriver = cloud ? drivers.find(d => d.userId === cloud.userId) : (drivers.find(d => d.id === selectedDriverId) ?? drivers[0])
  const activeVehicle = vehicles.find(v => v.id === activeDriver?.vehicleId)
  const ownInspections = inspections.filter(r => r.driverId === activeDriver?.id && r.vehicleId === activeVehicle?.id)
  const ownMaintenances = maintenances.filter(r => r.driverId === activeDriver?.id && r.vehicleId === activeVehicle?.id)

  const repository=useMemo(()=>new IndexedRepository(cloud?cloud.userId:'demo'),[cloud?.userId])
  const sync=useMemo(()=>new SyncService(repository,new SupabaseRepository()),[repository])
  const [online,setOnline]=useState(navigator.onLine)
  const [operations,setOperations]=useState<Operation[]>([])
  const [moduleVersion,setModuleVersion]=useState(0)
  async function refreshCloud(){
    const data=await repository.snapshot()
    setIncidents(data.incidents);setVehicles(data.vehicles);setDrivers(data.drivers);setInspections(data.inspections)
    setMaintenances(data.maintenances);setFaultReviews(data.faultReviews)
    setOperations(await repository.operations());setModuleVersion(v=>v+1)
  }
  async function synchronize(){
    if(!cloud||!navigator.onLine)return
    try{await sync.run();setCloudError('')}catch{setCloudError('No se pudo consultar el servidor. Los datos locales se conservan.')}
    await refreshCloud()
  }
  useEffect(()=>{
    let live=true
    void (async()=>{try{if(!cloud)await repository.migrateDemo();await refreshCloud();if(cloud&&navigator.onLine)await synchronize()}catch{setCloudError('No se pudo abrir el almacenamiento. No borres los datos del navegador.')}finally{if(live)setCloudLoading(false)}})()
    const connected=()=>{setOnline(true);void synchronize()};const disconnected=()=>setOnline(false)
    window.addEventListener('online',connected);window.addEventListener('offline',disconnected)
    const timer=window.setInterval(()=>{if(cloud&&navigator.onLine)void synchronize()},30000)
    if(cloud?.role==='administracion'&&supabase)void supabase.from('profiles').select('user_id,email,display_name,role').then(({data})=>{if(live)setCloudProfiles(data??[])})
    return()=>{live=false;clearInterval(timer);window.removeEventListener('online',connected);window.removeEventListener('offline',disconnected)}
  },[repository])
  useEffect(()=>{if(!notice)return;const timer=setTimeout(()=>setNotice(''),6000);return()=>clearTimeout(timer)},[notice])
  function navigate(next:string){setPage(next);setMenuOpen(false);window.scrollTo({top:0,behavior:'auto'})}
  async function save<K extends Kind>(kind:K,payload:Collections[K],goHome=false){
    if(!role)return
    setSaving(true);setCloudError('')
    try{await new FleetService(repository,role,Boolean(cloud),cloud?.userId).save(kind,payload);await refreshCloud();setNotice(cloud?'Guardado en el dispositivo. Pendiente de confirmar sincronización.':'Guardado en el dispositivo · demostración.');if(goHome)navigate('inicio');void synchronize()}
    catch(e){setCloudError(e instanceof Error?e.message:'No se pudo guardar. Conserva el formulario e inténtalo otra vez.');throw e}
    finally{setSaving(false)}
  }
  async function saveIncident(entry:Incident){if(!activeDriver||!activeVehicle)return;await save('incidents',{...entry,vehicleId:activeVehicle.id,driverId:activeDriver.id},true)}
  async function saveInspection(entry:Inspection){if(!activeDriver||!activeVehicle)return;await save('inspections',{...entry,vehicleId:activeVehicle.id,driverId:activeDriver.id},true)}
  async function saveMaintenance(entry:Maintenance){if(!activeDriver||!activeVehicle)return;await save('maintenances',{...entry,vehicleId:activeVehicle.id,driverId:activeDriver.id})}
  async function saveVehicle(v:Vehicle){await save('vehicles',v)}
  async function saveDriver(d:Driver){await save('drivers',d)}
  async function saveFaultReview(r:FaultReview){await save('faultReviews',r)}

  if (!role) return <Login onLogin={r=>{setRole(r);setPage('inicio');setMenuOpen(false);window.scrollTo(0,0)}} />
  if(cloudLoading)return <div className="cloud-loading">Cargando datos de SALBOVINA...</div>

  const isDriver = role === 'conductor'
  const nav = isDriver ? driverNav : adminNav.filter(n=>!['vehicles','drivers'].includes(n.key) && (role==='administracion'||!['vehiculos','conductores'].includes(n.key)))
  const currentLabel = nav.find(n=>n.key===page)?.label ?? 'Inicio'
  const content = isDriver
    ? page === 'novedad' ? activeVehicle?<IncidentForm vehicle={activeVehicle} onSave={saveIncident}/>:<MissingAssignment/>
      : page === 'inspeccion' ? activeVehicle && activeDriver ? <InspectionForm repository={repository} onSave={saveInspection} onCancel={()=>navigate('inicio')} vehicle={activeVehicle} driver={activeDriver}/> : <MissingAssignment />
      : page === 'mantenimientos' ? activeVehicle ? <MaintenancePage repository={repository} cloudMode={Boolean(cloud)} records={ownMaintenances} vehicle={activeVehicle} onSave={saveMaintenance}/> : <MissingAssignment />
      : page === 'vehiculo' ? activeVehicle && activeDriver ? <VehicleDetail cloudMode={Boolean(cloud)} vehicle={activeVehicle} driver={activeDriver} onInspect={()=>navigate('inspeccion')}/> : <MissingAssignment />
      : <>{!cloud&&<DemoDriverPicker drivers={drivers} vehicles={vehicles} activeId={activeDriver?.id??''} onChange={setSelectedDriverId}/>}<DriverHome cloudMode={Boolean(cloud)} inspections={ownInspections} incidents={incidents.filter(i=>i.vehicleId===activeVehicle?.id)} maintenances={ownMaintenances} reviews={faultReviews} driver={activeDriver} vehicle={activeVehicle} onNavigate={navigate}/></>
    : page === 'inspecciones' ? <RecordsPage cloudMode={Boolean(cloud)} kind="inspections" inspections={inspections} maintenances={maintenances} vehicles={vehicles} drivers={drivers}/>
      : page === 'novedades' ? <FaultManager readOnly={!mayWrite(role,'faultReviews')} inspections={[...inspections,...incidents]} vehicles={vehicles} drivers={drivers} reviews={faultReviews} onSave={saveFaultReview}/>
      : page === 'mantenimientos' ? <RecordsPage cloudMode={Boolean(cloud)} kind="maintenance" inspections={inspections} maintenances={maintenances} vehicles={vehicles} drivers={drivers}/>
      : page === 'vehiculos' ? <FleetVehicles vehicles={vehicles} drivers={drivers} onUpsert={saveVehicle} cloudMode={Boolean(cloud)}/>
      : page === 'conductores' ? <FleetDrivers drivers={drivers} vehicles={vehicles} onUpsert={saveDriver} profiles={cloudProfiles} cloudMode={Boolean(cloud)}/>
      : page === 'pesv' ? <WorkspaceModules repository={repository} role={role} version={moduleVersion} save={save}/>
      : <AdminHome cloudMode={Boolean(cloud)} inspections={inspections} incidents={incidents} maintenances={maintenances} vehicles={vehicles} drivers={drivers} faultReviews={faultReviews} onNavigate={navigate}/>

  return <div className="app-shell">
    {menuOpen && <button className="sidebar-overlay" onClick={()=>setMenuOpen(false)} aria-label="Cerrar menú"/>}
    <aside className={`sidebar ${menuOpen?'sidebar-open':''}`}>
      <div className="sidebar-brand"><Brand compact/><button className="mobile-menu-close" onClick={()=>setMenuOpen(false)} aria-label="Cerrar"><X size={20}/></button></div>
      <div className="sidebar-workspace"><span className="workspace-label">ESPACIO DE TRABAJO</span><div className="workspace-profile"><span className="avatar-small">{isDriver ? (activeDriver?.name?.slice(0,1).toUpperCase()??'C') : 'A'}</span><div><strong>{isDriver ? (activeDriver?.name ?? 'Conductor') : (cloud?.displayName||'Administración')}</strong><small>{isDriver ? 'Mi espacio' : 'Panel empresarial'}</small></div></div></div>
      <div className="sidebar-nav-label">MENÚ PRINCIPAL</div>
      <nav className="sidebar-nav" aria-label="Navegación principal">{nav.map(item=><button key={item.key} className={`sidebar-link ${page===item.key?'active':''}`} onClick={()=>navigate(item.key)}><item.icon size={19} strokeWidth={2}/><span>{item.label}</span>{page===item.key && <span className="active-dot"/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="sidebar-support"><ShieldCheck size={18}/><div><strong>Seguridad vial</strong><span>Tu compromiso hace la diferencia.</span></div></div>{cloud&&onRevokeOthers&&<button className="logout-btn" onClick={()=>{if(window.confirm('¿Cerrar las sesiones de tu cuenta en los otros dispositivos? Los pendientes locales se conservarán.'))void onRevokeOthers().then(()=>window.alert('Revocación confirmada. Los tokens ya emitidos pueden durar hasta su vencimiento; el acceso offline caduca como máximo en 12 horas.')).catch(e=>setCloudError(e.message))}}>Cerrar otros dispositivos</button>}<button className="logout-btn" onClick={()=>{setMenuOpen(false);if(cloud){onCloudLogout?.()}else{setRole(null);setPage('inicio')}}}><LogOut size={18}/> Cerrar sesión</button></div>
    </aside>
    <div className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="menu-toggle" onClick={()=>setMenuOpen(true)} aria-label="Abrir menú"><Menu size={22}/></button><div className="breadcrumb"><span>Mi espacio</span><ChevronRight size={15}/><strong>{currentLabel}</strong></div></div><div className="topbar-right"><div className="topbar-company"><img src="/logos/la-especial-logo.png" alt="Sales Mineralizadas La Especial S.A.S." /></div>{cloud ? <Tag tone="success"><CheckCircle2 size={13}/> Cuenta individual</Tag> : <Tag tone="warning"><CloudOff size={13}/> Demo local</Tag>}<div className="header-avatar">{isDriver?'C':'A'}</div></div></header>
      <main className="content fade-up"><UpdateNotice/><SyncPanel online={online} cloud={Boolean(cloud)} operations={operations} error="" onRetry={()=>{void (async()=>{for(const op of operations.filter(o=>o.state==='error'))await repository.updateOperation({...op,state:'pending',attempts:0,nextAttempt:0});await synchronize()})()}} onResolve={op=>{download('salbovina-conflicto.json',JSON.stringify(op,null,2));void repository.adoptRemote(op).then(refreshCloud)}}/>{cloudError&&<div className="cloud-error" role="alert"><TriangleAlert size={20}/><span>{cloudError}</span><button onClick={()=>{setCloudError('');void refreshCloud().catch(e=>setCloudError(String(e)))}}>Reintentar</button></div>}{saving&&<div className="cloud-saving">Guardando en el dispositivo...</div>}{content}</main>
      {isDriver&&<nav className="bottom-nav" aria-label="Navegación móvil">{driverNav.map(n=><button key={n.key} aria-current={page===n.key?'page':undefined} onClick={()=>navigate(n.key)}><n.icon size={21}/><span>{n.label}</span></button>)}</nav>}
      {notice && <div role="status" className="toast"><CheckCircle2 size={19}/>{notice}<button aria-label="Cerrar mensaje" onClick={()=>setNotice('')}><X size={17}/></button></div>}
    </div>
  </div>
}

function PageHeading({ eyebrow, title, text, action }: { eyebrow?: string, title: string, text: string, action?: ReactNode }) {
  return <div className="page-heading"><div><span className="eyebrow">{eyebrow ?? 'SALBOVINA MÓVIL'}</span><h1>{title}</h1><p>{text}</p></div>{action}</div>
}
function QuickAction({ icon: Icon, title, sub, onClick }: {icon: typeof Truck,title:string,sub:string,onClick:()=>void}) {
  return <button className="quick-action" onClick={onClick}><div className="quick-icon"><Icon size={23}/></div><div><strong>{title}</strong><p>{sub}</p></div><ArrowRight className="quick-arrow" size={19}/></button>
}
function DriverHome({ inspections, incidents, maintenances, reviews, driver, vehicle, onNavigate, cloudMode=false }: {cloudMode?:boolean,inspections:Inspection[],incidents:Incident[],maintenances:Maintenance[],reviews:FaultReview[],driver?:Driver,vehicle?:Vehicle,onNavigate:(next:string)=>void}) {
  const last = inspections[0]
  const unresolved = [...inspections,...incidents].filter(i=>i.hasFault && reviews.find(r=>r.inspectionId===i.id)?.status!=='atendida')
  const blocked=vehicle?blockedVehicle(vehicle.id,[...inspections,...incidents],reviews):false
  const greeting = new Date().getHours()<12 ? 'Buenos días' : new Date().getHours()<19 ? 'Buenas tardes' : 'Buenas noches'
  return <>
    <PageHeading title={`${greeting}, ${driver?.name?.split(' ')[0] ?? 'conductor'} 👋`} text="Tu espacio para tener cada recorrido bajo control." eyebrow="PORTAL DEL CONDUCTOR"/>
    <div className="driver-hero"><div className="hero-text"><span className="hero-pill"><Sparkles size={15}/> TU SEGURIDAD ES PRIMERO</span><h2>Un buen viaje comienza<br/>con una buena revisión.</h2><p>Antes de salir, verifica las condiciones de tu vehículo y registra cualquier novedad.</p><button className="light-button" onClick={()=>onNavigate('inspeccion')}>Iniciar inspección <ArrowRight size={18}/></button></div><div className="hero-visual"><div className="hero-visual-bg"/><div className="hero-logo-frame"><img src="/logos/salbovina-simbolo.png" alt="Logo oficial SALBOVINA" /></div><div className="floating-card"><CheckCircle2 size={18}/> Inspección inteligente</div></div></div>
    {unresolved.length>0 && <div className="fault-driver-warning"><TriangleAlert size={23}/><div><strong>{unresolved.length} novedad(es) · {blocked?'Habilitación interna bloqueada':'En seguimiento'}</strong><p>Comunica estas fallas al responsable de la empresa. Este sistema de prueba no autoriza la circulación del vehículo.</p></div></div>}
    {!vehicle && <div className="local-banner"><TriangleAlert size={20}/><span><b>Sin vehículo asignado.</b> Entra como administrador y crea los registros de prueba antes de empezar.</span></div>}
    <div className="stats-grid stats-driver">
      <div className="stat-card"><div className="stat-icon blue"><Truck size={21}/></div><span>Vehículo asignado</span><b>{vehicle?.plate??'Sin asignar'}</b><small>{vehicle?`${vehicle.brand} ${vehicle.model}`:'Regístralo desde administración'}</small></div>
      <div className="stat-card"><div className="stat-icon aqua"><Gauge size={21}/></div><span>Último kilometraje</span><b>{last ? new Intl.NumberFormat('es-CO').format(last.km) : (vehicle?new Intl.NumberFormat('es-CO').format(vehicle.km):'—')} <small>{last?'km':''}</small></b><small>{last?'Última inspección':'Kilometraje inicial'}</small></div>
      <div className="stat-card"><div className="stat-icon amber"><ClipboardCheck size={21}/></div><span>Inspecciones guardadas</span><b>{inspections.length}</b><small>{cloudMode?'Disponible en dispositivo':'En este dispositivo'}</small></div>
      <div className="stat-card"><div className="stat-icon violet"><Wrench size={21}/></div><span>Mantenimientos</span><b>{maintenances.length}</b><small>{cloudMode?'Copia de trabajo':'Registros locales'}</small></div>
    </div>
    <div className="two-cols">
      <Panel title="Accesos rápidos" subtitle="Lo que necesitas durante tu jornada"><div className="quick-list"><QuickAction icon={ClipboardCheck} title="Inspección preoperacional" sub="Completa la revisión de tu vehículo" onClick={()=>onNavigate('inspeccion')}/><QuickAction icon={Wrench} title="Registrar mantenimiento" sub="Agrega el trabajo realizado y su costo" onClick={()=>onNavigate('mantenimientos')}/><QuickAction icon={CarFront} title="Consultar mi vehículo" sub="Revisa la información básica" onClick={()=>onNavigate('vehiculo')}/></div></Panel>
      <Panel title="Tu actividad" subtitle="Información guardada en este navegador"><div className="timeline">{inspections.length+maintenances.length===0 ? <div className="empty-mini"><FileClock size={32}/><strong>Aún no hay movimientos</strong><span>Cuando registres una inspección o mantenimiento aparecerá aquí.</span></div> : <>{inspections.slice(0,2).map(r=><div className="timeline-item" key={r.id}><div className="timeline-icon"><ClipboardCheck size={17}/></div><div><strong>Inspección guardada</strong><small>{new Date(r.date).toLocaleString('es-CO')}</small></div><Tag tone={r.hasFault?'danger':'success'}>{r.hasFault?'Con novedades':'Sin fallas'}</Tag></div>)}{maintenances.slice(0,2).map(r=><div className="timeline-item" key={r.id}><div className="timeline-icon"><Wrench size={17}/></div><div><strong>{r.kind}</strong><small>{new Date(r.date).toLocaleString('es-CO')}</small></div></div>)}</>}</div></Panel>
    </div>
    <div className="local-banner"><CloudOff size={20}/><span><b>{cloudMode?'Registros disponibles sin señal.':'Modo demostración.'}</b> Consulta el indicador de sincronización antes de cerrar la jornada.</span></div>
  </>
}

function InspectionForm({ repository, onSave, onCancel, vehicle, driver }: {repository:DraftRepository,onSave:(entry:Inspection)=>Promise<void>,onCancel:()=>void,vehicle:Vehicle,driver:Driver}) {
  const [step, setStep] = useState(0)
  const [km, setKm] = useState('')
  const [results, setResults] = useState<Record<string, CheckValue>>({})
  const [notes, setNotes] = useState('')
  const [evidence,setEvidence]=useState('')
  const [busy,setBusy]=useState(false)
  const [error, setError] = useState('')
  const [entryId,setEntryId]=useState<string>(()=>crypto.randomUUID())
  const draft=useOfflineDraft(repository,'inspection:'+driver.id+':'+vehicle.id,{entryId,step,km,results,notes,evidence},inspectionDraft,d=>{setEntryId(d.entryId);setStep(d.step);setKm(d.km);setResults(d.results);setNotes(d.notes);setEvidence(d.evidence)})
  const totalSteps = 4
  const current = INSPECTION_ITEMS[step - 1]
  const hasFault = useMemo(()=>Object.values(results).some(v=>v==='falla'),[results])
  const canContinue = step === 0 ? Number(km)>0 : step < 4 ? current.items.every(item=>Boolean(results[item])) : true
  function next() {if(!canContinue) {setError('Completa todos los campos de este paso.');return};setError('');setStep(s=>Math.min(s+1,totalSteps))}
  async function finish() {
    if (!Number.isFinite(Number(km)) || Number(km) <= 0 || INSPECTION_ITEMS.some(group=>group.items.some(item=>!results[item]))) {setError('Faltan respuestas.');return}
    if (hasFault && notes.trim().length < 8) {setError('Describe las fallas reportadas en las observaciones (mínimo 8 caracteres).');return}
    setBusy(true);try{await onSave({id:entryId, date:new Date().toISOString(),km:Number(km),results,notes,hasFault,evidence});await draft.clear()}catch(e){setError(e instanceof Error?e.message:'No se pudo guardar.')}finally{setBusy(false)}
  }
  if(!draft.loaded)return <p>Recuperando borrador…</p>
  return <>
    <p role="status" className="small-print">{draft.error||draft.status}</p>
    <PageHeading eyebrow="SEGURIDAD VIAL / INSPECCIÓN" title="Inspección preoperacional" text="Revisa tu vehículo antes de iniciar la marcha. Esta lista es una demostración y se debe validar con el responsable PESV." action={<Tag tone="blue"><ClipboardCheck size={14}/> Paso {step+1} de 5</Tag>}/>
    <div className="form-container"><div className="steps-line">{[0,1,2,3,4].map(i=><div key={i} className={`step-point ${i<=step?'step-active':''}`}><span>{i<step?<Check size={14}/>:i+1}</span></div>)}</div>
    <Panel className="form-panel">
      {step===0 ? <><div className="form-title-row"><div className="large-icon"><Gauge size={25}/></div><div><h2>Datos iniciales</h2><p>Registra la lectura actual del tablero.</p></div></div><label className="form-label" htmlFor="inspection-km">Kilometraje actual (km) *</label><input className="text-input" id="inspection-km" type="number" inputMode="numeric" min="1" value={km} onChange={e=>setKm(e.target.value)} placeholder="Ejemplo: 125430"/><div className="info-box"><Gauge size={18}/> El kilometraje se utiliza para llevar el historial y programar futuros mantenimientos.</div></>
      : step <= 3 ? <><div className="form-title-row"><div className="large-icon"><ClipboardCheck size={25}/></div><div><h2>{current.section}</h2><p>Selecciona el estado de cada elemento.</p></div></div><div className="check-list">{current.items.map(item=><div className="check-item" key={item}><b>{item}</b><div className="check-options">{([{value:'bien',label:'Bien'},{value:'falla',label:'Presenta falla'},{value:'na',label:'No aplica'}] as const).map(opt=><button key={opt.value} type="button" className={`option-button ${results[item]===opt.value ? `selected-${opt.value}` : ''}`} onClick={()=>setResults(p=>({...p,[item]:opt.value}))}>{results[item]===opt.value && <Check size={14}/>} {opt.label}</button>)}</div></div>)}</div></>
      : <><div className="form-title-row"><div className="large-icon"><FileText size={25}/></div><div><h2>Revisa y guarda</h2><p>Resumen de tu revisión.</p></div></div><div className="summary-row"><span>Vehículo</span><b>{vehicle.plate} · {vehicle.brand} {vehicle.model}</b></div><div className="summary-row"><span>Conductor</span><b>{driver.name}</b></div><div className="summary-row"><span>Kilometraje</span><b>{Number(km).toLocaleString('es-CO')} km</b></div><div className="summary-row"><span>Elementos evaluados</span><b>{Object.keys(results).length}</b></div><div className="summary-row"><span>Resultado</span><Tag tone={hasFault?'danger':'success'}>{hasFault?'Se reportaron fallas':'No se reportaron fallas'}</Tag></div><label className="form-label" htmlFor="inspection-notes">{hasFault?'Descripción de la falla (obligatoria)':'Observaciones adicionales (opcional)'}</label><textarea id="inspection-notes" className="text-input" rows={4} placeholder="Escribe novedades o comentarios..." value={notes} onChange={e=>setNotes(e.target.value)}/>{hasFault && <div className="warning-box"><TriangleAlert size={21}/><span><b>Hay fallas reportadas.</b> El vehículo no debe considerarse apto para circular sin la revisión correspondiente. Notifica de inmediato al responsable de flota. El registro no autoriza continuar el viaje y no equivale a una inspección técnica.</span></div>}</>}
      {step===4&&<EvidenceInput value={evidence} onChange={setEvidence}/>}
      {error && <p role="alert" className="form-error"><TriangleAlert size={16}/>{error}</p>}
      <div className="form-actions"><button className="secondary-button" type="button" onClick={step===0?onCancel:()=>{setStep(s=>s-1);setError('')}}><ArrowLeft size={17}/>{step===0?'Cancelar':'Anterior'}</button>{step<totalSteps ? <button className="primary-button" type="button" onClick={next} disabled={!canContinue}>Continuar <ArrowRight size={18}/></button>:<button className="primary-button" type="button" disabled={busy} onClick={()=>void finish()}><Save size={18}/> Guardar localmente</button>}</div>
    </Panel><p className="small-print">Este es un formulario preliminar. No sustituye el formato de inspección aprobado por la empresa ni constituye una certificación de aptitud del vehículo.</p></div>
  </>
}

function MaintenancePage({ repository, records, onSave, vehicle, cloudMode=false }: {repository:DraftRepository,records:Maintenance[],onSave:(entry:Maintenance)=>Promise<void>,vehicle:Vehicle,cloudMode?:boolean}) {
  const [kind,setKind]=useState('Cambio de aceite')
  const [km,setKm]=useState('')
  const [cost,setCost]=useState('')
  const [description,setDescription]=useState('')
  const [evidence,setEvidence]=useState('')
  const [workshop,setWorkshop]=useState('')
  const [nextDate,setNextDate]=useState('')
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [entryId,setEntryId]=useState<string>(()=>crypto.randomUUID())
  const draft=useOfflineDraft(repository,'maintenance:'+vehicle.id,{entryId,kind,km,cost,description,evidence,workshop,nextDate},maintenanceDraft,d=>{setEntryId(d.entryId);setKind(d.kind);setKm(d.km);setCost(d.cost);setDescription(d.description);setEvidence(d.evidence);setWorkshop(d.workshop);setNextDate(d.nextDate)})
  async function submit(e:FormEvent) {
    e.preventDefault()
    if(Number(km)<=0 || cost.trim()==='' || Number(cost)<0) {setError('Ingresa un kilometraje válido y un costo (puede ser 0).');return}
    setBusy(true);try{await onSave({id:entryId,date:new Date().toISOString(),kind,km:Number(km),cost:Number(cost),description,evidence,workshop,nextDate});await draft.clear(true);setEntryId(crypto.randomUUID());setKm('');setCost('');setDescription('');setEvidence('');setError('')}catch(e){setError(e instanceof Error?e.message:'No se pudo guardar.')}finally{setBusy(false)}
  }
  if(!draft.loaded)return <p>Recuperando borrador…</p>
  return <><p role="status" className="small-print">{draft.error||draft.status}</p><PageHeading eyebrow="VEHÍCULO / MANTENIMIENTOS" title="Mantenimientos" text={`Vehículo ${vehicle.plate}. Registra trabajos y consulta el historial guardado en este navegador.`}/><div className="two-cols form-columns"><Panel title="Nuevo mantenimiento" subtitle="Registra la información del trabajo realizado"><form onSubmit={submit} className="maintenance-form"><label className="form-label" htmlFor="maintenance-type">Tipo de mantenimiento</label><select id="maintenance-type" className="text-input" value={kind} onChange={e=>setKind(e.target.value)}><option>Cambio de aceite</option><option>Frenos</option><option>Llantas</option><option>Revisión mecánica</option><option>Reparación correctiva</option><option>Otro</option></select><div className="form-row"><div><label className="form-label" htmlFor="maintenance-km">Kilometraje *</label><input id="maintenance-km" className="text-input" type="number" min="1" value={km} onChange={e=>setKm(e.target.value)} placeholder="125430"/></div><div><label className="form-label" htmlFor="maintenance-cost">Costo COP *</label><input id="maintenance-cost" className="text-input" type="number" min="0" value={cost} onChange={e=>setCost(e.target.value)} placeholder="180000"/></div></div><label className="form-label" htmlFor="maintenance-description">Descripción</label><textarea id="maintenance-description" className="text-input" rows={4} value={description} onChange={e=>setDescription(e.target.value)} placeholder="¿Qué trabajo se realizó?"/><label className="form-label">Taller<input className="text-input" value={workshop} maxLength={200} onChange={e=>setWorkshop(e.target.value)}/></label><label className="form-label">Próxima intervención<input className="text-input" type="date" value={nextDate} onChange={e=>setNextDate(e.target.value)}/></label><EvidenceInput value={evidence} onChange={setEvidence}/>{error && <p className="form-error"><TriangleAlert size={16}/>{error}</p>}<button disabled={busy} className="primary-button" type="submit"><Plus size={18}/> Guardar mantenimiento</button></form></Panel><Panel title="Historial de registros" subtitle={cloudMode?'Registros guardados en la nube':'Guardados solo en este dispositivo'}>{records.length===0?<div className="empty-mini roomy"><Wrench size={38}/><strong>No hay mantenimientos todavía</strong><span>El primer registro aparecerá aquí.</span></div>:<div className="record-list">{records.map(r=><div className="record-row" key={r.id}><div className="timeline-icon"><Wrench size={18}/></div><div><b>{r.kind}</b><span>{new Date(r.date).toLocaleString('es-CO')} · {r.km.toLocaleString('es-CO')} km</span><small>{r.description}</small>{r.evidence&&<details><summary>Ver evidencia</summary><img className="evidence-thumbnail" src={r.evidence} alt="Evidencia del mantenimiento"/></details>}</div><strong>{r.cost.toLocaleString('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0})}</strong></div>)}</div>}</Panel></div></>
}

function VehicleDetail({onInspect, vehicle, driver, cloudMode=false}:{onInspect:()=>void,vehicle:Vehicle,driver:Driver,cloudMode?:boolean}) {
  return <><PageHeading eyebrow="MIS DATOS / VEHÍCULO" title="Mi vehículo" text={cloudMode?'Ficha del vehículo asociado a tu cuenta.':'Ficha del vehículo asignado en esta demostración local.'}/><div className="two-cols"><Panel><div className="vehicle-illustration"><Truck size={116} strokeWidth={1.1}/></div><div className="vehicle-details-head"><h2>{vehicle.brand} {vehicle.model}</h2><Tag tone="blue">Asignado</Tag></div><div className="summary-row"><span>Placa</span><b>{vehicle.plate}</b></div><div className="summary-row"><span>Tipo</span><b>{vehicle.category}</b></div><div className="summary-row"><span>Año</span><b>{vehicle.year}</b></div><div className="summary-row"><span>Conductor</span><b>{driver.name}</b></div><button className="primary-button vehicle-cta" onClick={onInspect}><ClipboardCheck size={18}/> Realizar inspección</button></Panel><Panel title="Documentos del vehículo" subtitle={cloudMode?'Información almacenada en Supabase':'Información registrada en este navegador'}><div className="doc-item"><FileText size={20}/><div><b>SOAT</b><small>{vehicle.soatUntil||'Sin configurar'}</small></div></div><div className="doc-item"><FileText size={20}/><div><b>Revisión técnico-mecánica</b><small>{vehicle.tecnicUntil||'Sin configurar'}</small></div></div><div className="doc-item"><FileText size={20}/><div><b>Notas</b><small>{vehicle.notes||'Sin observaciones'}</small></div></div></Panel></div></>
}

function AdminHome({inspections,incidents:incidentRecords,maintenances,vehicles,drivers,faultReviews,onNavigate,cloudMode=false}:{cloudMode?:boolean,inspections:Inspection[],incidents:Incident[],maintenances:Maintenance[],vehicles:Vehicle[],drivers:Driver[],faultReviews:FaultReview[],onNavigate:(next:string)=>void}) {
  const incidents = [...inspections,...incidentRecords].filter(i=>i.hasFault && faultReviews.find(r=>r.inspectionId===i.id)?.status!=='atendida').length
  return <><PageHeading eyebrow="PANEL DE ADMINISTRACIÓN" title="Resumen de tu flota" text="Una vista central para organizar la seguridad vial y los vehículos." action={<Tag tone="blue"><CalendarDays size={14}/> {new Date().toLocaleDateString('es-CO',{day:'numeric',month:'long',year:'numeric'})}</Tag>}/><div className="stats-grid"><div className="stat-card"><div className="stat-icon blue"><Truck size={22}/></div><span>Vehículos</span><b>{vehicles.length}</b><small>{cloudMode?'Disponible en dispositivo':'Registrados localmente'}</small></div><div className="stat-card"><div className="stat-icon aqua"><Users size={22}/></div><span>Conductores</span><b>{drivers.length}</b><small>{cloudMode?'Disponible en dispositivo':'Registrados localmente'}</small></div><div className="stat-card"><div className="stat-icon violet"><ClipboardCheck size={22}/></div><span>Inspecciones</span><b>{inspections.length}</b><small>{cloudMode?'Copia de trabajo':'Solo registros de este navegador'}</small></div><div className="stat-card"><div className="stat-icon amber"><TriangleAlert size={22}/></div><span>Novedades sin cerrar</span><b>{incidents}</b><small>{cloudMode?'Disponible en dispositivo':'Seguimiento local pendiente'}</small></div></div><div className="two-cols"><Panel title="Gestión rápida" subtitle="Accede a los módulos principales"><div className="quick-list"><QuickAction icon={ClipboardCheck} title="Consultar inspecciones" sub="Revisiones registradas" onClick={()=>onNavigate('inspecciones')}/><QuickAction icon={TriangleAlert} title="Seguimiento de novedades" sub={`${incidents} reportes pendientes o en revisión`} onClick={()=>onNavigate('novedades')}/><QuickAction icon={Wrench} title="Historial de mantenimientos" sub={`${maintenances.length} mantenimientos guardados`} onClick={()=>onNavigate('mantenimientos')}/><QuickAction icon={Truck} title="Gestionar vehículos" sub="Registrar y editar la flota" onClick={()=>onNavigate('vehiculos')}/><QuickAction icon={Users} title="Administrar conductores" sub="Perfiles y asignación de vehículos" onClick={()=>onNavigate('conductores')}/><QuickAction icon={ShieldCheck} title="Gestión PESV" sub="Documentos, formación y reportes" onClick={()=>onNavigate('pesv')}/></div></Panel><Panel title="Estado de implementación" subtitle="Funciones verificadas y validaciones pendientes"><div className="roadmap-list"><div><span className="roadmap-mark done"><Check size={16}/></span><div><b>Acceso y roles</b><small>{cloudMode?'Correo o celular, cuatro roles y MFA administrativo':'Acceso local de demostración con cuatro roles'}</small></div><Tag tone={cloudMode?'success':'neutral'}>{cloudMode?'Verificado':'Modo local'}</Tag></div><div><span className="roadmap-mark done"><Check size={16}/></span><div><b>Inspecciones y novedades</b><small>Registro, seguimiento y exportación Excel verificados en pruebas automatizadas</small></div><Tag tone="success">Verificado</Tag></div><div><span className={cloudMode?'roadmap-mark done':'roadmap-mark soon'}>{cloudMode?<Check size={16}/>:<Clock3 size={16}/>}</span><div><b>Usuarios y datos en la nube</b><small>{cloudMode?'Integración Supabase y permisos RLS verificados':'Integración remota desactivada en este entorno'}</small></div><Tag tone={cloudMode?'success':'neutral'}>{cloudMode?'Verificado':'No habilitado'}</Tag></div><div><span className="roadmap-mark soon"><Clock3 size={16}/></span><div><b>Modo sin internet</b><small>Guardado local y cola de envío con pruebas automatizadas aprobadas. Falta validar el recorrido completo en teléfonos.</small></div><Tag>Validación pendiente</Tag></div></div></Panel></div>{!cloudMode&&<div className="local-banner"><CloudOff size={20}/><span><b>Atención:</b> este tablero no recibe información de otros celulares. Solo enseña los registros creados en este mismo navegador.</span></div>}</>
}

function RecordsPage({kind,inspections,maintenances,vehicles,drivers,cloudMode=false}:{cloudMode?:boolean,kind:'inspections'|'maintenance',inspections:Inspection[],maintenances:Maintenance[],vehicles:Vehicle[],drivers:Driver[]}) {
  const inspectionMode = kind==='inspections'
  const [filters,setFilters]=useState<PreopFilters>({})
  const reportData={inspections,vehicles,drivers}
  if(inspectionMode) inspections=filters.from&&filters.to&&filters.from>filters.to?[]:selectPreoperationalInspections(reportData,filters)
  const plateOf = (id?:string) => vehicles.find(v=>v.id===id)?.plate ?? 'Registro anterior sin asignar'
  const nameOf = (id?:string) => drivers.find(d=>d.id===id)?.name ?? 'Conductor no asignado'
  return <><PageHeading eyebrow="CONTROL / REGISTROS" title={inspectionMode?'Inspecciones preoperacionales':'Registro de mantenimientos'} text={cloudMode?'Historial disponible en este dispositivo; consulta el estado de sincronización.':'Historial local del navegador, incluidos registros antiguos.'}/>{inspectionMode&&<PreoperationalExportActions data={reportData} filters={filters} onFilter={setFilters}/>}<Panel title={inspectionMode?'Inspecciones registradas':'Mantenimientos registrados'} subtitle={`${inspectionMode?inspections.length:maintenances.length} registro(s) ${cloudMode?'en la nube':'en este navegador'}`}>{inspectionMode ? inspections.length===0 ? <div className="empty-mini roomy"><ClipboardCheck size={38}/><strong>Sin inspecciones guardadas</strong><span>Ingresa como conductor y completa una revisión de prueba.</span></div>:<div className="record-list">{inspections.map(r=><div className="record-row" key={r.id}><div className="timeline-icon"><ClipboardCheck size={18}/></div><div><b>{plateOf(r.vehicleId)} · {nameOf(r.driverId)}</b><span>{new Date(r.date).toLocaleString('es-CO')} · {r.km.toLocaleString('es-CO')} km</span><small>{r.notes||'Sin observaciones'}</small>{r.evidence&&<details><summary>Ver evidencia</summary><img className="evidence-thumbnail" src={r.evidence} alt="Evidencia de inspección"/></details>}</div><Tag tone={r.hasFault?'danger':'success'}>{r.hasFault?'Con fallas':'Sin fallas'}</Tag></div>)}</div> : maintenances.length===0?<div className="empty-mini roomy"><Wrench size={38}/><strong>Sin mantenimientos guardados</strong><span>Ingresa como conductor y registra un mantenimiento de prueba.</span></div>:<div className="record-list">{maintenances.map(r=><div className="record-row" key={r.id}><div className="timeline-icon"><Wrench size={18}/></div><div><b>{r.kind} · {plateOf(r.vehicleId)}</b><span>{new Date(r.date).toLocaleString('es-CO')} · {r.km.toLocaleString('es-CO')} km · {nameOf(r.driverId)}</span><small>{r.description}</small>{r.evidence&&<details><summary>Ver evidencia</summary><img className="evidence-thumbnail" src={r.evidence} alt="Evidencia del mantenimiento"/></details>}</div><strong>{r.cost.toLocaleString('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0})}</strong></div>)}</div>}</Panel></>
}
