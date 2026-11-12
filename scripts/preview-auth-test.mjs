import {spawn} from 'node:child_process'
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','4185','--strictPort'],{env:{...process.env,VITE_APP_MODE:'connected',VITE_SUPABASE_URL:'https://session-test.supabase.co',VITE_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_testonly'},stdio:'inherit'})
for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>server.kill())
