import './android-env.mjs'
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
const java = process.env.JAVA_HOME ? join(process.env.JAVA_HOME,'bin',process.platform==='win32'?'java.exe':'java') : 'java'
const result=spawnSync(java,['-version'],{encoding:'utf8'})
const version=(result.stderr||result.stdout||'').match(/version "(\d+)/)?.[1]
const sdk=process.env.ANDROID_HOME||process.env.ANDROID_SDK_ROOT
const javaReady=Boolean(version&&Number(version)>=21)
const sdkReady=Boolean(sdk&&existsSync(join(sdk,'platforms','android-36','android.jar')))
console.log(`JDK 21+: ${javaReady?'disponible':'pendiente'}`)
console.log(`Android SDK / plataforma 36: ${sdkReady?'disponible':'pendiente'}`)
if(!javaReady||!sdkReady){console.log('Proyecto Android preparado. La compilación APK requiere el toolchain oficial y aceptación de las licencias Android. No se modificó la configuración del equipo.');process.exitCode=1}
