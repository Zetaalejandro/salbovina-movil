import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
import {createClient} from '@supabase/supabase-js'
import {createHmac} from 'node:crypto'
test('administración entra con contraseña y MFA real',async({page})=>{
 const a=JSON.parse(readFileSync('.tools/test-accounts.json','utf8'))[0]
 await page.setViewportSize({width:1440,height:1000});await page.goto('/')
 await page.getByLabel('Correo institucional').fill(a.email);await page.getByLabel('Contraseña',{exact:true}).fill(a.password);await page.getByRole('button',{name:'Ingresar',exact:true}).click()
 await expect(page.getByRole('heading',{name:'Verificación en dos pasos'})).toBeVisible()
 let bits='';for(const c of a.totp.replace(/=+$/,''))bits+='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5,'0')
 const key=Buffer.from(bits.match(/.{8}/g)!.map(b=>parseInt(b,2))),counter=Buffer.alloc(8);counter.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)))
 const hash=createHmac('sha1',key).update(counter).digest(),offset=hash[19]&15,code=((hash.readUInt32BE(offset)&0x7fffffff)%1000000).toString().padStart(6,'0')
 await page.getByLabel('Código MFA').fill(code);await page.getByRole('button',{name:'Verificar',exact:true}).click()
 await expect(page.getByRole('heading',{name:'Resumen de tu flota'})).toBeVisible()
 await expect(page.getByText('Con conexión · 0 envío(s) pendiente(s)',{exact:true})).toBeVisible()
 await page.screenshot({path:'test-results/remote-admin.png',fullPage:true})
})
test('login real, mantenimiento offline con foto, reconexión y segunda sesión',async({page,context})=>{
 const account=JSON.parse(readFileSync('.tools/test-accounts.json','utf8'))[1]
 const keys=JSON.parse(readFileSync('.tools/supabase-keys.json','utf8').replace(/^\uFEFF/,''))
 const remote=createClient('https://sfhrxqkgifivuohzlppo.supabase.co',keys.find((k:{type:string})=>k.type==='publishable').api_key,{auth:{persistSession:false}})
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto('/');await page.getByLabel('Correo institucional').fill(account.email);await page.getByLabel('Contraseña',{exact:true}).fill(account.password);await page.getByRole('button',{name:'Ingresar',exact:true}).click()
 await expect(page.getByRole('button',{name:'Iniciar inspección',exact:true})).toBeVisible()
 await expect(page.getByText('Con conexión · 0 envío(s) pendiente(s)',{exact:true})).toBeVisible()
 await page.getByRole('navigation',{name:'Navegación móvil'}).getByRole('button',{name:'Mantenimientos'}).click()
 await context.setOffline(true)
 const description=`Prueba navegador offline ${Date.now()}`
 await page.locator('#maintenance-km').fill('104');await page.locator('#maintenance-cost').fill('12345');await page.locator('#maintenance-description').fill(description)
 await page.locator('input[type="file"]').setInputFiles('public/icon-192.png')
 await expect(page.locator('img[alt="Evidencia adjunta"]')).toBeVisible()
 await page.getByRole('button',{name:'Guardar mantenimiento'}).click()
 await expect(page.getByText('Sin conexión · 1 envío(s) pendiente(s)',{exact:true})).toBeVisible()
 await context.setOffline(false);await page.getByRole('button',{name:'Sincronizar',exact:true}).click()
 await expect(page.getByText('Con conexión · 0 envío(s) pendiente(s)',{exact:true})).toBeVisible({timeout:45000})
 const login=await remote.auth.signInWithPassword({email:account.email,password:account.password});expect(login.error).toBeNull()
 const result=await remote.from('fleet_records').select('payload').eq('kind','maintenances').eq('payload->>description',description)
 expect(result.error).toBeNull();expect(result.data).toHaveLength(1);expect(result.data![0].payload.evidencePath).toBeTruthy();expect(result.data![0].payload.evidence).toBeUndefined()
 await page.screenshot({path:'test-results/remote-driver.png',fullPage:true})
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 expect(errors).toEqual([]);await remote.auth.signOut({scope:'local'})
})
