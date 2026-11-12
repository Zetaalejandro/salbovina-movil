import {createHash} from 'node:crypto'
import {readdir,readFile,writeFile,lstat} from 'node:fs/promises'
import {resolve,relative,join,isAbsolute,sep} from 'node:path'
import {pathToFileURL} from 'node:url'
async function inventory(root,dir=root){
 const result=[]
 for(const entry of await readdir(dir,{withFileTypes:true})){
  const path=join(dir,entry.name),name=relative(root,path).split(sep).join('/')
  if(name==='manifest.json')continue
  if(entry.isSymbolicLink())throw Error('No se admiten enlaces en el respaldo.')
  if(entry.isDirectory())result.push(...await inventory(root,path))
  else{const data=await readFile(path);result.push({path:name,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')})}
 }
 return result.sort((a,b)=>a.path.localeCompare(b.path))
}
export async function sealBackup(folder){
 const root=resolve(folder),files=await inventory(root)
 for(const required of ['database.dump','roles.sql','storage-index.json','auth-settings.json'])if(!files.some(f=>f.path===required&&f.bytes>0))throw Error('Falta componente: '+required)
 if((await readFile(join(root,'database.dump'))).subarray(0,5).toString()!=='PGDMP')throw Error('Se requiere pg_dump en formato custom.')
 const objects=JSON.parse(await readFile(join(root,'storage-index.json'),'utf8'))
 if(!Array.isArray(objects))throw Error('Índice Storage inválido.')
 for(const object of objects)if(typeof object.file!=='string'||!object.file.startsWith('storage/')||!files.some(f=>f.path===object.file))throw Error('Falta archivo Storage.')
 await writeFile(join(root,'manifest.json'),JSON.stringify({version:1,createdAt:new Date().toISOString(),files},null,2),{flag:'wx'})
 return files.length
}
export async function verifyBackup(folder){
 const root=resolve(folder),manifest=JSON.parse(await readFile(join(root,'manifest.json'),'utf8'))
 if(manifest.version!==1||!Array.isArray(manifest.files))throw Error('Manifiesto inválido.')
 for(const file of manifest.files){
  if(typeof file.path!=='string'||isAbsolute(file.path)||file.path.includes('..')||file.path.includes('\\')||file.path.includes(':'))throw Error('Ruta insegura.')
  const path=resolve(root,file.path)
  if(!path.startsWith(root+sep)||(await lstat(path)).isSymbolicLink())throw Error('Ruta fuera del respaldo.')
 }
 if(JSON.stringify(await inventory(root))!==JSON.stringify(manifest.files))throw Error('Respaldo alterado, incompleto o con archivos no inventariados.')
 return manifest.files.length
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 try{const [mode,folder]=process.argv.slice(2);if(!folder||!['seal','verify'].includes(mode))throw Error('Uso: node scripts/backup-integrity.mjs seal|verify backups/<fecha>');const n=await (mode==='seal'?sealBackup:verifyBackup)(folder);console.log('Integridad comprobada: '+n+' archivos. Esto NO certifica una restauración ni autoriza borrados.')}catch(e){console.error(e.message);process.exitCode=1}
}
