import { useEffect,useRef,useState } from 'react'
import type { ZodType } from 'zod'
import type { DraftRepository } from '../domain/repositories'
export function useOfflineDraft<T>(repository:DraftRepository,key:string,value:T,schema:ZodType<T>,restore:(value:T)=>void){
 const [loaded,setLoaded]=useState(false),[status,setStatus]=useState('Recuperando borrador…'),[error,setError]=useState('')
 const version=useRef(0),restoreRef=useRef(restore),stopped=useRef(false),writes=useRef(Promise.resolve()),timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined)
 restoreRef.current=restore
 const serialized=JSON.stringify(value)
 useEffect(()=>{let active=true;void repository.readDraft(key).then(draft=>{if(!active)return;if(draft){const checked=schema.safeParse(draft.value);if(!checked.success)throw Error('No se pudo interpretar el borrador anterior. Se conserva intacto.');version.current=draft.version;restoreRef.current(checked.data);setStatus('Borrador recuperado del dispositivo.')}else setStatus('El borrador se guardará en este dispositivo.');setLoaded(true)}).catch(e=>{if(active){stopped.current=true;setError(e instanceof Error?e.message:'No se pudo recuperar el borrador.');setLoaded(true)}});return()=>{active=false;clearTimeout(timer.current)}},[repository,key,schema])
 useEffect(()=>{if(!loaded||stopped.current)return;setStatus('Guardando borrador…');timer.current=setTimeout(()=>{writes.current=writes.current.then(async()=>{if(stopped.current)return;version.current=await repository.writeDraft(key,JSON.parse(serialized),version.current);setStatus('Borrador guardado en este dispositivo. Aún no es un registro enviado.')}).catch(e=>{stopped.current=true;setError(e instanceof Error?e.message:'No se pudo guardar el borrador.')})},300);return()=>clearTimeout(timer.current)},[repository,key,serialized,loaded])
 async function clear(resume=false){stopped.current=true;clearTimeout(timer.current);await writes.current;await repository.clearDraft(key,version.current);version.current=0;if(resume)stopped.current=false}
 return {loaded,status,error,clear}
}
