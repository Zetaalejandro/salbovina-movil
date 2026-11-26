import {spawnSync,spawn} from 'node:child_process'
const env={...process.env,VITE_APP_MODE:'connected',VITE_SUPABASE_URL:'https://session-test.supabase.co',VITE_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_testonly'}
// Test the built app without dev-client/HMR dependencies during offline reload.
// Keep the simulated Auth build separate from the connected deliverable in dist.
const outDir='.tools/session-test-dist'
const result=spawnSync(process.execPath,['node_modules/vite/bin/vite.js','build','--outDir',outDir],{env,stdio:'inherit'})
if(result.status!==0)process.exit(result.status??1)
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--outDir',outDir,'--host','127.0.0.1','--port','4185','--strictPort'],{env,stdio:'inherit'})
for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>server.kill())
