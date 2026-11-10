import {existsSync,readdirSync,mkdirSync} from 'node:fs'
import {resolve,join} from 'node:path'
// Configuración de cada proceso, sin modificar variables globales de Windows.
const jdkRoot=resolve('.tools/jdk')
if(!process.env.JAVA_HOME&&existsSync(jdkRoot)){
 const jdk=readdirSync(jdkRoot).find(name=>existsSync(join(jdkRoot,name,'bin','java.exe')))
 if(jdk)process.env.JAVA_HOME=join(jdkRoot,jdk)
}
if(!process.env.ANDROID_HOME&&existsSync('.tools/android-sdk'))process.env.ANDROID_HOME=resolve('.tools/android-sdk')
process.env.GRADLE_USER_HOME||=resolve('.tools/gradle')
const temporary=resolve('.tools/tmp');mkdirSync(temporary,{recursive:true})
process.env.JAVA_TOOL_OPTIONS=`${process.env.JAVA_TOOL_OPTIONS||''} -Djdk.net.unixdomain.tmpdir=${temporary}`.trim()
