import {spawnSync} from 'node:child_process'
const result=spawnSync(process.execPath,['node_modules/@playwright/test/cli.js','test'],{stdio:'inherit',env:{...process.env,SALBOVINA_REMOTE_TEST:'1'}})
process.exitCode=result.status??1
