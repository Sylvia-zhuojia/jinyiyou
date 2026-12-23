import {albums} from '../festivals.js'
import assert from 'node:assert/strict'
import {games} from '../catalog.js'
import {discover} from '../discover.js'
import {questionFor} from '../rounds.js'

const unique=new Set()
for(const game of [...games,...discover,...albums])for(const level of [1,2,3,4,5]){
  const row=questionFor(game,level)
  assert.equal(row.length,4)
  assert(row.every(x=>typeof x==='string'&&x.trim()))
  assert.notEqual(row[1],row[2])
  assert(!unique.has(row[0]),game.id+'/'+level)
  unique.add(row[0])
}
assert.equal(unique.size,190)
console.log('Questions',unique.size)
