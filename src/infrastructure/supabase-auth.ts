import { createClient } from '@supabase/supabase-js'
import type { Role } from '../domain/entities'
export type { Role } from '../domain/entities'
export type CloudProfile = {user_id:string;email:string;display_name:string;role:Role}
export type CloudIdentity = {userId:string;email:string;role:Role;displayName:string}
const url=import.meta.env.VITE_SUPABASE_URL?.trim()||''
const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()||''
export const cloudRequested=import.meta.env.VITE_APP_MODE==='connected'||(import.meta.env.VITE_APP_MODE!=='demo'&&Boolean(url||key))
export const cloudConfigured=cloudRequested&&!/(TU-PROYECTO|REEMPLAZAR)/.test(url+key)&&/^https:\/\/[^ ]+\.supabase\.co\/?$/.test(url)&&key.startsWith('sb_publishable_')
export const authStorageKey=`sb-${url.match(/^https:\/\/([^.]+)/)?.[1]??'unconfigured'}-auth-token`
export const supabase=cloudConfigured?createClient(url,key,{auth:{storageKey:authStorageKey,persistSession:true,autoRefreshToken:typeof navigator==='undefined'||navigator.onLine,detectSessionInUrl:true}}):null
export async function getProfile(userId:string):Promise<CloudProfile>{
 if(!supabase)throw Error('Servidor sin configurar.')
 const {data,error}=await supabase.from('profiles').select('user_id,email,display_name,role').eq('user_id',userId).single()
 if(error||!data||!['conductor','administracion','sst','gerencia'].includes(data.role))throw Error('No fue posible validar los permisos de la cuenta.')
 return data as CloudProfile
}
