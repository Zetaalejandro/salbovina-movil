import {it,expect} from 'vitest'
import {rememberOfflineIdentity,readOfflineIdentity,forgetOfflineIdentity} from '../src/infrastructure/offline-identity'
it('restaura conductor tras reapertura, exige misma cuenta y limita autorización a 12 horas',()=>{
 const values=new Map<string,string>();const storage={getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>values.set(k,v),removeItem:(k:string)=>values.delete(k)} as Storage
 const identity={userId:'driver-1',email:'driver@example.invalid',role:'conductor' as const,displayName:'Prueba'}
 rememberOfflineIdentity(storage,identity,1000)
 expect(readOfflineIdentity(storage,'driver-1',2000)).toEqual(identity)
 expect(readOfflineIdentity(storage,'other',2000)).toBeNull()
 expect(readOfflineIdentity(storage,undefined,2000)).toBeNull()
 expect(readOfflineIdentity(storage,'driver-1',1000+43200000)).toBeNull()
 forgetOfflineIdentity(storage);expect(readOfflineIdentity(storage,'driver-1',2000)).toBeNull()
 rememberOfflineIdentity(storage,{...identity,role:'administracion'},1000);expect(readOfflineIdentity(storage,'driver-1',2000)).toBeNull()
})
