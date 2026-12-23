import assert from 'node:assert/strict'
import {advanced} from '../advanced.js'
import {games} from '../catalog.js'
import {albums} from '../festivals.js'
import {discover} from '../discover.js'
import {stageLessons} from '../stage-masters.js'
import {craftLessons} from '../craft-masters.js'
import {kilnLessons} from '../kiln-finals.js'
import {soloLessons} from '../solo.js'
import {villageLessons} from '../village.js'
import {scene} from '../seal-scenes.js'
import {stampNote} from '../seal-notes.js'
import {questionFor} from '../rounds.js'

const fields=[new Set(),new Set(),new Set(),new Set()]
for(const g of [...games,...discover,...albums]){
  for(let n=1;n<=5;n++){
    const {name,detail}=stampNote(g.id,n)
    const values=[scene(g.id,n).replace(/jyseal-\d+-/g,'jyseal-'),name,detail,questionFor(g,n)[0]]
    values.forEach((v,i)=>{
      assert(v&&!fields[i].has(v),g.id+'/'+n+' empty or duplicated field '+i)
      fields[i].add(v)
    })
  }
}
assert(fields.every(s=>s.size===190))
let total=0
for(const {id} of discover){
  for(const n of [4,5]){
    const routes=[stageLessons[id]?.[n-4],craftLessons[id]?.[n],kilnLessons[id]?.[n],villageLessons[id]?.[n],
      ['jinju','lion','noodles','print'].includes(id)||n===4&&['glass','blackglaze','copper','bayi'].includes(id)].filter(Boolean)
    assert.equal(routes.length,1,id+'/'+n+' routing')
    if(routes[0]===true)continue
    const row=advanced[id][n-4]
    assert.equal(row.mode,'masters')
    assert(row.goal&&row.title&&row.help,id+'/'+n+' missing instructions')
    total++
  }
}
assert.equal(total,38)
assert.equal(Object.keys(soloLessons).length,11)
console.log('49 redesigned scenes, 190 distinct seal motifs, names, observations and questions')
