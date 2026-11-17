import './android-env.mjs'
import {spawnSync} from 'node:child_process'
if(!process.env.SALBOVINA_KEYSTORE||!process.env.SALBOVINA_STORE_PASSWORD)throw Error('Firma Release no configurada; no generar artefacto sin firma.')
const result=spawnSync('cmd.exe',['/d','/c','gradlew.bat --no-daemon assembleRelease'],{cwd:'android',stdio:'inherit'})
process.exitCode=result.status??1
