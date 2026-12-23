import {woodprint,printGuide} from './woodprint.js'
import {stampNote} from './seal-notes.js'
import {award,clearCeremony} from './ceremony.js'
import {playSeal} from './ceremony-sound.js'
import {gameplaySound} from './gameplay-sound.js'
import {cutNoodles} from './noodle-cut.js'
import {shaping,shapingHelp} from './shaping.js'
import {albums,albumById} from './festivals.js'
import {river} from './festival-river.js'
import {clothTiger} from './festival-tiger.js'
import {inkstone} from './festival-ink.js'
import {inlay} from './festival-shell.js'
import {salt} from './festival-salt.js'
import {glaze} from './festival-bayi.js'
const premieres={sx15106:river,sx14226:clothTiger,sx14559:inkstone,sx14551:inlay,sx23787:salt,sx23555:glaze}
import {entries} from './candidates.js'
import {motionControl} from './motion.js'
import {Smartphone,Clock3} from 'lucide'
import './style.css'
import '@fontsource/ma-shan-zheng/400.css'
import '@fontsource/noto-serif-sc/700.css'
import {views,renderAtlas} from './atlas.js'
import {registryNote} from './registry.js'
import {factBar,story,knowledgeCheck} from './knowledge.js'
import {games as originals} from './catalog.js'
import {discover} from './discover.js'
import {discoveryGame,discoverSteps} from './discovery-game.js'
import {journal,seal} from './journal.js'
import {challenges} from './challenges.js'
import {postcard} from './postcard.js'
import {choose,track} from './picks.js'
import {glyph,modes,artwork} from './glyph.js'
import './levels.css'
import './folio.css'
import {theme,headline} from './themes.js'
import {extra} from './rounds.js'
import {stageMasters,stageLessons} from './stage-masters.js'
import {craftMasters,craftLessons} from './craft-masters.js'
import './stage-masters.css'
import './craft-masters.css'
import {kilnFinals,kilnLessons} from './kiln-finals.js'
import {village,villageLessons} from './village.js'
import './kiln-finals.css'
import {solo,soloLessons} from './solo.js'
import './solo.css'
import './village.css'
import {highTheatre} from './high-theatre.js'
import {lash} from './games/cart-lash.js'
import {workshop} from './workshop.js'
import {highBun} from './high-bun.js'
import {cutPaper} from './cut-paper.js'
const studio={cart:(root,g,api)=>{
  if(window.WebGL2RenderingContext){
    try{return lash(root,api)}catch(err){console.warn('切换至车架分解示意',err)}
  }
  return workshop(root,g,api)
},shadow:workshop,bun:highBun,jinju:highTheatre,lion:highTheatre,paper:cutPaper}
const games=[...originals,...discover.map(g=>({...g,place:g.city,title:g.label,mini:true})),...albums].map(g=>{
  const source=entries.find(e=>e.gameId===g.id)
  const district=g.district||source?.district||''
  return {...g,district,category:g.category||source?.category,place:[g.city,district].filter(Boolean).join(' · ')}
})
const future=entries.filter(e=>!e.gameId&&!albumById[e.id]).map(e=>({...e,future:true,place:e.area,title:'敬请期待'}))
const library=[...games,...future]
const featured=new Set(["sx12197","sx12253","sx12818","sx12904","sx13006","sx14017","sx14226","sx14235","sx14559","sx23555","sx23579","sx14905","sx15106","sx15218","sx15294"])
const rest=future.filter(e=>!featured.has(e.id))
// Interleave the categories so the props from similar performances aren't adjacent.
const display=[...games,...future.filter(e=>featured.has(e.id)),...Array.from({length:14},(_,j)=>rest.filter((_,i)=>i%14===j)).flat()]
const steps=g=>g.levels?g.levels.map(l=>l.title+' · '+l.goal):[...(g.mini?discoverSteps(g):challenges[g.id]),...extra[g.id].map(row=>row.title+' · '+row.goal)]
import {instructor} from './guide.js'
import {createElement, RotateCcw, Volume2, VolumeX, Map, ScrollText, BookOpen, X, Check, Images, Award, Download, Play, ArrowLeft, ArrowRight, CircleHelp, Plus, Minus, Focus, RotateCw, ArrowDown, ArrowUp, Undo2, Hand, Pencil, Paintbrush, Move, CookingPot, RefreshCw, Ruler, Eye, ChevronLeft, ChevronRight, Theater, Landmark, Scissors, Drum, Wheat, FerrisWheel, Flower2, Menu, Expand, Shrink, Pause, Sun, Layers, Lightbulb, Scan, Circle, Sparkles, FlipHorizontal, Camera, Palette, Trash2, Redo2, SkipForward, Settings2, Music, Repeat2, FastForward, Timer, Shuffle, Info, List, ExternalLink, ZoomIn, ZoomOut, Save, Image, Square, Mountain, CheckCheck, Gem, MousePointer2, Crosshair, Frame, Maximize2} from 'lucide'
const glyphs={Smartphone,Clock3,RotateCcw,Volume2,VolumeX,Map,ScrollText,BookOpen,X,Check,Images,Award,Download,Play,ArrowLeft,ArrowRight,CircleHelp,Plus,Minus,Focus,RotateCw,ArrowDown,ArrowUp,Undo2,Hand,Pencil,Paintbrush,Move,CookingPot,RefreshCw,Ruler,Eye,ChevronLeft,ChevronRight,Theater,Landmark,Scissors,Drum,Wheat,FerrisWheel,Flower2,Menu,Expand,Shrink,Pause,Sun,Layers,Lightbulb,Scan,Circle,Sparkles,FlipHorizontal,Camera,Palette,Trash2,Redo2,SkipForward,Settings2,Music,Repeat2,FastForward,Timer,Shuffle,Info,List,ExternalLink,ZoomIn,ZoomOut,Save,Image,Square,Mountain,CheckCheck,Gem,MousePointer2,Crosshair,Frame,Maximize2}
const icon=(key,size=20)=>createElement(glyphs[key]||Sparkles,{width:size,height:size,'stroke-width':1.8,'aria-hidden':true}).outerHTML
const $=s=>document.querySelector(s)
const app=$('#app'), sheet=$('#sheet')
sheet.addEventListener('close',()=>{if(!sheet.open){clearCeremony();sheet.replaceChildren();if(document.activeElement?.matches('.jy-nav [data-ui=lesson]'))document.activeElement.blur()}})
const loaders=import.meta.glob('./games/*.js')
const read=key=>{try{return JSON.parse(localStorage.getItem('jinyou-'+key))}catch{return null}}
const write=(key,x)=>{try{localStorage.setItem('jinyou-'+key,JSON.stringify(x));return true}catch{return false}}
let pending
let muted=!!read('muted'), sound, cleanup, current, lesson, sequence=0
const marks=read('marks')||{}
for(const record of Object.values(marks)){
  if(!record.levels)record.levels={1:{date:record.date,message:record.message}}
}
const stampCount=()=>games.reduce((sum,g)=>sum+Object.keys(marks[g.id]?.levels||{}).length,0)
const next=g=>[1,2,3,4,5].find(l=>!marks[g.id]?.levels?.[l])||1
let mode=modes.includes(read('mode'))?read('mode'):'jin'
let art=artwork(mode),level=1,back=mode
const photos={}
const count=()=>games.filter(g=>marks[g.id]).length
function audio(){
  if(!sound) sound=new AudioContext()
  if(sound.state==='suspended')sound.resume()
  return sound
}
function tone(hz=440,sec=.2,vol=.08,type='sine'){
  if(muted||!window.AudioContext)return
  const a=audio(),o=a.createOscillator(),g=a.createGain(),now=a.currentTime
  o.frequency.value=hz
  o.type=['sine','square','triangle','sawtooth'].includes(type)?type:'sine'
  g.gain.setValueAtTime(.001,now)
  g.gain.exponentialRampToValueAtTime(Math.max(.001,vol),now+.01)
  g.gain.exponentialRampToValueAtTime(.0001,now+sec+.02)
  o.connect(g).connect(a.destination);o.start();o.stop(now+sec+.04)
}
const tool=(action,label,symbol,txt='')=>`<button class="jy-tool" data-ui="${action}" aria-label="${label}" title="${label}">${icon(symbol)}${txt}</button>`
const volume=()=>tool('sound',muted?'开启声音':'静音',muted?'VolumeX':'Volume2')
function home(){
  if(location.hash==='#map')history.replaceState(history.state,'','#folio')
  const requested=location.hash.slice(1)
  if(requested==='picks'){
    back=requested
    cleanup=choose(app,games,{mode,art,icon,marks,tool})
  }else if(views.includes(requested)){
    back=requested
    cleanup=renderAtlas(app,library,{playable:games.length,view:requested,read,write,icon,tool,volume,marks,modal,art,mode,stamps:stampCount()})
  }else{
    if(modes.includes(requested))mode=requested
    back=mode
    write('mode',mode)
    art=artwork(mode)
    glyph(app,display,{playable:games.length,mode,marks,icon,tool,volume,art,stamps:stampCount(),next})
  }
}
function play(g,l=next(g)){
  sheet.close()
  const hash='#'+g.id+(l===1?'':'/'+l)
  if(hash===location.hash)render()
  else location.hash=hash
}
function album(){
  sheet.close()
  journal({modal,sheet,games,marks,icon,art,play,photo,stopReplay:clearCeremony,replay:(game,n,count)=>celebrate(game,n,count,true)})
}
function celebrate(g,l,progress,replay){
  award(sheet,l,progress,options=>{
    if(!muted&&window.AudioContext)return playSeal(audio(),g.id,l,options)
  },{replay})
}
function levels(g){
  modal(g.label+' · 选关',`<article ${theme(g)}><div class="level-list">${steps(g).map((goal,i)=>`<button data-ui="play" data-id="${g.id}" data-l="${i+1}" class="level-row ${level===i+1?'here':''}">${seal(g,i+1,!!marks[g.id]?.levels?.[i+1])}<span><strong>第 ${i+1} 关 · ${stampNote(g.id,i+1).name}${i+1===level?' · 本关':''}</strong>${goal}</span>${icon('ChevronRight',17)}</button>`).join('')}</div></article>`)
}
function modal(header,html){
  clearCeremony()
  sheet.innerHTML=`<div class="jy-title"><h2>${header}</h2>${tool('close','关闭','X')}</div>${html}`
  if(!sheet.open)sheet.showModal()
  sheet.scrollTop=0
}
function preview(g){
  modal('非遗预告',`<article class="future-note">
    ${art(g)}<strong>${g.label}</strong><small>${g.category} · ${g.area}</small>
    <p class="jy-copy">${g.detail}</p>
    ${registryNote(g.id)}
    <a class="jy-source" href="https://www.ihchina.cn/project_details/${g.ref}.html" target="_blank" rel="noopener">中国非遗网 · 项目原文 ${icon('ExternalLink',16)}</a>
    <div class="coming">小游戏正在筹备，敬请期待</div>
    </article>`)
}
function directory(){
  modal('非遗目录',
    '<input class="jy-search" type="search" placeholder="搜索城市、区县或非遗" aria-label="搜索非遗"><div class="scope"><button aria-pressed="true">全部</button><button aria-pressed="false">可玩</button><button aria-pressed="false">预告</button><button aria-pressed="false">新作</button><small></small></div><div class="jy-items"></div>')
  const input=sheet.querySelector('input'),results=sheet.querySelector('.jy-items')
  let scope=0
  const tabs=sheet.querySelectorAll('.scope button')
  tabs.forEach((b,i)=>b.onclick=()=>{
    scope=i
    tabs.forEach((t,j)=>t.setAttribute('aria-pressed',i===j))
    filter()
  })
  function filter(){
    const list=[library,games,future,albums][scope].filter(g=>[g.label,g.place,g.city+"市",g.title,g.name,g.district,g.category].join(' ').includes(input.value.trim()))
    sheet.querySelector('.scope small').textContent=list.length+' 项'
    results.innerHTML=list.map(g=>`<button class="jy-row" data-ui="${g.future?'future':'play'}" data-id="${g.id}">
      <i class="row-art">${art(g)}</i><span><strong>${g.label}</strong><small>${g.place} · ${g.future?g.category:g.mini?'趣味小挑战':g.levels?'新作 · '+g.title:g.title}</small></span>${g.future?'预告':Object.keys(marks[g.id]?.levels||{}).length+'/5'}${icon('ChevronRight',16)}</button>`).join('')||'<p>暂无匹配项目</p>'
  }
  input.oninput=filter
  filter()
}
function photo(g,win=false,fresh=false,note=''){
  const l=win?level:marks[g.id].last||1
  const data=photos[g.id]||read('photo-'+g.id)
  const progress=Object.keys(marks[g.id].levels).length
  const run=win&&track(g,l,location.hash)
  const forward=run?`<a class="jy-tool" data-trip-next href="${run.next}">${run.index===3?'挑一局':'下一局'}${icon('ArrowRight',17)}</a>`:l<5?`<button class="jy-tool" data-ui="play" data-id="${g.id}" data-l="${l+1}">下一关${icon('ArrowRight',17)}</button>`:tool('home','返回首页','ArrowLeft','返回首页')
  modal(win?(fresh?'新章入册':'再度通关')+' · 第 '+l+' 关':g.title,`<article ${theme(g)}>
    <div class="proof-scroll">
      <div class="level-proof ${fresh?'press-seal':''}"><div class="stamp-bed">${seal(g,l)}</div>
        <div class="seal-caption"><strong>${g.label}</strong><small>${g.place} · ${progress} / 5 枚</small>
        <div class="seal-title">${stampNote(g.id,l).name} · ${progress===5?'五印集齐':'第'+l+'关'}</div>
        <div class="proof-marks">${[1,2,3,4,5].map(i=>'<i class="'+(marks[g.id].levels[i]?'won':'')+'"></i>').join('')}</div>
        <button data-ui="seal-replay" class="seal-replay">${icon('RotateCcw',15)}回放落印</button></div>
      </div>
      ${note?`<p class="proof-note"><b>答对了</b>${note}</p>`:''}
      <p class="jy-copy"></p>
      ${data?`<img class="jy-preview" src="${data}" alt="${g.title}作品">`:''}
      <button class="jy-tool postcard-link" data-ui="card" data-id="${g.id}" data-l="${l}">${icon('Image',18)}非遗纪念卡${icon('ChevronRight',16)}</button>
    </div>
    <footer class="jy-actions level-actions">
    ${data?`<a href="${data}" class="jy-tool" download="晋艺游-${g.title}.jpg" aria-label="保存作品" title="保存作品">${icon('Download',18)}<span>保存作品</span></a>`:''}
    ${tool('album','集章本','BookOpen','集章本')}
    ${win?forward:`<button class="jy-tool" data-ui="play" data-id="${g.id}" data-l="${l}">${icon('Play')}再玩一次</button>`}</footer></article>`)
  if(run){
    const a=sheet.querySelector('[data-trip-next]')
    a.onclick=()=>sheet.close()
    const caption=sheet.querySelector('.seal-caption small')
    caption.textContent=run.name+' · '+run.index+' / 3 局'+(run.index===3?' · 终局':'')
  }
  const copy=sheet.querySelector('.jy-copy')
  copy.textContent=marks[g.id].message
  copy.hidden=note===copy.textContent
  sheet.querySelector('[data-ui=seal-replay]').onclick=()=>celebrate(g,l,progress,true)
  if(fresh)celebrate(g,l,progress,false)
}
async function showCard(g,l,btn){
  btn.disabled=true
  const record=marks[g.id].levels[l]
  try{
    const src=await postcard(g,l,record,art)
    if(!sheet.open||!btn.isConnected)return
    modal('非遗纪念卡',`<img class="postcard" src="${src}" alt="${g.label}纪念卡">
      <div class="jy-actions">
        <button class="jy-tool" data-ui="album">${icon('BookOpen')}集章本</button>
        <a class="jy-tool" download="晋艺游-${g.label}-第${l}关.png" href="${src}">${icon('Download')}保存</a>
      </div>`)
  }catch(e){
    console.error(e)
    btn.textContent='重试生成纪念卡'
  }finally{btn.disabled=false}
}
function quiz(){
  const attempt=pending
  if(!attempt||attempt.ticket!==sequence)return
  const g=attempt.game
  if(attempt.done)return photo(g,true,false,attempt.note)
  modal('关末一问',`<article ${theme(g)}><div class="quiz-scroll">${headline(g,level,art,g.label)}<div class="jy-check"></div></div></article>`)
  knowledgeCheck(g,sheet,level,tone,note=>{
    if(attempt!==pending||attempt.done||attempt.ticket!==sequence)return
    attempt.done=true
    attempt.note=note
    const levels=marks[g.id]?.levels||{}
    const fresh=!levels[level],record={message:attempt.message,date:Date.now()}
    if(fresh)levels[level]=record
    marks[g.id]={...record,last:level,levels}
    if(!write('marks',marks))marks[g.id].message+=' · 本次印章未能写入设备'
    if(attempt.image){
      const c=attempt.image
      photos[g.id]=c.toDataURL('image/jpeg',.87)
      if(!write('photo-'+g.id,photos[g.id])){
        const small=document.createElement('canvas')
        small.width=c.width*.53;small.height=c.height*.53
        small.getContext('2d').drawImage(c,0,0,small.width,small.height)
        if(!write('photo-'+g.id,small.toDataURL('image/jpeg',.65)))marks[g.id].message+=' · 作品请手动保存'
      }
      attempt.image=null
    }else if(photos[g.id]||read('photo-'+g.id)){
      delete photos[g.id]
      write('photo-'+g.id,null)
    }
    attempt.button.innerHTML=icon('Award',18)+'查看成果'
    photo(g,true,fresh,note)
    if(!fresh)tone(659,.24,.04)
  })
}
function complete(g,message,canvas){
  if(g!==current||pending)return
  lesson?.skip()
  const button=document.createElement('button')
  button.dataset.ui='resume'
  button.className='jy-tool resume-check'
  button.innerHTML=icon('CircleHelp',18)+'继续答题'
  $('.jy-nav h1').after(button)
  pending={game:g,ticket:sequence,button,message:String(message||g.title)}
  // Copy the submitted frame while the renderer still has a drawing buffer.
  if(canvas?.width&&canvas.height)try{
    const c=document.createElement('canvas'),s=Math.min(1,1400/Math.max(canvas.width,canvas.height))
    c.width=canvas.width*s;c.height=canvas.height*s
    const ctx=c.getContext('2d')
    ctx.fillStyle='#f6edd5';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(canvas,0,0,c.width,c.height)
    pending.image=c
  }catch{}
  quiz()
}
function howTo(g){
  const higher=g.levels?.[level-1]||(level===3&&soloLessons[g.id])||extra[g.id]?.[level-4]
  const how={
    silk:'先选瓣形，移动“转瓣”到白边重合。'+(level===5?'按提示配色，再把丝向调到小样角度。':'')+'每片按“叠放”固定。九瓣齐了，点右上方的层叠图标和太阳图标，观察层间投影。',
    paper:'对照右上角小样。亮线用“刻中线”，暗线用“刻两侧”。从靠近花心的一头沿虚线往外划，两侧要各走一刀。'+(level===5?'选好颜色，点在刻好的花瓣上。':'')+'刻错可换刀路重刻。',
    drum:'先听示范，第一击开始计时。选「换句」可随机打乱音色顺序。'+(level===5?'每格半拍，数字标出每一响。遇到休，继续默数。':'长、短、均表示到下一响的间隔。换着敲鼓面、鼓边、鼓帮、鼓环，也可划过鼓面。'),
    bun:'选一片面瓣，沿半径拖到样稿的长度。'+(level===5?'对照左右两朵花，找出镜像的位置。动手前可选「换花样」，挑战自己看样配对。':'')+'整好花形再按样点色，最后上笼。'
  }
  const live=$('#stage .fs-help strong, #stage .fc-caption b, #stage .fl-foot b, #stage .sc2 aside b, #stage .dg-clue, #stage .ad-msg, #stage [role=status]')?.textContent
  const noodleHint=level===4?'从面团白点起，顺着亮线向右滑到金圈，松手飞面。划太短、偏离太多都可以重来。':'从白点起刀，拖到金圈再松开。横向距离控制长度，落点高低模拟厚薄。看锅沿的预判标记，调整刀路，争取连续接住。面叶飞起后按住锅往左右拖，让它落在锅里。'
  const hint=(g.id==='print'&&printGuide[level-1])||higher?.help||(g.id==='noodles'&&level>=4&&noodleHint)||(level===4&&shapingHelp[g.id])||how[g.id]||(live===higher?.goal?$('#stage .fs-help output')?.textContent:live)
  modal('玩法',`<article ${theme(g)}><div class="help-scroll">${headline(g,level,art,higher?.title||g.label)}
    <section class="folio-body"><h3>${higher?.goal||steps(g)[level-1]}</h3>
    <p class="now-help"></p>
    <h4>${icon('BookOpen',17)}看点</h4><p>${g.why||g.note}</p></section></div>
    <footer class="jy-actions">${tool('close','回到游戏','Play','回到游戏')}</footer></article>`)
  sheet.querySelector('.now-help').textContent=hint||'完成本关后，答对关末一问即可收下印章。'
}
async function render(){
  const ticket=++sequence
  pending=null
  sheet.close()
  cleanup?.()
  cleanup=null
  lesson=null
  const [id,n]=location.hash.slice(1).split('/')
  level=/^[2-5]$/.test(n)?Number(n):1
  current=games.find(g=>g.id===id)
  if(!current)return home()
  const g=current
  if(track(g,level,location.hash))back='picks'
  const help=tool('lesson','玩法','CircleHelp','玩法')+tool('story','非遗手记','BookOpen','<span>非遗手记</span>')
  app.innerHTML=`<nav class="jy-nav"><div>${tool('home','返回','ArrowLeft')}${tool('levels','选关','Layers','第'+level+'关')}</div><h1 class="${g.title.length>=6?'long-title':''}">${g.title}</h1><div>${help}${volume()}${tool('reset','重来','RotateCcw')}</div></nav><section id="stage"><div class="jy-load">${g.place} · ${g.label}</div></section>`
  const root=$('#stage')
  const controller=new AbortController()
  try{
    function soundAction(hz=440,sec=.2,vol=.08,type='sine'){
      if(muted||!window.AudioContext||controller.signal.aborted)return
      if(!gameplaySound(audio(),g.id,hz,sec,vol,type))tone(hz,sec,vol,type)
    }
    const api={motion:config=>motionControl(config,controller.signal,icon),tone:soundAction,audio,level,art,muted:()=>muted,icon,signal:controller.signal,win:(...args)=>{if(ticket===sequence)complete(g,...args)}}
    let dispose
    if(level===3&&soloLessons[g.id]){
      root.replaceChildren()
      dispose=solo(root,g,api)
    }else if(g.id==='print'&&level>=3){
      dispose=woodprint(root,g,api)
    }else if(villageLessons[g.id]?.[level]||kilnLessons[g.id]?.[level]){
      root.replaceChildren()
      dispose=(villageLessons[g.id]?.[level]?village:kilnFinals)(root,g,api)
    }else if(stageLessons[g.id]?.[level-4]||craftLessons[g.id]?.[level]){
      root.replaceChildren()
      dispose=(craftLessons[g.id]?.[level]?craftMasters:stageMasters)(root,g,api)
    }else if(g.levels){
      root.replaceChildren()
      dispose=premieres[g.id](root,g,api)
    }else if(g.id==='noodles'&&level>=4){
      root.replaceChildren()
      dispose=cutNoodles(root,g,api)
    }else if(level===4&&shapingHelp[g.id]){
      root.replaceChildren()
      dispose=shaping(root,g,api)
    }else if(level>=4&&!['drum','silk','tower'].includes(g.id)){
      root.replaceChildren()
      dispose=studio[g.id](root,g,api)
    }else if(g.mini){
      dispose=discoveryGame(root,g,api)
    }else{
      const {default:mount}=await loaders[`./games/${g.id}.js`]()
      if(ticket!==sequence)return
      root.replaceChildren()
      if(level<=3)lesson=instructor(g,{root,level,signal:controller.signal,read,write,modal,art,icon,goal:steps(g)[level-1],muted:()=>muted})
      const learn=factBar(root,g,icon)
      dispose=mount(root,{...api,learn,guide:lesson?.guide})
    }
    cleanup=()=>{controller.abort();if(typeof dispose==='function')dispose()}
  }catch(e){
    controller.abort()
    console.error(e)
    root.innerHTML=`<div class="jy-load">场景载入失败 ${tool('reset','重新载入','RefreshCw')}</div>`
  }
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-ui]')
  if(!btn)return
  const key=btn.dataset.ui,g=library.find(x=>x.id===btn.dataset.id)
  if(key==='sound'){
    if(!muted)lesson?.stop()
    muted=!muted;write('muted',muted);btn.outerHTML=volume();tone(523)
  }else if(key==='directory')directory()
  else if(key==='album')album()
  else if(key==='future')preview(g)
  else if(key==='levels')levels(current)
  else if(key==='lesson')lesson&&level<=3?lesson.help():howTo(current)
  else if(key==='resume')quiz()
  else if(key==='teach'){sheet.close();lesson?.show()}
  else if(key==='restart-lesson'){write('guide2-'+current.id+(level>1?'-'+level:''),false);render()}
  else if(key==='story')story(current,modal,icon,sheet,level)
  else if(key==='photo')photo(g)
  else if(key==='card')showCard(g,Number(btn.dataset.l),btn)
  else if(key==='play')play(g,Number(btn.dataset.l)||next(g))
  else if(key==='close')sheet.close()
  else if(key==='home'){sheet.close();location.hash=back}
  else if(key==='random'){
    const pool=count()===games.length?games:games.filter(x=>!marks[x.id])
    play(pool[Math.floor(Math.random()*pool.length)])
  }
  else if(key==='reset')modal('重新开始这一局？',`<div class="jy-actions">${tool('close','取消','X','取消')}${tool('restart','重新开始','RotateCcw','重新开始')}</div>`)
  else if(key==='restart')render()
})
document.addEventListener('pointerdown',e=>{
  if(e.target.closest('.city-stop,.art-entry,.jy-row,[data-ui=random]'))tone(392,.32)
})
window.addEventListener('hashchange',render)
render()
