import {spawnSync,spawn} from 'node:child_process'
const env={...process.env,VITE_APP_MODE:'demo'}
const result=spawnSync(process.execPath,['node_modules/vite/bin/vite.js','build','--outDir','dist-demo'],{env,stdio:'inherit'})
if(result.status!==0)process.exit(result.status??1)
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--outDir','dist-demo','--host','127.0.0.1','--port','4174'],{env,stdio:'inherit'})
for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>server.kill())
