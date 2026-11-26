import { createClient } from 'npm:@supabase/supabase-js@2.57.0'

const url = Deno.env.get('SUPABASE_URL')!
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
const admin = createClient(url, serviceKey, {auth:{persistSession:false,autoRefreshToken:false}})

const trustedOrigins = new Set([
 'https://salbovina-movil-dev.netlify.app',
 'https://salbovina-movil-staging.netlify.app',
 'http://localhost',
 'https://localhost',
 'capacitor://localhost',
 'http://localhost:5173'
])
function headers(origin:string|null) {
 const h:Record<string,string> = {'Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin'}
 if(origin && trustedOrigins.has(origin)) {
  h['Access-Control-Allow-Origin']=origin
  h['Access-Control-Allow-Headers']='authorization, x-client-info, apikey, content-type'
  h['Access-Control-Allow-Methods']='POST, OPTIONS'
 }
 return h
}
function json(status:number,body:unknown,origin:string|null):Response{
 return new Response(JSON.stringify(body),{status,headers:headers(origin)})
}
async function sha256(input:string):Promise<string>{
 const bytes = new TextEncoder().encode(input)
 const hash = new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
 return Array.from(hash,x=>x.toString(16).padStart(2,'0')).join('')
}

Deno.serve(async(req:Request)=>{
 const origin=req.headers.get('origin')
 if(origin && !trustedOrigins.has(origin))return json(403,{error:'Solicitud no permitida.'},origin)
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:headers(origin)})
 if(req.method!=='POST')return json(405,{error:'Método no permitido.'},origin)
 const length=Number(req.headers.get('content-length')||'0')
 if(length>2048)return json(413,{error:'Solicitud demasiado grande.'},origin)
 let payload:unknown
 try { payload=await req.json() }catch{return json(400,{error:'Solicitud inválida.'},origin)}
 if(!payload||typeof payload!=='object')return json(400,{error:'Solicitud inválida.'},origin)
 const input=payload as Record<string,unknown>
 const phone=typeof input.phone==='string'?input.phone.trim():''
 const username=typeof input.username==='string'?input.username.trim().toLowerCase():''
 const password=typeof input.password==='string'?input.password:''
 const byPhone=/^\+573\d{9}$/.test(phone)&&input.username===undefined
 const byUsername=/^[a-z][a-z0-9_]{2,31}$/.test(username)&&input.phone===undefined
 if((!byPhone&&!byUsername)||!password||password.length>256){
  return json(400,{error:'Usuario o contraseña inválidos.'},origin)
 }
 const ip=(req.headers.get('cf-connecting-ip')||req.headers.get('x-real-ip')||req.headers.get('x-forwarded-for')?.split(',')[0]||'unknown').trim().slice(0,128)
 try{
  const phoneKey=await sha256(byPhone?'salbovina:phone:v1:'+phone:'salbovina:username:v1:'+username)
  const ipKey=await sha256('salbovina:ip:v1:'+ip)
  // Atomic rate limits, shared between all function instances.
  const [phoneLimit,ipLimit]=await Promise.all([
   admin.rpc('claim_phone_login_attempt',{p_key:phoneKey,p_window_seconds:900,p_limit:6}),
   admin.rpc('claim_phone_login_attempt',{p_key:ipKey,p_window_seconds:900,p_limit:40})
  ])
  if(phoneLimit.error||ipLimit.error)return json(503,{error:'Acceso temporalmente no disponible.'},origin)
  if(!phoneLimit.data||!ipLimit.data)return json(429,{error:'Demasiados intentos. Intenta nuevamente más tarde.'},origin)

  const {data:alias,error:aliasError}=await admin.from(byPhone?'phone_login_aliases':'username_login_aliases').select('user_id').eq(byPhone?'phone_e164':'username',byPhone?phone:username).maybeSingle()
  if(aliasError)return json(503,{error:'Acceso temporalmente no disponible.'},origin)
  if(!alias)return json(401,{error:'Usuario o contraseña incorrectos.'},origin)

  const {data:lookup,error:userError}=await admin.auth.admin.getUserById(alias.user_id)
  const email=lookup?.user?.email
  if(userError||!email)return json(401,{error:'Usuario o contraseña incorrectos.'},origin)

  const passwordAuth = createClient(url, anonKey, {auth:{persistSession:false,autoRefreshToken:false}})
  const {data:login,error:loginError}=await passwordAuth.auth.signInWithPassword({email,password})
  if(loginError||!login.session||login.user?.id!==alias.user_id){
   return json(401,{error:'Usuario o contraseña incorrectos.'},origin)
  }
  return json(200,{access_token:login.session.access_token,refresh_token:login.session.refresh_token},origin)
 }catch{
  return json(503,{error:'Acceso temporalmente no disponible.'},origin)
 }
})
