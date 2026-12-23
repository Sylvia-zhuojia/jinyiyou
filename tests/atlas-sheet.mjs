import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {groupByPlace} from '../places.js'
import {games} from '../catalog.js'
import {discover} from '../discover.js'
import {albums,albumById} from '../festivals.js'
import {entries} from '../candidates.js'

const playable=[...games,...discover,...albums]
const previews=entries.filter(e=>!e.gameId&&!albumById[e.id])
const library=[...playable,...previews]
const cities=groupByPlace(library.filter(g=>g.city))
const pending=library.filter(g=>!g.city)
const expected=['大同','朔州','忻州','太原','阳泉','晋中','吕梁','长治','临汾','晋城','运城']
assert.deepEqual(cities.map(c=>c.name).sort(),expected.sort())
assert.deepEqual(pending.map(g=>g.id),['sx14643'])
assert.equal(playable.length,38)
assert.equal(previews.length,148)
const ids=[]
for(const city of cities){
  assert.ok(city.games.some(g=>playable.includes(g)),city.name+' needs a playable project')
  for(const g of city.games){
    assert.equal(g.city,city.name,g.id)
    ids.push(g.id)
  }
}
ids.push(...pending.map(g=>g.id))
assert.equal(new Set(ids).size,186)
assert.deepEqual(ids.sort(),library.map(g=>g.id).sort())

const html=readFileSync(process.argv[2]||'dist/index.html','utf8')
assert.ok(html.includes('三晋非遗画册')&&html.includes('#folio'),'Missing folio title or home link')
assert.ok(html.includes('folio-index')&&html.includes('city-stop'),'Missing city picker')
const obsolete=/sx2026\.jpg|晋S（2026）014号|山西地图|山西省示意图|地图样式|map-sheet|map-large|data-region=|hillclip|prov-edge|geoBoundaries|CHN-ADM2-17275852/
assert.equal(html.match(obsolete)?.[0],undefined,'Old map content remains in the build')
// A single-file build may contain an image even when its file name has disappeared.
const oldImage='54612efe5f9a3b46ae10ec505d16dd3a516f21f873ad4911938cb5d2f3112cc9'
const icons=new Set()
for(const [,format,encoded] of html.matchAll(/data:image\/(webp|jpe?g);base64,([a-zA-Z0-9+/=]+)/g)){
  if(format==='webp')icons.add(encoded)
  else assert.notEqual(createHash('sha256').update(encoded,'base64').digest('hex'),oldImage)
}
for(const id of ids){
  const icon=readFileSync(new URL('../art/glaze/'+id+'.webp',import.meta.url),'base64')
  assert.ok(icons.has(icon),'Missing offline artwork for '+id)
}
console.log('Folio verified: 11 cities, 1 unassigned record, 38 playable projects, 148 previews and 186 offline icons.')
