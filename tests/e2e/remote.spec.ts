import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
import {createClient} from '@supabase/supabase-js'
import {createHmac} from 'node:crypto'
test('PWA pública: login responsive, recursos y apertura offline',async({page,context})=>{
 await page.goto('/');await expect(page.getByRole('heading',{name:'Iniciar sesión'})).toBeVisible()
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)}
 const manifest=await page.request.get('/manifest.webmanifest');expect(manifest.ok()).toBe(true)
 expect((await manifest.json()).display).toBe('standalone')
 for(const path of ['/icon-192.png','/icon-512.png','/sw.js'])expect((await page.request.get(path)).ok()).toBe(true)
 await page.screenshot({path:'test-results/https-login.png',fullPage:true})
 await page.evaluate(async()=>{await navigator.serviceWorker.ready});await page.reload();await context.setOffline(true);await page.reload()
 await expect(page.getByRole('heading',{name:'Iniciar sesión'})).toBeVisible()
})
test('administración entra con contraseña y MFA real',async({page})=>{
 const a=JSON.parse(readFileSync('.tools/test-accounts.json','utf8'))[0]
 await page.setViewportSize({width:1440,height:1000});await page.goto('/')
 await page.getByLabel('Correo electrónico, celular o usuario').fill(a.email);await page.getByLabel('Contraseña',{exact:true}).fill(a.password);await page.getByRole('button',{name:'Ingresar',exact:true}).click()
 await expect(page.getByRole('heading',{name:'Verificación en dos pasos'})).toBeVisible()
 let bits='';for(const c of a.totp.replace(/=+$/,''))bits+='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5,'0')
 const key=Buffer.from(bits.match(/.{8}/g)!.map(b=>parseInt(b,2))),counter=Buffer.alloc(8);counter.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)))
 const hash=createHmac('sha1',key).update(counter).digest(),offset=hash[19]&15,code=((hash.readUInt32BE(offset)&0x7fffffff)%1000000).toString().padStart(6,'0')
 await page.getByLabel('Código MFA').fill(code);await page.getByRole('button',{name:'Verificar',exact:true}).click()
 await expect(page.getByRole('heading',{name:'Resumen de tu flota'})).toBeVisible({timeout:45000})
 await expect(page.getByText('Con conexión · 0 envío(s) pendiente(s)',{exact:true})).toBeVisible()
 await page.screenshot({path:'test-results/remote-admin.png',fullPage:true})
 await page.getByRole('navigation',{name:'Navegación principal'}).getByRole('button',{name:'Inspecciones',exact:true}).click()
 await expect(page.getByText(/^Inspección offline QA /).first()).toBeVisible({timeout:15000})
})
test('login real, mantenimiento offline con foto, reconexión y segunda sesión',async({page,context})=>{
 const account=JSON.parse(readFileSync('.tools/test-accounts.json','utf8'))[1]
 const keys=JSON.parse(readFileSync('.tools/supabase-keys.json','utf8').replace(/^\uFEFF/,''))
 const remote=createClient('https://sfhrxqkgifivuohzlppo.supabase.co',keys.find((k:{type:string})=>k.type==='publishable').api_key,{auth:{persistSession:false}})
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto('/');await page.getByLabel('Correo electrónico, celular o usuario').fill(account.email);await page.getByLabel('Contraseña',{exact:true}).fill(account.password);await page.getByRole('button',{name:'Ingresar',exact:true}).click()
 await expect(page.getByRole('button',{name:'Iniciar inspección',exact:true})).toBeVisible()
 await expect(page.getByText('Con conexión · 0 envío(s) pendiente(s)',{exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Iniciar inspección',exact:true}).click()
 await context.setOffline(true)
 await page.locator('#inspection-km').fill('104');await page.getByRole('button',{name:'Continuar',exact:true}).click()
 for(let step=0;step<3;step++){
  const good=page.getByRole('button',{name:'Bien',exact:true});for(let n=await good.count()-1;n>=0;n--)await good.nth(n).click()
  await page.getByRole('button',{name:'Continuar',exact:true}).click()
 }
 const inspectionNote=`Inspección offline QA ${Date.now()}`
 await page.locator('#inspection-notes').fill(inspectionNote);await page.getByRole('button',{name:'Guardar localmente'}).click()
 await expect(page.getByText('Sin conexión · 1 envío(s) pendiente(s)',{exact:true})).toBeVisible()
 await page.getByRole('navigation',{name:'Navegación móvil'}).getByRole('button',{name:'Novedad',exact:true}).click()
 await page.getByLabel('Kilometraje',{exact:true}).fill('104');await page.getByLabel('Descripción de la novedad').fill('Novedad ficticia offline de verificación');await page.getByRole('button',{name:'Guardar novedad'}).click()
 await page.getByRole('navigation',{name:'Navegación móvil'}).getByRole('button',{name:'Mantenimientos'}).click()
 const description=`Prueba navegador offline ${Date.now()}`
 await page.locator('#maintenance-km').fill('104');await page.locator('#maintenance-cost').fill('12345');await page.locator('#maintenance-description').fill(description)
 await page.locator('input[type="file"]').setInputFiles('public/icon-192.png')
 await expect(page.locator('img[alt="Evidencia adjunta"]')).toBeVisible()
 await page.getByRole('button',{name:'Guardar mantenimiento'}).click()
 await expect(page.getByText('Sin conexión · 3 envío(s) pendiente(s)',{exact:true})).toBeVisible()
 await context.setOffline(false);await page.getByRole('button',{name:'Sincronizar',exact:true}).click()
 await expect(page.getByText('Con conexión · 0 envío(s) pendiente(s)',{exact:true})).toBeVisible({timeout:45000})
 const login=await remote.auth.signInWithPassword({email:account.email,password:account.password});expect(login.error).toBeNull()
 const result=await remote.from('fleet_records').select('payload').eq('kind','maintenances').eq('payload->>description',description)
 expect(result.error).toBeNull();expect(result.data).toHaveLength(1);expect(result.data![0].payload.evidencePath).toBeTruthy();expect(result.data![0].payload.evidence).toBeUndefined()
 const inspection=await remote.from('fleet_records').select('id').eq('kind','inspections').eq('payload->>notes',inspectionNote)
 expect(inspection.error).toBeNull();expect(inspection.data).toHaveLength(1)
 await page.screenshot({path:'test-results/remote-driver.png',fullPage:true})
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 expect(errors).toEqual([]);await remote.auth.signOut({scope:'local'})
})
