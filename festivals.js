import {entries} from './candidates.js'
import {riverData} from './festival-river-data.js'
import {tigerData} from './festival-tiger-data.js'
import {inkData} from './festival-ink-data.js'
import {shellData} from './festival-shell-data.js'
import {saltData} from './festival-salt-data.js'
import {glazeData} from './festival-bayi-data.js'
export const albums=[
  ['sx15106','河曲河灯会',riverData],
  ['sx14226','黎侯虎',tigerData],
  ['sx14559','澄泥砚',inkData],
  ['sx14551','稷山螺钿',shellData],
  ['sx23787','河东制盐',saltData],
  ['sx23555','八义窑红绿彩瓷',glazeData]
].map(([id,label,data])=>{
  const e=entries.find(v=>v.id===id)
  return {...e,...data,label,name:e.label,place:[e.city,e.district].filter(Boolean).join(' · ')}
})
export const albumById=Object.fromEntries(albums.map(game=>[game.id,game]))
