import {test,expect} from '@playwright/test'
const userId='00000000-0000-4000-8000-000000000001'
const user={id:userId,email:'driver@example.invalid',aud:'authenticated',role:'authenticated',app_metadata:{provider:'email'},user_metadata:{},created_at:'2026-01-01T00:00:00Z'}
const profile={user_id:userId,email:user.email,role:'conductor',display_name:'Conductor ficticio'}
const session={access_token:'test-token',refresh_token:'test-refresh',expires_at:Math.floor(Date.now()/1000)+3600,token_type:'bearer',user}
test.beforeEach(async({context})=>{
 await context.route('https://session-test.supabase.co/**',route=>{
  const url=route.request().url()
  if(url.includes('/auth/v1/user'))return route.fulfill({json:user})
  if(url.includes('/rest/v1/profiles'))return route.fulfill({json:profile})
  if(url.includes('/auth/v1/logout'))return route.fulfill({status:204})
  return route.fulfill({json:[]})
 })
 await context.addInitScript(({session,profile})=>{
  if(sessionStorage.getItem('fixture-installed'))return
  sessionStorage.setItem('fixture-installed','yes')
  localStorage.setItem('sb-session-test-auth-token',JSON.stringify(session))
  localStorage.setItem('salbovina-offline-identity',JSON.stringify({identity:{userId:profile.user_id,email:profile.email,role:profile.role,displayName:profile.display_name},until:Date.now()+43200000}))
 },{session,profile})
})
test('restaura sesión, reabre con token vencido offline y revalida al volver la red',async({page})=>{
 await page.goto('/');await expect(page.getByRole('button',{name:'Iniciar inspección',exact:true})).toBeVisible()
 await page.addInitScript(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false});const s=JSON.parse(localStorage.getItem('sb-session-test-auth-token')!);s.expires_at=1;localStorage.setItem('sb-session-test-auth-token',JSON.stringify(s))})
 await page.reload({waitUntil:'domcontentloaded'});await expect(page.getByRole('button',{name:'Iniciar inspección',exact:true})).toBeVisible()
 await page.route('**/auth/v1/**',route=>route.fulfill({status:401,json:{message:'Invalid session'}}))
 await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>true});dispatchEvent(new Event('online'))})
 await expect(page.getByRole('heading',{name:'Iniciar sesión',exact:true})).toBeVisible()
})
test('una autorización offline vencida no permite abrir el panel',async({page})=>{
 await page.goto('/');await expect(page.getByRole('button',{name:'Iniciar inspección',exact:true})).toBeVisible()
 await page.evaluate(()=>{const v=JSON.parse(localStorage.getItem('salbovina-offline-identity')!);v.until=1;localStorage.setItem('salbovina-offline-identity',JSON.stringify(v))})
 await page.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false}))
 await page.reload({waitUntil:'domcontentloaded'});await expect(page.getByRole('heading',{name:'Iniciar sesión',exact:true})).toBeVisible()
})
test('recuperación mantiene el formulario aunque llegue la validación inicial',async({page})=>{
 await page.goto('/#access_token=test-token&refresh_token=test-refresh&expires_in=3600&token_type=bearer&type=recovery')
 await expect(page.getByRole('heading',{name:'Nueva contraseña'})).toBeVisible()
 await page.getByLabel('Nueva contraseña').fill('fictional-password-2026')
 await page.getByRole('button',{name:'Actualizar contraseña'}).click()
 await expect(page.getByRole('heading',{name:'Iniciar sesión',exact:true})).toBeVisible()
})
test('revoca otras sesiones con alcance explícito y confirma solo al responder el servidor',async({page})=>{
 await page.setViewportSize({width:1440,height:1000});let scope=''
 await page.route('**/auth/v1/logout*',route=>{scope=new URL(route.request().url()).searchParams.get('scope')||'';return route.fulfill({status:204})})
 page.on('dialog',dialog=>dialog.accept())
 await page.goto('/');await page.getByRole('button',{name:'Cerrar otros dispositivos',exact:true}).click()
 await expect.poll(()=>scope).toBe('others')
 await expect(page.getByRole('button',{name:'Iniciar inspección',exact:true})).toBeVisible()
})
test('no anuncia revocación si falla el servidor',async({page})=>{
 await page.setViewportSize({width:1440,height:1000})
 await page.route('**/auth/v1/logout*',route=>route.fulfill({status:400,json:{message:'request rejected'}}))
 page.on('dialog',dialog=>dialog.accept())
 await page.goto('/');await page.getByRole('button',{name:'Cerrar otros dispositivos',exact:true}).click()
 await expect(page.getByText('No se pudo confirmar la revocación. Inténtalo de nuevo con conexión.')).toBeVisible()
})

