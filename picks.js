import {groups,picks,routes} from './picks-data.js'
import './picks.css'
const pick=id=>picks.find(p=>p.id===id)
const routeLink=(r,id)=>'#'+id+'/'+pick(id).level+'/run'+r
export function track(g,level,hash){
  const n=/\/run(\d+)$/.exec(hash)
  if(!n||!g||pick(g.id)?.level!==level)return null
  const r=Number(n[1]),route=routes[r]
  if(!route||!route.includes(g.id))return null
  const index=route.indexOf(g.id)
  return {name:route[0],index,next:index<3?routeLink(r,route[index+1]):'#picks'}
}

let scope=0,routeId=0,scroll=0
export function choose(app,games,{mode,art,icon,marks,tool}){
  const game=id=>games.find(g=>g.id===id)
  const marked=({id,level})=>marks[id]?.levels?.[level]
  const tabs=[['全部','Layers'],...groups]
  app.innerHTML=`<section class="jp-choose">
    <header><a class="jy-tool" href="#${mode}" aria-label="回首页">${icon('ArrowLeft')}</a><h1>挑一局</h1>
    ${tool('album','集章本','BookOpen','集章本')}</header>
    <div class="jp-rail"><div class="jp-trip"></div>
      <nav aria-label="按玩法挑选">${tabs.map(([label,key],i)=>`<button data-pick="${i}">${icon(key,17)}${label}</button>`).join('')}</nav>
      <div class="jp-list"></div>
    </div></section>`
  const rail=app.querySelector('.jp-rail'),trip=app.querySelector('.jp-trip')
  function deck(){
    const [title,...ids]=routes[routeId]
    const done=ids.filter(id=>marked(pick(id))).length
    trip.innerHTML=`<div class="jp-heading"><small>三局连玩 · 已集 ${done}/3</small><h2>${title}</h2></div>
      <ol>${ids.map(id=>`<li>${art(id)}<span>${game(id).label.replace(/制作技艺|酿制技艺|织造技艺/,'')}</span></li>`).join('')}</ol>
      <div class="jp-actions"><button title="换一组" aria-label="换一组">${icon('Shuffle',18)}换一组</button>
      <a href="${routeLink(routeId,ids[0])}">出发${icon('ArrowRight',18)}</a></div>`
    trip.querySelector('button').onclick=()=>{routeId=(routeId+1)%routes.length;deck()}
  }
  const buttons=[...app.querySelectorAll('[data-pick]')]
  function list(){
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===scope))
    app.querySelector('.jp-list').innerHTML=picks.filter(row=>!scope||row.name===tabs[scope][0]).map(row=>{
      const {id,level,hook}=row,g=game(id)
      return `<a href="#${id}/${level}" class="jp-pick" data-choice="${id}">
        ${art(g)}<div><small>${g.city} · 第${level}关 ${marked(row)?'　已集章':''}</small>
        <h3>${g.label}</h3><p>${hook}</p></div>${icon('ChevronRight',18)}</a>`
    }).join('')
  }
  buttons.forEach((b,i)=>b.onclick=()=>{
    scope=i;list()
    rail.scrollTop=Math.min(rail.scrollTop,trip.offsetHeight)
  })
  deck();list();rail.scrollTop=scroll
  return ()=>{scroll=rail.scrollTop}
}
