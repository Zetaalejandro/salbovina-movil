import './android-env.mjs'
import { spawnSync } from 'node:child_process'
const result=spawnSync(process.platform==='win32'?'cmd.exe':'./gradlew',process.platform==='win32'?['/d','/c','gradlew.bat assembleDebug']:['assembleDebug'],{cwd:'android',stdio:'inherit'})
if(result.error)console.error('No se pudo ejecutar Gradle. Ejecuta npm run android:doctor.')
process.exitCode=result.status??1
