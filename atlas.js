import {groupByPlace} from './places.js'
import {entries} from './candidates.js'
import './atlas.css'

export const views=['folio','atlas','route']
const tabs=['十一市','百艺谱','集章行']
const symbols=['Images','ScrollText','Award']
const places={
 大同:['剪纸里的透光刀口，铜锅上的锤痕，还有晋北鼓吹里能拐弯的长音。','copper paper suona','#568a80'],
 朔州:['看怀仁黑釉盏，兔毫细如绒，油滴亮如珠。到了春节，还有垒起的旺火。','sx14905 bayi sx23804','#bd9453'],
 忻州:['代县绣虎头鞋，定襄捏面花。沿黄河来到河曲，水面上还有一盏盏河灯。','sx15106 tiger dough','#7598ac'],
 阳泉:['平定砂器分粗砂和细砂，砂壶就有细砂做的。再看平定武迓鼓，女角脸上画着梅花。','sx12989 blackglaze sx14463','#b88356'],
 太原:['从晋剧的双翎看起，尝一碗刀削面，再走进清徐的醋坊看夏晒冬捞。','noodles jinju lantern','#8c839e'],
 吕梁:['孝义的影人借光登台，临县的秧歌跟着伞头走，柳林的盘子会又是另一番热闹。','parasol shadow sx23579','#89a35b'],
 晋中:['平遥推光漆器映出手影，祁县玻璃在吹杆上旋转，介休琉璃把颜色送上屋脊。','lacquer glass liuli','#658f79'],
 长治:['上党堆锦用绸缎堆出花瓣，黎侯虎用彩布拼出眉眼，八义窑把红绿画在瓷上。','sx14226 silk cart','#488d8d'],
 临汾:['把印好的平阳门画贴上大门，再去襄汾看天塔狮舞。锣、鼓、铙、镲合出晋南的节拍。','print lion power','#cc9d5a'],
 晋城:['高平的两种手艺，一种把经纬织成潞绸，一种把裁衣余下的布头拼成花。','embroidery luchou iron','#bc8f78'],
 运城:['看盐池里卤水结晶，到新绛听花敲鼓、看汾泥成砚，再去稷山找贝壳的光。','sx14551 bun drum','#5e9172']
}
const info=new Map(entries.filter(e=>e.gameId).map(e=>[e.gameId,e]))
const shortTitle={copper:'大同铜器',blackglaze:'平定黑釉刻花',bayi:'怀仁窑变',iron:'阳城生铁冶铸',glass:'祁县吹制玻璃',noodles:'刀削面',fenjiu:'杏花村汾酒',vinegar:'清徐老陈醋',luchou:'高平潞绸',lacquer:'平遥推光漆器',liuli:'介休琉璃',sx23555:'八义窑红绿彩瓷'}
const label=g=>shortTitle[g.id]||g.label
const category=g=>g.category||info.get(g.id)?.category||'传统技艺'
const county=g=>g.district||info.get(g.id)?.district||(g.city?g.city+'市':g.area)
const count=g=>Object.keys(g?.levels||{}).length
let bookmark
export function renderAtlas(app,library,{view,read,write,icon,tool,volume,marks,mode,art,stamps,playable}){
 const cities=groupByPlace(library.filter(g=>g.city))
 const byName=new Map(cities.map(c=>[c.name,c]))
 const extra=library.filter(g=>!g.city)
 if(extra.length>1||extra.some(g=>!g.future))byName.set('未分市',{name:'未分市',games:extra})
 const saved=bookmark?.view===view?bookmark:null
 bookmark=null
 let current=byName.get(saved?.city||read('city'))||byName.get('长治')||cities[0]
 let filter='all',district='',type=''
 const cloth=g=>`<span class="atlas-art" aria-hidden="true">${art(g)||icon(g.icon,32)}</span>`
 const stats=c=>({
   live:c.games.filter(g=>!g.future).length,
   earned:c.games.reduce((n,g)=>n+count(marks[g.id]),0)
 })
 const album=tool('album','集章本','BookOpen',`<span>集章本</span> <b>${stamps}/${playable*5}</b>`)
 function cover(c){
   const [,ids,tint]=places[c.name]
   const works=ids.split(' ').map(id=>c.games.find(g=>g.id===id)).filter(Boolean)
   const {live,earned}=stats(c)
   const caption=`${c.games.length} 项收录，${live} 项可玩`
   const title=works.map(label).join(' · ')
   return `<button type="button" data-city="${c.name}" class="city-stop" style="--tint:${tint}" title="${title}" aria-label="${c.name}，${caption}，已集 ${earned} 枚" aria-controls="city-page">
     <span class="cover-art">${works.map(cloth).join('')}</span>
     <strong>${c.name}</strong>
     ${view==='route'?`<small>${icon('Award',14)} ${earned} / ${live*5} 枚</small><span class="folio-track"><i style="width:${live?100*earned/(5*live):0}%"></i></span>`:`<small>${c.games.length} 项 · 可玩 ${live}</small>`}
   </button>`
 }
 function supplement(){
   if(!extra.length)return ''
   const g=extra[0]
   const target=extra.length===1&&g.future?`data-ui="future" data-id="${g.id}"`:'data-action="supplement"'
   return `<button class="provincial-link" ${target} title="${extra.map(label).join(' · ')}">
    <span class="cover-art">${cloth(g)}</span><strong>未分市</strong><small>${extra.length} 条</small>
   </button>`
 }
 app.innerHTML=`<section class="atlas v-${view}${saved?.focus?' atlas-focus':''}">
  <header class="atlas-bar">
   <a href="#${mode}" aria-label="返回首页" title="返回首页">${icon('ArrowLeft')}<h1>三晋非遗画册</h1></a>
   <nav aria-label="画册视图">${tabs.map((name,i)=>`<a href="#${views[i]}" ${view===views[i]?'aria-current="page"':''}>${icon(symbols[i],17)}${name}</a>`).join('')}</nav>
   <div>${volume()}${album}</div>
  </header>
  <section class="atlas-stage">
   <nav class="folio-index" aria-label="各市非遗">
    <div class="folio-covers">${cities.map(cover).join('')}${supplement()}</div>
   </nav>
   <section id="city-page" aria-labelledby="city-title" class="stop-list"></section>
  </section>
  <footer>${tool('directory','非遗目录','Menu','非遗目录')}<small>${library.length} 项收录 · ${playable} 项可玩</small>${tool('random','随缘一游','Shuffle','随缘一游')}</footer>
 </section>`
 const $=s=>app.querySelector(s)
 const section=$('.stop-list'),container=$('.atlas'),index=$('.folio-index')
 const compact=()=>getComputedStyle(container).getPropertyValue('--compact').trim()==='1'
 function entry(g,featured){
   const n=count(marks[g.id]),next=[1,2,3,4,5].find(i=>!marks[g.id]?.levels?.[i])||1
   const tag=g.future?'button':'a'
   const action=g.future?'data-ui="future"':`href="#${g.id}${next===1?'':'/'+next}" data-open="${next}"`
   const sub=[county(g),category(g)].join(' · ')
   const state=g.future?'预告':n===5?'五印集齐':n?n+' / 5 枚':'开始体验'
   const detail=featured?g.why||g.note:g.detail||info.get(g.id)?.detail||g.why||g.note
   return `<${tag} ${action} class="art-entry ${g.future?'later':'now'}" data-id="${g.id}" aria-label="${g.label} · ${sub} · ${state}">
    ${cloth(g)}
    <span class="entry-body"><strong>${label(g)}</strong><small>${sub}</small>
    ${(view==='atlas'||featured)&&detail?`<span class="atlas-detail">${detail}</span>`:''}
    <span class="art-state">${icon(g.future?'Clock3':n===5?'Award':n?'BookOpen':'Play',14)}${state}</span></span></${tag}>`
 }
 function draw(){
   const items=current.games.filter(g=>(filter==='all'||!g.future)&&(!district||county(g)===district)&&(!type||category(g)===type))
   const body=$('.atlas-items')
   const head=(text,n)=>`<h3>${text}<span>${n}</span></h3>`
   const grid=arr=>{
     const featured=view!=='atlas'&&arr.length===1&&!arr[0].future
     return `<div class="atlas-grid${featured?' single-game':''}">${arr.map(g=>entry(g,featured)).join('')}</div>`
   }
   const live=items.filter(g=>!g.future),pending=items.filter(g=>g.future)
   if(!items.length)body.innerHTML=`<div class="atlas-empty">此处暂无匹配项目。<button data-action="reset">${icon('RefreshCw',16)}查看全市</button></div>`
   else if(view==='atlas')body.innerHTML=[...new Set(items.map(category))].map(t=>{
    const group=items.filter(g=>category(g)===t)
    return head(t,group.length)+grid(group)
   }).join('')
   else body.innerHTML=(live.length?grid(live):'')+(pending.length?head('更多非遗',pending.length)+grid(pending):'')
   body.scrollTop=0
   section.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(filter===b.dataset.filter)))
 }
 function expandControl(){
   const focused=container.classList.contains('atlas-focus')
   const title=focused?'返回画册':'展开本城'
   const button=$('[data-action="expand"]')
   button.innerHTML=focused?icon('Images',17)+'<span>选市</span>':icon('Expand',17)
   button.title=title
   button.setAttribute('aria-label',title)
 }
 function show(c,restore){
   current=c
   filter=restore?.filter||'all'
   district=restore?.district||''
   type=restore?.type||''
   write('city',c.name)
   index.querySelectorAll('[data-city]').forEach(el=>{
     const active=el.dataset.city===c.name
     el.classList.toggle('picked',active)
     el.setAttribute('aria-pressed',String(active))
   })
   const {live,earned}=stats(c)
   const options=field=>[...new Set(c.games.map(field))].map(v=>`<option>${v}</option>`).join('')
   const tools=key=>`<button data-action="${key}" title="${key==='next'?'下一站':'上一站'}" aria-label="${key==='next'?'下一站':'上一站'}">${icon(key==='next'?'ChevronRight':'ChevronLeft')}</button>`
   section.innerHTML=`<div class="atlas-profile">
    <div class="city-heading">
     <h2 id="city-title" tabindex="-1" aria-live="polite">${c.name}</h2>
     <span class="station-label"><span>${c.games.length} 项收录</span><span>已集 ${earned}/${live*5} 枚</span></span>
     <div class="travel-nav">${tools('prev')}${tools('next')}<button data-action="expand"></button></div>
    </div>
    <p>${places[c.name]?.[0]||''}</p></div>
    <div class="city-filters">
      <div><button data-filter="all">全部</button><button data-filter="play">可玩 ${live}</button></div>
      <label><select aria-label="按区县筛选"><option value="">全市</option>${options(county)}</select>${icon('ChevronRight',14)}</label>
      <label><select aria-label="按类别筛选"><option value="">各类</option>${options(category)}</select>${icon('ChevronRight',14)}</label>
    </div>
    <div class="atlas-items" aria-label="${c.name}项目"></div>`
   expandControl()
   const selectors=section.querySelectorAll('select')
   selectors[0].value=district
   selectors[1].value=type
   draw()
   if(restore){
     $('.atlas-items').scrollTop=restore.scroll
     index.scrollTop=restore.indexScroll
     if(restore.id)section.querySelector(`[data-id="${restore.id}"]`)?.focus({preventScroll:true})
   }
 }
 function toggleFocus(){
   const on=container.classList.toggle('atlas-focus')
   expandControl()
   const target=on?$('#city-title'):$('.city-stop.picked')||$('.provincial-link')
   target.focus({preventScroll:true})
   target.scrollIntoView({block:'nearest'})
 }
 show(current,saved)
 container.onchange=e=>{
   if(!e.target.closest('select'))return
   const selectors=section.querySelectorAll('select')
   district=selectors[0].value;type=selectors[1].value;draw()
 }
 container.onclick=e=>{
   const node=e.target.closest('[data-city],[data-action],[data-filter]')
   if(!node)return
   const {city,action,filter:f}=node.dataset
   if(city||action==='supplement'){
     if(compact())container.classList.add('atlas-focus')
     show(byName.get(city||'未分市'))
     if(compact())$('#city-title').focus({preventScroll:true})
   }else if(f){filter=f;draw()}
   else if(action==='expand')toggleFocus()
   else if(action==='reset'){show(current);$('[data-filter="all"]').focus()}
   else if(action==='prev'||action==='next'){
     const i=cities.indexOf(current)
     show(cities[((i===-1&&action==='prev'?0:i)+(action==='next'?1:-1)+cities.length)%cities.length])
     $(`[data-action="${action}"]`).focus()
     $('.city-stop.picked').scrollIntoView({block:'nearest'})
   }
 }
 container.onkeydown=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('select'))return
   if(e.key==='Escape'&&container.classList.contains('atlas-focus')){
     e.preventDefault()
     toggleFocus()
     return
   }
   const cover=e.target.closest('.folio-covers button')
   if(!cover)return
   const buttons=[...index.querySelectorAll('button')]
   const cols=getComputedStyle($('.folio-covers')).gridTemplateColumns.split(' ').length
   const offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}[e.key]
   if(!offset)return
   e.preventDefault()
   buttons[buttons.indexOf(cover)+offset]?.focus()
 }
 return ()=>{
   const id=location.hash.slice(1).split('/')[0]
   if(library.some(g=>!g.future&&g.id===id))bookmark={
     view,city:current.name,focus:container.classList.contains('atlas-focus'),
     filter,district,type,id,scroll:$('.atlas-items').scrollTop,indexScroll:index.scrollTop
   }
 }
}