test('login online, desconexión durante validación y reapertura offline sin precargar identidad',async({browser})=>{
 const context=await browser.newContext();let disconnected=false
 await context.route('https://session-test.supabase.co/**',async route=>{
  if(disconnected)return route.abort('internetdisconnected')
  const url=route.request().url()
  if(url.includes('/token'))return route.fulfill({json:{...session,expires_in:3600}})
  if(url.includes('/user'))return route.fulfill({json:user})
  if(url.includes('/profiles'))return route.fulfill({json:profile})
  return route.fulfill({json:[]})
 })
 const page=await context.newPage();await page.goto('http://127.0.0.1:4185')
 await page.getByLabel('Correo electrónico, celular o usuario').fill(user.email);await page.getByLabel('Contraseña',{exact:true}).fill('fictional-password-2026');await page.getByRole('button',{name:'Ingresar',exact:true}).click()
 await expect(page.getByRole('button',{name:'Iniciar inspección',exact:true})).toBeVisible()
 disconnected=true
 await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false});dispatchEvent(new Event('offline'))})
 await expect(page.getByRole('button',{name:'Iniciar inspección',exact:true})).toBeVisible()
 const storageState=await context.storageState();await context.close()
 const reopened=await browser.newContext({storageState})
 await reopened.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false}))
 await reopened.route('https://session-test.supabase.co/**',route=>route.abort('internetdisconnected'))
 const fresh=await reopened.newPage();await fresh.goto('http://127.0.0.1:4185')
 await expect(fresh.getByRole('button',{name:'Iniciar inspección',exact:true})).toBeVisible()
 await reopened.close()
})
for(const role of ['conductor','administracion','sst','gerencia'])for(const method of ['email','phone'])test(`${role}: acceso ${method} y MFA conservado`,async({browser})=>{
 const context=await browser.newContext();const page=await context.newPage()
 const token=[{alg:'HS256',typ:'JWT'},{sub:userId,aal:'aal1',exp:Math.floor(Date.now()/1000)+3600,amr:[{method:'password',timestamp:Math.floor(Date.now()/1000)}]}].map(v=>Buffer.from(JSON.stringify(v)).toString('base64url')).join('.')+'.'+Buffer.alloc(32).toString('base64url')
 const loginUser={...user,factors:role!=='conductor'?[{id:'factor-test',factor_type:'totp',status:'verified'}]:[]}
 const fixture={...session,user:loginUser,access_token:token,expires_in:3600}
 let passwordReceived=false
 await context.route('https://session-test.supabase.co/**',route=>{
  const url=route.request().url()
  if(url.includes('/token')||url.includes('/functions/v1/phone-password-login')){const body=route.request().postDataJSON();passwordReceived=body.password==='same-fictional-password';return route.fulfill({json:fixture})}
  if(url.includes('/user'))return route.fulfill({json:loginUser})
  if(url.includes('/profiles'))return route.fulfill({json:{...profile,role}})
  if(url.includes('/factors'))return route.fulfill({json:{factors:[{id:'factor-test',factor_type:'totp',status:'verified'}]}})
  return route.fulfill({json:[]})
 })
 await page.goto('http://127.0.0.1:4185');await page.getByLabel('Correo electrónico, celular o usuario').fill(method==='email'?user.email:method==='phone'?'3001234567':'SALBOVINA');await page.getByLabel('Contraseña',{exact:true}).fill('same-fictional-password');await page.getByRole('button',{name:'Ingresar',exact:true}).click()
 await expect(role==='conductor'?page.getByRole('button',{name:'Iniciar inspección',exact:true}):page.getByRole('heading',{name:'Verificación en dos pasos'})).toBeVisible()
 expect(passwordReceived).toBe(true);await context.close()
})
for(const method of ['email','phone','username'])test(`contraseña incorrecta rechazada por ${method}`,async({browser})=>{
 const context=await browser.newContext();await context.route('https://session-test.supabase.co/**',route=>route.fulfill({status:401,json:{message:'Invalid credentials',error:'Invalid credentials'}}));const page=await context.newPage();await page.goto('http://127.0.0.1:4185');await page.getByLabel('Correo electrónico, celular o usuario').fill(method==='email'?user.email:method==='phone'?'3001234567':'SALBOVINA');await page.getByLabel('Contraseña',{exact:true}).fill('incorrect-fictional');await page.getByRole('button',{name:'Ingresar',exact:true}).click();await expect(page.getByRole('alert')).toBeVisible();await expect(page.getByRole('button',{name:'Iniciar inspección',exact:true})).toHaveCount(0);await context.close()
})
for(const identifier of ['SALBOVINA','salbovina','exempt@example.invalid'])test(`excepción administrativa: ${identifier} entra sin TOTP y conserva sesión`,async({browser})=>{
 const context=await browser.newContext();const page=await context.newPage();let policyCalls=0
 const id='4b0d4fa0-a75a-4f7a-88d3-f689eeb895f1'
 const token=[{alg:'HS256',typ:'JWT'},{sub:id,aal:'aal1',exp:Math.floor(Date.now()/1000)+3600}].map(v=>Buffer.from(JSON.stringify(v)).toString('base64url')).join('.')+'.'+Buffer.alloc(32).toString('base64url')
 const loginUser={...user,id,email:'exempt@example.invalid',factors:[{id:'preserved-factor',factor_type:'totp',status:'verified'}]}
 const fixture={...session,user:loginUser,access_token:token,expires_in:3600}
 await context.route('https://session-test.supabase.co/**',route=>{
  const url=route.request().url()
  if(url.includes('/token')||url.includes('/functions/v1/phone-password-login')){
   const body=route.request().postDataJSON();expect(body.password).toBe('same-fictional-password')
   if(url.includes('/functions/'))expect(body.username).toBe('salbovina')
   return route.fulfill({json:fixture})
  }
  if(url.includes('/user'))return route.fulfill({json:loginUser})
  if(url.includes('/profiles'))return route.fulfill({json:{...profile,user_id:id,email:loginUser.email,role:'administracion'}})
  if(url.includes('/rpc/requires_mfa')){policyCalls++;expect(route.request().postDataJSON()).toEqual({});return route.fulfill({json:false})}
  return route.fulfill({json:[]})
 })
 await page.goto('http://127.0.0.1:4185');await page.getByLabel('Correo electrónico, celular o usuario').fill(identifier);await page.getByLabel('Contraseña',{exact:true}).fill('same-fictional-password');await page.getByRole('button',{name:'Ingresar',exact:true}).click()
 await expect(page.getByRole('heading',{name:'Resumen de tu flota'})).toBeVisible();expect(policyCalls).toBeGreaterThan(0)
 await expect(page.getByRole('heading',{name:'Verificación en dos pasos'})).toHaveCount(0)
 await page.reload({waitUntil:'domcontentloaded'});await expect(page.getByRole('heading',{name:'Resumen de tu flota'})).toBeVisible();await context.close()
})
test('excepción falla cerrada si el servidor no confirma; correo o metadata no autorizan',async({browser})=>{
 const context=await browser.newContext();const page=await context.newPage()
 const id='4b0d4fa0-a75a-4f7a-88d3-f689eeb895f1'
 const token=[{alg:'HS256',typ:'JWT'},{sub:id,aal:'aal1',exp:Math.floor(Date.now()/1000)+3600}].map(v=>Buffer.from(JSON.stringify(v)).toString('base64url')).join('.')+'.'+Buffer.alloc(32).toString('base64url')
 const loginUser={...user,id,user_metadata:{mfa_exempt:true,username:'salbovina'},factors:[{id:'preserved-factor',factor_type:'totp',status:'verified'}]}
 await context.route('https://session-test.supabase.co/**',route=>{
  const url=route.request().url()
  if(url.includes('/token'))return route.fulfill({json:{...session,user:loginUser,access_token:token,expires_in:3600}})
  if(url.includes('/user'))return route.fulfill({json:loginUser})
  if(url.includes('/profiles'))return route.fulfill({json:{...profile,user_id:id,role:'administracion'}})
  if(url.includes('/rpc/requires_mfa'))return route.fulfill({status:503,json:{message:'Unavailable'}})
  return route.fulfill({json:[]})
 })
 await page.goto('http://127.0.0.1:4185');await page.getByLabel('Correo electrónico, celular o usuario').fill('exempt@example.invalid');await page.getByLabel('Contraseña',{exact:true}).fill('fictional-password');await page.getByRole('button',{name:'Ingresar',exact:true}).click()
 await expect(page.getByRole('heading',{name:'Verificación en dos pasos'})).toBeVisible();await expect(page.getByRole('heading',{name:'Resumen de tu flota'})).toHaveCount(0);await context.close()
})
