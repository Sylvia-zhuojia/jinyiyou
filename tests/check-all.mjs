import './questions.mjs'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const failures=[]
for(const test of ['atlas-sheet','motion','stage-motion','lantern-motion','picks','solo','stage-masters','craft-masters','kiln-finals','village','ceremony','seal-book','print-start','woodprint','alignment','discover','atlas','first-stage','first-life','first-craft','second-craft','second-life','trace-play','challenges','reserve','verify','lessons','silk','journal','advanced','workshop','tower','high-bun','drum-high','high-theatre','master','river','cloth-tiger','inkstone','inlay','shaping','noodle-cut','salt','glaze','audit-levels']){
  const r=spawnSync(process.execPath,[fileURLToPath(new URL(test+'.mjs',import.meta.url))],{encoding:'utf8',timeout:450000})
  if(r.status===0)console.log(test,'PASS',r.stdout.trim().split('\n').at(-1))
  else{
    failures.push(test)
    console.log(test,'FAIL',r.error?.message||'',r.stdout.slice(-320),r.stderr.slice(-1300))
  }
}
assert.deepEqual(failures,[])
