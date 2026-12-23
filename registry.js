import records from './official-records.json' with {type:'json'}
import {entries} from './candidates.js'

const names=Object.fromEntries(entries.map(e=>[e.gameId||e.id,e.label]))
export function registryNote(id){
  const item=records[id]
  if(!item){
    const text=id==='lantern'?'据《山西日报》报道，横渠花灯于 2023 年入选太原市尖草坪区非遗名录。':'资料取自地方报道。以下器形、图案为教学示意。'
    return '<div class="heritage-record"><b>地方资料</b>'+text+'</div>'
  }
  const [number,date,area,kind]=item
  return '<div class="heritage-record"><b>国家级名录 · '+number+'</b><span>'+names[id]+'</span><span>公布时间　'+date+' · '+kind+'</span><span>申报地区或单位　'+area+'</span></div>'
}
