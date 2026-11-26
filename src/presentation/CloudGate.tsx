import { useEffect, useState, useRef, type FormEvent } from 'react'
import { ArrowRight, Eye, EyeOff, LockKeyhole, UserRound, TriangleAlert, LoaderCircle, ShieldCheck } from 'lucide-react'
import App from './App'
import { parseLoginIdentifier } from '../infrastructure/login-identifier'
import {rememberOfflineIdentity,readOfflineIdentity,forgetOfflineIdentity} from '../infrastructure/offline-identity'
import { getProfile, supabase, authStorageKey, type CloudIdentity } from '../infrastructure/supabase-auth'

export default function CloudGate() {
  const [identity,setIdentity]=useState<CloudIdentity|null>(null)
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const [identifier,setIdentifier]=useState('')
  const [password,setPassword]=useState('')
  const [visible,setVisible]=useState(false)
  const [busy,setBusy]=useState(false)
  const [recovery,setRecovery]=useState(false)
  const [mfa,setMfa]=useState<{id:string;qr?:string}|null>(null)
  const [code,setCode]=useState('')
  const authorizing=useRef(false)
  const pendingMfa=useRef(false)
  const recovering=useRef(false)
  const locallyLocked=useRef(false)
  async function authorize(p:Awaited<ReturnType<typeof getProfile>>){
    if(!supabase||authorizing.current||pendingMfa.current||recovering.current||locallyLocked.current)return
    authorizing.current=true
    try{
    if(p.role!=='conductor'){
      const {data:level}=await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
      if(level?.currentLevel!=='aal2'){
        // Server derives the exception from auth.uid(); client input never grants it.
        const {data:required,error:policyError}=await supabase.rpc('requires_mfa')
        if(policyError||required!==false){
        const {data:factors}=await supabase.auth.mfa.listFactors()
        const factor=factors?.totp.find(f=>f.status==='verified')
        if(factor)setMfa({id:factor.id})
        else{const {data,error}=await supabase.auth.mfa.enroll({factorType:'totp'});if(error||!data)throw Error('No fue posible preparar MFA.');setMfa({id:data.id,qr:data.totp.qr_code})}
        pendingMfa.current=true;setLoading(false);return
        }
      }
    }
    const value={userId:p.user_id,email:p.email,role:p.role,displayName:p.display_name}
    if(recovering.current||locallyLocked.current)return
    setIdentity(value)
    rememberOfflineIdentity(localStorage,value)
    }finally{authorizing.current=false}
  }
  async function verifyMfa(){if(!supabase||!mfa)return;setBusy(true);try{const {error}=await supabase.auth.mfa.challengeAndVerify({factorId:mfa.id,code});if(error)throw Error('Código no válido.');const {data}=await supabase.auth.getUser();pendingMfa.current=false;if(data.user)await authorize(await getProfile(data.user.id));setMfa(null)}catch(e){setError(e instanceof Error?e.message:'Error MFA.')}finally{setBusy(false)}}
  async function recover(){if(!supabase)return
    const login=parseLoginIdentifier(identifier)
    if(!login||!('email' in login)){setError('Para recuperar el acceso, introduce el correo vinculado a tu cuenta.');return}
    const {error}=await supabase.auth.resetPasswordForEmail(login.email,{redirectTo:window.location.origin});setError(error?'No se pudo solicitar la recuperación.':'Si existe una cuenta habilitada, recibirás instrucciones por correo.')}
  async function changePassword(){
    if(!supabase||busy)return
    if(password.length<12){setError('Usa al menos 12 caracteres.');return}
    setBusy(true)
    try{
      const {error}=await supabase.auth.updateUser({password});if(error)throw Error('No se pudo actualizar la contraseña. Vuelve a solicitar un enlace si venció.')
      setPassword('');forgetOfflineIdentity(localStorage)
      const result=await supabase.auth.signOut({scope:'global'})
      if(result.error)throw Error('Contraseña actualizada, pero no se confirmó el cierre de todas las sesiones. Reintenta el cierre con conexión.')
      recovering.current=false;setRecovery(false);setIdentity(null);setError('Contraseña actualizada. Inicia sesión nuevamente.')
    }catch(e){setError(e instanceof Error?e.message:'No se pudo completar la recuperación.')}finally{setBusy(false)}
  }
  async function logout(){
    if(!supabase)return
    locallyLocked.current=true;forgetOfflineIdentity(localStorage);setIdentity(null)
    const {error}=await supabase.auth.signOut({scope:'local'})
    if(error)setError('Acceso local bloqueado. No se confirmó la revocación remota; vuelve a conectar para cerrar las sesiones.')
  }
  async function revokeOthers(){
    if(!supabase)return
    if(!navigator.onLine)throw Error('Conecta a internet para revocar otros dispositivos.')
    const {error}=await supabase.auth.signOut({scope:'others'})
    if(error)throw Error('No se pudo confirmar la revocación. Inténtalo de nuevo con conexión.')
  }
  useEffect(()=>{
    if(!supabase)return
    const client=supabase
    let live=true,checking=false
    let subscription:{unsubscribe:()=>void}|undefined
    function restoreOffline(){
      try{
        // Lectura local sin intentar renovar un token vencido sin red. Nunca autoriza peticiones remotas.
        const session=JSON.parse(localStorage.getItem(authStorageKey)||'null')
        const cached=readOfflineIdentity(localStorage,session?.user?.id)
        setIdentity(cached)
        if(!cached)setError('Conecta a internet para validar tu sesión. Los registros pendientes se conservan.')
      }catch{setIdentity(null);setError('No se pudo recuperar la autorización local.')}
      setLoading(false)
    }
    async function validate(){
      if(!live||recovering.current||locallyLocked.current)return
      if(!navigator.onLine){client.auth.stopAutoRefresh();subscription?.unsubscribe();subscription=undefined;restoreOffline();return}
      if(checking)return
      subscribe();client.auth.startAutoRefresh()
      checking=true
      try{
        const {data,error}=await client.auth.getUser()
        if(!live||recovering.current)return
        if(error||!data.user){if(error&&(error.name==='AuthRetryableFetchError'||!navigator.onLine)){restoreOffline();return}if(!error||error.status===401||error.status===403){forgetOfflineIdentity(localStorage);locallyLocked.current=true}setIdentity(null);setLoading(false);if(error)setError('No se pudo revalidar la sesión. Los datos locales se conservan.');return}
        const profile=await getProfile(data.user.id)
        if(live&&!recovering.current){await authorize(profile);setError('')}
      }catch{if(live){if(!navigator.onLine)restoreOffline();else{setIdentity(null);setError('No se pudo revalidar la cuenta. Los pendientes se conservan.')}}}
      finally{checking=false;if(live)setLoading(false)}
    }
    function subscribe(){if(subscription||!navigator.onLine)return
    subscription=client.auth.onAuthStateChange((event)=>{
      if(event==='PASSWORD_RECOVERY'){recovering.current=true;setRecovery(true);setPassword('');setMfa(null);pendingMfa.current=false;setIdentity(null);setLoading(false)}
      if(event==='SIGNED_OUT'){locallyLocked.current=true;forgetOfflineIdentity(localStorage);setIdentity(null);setMfa(null);pendingMfa.current=false;setLoading(false)}
      if(event==='SIGNED_IN'||event==='TOKEN_REFRESHED')window.setTimeout(()=>{void validate()},0)
    }).data.subscription
    }
    subscribe()
    const resume=()=>{void validate()}
    const visible=()=>{if(document.visibilityState==='visible')resume()}
    window.addEventListener('online',resume);window.addEventListener('offline',resume)
    document.addEventListener('visibilitychange',visible)
    const timer=window.setInterval(resume,60000)
    void validate()
    return ()=>{live=false;subscription?.unsubscribe();clearInterval(timer);window.removeEventListener('online',resume);window.removeEventListener('offline',resume);document.removeEventListener('visibilitychange',visible)}
  },[])
  async function submit(event:FormEvent){
    event.preventDefault();if(!supabase)return
    setBusy(true);setError('');locallyLocked.current=false
    try {
      const login=parseLoginIdentifier(identifier)
      if(!login)throw Error('Ingresa tu correo, celular colombiano o nombre de usuario válido.')
      let userId:string|undefined
      if('email' in login){
        const {data,error}=await supabase.auth.signInWithPassword({email:login.email,password})
        if(error||!data.user)throw Error('Usuario o contraseña incorrectos, o cuenta no habilitada.')
        userId=data.user.id
      }else{
        const {data,error}=await supabase.functions.invoke('phone-password-login',{body:{...login,password}})
        if(error||typeof data?.access_token!=='string'||typeof data?.refresh_token!=='string')
          throw Error('No fue posible iniciar sesión. Comprueba el usuario o celular y la contraseña.')
        const {data:session,error:sessionError}=await supabase.auth.setSession({access_token:data.access_token,refresh_token:data.refresh_token})
        if(sessionError||!session.user)throw Error('No fue posible validar la sesión del usuario.')
        userId=session.user.id
      }
      const p=await getProfile(userId)
      await authorize(p)
    }catch(e){setError(e instanceof Error?e.message:'No se pudo iniciar sesión.')}
    finally{setBusy(false)}
  }
  if(recovery)return <div className="cloud-login"><section className="cloud-login-card"><h1>Nueva contraseña</h1><input aria-label="Nueva contraseña" className="text-input" type="password" autoComplete="new-password" minLength={12} value={password} onChange={e=>setPassword(e.target.value)}/><p role="status">{error}</p><button disabled={busy} className="primary-button" onClick={()=>void changePassword()}>Actualizar contraseña</button></section></div>
  if(mfa)return <div className="cloud-login"><section className="cloud-login-card"><h1>Verificación en dos pasos</h1>{mfa.qr&&<><p>Registra este QR en tu aplicación autenticadora.</p><img src={mfa.qr} alt="Código QR MFA"/></>}<input className="text-input" aria-label="Código MFA" inputMode="numeric" maxLength={6} value={code} onChange={e=>setCode(e.target.value)}/><p role="alert">{error}</p><button disabled={busy} className="primary-button" onClick={()=>void verifyMfa()}>Verificar</button></section></div>
  if(loading)return <div className="cloud-loading"><LoaderCircle className="spin" size={34}/><b>Conectando a SALBOVINA...</b></div>
  if(identity)return <App key={identity.userId} cloud={identity} onCloudLogout={()=>{void logout()}} onRevokeOthers={revokeOthers}/>
  return <div className="cloud-login"><section className="cloud-login-card">
    <img className="cloud-login-logo" src="/logos/salbovina-simbolo.png" alt="SALBOVINA"/>
    <div className="cloud-login-brand">SALBOVINA <span>MÓVIL · PESV</span></div>
    <h1>Iniciar sesión</h1><p className="cloud-login-sub">Ingresa a tu espacio de trabajo.</p>
    <form onSubmit={submit}>
      <label className="form-label" htmlFor="cloud-email">Correo electrónico, celular o usuario</label>
      <div className="input-wrap"><UserRound size={19}/><input id="cloud-email" type="text" inputMode="text" autoComplete="username" value={identifier} onChange={e=>setIdentifier(e.target.value)} placeholder="Correo, celular o SALBOVINA" required/></div>
      <label className="form-label" htmlFor="cloud-password">Contraseña</label>
      <div className="input-wrap"><LockKeyhole size={19}/><input id="cloud-password" autoComplete="current-password" type={visible?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Tu contraseña" required/><button type="button" className="icon-button" onClick={()=>setVisible(v=>!v)} aria-label={visible?'Ocultar contraseña':'Mostrar contraseña'}>{visible?<EyeOff size={19}/>:<Eye size={19}/>}</button></div>
      {error&&<p role="alert" className="form-error"><TriangleAlert size={16}/>{error}</p>}
      <button type="submit" disabled={busy} className="primary-button login-submit">{busy?'Verificando...':'Ingresar'} <ArrowRight size={18}/></button>
    </form><button className="secondary-button" onClick={()=>void recover()}>Recuperar acceso</button>
    <div className="cloud-login-footer"><ShieldCheck size={17}/> Acceso exclusivo para personal autorizado</div>
    <img className="cloud-company-logo" src="/logos/la-especial-logo.png" alt="La Especial S.A.S."/>
  </section></div>
}
