import { useEffect, useState, type FormEvent } from 'react'
import { ArrowRight, Eye, EyeOff, LockKeyhole, UserRound, TriangleAlert, LoaderCircle, ShieldCheck } from 'lucide-react'
import App from './App'
import { getProfile, supabase, type CloudIdentity } from './cloud'

export default function CloudGate() {
  const [identity,setIdentity]=useState<CloudIdentity|null>(null)
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [visible,setVisible]=useState(false)
  const [busy,setBusy]=useState(false)
  useEffect(()=>{
    if(!supabase) return
    let live=true
    const client=supabase
    async function update(userId:string|null, userEmail=''){
      if(!userId){if(live){setIdentity(null);setLoading(false)}return}
      try {
        const p=await getProfile(userId)
        if(live){setIdentity({userId,email:userEmail||p.email,role:p.role,displayName:p.display_name});setError('');setLoading(false)}
      }catch(e){if(live){setIdentity(null);setError('No se pudo cargar el perfil. Revisa el SQL y los permisos RLS. '+String(e instanceof Error?e.message:e));setLoading(false)}}
    }
    void client.auth.getUser().then(({data,error})=>{if(error && live)setLoading(false);void update(data.user?.id??null,data.user?.email??'')})
    // No llamar funciones async directamente dentro del callback de Auth.
    const {data:{subscription}}=client.auth.onAuthStateChange((event,session)=>{
      if(event==='SIGNED_OUT'){setIdentity(null);setLoading(false)}
      if(event==='SIGNED_IN' && session?.user) window.setTimeout(()=>{void update(session.user.id,session.user.email??'')},0)
    })
    return ()=>{live=false;subscription.unsubscribe()}
  },[])
  async function submit(event:FormEvent){
    event.preventDefault();if(!supabase)return
    setBusy(true);setError('')
    try {
      const {data,error}=await supabase.auth.signInWithPassword({email:email.trim().toLowerCase(),password})
      if(error)throw Error('Correo o contraseña incorrectos, o cuenta no habilitada.')
      if(!data.user)throw Error('No fue posible identificar al usuario.')
      const p=await getProfile(data.user.id)
      setIdentity({userId:data.user.id,email:data.user.email??'',role:p.role,displayName:p.display_name})
    }catch(e){setError(e instanceof Error?e.message:'No se pudo iniciar sesión.')}
    finally{setBusy(false)}
  }
  if(loading)return <div className="cloud-loading"><LoaderCircle className="spin" size={34}/><b>Conectando a SALBOVINA...</b></div>
  if(identity)return <App key={identity.userId} cloud={identity} onCloudLogout={()=>{void supabase?.auth.signOut()}}/>
  return <div className="cloud-login"><section className="cloud-login-card">
    <img className="cloud-login-logo" src="/logos/salbovina-simbolo.png" alt="SALBOVINA"/>
    <div className="cloud-login-brand">SALBOVINA <span>MÓVIL · PESV</span></div>
    <h1>Iniciar sesión</h1><p className="cloud-login-sub">Ingresa a tu espacio de trabajo.</p>
    <form onSubmit={submit}>
      <label className="form-label" htmlFor="cloud-email">Correo institucional</label>
      <div className="input-wrap"><UserRound size={19}/><input id="cloud-email" type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} placeholder="usuario@empresa.com" required/></div>
      <label className="form-label" htmlFor="cloud-password">Contraseña</label>
      <div className="input-wrap"><LockKeyhole size={19}/><input id="cloud-password" autoComplete="current-password" type={visible?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Tu contraseña" required/><button type="button" className="icon-button" onClick={()=>setVisible(v=>!v)} aria-label={visible?'Ocultar contraseña':'Mostrar contraseña'}>{visible?<EyeOff size={19}/>:<Eye size={19}/>}</button></div>
      {error&&<p role="alert" className="form-error"><TriangleAlert size={16}/>{error}</p>}
      <button type="submit" disabled={busy} className="primary-button login-submit">{busy?'Verificando...':'Ingresar'} <ArrowRight size={18}/></button>
    </form>
    <div className="cloud-login-footer"><ShieldCheck size={17}/> Acceso exclusivo para personal autorizado</div>
    <img className="cloud-company-logo" src="/logos/la-especial-logo.png" alt="La Especial S.A.S."/>
  </section></div>
}
