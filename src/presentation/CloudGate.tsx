import { useEffect, useState, useRef, type FormEvent } from 'react'
import { ArrowRight, Eye, EyeOff, LockKeyhole, UserRound, TriangleAlert, LoaderCircle, ShieldCheck } from 'lucide-react'
import App from './App'
import {rememberOfflineIdentity,readOfflineIdentity,forgetOfflineIdentity} from '../infrastructure/offline-identity'
import { getProfile, supabase, type CloudIdentity } from '../infrastructure/supabase-auth'

export default function CloudGate() {
  const [identity,setIdentity]=useState<CloudIdentity|null>(null)
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [visible,setVisible]=useState(false)
  const [busy,setBusy]=useState(false)
  const [recovery,setRecovery]=useState(false)
  const [mfa,setMfa]=useState<{id:string;qr?:string}|null>(null)
  const [code,setCode]=useState('')
  const authorizing=useRef(false)
  const pendingMfa=useRef(false)
  async function authorize(p:Awaited<ReturnType<typeof getProfile>>){
    if(!supabase||authorizing.current||pendingMfa.current)return
    authorizing.current=true
    try{
    if(p.role!=='conductor'){
      const {data:level}=await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
      if(level?.currentLevel!=='aal2'){
        const {data:factors}=await supabase.auth.mfa.listFactors()
        const factor=factors?.totp.find(f=>f.status==='verified')
        if(factor)setMfa({id:factor.id})
        else{const {data,error}=await supabase.auth.mfa.enroll({factorType:'totp'});if(error||!data)throw Error('No fue posible preparar MFA.');setMfa({id:data.id,qr:data.totp.qr_code})}
        pendingMfa.current=true;setLoading(false);return
      }
    }
    const value={userId:p.user_id,email:p.email,role:p.role,displayName:p.display_name}
    setIdentity(value)
    rememberOfflineIdentity(localStorage,value)
    }finally{authorizing.current=false}
  }
  async function verifyMfa(){if(!supabase||!mfa)return;setBusy(true);try{const {error}=await supabase.auth.mfa.challengeAndVerify({factorId:mfa.id,code});if(error)throw Error('Código no válido.');const {data}=await supabase.auth.getUser();pendingMfa.current=false;if(data.user)await authorize(await getProfile(data.user.id));setMfa(null)}catch(e){setError(e instanceof Error?e.message:'Error MFA.')}finally{setBusy(false)}}
  async function recover(){if(!supabase||!email){setError('Escribe primero tu correo.');return}const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin});setError(error?'No se pudo solicitar la recuperación.':'Si existe una cuenta habilitada, recibirás instrucciones por correo.')}
  async function changePassword(){if(!supabase)return;if(password.length<12){setError('Usa al menos 12 caracteres.');return}const {error}=await supabase.auth.updateUser({password});if(error)setError('No se pudo actualizar la contraseña.');else{setRecovery(false);setPassword('');await supabase.auth.signOut();setIdentity(null)}}
  useEffect(()=>{
    if(!supabase) return
    if(!navigator.onLine){let active=true;void supabase.auth.getSession().then(({data})=>{if(!active)return;const cached=readOfflineIdentity(localStorage,data.session?.user.id);if(cached)setIdentity(cached);else setError('Conecta a internet para validar tu sesión.');setLoading(false)}).catch(()=>{if(active){setError('No se pudo recuperar la sesión local.');setLoading(false)}});return ()=>{active=false}}
    let live=true
    const client=supabase
    async function update(userId:string|null, _userEmail=''){
      if(!userId){if(live){setIdentity(null);setLoading(false)}return}
      try {
        const p=await getProfile(userId)
        if(live){await authorize(p);setError('');setLoading(false)}
      }catch{if(live){setIdentity(null);setError('No se pudo validar la cuenta. Revisa la conexión o contacta a administración.');setLoading(false)}}
    }
    void client.auth.getUser().then(({data,error})=>{if(error && live)setLoading(false);void update(data.user?.id??null,data.user?.email??'')})
    // No llamar funciones async directamente dentro del callback de Auth.
    const {data:{subscription}}=client.auth.onAuthStateChange((event,session)=>{
      if(event==='PASSWORD_RECOVERY'){setRecovery(true);setIdentity(null);setLoading(false)}
      if(event==='SIGNED_OUT'){forgetOfflineIdentity(localStorage);setIdentity(null);setLoading(false)}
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
      await authorize(p)
    }catch(e){setError(e instanceof Error?e.message:'No se pudo iniciar sesión.')}
    finally{setBusy(false)}
  }
  if(recovery)return <div className="cloud-login"><section className="cloud-login-card"><h1>Nueva contraseña</h1><input aria-label="Nueva contraseña" className="text-input" type="password" autoComplete="new-password" minLength={12} value={password} onChange={e=>setPassword(e.target.value)}/><p role="status">{error}</p><button className="primary-button" onClick={()=>void changePassword()}>Actualizar contraseña</button></section></div>
  if(mfa)return <div className="cloud-login"><section className="cloud-login-card"><h1>Verificación en dos pasos</h1>{mfa.qr&&<><p>Registra este QR en tu aplicación autenticadora.</p><img src={mfa.qr} alt="Código QR MFA"/></>}<input className="text-input" aria-label="Código MFA" inputMode="numeric" maxLength={6} value={code} onChange={e=>setCode(e.target.value)}/><p role="alert">{error}</p><button disabled={busy} className="primary-button" onClick={()=>void verifyMfa()}>Verificar</button></section></div>
  if(loading)return <div className="cloud-loading"><LoaderCircle className="spin" size={34}/><b>Conectando a SALBOVINA...</b></div>
  if(identity)return <App key={identity.userId} cloud={identity} onCloudLogout={()=>{forgetOfflineIdentity(localStorage);setIdentity(null);void supabase?.auth.signOut()}}/>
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
    </form><button className="secondary-button" onClick={()=>void recover()}>Recuperar acceso</button>
    <div className="cloud-login-footer"><ShieldCheck size={17}/> Acceso exclusivo para personal autorizado</div>
    <img className="cloud-company-logo" src="/logos/la-especial-logo.png" alt="La Especial S.A.S."/>
  </section></div>
}
