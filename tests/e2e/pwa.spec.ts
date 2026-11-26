import {test,expect} from '@playwright/test'

test('PWA conectada en WebKit: instalación declarada, login responsive y shell offline',async({page,context})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message))
 // No credentials or test records are sent to the operational Supabase project.
 await context.route('https://*.supabase.co/**',route=>route.abort())
 await page.goto('/')
 await expect(page.getByRole('heading',{name:'Iniciar sesión',exact:true})).toBeVisible()
 await expect(page.getByLabel('Correo electrónico, celular o usuario')).toBeVisible()
 await expect(page.getByText('ENTORNO DE PRUEBAS',{exact:true})).toHaveCount(0)
 const manifest=await page.evaluate(async()=>{const link=document.querySelector<HTMLLinkElement>('link[rel="manifest"]');if(!link)throw Error('Sin manifest');return (await fetch(link.href)).json()})
 expect(manifest.display).toBe('standalone');expect(manifest.start_url).toBe('/')
 for(const icon of manifest.icons){expect((await page.request.get(icon.src)).ok()).toBe(true)}
 expect(await page.locator('link[rel="apple-touch-icon"]').count()).toBeGreaterThan(0)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.evaluate(async()=>{await navigator.serviceWorker.ready})
 await page.reload()
 await context.setOffline(true);await page.reload()
 await expect(page.getByRole('heading',{name:'Iniciar sesión',exact:true})).toBeVisible()
 expect(errors).toEqual([])
})
