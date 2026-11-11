import type { CloudIdentity } from './supabase-auth'
const key='salbovina-offline-identity'
export function rememberOfflineIdentity(storage:Storage,identity:CloudIdentity,now=Date.now()){
 if(identity.role==='conductor')storage.setItem(key,JSON.stringify({identity,until:now+12*60*60*1000}))
 else storage.removeItem(key)
}
export function readOfflineIdentity(storage:Storage,userId:string|undefined,now=Date.now()):CloudIdentity|null{
 try{const value=JSON.parse(storage.getItem(key)||'null');return value?.identity?.role==='conductor'&&value.identity.userId===userId&&typeof userId==='string'&&Number.isFinite(value.until)&&value.until>now&&value.until<=now+12*60*60*1000?value.identity:null}catch{return null}
}
export function forgetOfflineIdentity(storage:Storage){storage.removeItem(key)}
