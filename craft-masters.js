// Original teaching designs. The handling of the material is deliberately simplified.
const lesson=(title,goal,help,fact)=>({title,goal,help,fact})
export const craftLessons={
  lacquer:{
    4:lesson('掌底生光','顺一个方向推亮漆盒','把指腹当作掌心，从白点推到右边的金圈。抬手回到白点，沿同一方向再推。游戏用几道亮带表示漆面逐渐变亮。','推光是平遥推光漆器面漆的最后一道工序，掌心朝同一方向反复推磨。'),
    5:lesson('金线团花','在漆盒上描出六瓣团花','从亮点起笔，顺虚线绕花瓣一圈，回到花心。中途松手可以从亮点续描。','名录记载先描金彩绘，再逐次推光。这一关单练描金。')},
  tiger:{
    4:lesson('虎额穿针','在鞋头绣出王字纹','把小白点当作出针处，拉线穿入金圈。先绣三横，再接中间的一竖。针位是这幅练习稿的设计。','代县雁绣有平绣和立体绣。高凤兰展示的虎头鞋用的是立体绣。'),
    5:lesson('双虎照镜','照着左鞋配出一对虎头','观察左鞋耳朵、眉毛、眼睛和鼻子的形状，左右反过来。拖动下方绣片到右鞋的对应部位。','一双虎头鞋能用立体绣，绣花荷包也能用立体绣。')},
  luchou:{
    4:lesson('理顺经丝','让经架上的捻丝平行排齐','从下方的一枚线轴拖到另一枚上，两轴换位。按上端的花记排好下端，消除所有交叉。','高平潞绸常用捻过的蚕丝作经线。整经把经线按序排好。'),
    5:lesson('提经引纬','提起经线，来回投梭织出菱纹','看上方小样，点按对应经线，让小样的实心格露出金色经丝。再将木梭沿箭头拖过织口。织样为游戏简图。','高平潞绸常以捻丝作经，用不同捻向的合股丝作纬。')},
  blackglaze:{5:lesson('黑釉剔花','趁坯胎未干，刻出枝叶纹','先看线条粗细，选宽刀或细刀。从白点沿虚线推至圈内。偏出可收刀，从亮点继续。刀宽是游戏提示。','平定黑釉刻花陶瓷施釉后，在坯胎还没干透时刻花，黑白相衬。')},
  dough:{
    4:lesson('捏一朵面花','配好两色面，捏出长短两层花瓣','按每瓣尖头的样色选面团。从中心向尖头拉伸，达到金圈时松开。最后按住花心压出花纹。','定襄面塑也叫定襄面花。面花既能食用，也能作节礼送人。'),
    5:lesson('巧手捏兔','揉圆兔脸，拉耳，压槽，点眼','选展耳、立耳或侧耳。绕面团画一圈，揉圆后沿样稿拉耳，松手位置决定长短。再顺耳朵内侧向下划出耳槽。最后把下方小面粒送到眼窝里。','定襄面塑有生肖、戏曲人物等题材。这里试捏一只生肖兔。')},
  liuli:{
    4:lesson('莲瓣挂彩','给素烧后的瓦当配釉','先看每瓣外沿的色点，选对应的釉。沿一瓣从根到尖或从尖到根抹开，最后给花心挂彩。颜色是烧成效果示意。','介休建筑琉璃先晾干泥坯、素烧，再施釉，最后入窑彩烧。'),
    5:lesson('彩脊合龙','把彩烧后的琉璃脊饰接成一线','观察每段的接缝和曲线。从下方把合适的一块拖上屋脊，点按花纹倒置的构件可转正。','施釉后还要入窑彩烧。练习用烧好后的琉璃构件拼接屋脊。')},
  embroidery:{
    4:lesson('布头开花','从三块余布上裁出花样，再层层堆贴','先按虚线横过下方三块布头，剪出花瓣、叶片和花心。对照绣面轮廓，先贴叶和瓣，最后用花心压住根部。','高平布贴绣可以利用裁衣余下的彩布头。先剪形，再堆贴，下一关来沿边锁缝。'),
    5:lesson('针脚绕花','沿布贴绣的花边锁一圈针','将内侧白点拖到外圈，越过布边把针脚收紧。顺着花边走，一圈接回起针处。针位是游戏简图。','高平布贴绣把彩布剪成形，堆贴到底布上，再沿边锁缝。')},
  lantern:{
    4:lesson('灯面合花','转动花样，接好三层灯花','观察灯心周围的虚线样稿，按住亮点绕灯心转动，直到这一层花样与轮廓相合。三层纸样是游戏练习。','早年横渠花灯以竹篾为骨、宣纸为面。试着让花样在纸面上连起来。'),
    5:lesson('绷绸点灯','依灯样调好钢架，绷上绸布','先把横排的白点向两侧拉到样稿上的金圈，再将每幅绸布从上沿拉到底沿。最后点灯看透出的花样。','横渠早年的花灯用竹篾、宣纸，今天也有钢架配绸布的灯组。')}
}

const arr=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const pt=(x,y)=>({x,y})
const xy=({x,y})=>x+' '+y
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const polar=(angle,r,x=300,y=250)=>pt(x+r*Math.sin(angle*Math.PI/180),y-r*Math.cos(angle*Math.PI/180))
const closest=(list,p,r=42)=>list.reduce((best,q,i)=>q&&dist(q,p)<(best<0?r:dist(list[best],p))?i:best,-1)
const group=(transform,html,extra='')=>`<g transform="${transform}" ${extra}>${html}</g>`
const at=(p,html,extra='')=>group('translate('+xy(p)+')',html,extra)
const spin=(deg,html,x=300,y=250)=>group(`rotate(${deg} ${x} ${y})`,html)
const path=(d,fill='none',stroke='none',w=1,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${extra}/>`
function line(a,b,color,w=2,extra=''){
  // Object-bounding-box gradients vanish on strokes with a zero-width or zero-height box.
  if(color.startsWith('url(')&&(a.x===b.x||a.y===b.y)){
    const x=Math.min(a.x,b.x)-w/2,y=Math.min(a.y,b.y)-w/2
    return `<rect x="${x}" y="${y}" width="${Math.abs(a.x-b.x)+w}" height="${Math.abs(a.y-b.y)+w}" rx="${w/2}" fill="${color}" ${extra}/>`
  }
  return path(`M${xy(a)}L${xy(b)}`,'none',color,w,extra)
}
const oval=(x,y,rx,ry,fill,stroke='none',w=1,extra='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${extra}/>`
const dot=(p,r,...args)=>oval(p.x,p.y,r,r,...args)
const text=(x,y,str,size=22,c='#193f41')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" font-weight="600" text-anchor="middle">${str}</text>`
const hint=(p,start=true,r=16)=>dot(p,r+4,'#ffe47530','#41291690',3)+dot(p,r,start?'#fffbe8':'#6a471733',start?'#187e78':'#ffe37c',5,start?'class="cm-pulse"':'')+(start?dot(p,r*.39,'#166b67'):'')
const dash='stroke-dasharray="7 8"'
const gold='url(#cm-gold)',teal='url(#cm-teal)',silk='url(#cm-silk)',ink='#192334',ivory='#fff4d3',wood='url(#cm-wood)',weave='url(#cm-weave)'
const base=pt(300,250)
function gradient(id,colors,radial=false){
  const type=radial?'radialGradient':'linearGradient'
  return `<${type} id="cm-${id}" ${radial?'cx="36%" cy="25%" r="81%"':'x2="25%" y2="100%"'}>${arr(colors.length,i=>`<stop offset="${i/(colors.length-1)}" stop-color="${colors[i]}"/>`)}</${type}>`
}
const materials=gradient('gold',['#ffefa9','#ebb65f','#fff1ac','#cb7d2e','#fbd973'])+
  gradient('teal',['#c2f1cf','#53bfb0','#147e78','#064543'],true)+
  gradient('silk',['#ffc081','#dc4e41','#a92736','#641532'],true)+
  gradient('wood',['#5c3327','#c4884e','#90552d','#4f281d'])+
  gradient('dark',['#67606a','#1a2833','#16151e','#35272e','#0a1219'],true)+
  gradient('cream',['#fffef8','#f9e0b6','#df9147'],true)+
  gradient('jade',['#b0e5f0','#539ed3','#344e90','#162c53'],true)+
  gradient('glow',['#ffd669','#ffdd8eaa','#ffe15c00'],true)+
  `<pattern id="cm-weave" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 1H5M1 0V5" stroke="#fff6cc" opacity=".28"/><path d="M0 3H5" stroke="#311223" opacity=".19"/></pattern>`
const wreath=(n,r,bud,origin=base)=>arr(n,i=>at(polar(i*360/n,r,origin.x,origin.y),spin(i*360/n,bud,0,0)))
const bud=path('M0 8 Q-13 0 0 -10 Q13 0 0 8Z',gold)

import {textileStage} from './folk-models.js'
import {doughModel} from './dough-model.js'
export function craftMasters(root,game,api){
  const {id}=game,{level}=api
  const data=craftLessons[id][level]
  root.innerHTML=`<section class="cm-stage" data-art="${id}" data-lesson="${level}">
    <header><small>${game.city} · ${game.label}</small><h2>${data.title}</h2><output></output></header>
    <svg class="cm-world" role="img" aria-label="${data.goal}" viewBox="0 0 600 500" stroke-linecap="round" stroke-linejoin="round">
      <defs>${materials}</defs><g class="cm-body"></g><g class="cm-live"></g>
    </svg>
    <aside><div class="cm-tools"></div><div class="cm-note" role="status"></div><p>${data.fact}</p></aside>
  </section>`
  const find=q=>root.querySelector(q),scene=find('.cm-stage'),svg=find('.cm-world'),tools=find('.cm-tools')
  const body=find('.cm-body'),overlay=find('.cm-live'),tip=find('.cm-note'),meter=find('output')
  const ctrl=new AbortController()
  const relief=textileStage(svg,body,id,level,ctrl.signal)
  const render=(html,state)=>{body.innerHTML=html;relief?.(state)}
  const live=html=>overlay.innerHTML=html
  let done=false,timer,drag
  const sound=(pitch=520,duration=.15)=>api.tone(pitch,duration,.065)
  const note=(value,bad=false)=>{
    if(done)return
    tip.textContent=value
    tip.classList.toggle('cm-retry',bad)
    if(bad)sound(188,.12)
  }
  const progress=(n,total)=>{
    meter.textContent=n+' / '+total
    if(n>0)sound(395+n*34)
    if(n<total||done)return
    note(data.title+' · 完成')
    done=true
    scene.classList.add('cm-finished')
    tools.querySelectorAll('button').forEach(b=>b.disabled=true)
    timer=setTimeout(()=>{if(!ctrl.signal.aborted)api.win(data.goal+'，挑战完成。')},1050)
  }
  function choices(items,selected,fn){
    tools.innerHTML=items.map(([label,col],i)=>`<button type="button" aria-pressed="${i===selected}" data-tool="${i}">${col?`<i style="background:${col}"></i>`:''}${label}</button>`).join('')
    tools.onclick=e=>{
      const b=e.target.closest('button')
      if(done||drag||!b)return
      for(const other of tools.children)other.setAttribute('aria-pressed',other===b)
      sound(330,.1)
      fn(+b.dataset.tool)
    }
  }
  const build={lacquer:level===4?buff:drawFlower,blackglaze:cutGlaze,tiger:level===4?brow:pairShoes,
    luchou:level===4?warp:weft,dough:level===4?knead:rabbit,liuli:level===4?colorTile:joinRidge,
    embroidery:level===4?patch:edge,lantern:level===4?paperLamp:light}
  const gesture=build[id]({svg,note,render,live,choices,progress,sound,signal:ctrl.signal,motion:api.motion})
  // Use the viewBox transform including the blank margins on tall phones.
  const local=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
  const listen=(type,fn)=>svg.addEventListener(type,e=>{if(!done)fn(e)},{signal:ctrl.signal})
  listen('pointerdown',e=>{
    if(drag||e.button!==0)return
    const p=local(e)
    if(gesture.start(p)===false)return
    drag={id:e.pointerId,last:p}
    svg.setPointerCapture(e.pointerId)
  })
  // On a quick swipe the device may report only the two ends of a brush stroke.
  function move(p){
    if(!gesture.move)return
    const a=drag.last
    if(gesture.brush){
      const steps=Math.ceil(dist(p,a)/14)
      for(let i=1;i<steps;i++)gesture.move(pt(a.x+(p.x-a.x)*i/steps,a.y+(p.y-a.y)*i/steps))
    }
    gesture.move(p)
    drag.last=p
  }
  listen('pointermove',e=>{if(drag?.id===e.pointerId)move(local(e))})
  listen('pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    const p=local(e)
    if(gesture.brush)move(p)
    drag=null
    live('')
    gesture.end?.(p)
  })
  const cancel=e=>{
    if(e.pointerId!==drag?.id)return
    drag=null
    live('')
    gesture.cancel?.()
  }
  listen('pointercancel',cancel)
  listen('lostpointercapture',cancel)
  const dispose=()=>{ctrl.abort();clearTimeout(timer);tools.onclick=null;gesture.dispose?.()}
  api.signal.addEventListener('abort',dispose,{once:true})
  return dispose
}

// Advance along the stroke in order. A lifted stylus leaves the completed section intact.
function trace({svg,render,live,note,progress,sound,choices},surface,strokes,knife=false){
  let n=0,pos=0,tool=0,points,guide,trail
  const required=()=>strokes[n][1]>10?1:0
  const tell=()=>note(knife?`用${required()?'宽':'细'}刀，从白点沿虚线刻到金圈。`:'从白点起，先沿亮线绕过瓣尖，再回到花心。')
  if(knife)choices([['细刀'],['宽刀']],tool,i=>{tool=i;tell()})
  function paint(){
    render(surface+strokes.map(([d,w],i)=>i<n?
      path(d,'none','#5e3518',w+3)+path(d,'none',knife?'#fff0cc':gold,w)+
      (!knife?spin(i*60,path('M300 211 Q246 143 300 111 Q354 143 300 211Z','#b75931c0','#fec768',3)+path('M300 207Q310 157 300 132 Q290 157 300 207Z',gold)):''):
      path(d,'none',i===n?'#fff9da':'#ffdfa95a',w,i===n?dash+' class="cm-trace"':dash)).join('')+
      '<path class="cm-trail" fill="none" stroke="'+(knife?'#fff0cc':'#ffcc55')+'" stroke-width="'+(strokes[n]?.[1]||0)+'"/>')
    progress(n,strokes.length)
    if(n===strokes.length)return
    guide=svg.querySelector('.cm-trace')
    trail=svg.querySelector('.cm-trail')
    const length=guide.getTotalLength()
    points=Array.from({length:Math.ceil(length/7)+1},(_,i)=>guide.getPointAtLength(Math.min(i*7,length)))
    pos=0
    cue();tell()
  }
  function cue(){
    const lead=path('M'+points.slice(pos,pos+9).map(xy).join('L'),'none','#ffc044',7)
    live((knife?hint(points.at(-1),false):'')+lead+hint(points[pos]))
  }
  function move(p){
    const prev=pos
    while(pos<points.length-1&&dist(points[pos+1],p)<(knife?22:25))pos++
    if(pos!==prev){
      trail.setAttribute('d','M'+points.slice(0,pos+1).map(xy).join('L'))
      if(Math.floor(pos/8)!==Math.floor(prev/8))sound(360+pos*3,knife?.068:.1)
      cue()
    }
  }
  paint()
  return {
    start(p){
      if(knife&&tool!==required()){note(required()?'这道叶片较宽，切换宽刀。':'细枝要用细刀，换一把试试。',true);return false}
      if(dist(p,points[pos])>48){note('从白点起手，沿着亮起的虚线走。',true);return false}
      tell()
    },
    brush:true,move,cancel:cue,
    end(p){
      move(p)
      if(pos===points.length-1){n++;live('');paint()}
      else{cue();note(knife?'刀痕留住了，沿白点接着刻。':'金线保留了，从白点继续描。',true)}
    }
  }
}
function drawFlower(ctx){
  const lid=dot(pt(300,261),230,'#451123','#401d14',4)+dot(base,229,silk,gold,4)+dot(base,217,'url(#cm-dark)','#29131b',5)+
    dot(base,211,'none','#e7b565',2)+dot(base,194,'none','#d5954b',2)+
    wreath(48,202,bud)+wreath(6,0,spin(30,path('M0 -168Q39 -114 0 -74 Q-39 -114 0 -168Z',teal,gold,2)+path('M0 -158V-61M-8 -118L0 -89L8 -118','none','#ffe59c',3),0,0))+
    dot(base,28,silk,gold,4)+wreath(12,18,bud)+dot(base,11,gold)
  const petals=Array.from({length:6},(_,i)=>{
    const p=(x,y)=>xy(polar(i*60+Math.atan2(x,y)*180/Math.PI,Math.hypot(x,y)))
    return [`M${p(-7,30)} C${p(-26,70)} ${p(-95,139)} ${p(0,178)} C${p(95,139)} ${p(26,70)} ${p(7,30)}`,6]
  })
  return trace(ctx,lid,petals)
}
function cutGlaze(ctx){
  const pot=oval(300,454,145,22,'#3926174d')+
    path('M191 46 Q232 108 161 143 C28 224 107 401 196 451 Q300 480 404 451 C493 401 572 224 439 143 Q368 108 409 46 Z','url(#cm-dark)',ink,6)+
    oval(300,46,116,28,wood,ink,6)+oval(300,44,101,19,ink,'#c6af91',3)+
    path('M172 149Q300 188 428 149 M177 419Q300 447 423 419','none','#ebd1ac',4)+
    path('M187 136Q300 167 413 136 M186 431Q300 461 414 431','none','#ebd1ac',3,dash)+
    path('M149 197Q112 235 143 320','none','#fff4cb2a',15)+
    path('M433 390Q474 307 457 228','none','#ffe8b629',6)
  return trace(ctx,pot,[['M165 354Q263 274 412 229',6],['M220 313Q173 286 193 219',20],
    ['M260 292Q330 361 411 316',20],['M293 273Q265 233 319 196',20],['M311 347Q341 361 359 394',6],['M351 250Q378 178 426 189',6]],true)
}

const shoeParts=[
  path('M-45 49Q-91 -58 -29 -52Q41 -40 47 16Z',teal,ink,7)+path('M-26 15Q-59 -34 -19 -26L18 3Z',silk,gold,5),
  path('M-56 -18Q-69 -50 -24 -25L55 9Q67 36 12 25Z',ink,gold,4)+path('M-42 -18L14 13','none',ivory,3,dash),
  oval(0,0,56,53,ivory,ink,10)+oval(7,-1,38,40,teal,gold,5)+oval(13,-2,26,30,ink)+oval(22,-17,10,10,'white'),
  path('M-38 -12Q0 -32 38 -12Q36 8 0 27Q-36 8 -38 -12Z',silk,ink,6)+oval(-8,-8,13,5,ivory)
]
const accents=[[147,92],[177,230],[196,297],[300,365],[453,92],[423,230],[404,297]]
const piece=i=>group('scale('+(i<4?1:-1)+' 1)',shoeParts[i%4])
function tigerHead(show){
  const head=path('M83 267Q62 77 300 38Q538 77 517 267 C551 423 466 468 300 463 C134 468 49 423 83 267Z',gold,'#722031',14)
  return path('M74 293C30 489 231 479 300 477C369 479 570 489 526 293Z',teal,ink,8)+head+
    head.replace(gold,weave)+
    path('M97 241 C92 17 508 17 503 241 M112 404Q300 490 488 404','none',ivory,4,dash)+
    arr(2,i=>group(i?'translate(600 0) scale(-1 1)':'',oval(245,380,69,45,'url(#cm-cream)','#772634',4)+path('M245 360L134 339 M238 377L108 376 M245 390L150 415','none',ink,6)+
      path('M256 407Q280 423 300 387V365','none',ink,6)))+
    arr(7,i=>at(pt(...accents[i]),show(i)?piece(i):dot(pt(0,0),43,'#74342052','#fff1b6',4,dash)))
}
const wang=path('M221 100H379M244 151H356M214 205H386M300 100V205','none',ink,16)
function pairShoes({render,note,live,progress}){
  const placed=new Set(),set=[6,0,3,5,2,4,1],tray=set.map((_,i)=>pt(56+81*i,423))
  const shoe=show=>path('M77 323Q83 39 202 19Q300 -3 398 19Q517 39 523 323L508 431Q492 532 300 539Q108 532 92 431Z',silk,ink,9)+
    oval(300,88,151,71,ink,gold,12)+oval(300,89,128,52,'none',ivory,4,dash)+
    path('M73 345Q89 519 300 520Q511 519 527 345L516 425Q488 566 300 565Q112 566 84 425Z',ivory,ink,7)+
    path('M87 408Q128 542 300 543Q472 542 513 408','none','#874b32',6,dash)+
    group('translate(0 90) scale(1 .79)',tigerHead(show)+wang)
  const targets=accents.map(([x,y])=>pt(313+x*.48,52+(90+y*.79)*.48))
  let chosen
  function paint(){
    render(group('translate(0 52) scale(.48)',shoe(()=>true))+group('translate(313 52) scale(.48)',shoe(i=>placed.has(i)))+
      text(144,45,'绣样',25)+text(457,45,'配对',25)+line(pt(45,340),pt(555,340),'#94663c',1)+
      arr(7,i=>placed.has(set[i])?'':at(tray[i],dot(pt(0,0),37,'#fff9eb','#c9a981',2)+group('scale(.52)',piece(set[i])))))
    note('从下排拖绣片到右鞋，对照耳、眉和眼睛的朝向。')
    progress(placed.size,7)
  }
  paint()
  return {
    start(p){
      const i=closest(tray,p,48)
      if(i<0||placed.has(set[i])){note('先从下排拿起绣片，再拖到右鞋的虚线圈。',true);return false}
      chosen=set[i]
    },
    move(p){live(at(p,group('scale(.53)',piece(chosen))))},
    end(p){
      const target=closest(targets,p)
      if(target!==chosen){
        note(target>=0&&target%4===chosen%4?'这一片朝反了，试试另一侧。':'比一比左鞋的绣样，把绣片放到右鞋相同的位置。',true)
        return
      }
      placed.add(chosen);paint()
    }
  }
}
function sew(ctx,surface,stitches,thread,width,guide,lock=false){
  let n=0
  const tones=lock?[['米金',thread],['碧青','#72ebd9'],['桃红','#f890b8']]:[['墨线',thread],['靛青','#152a79'],['绛紫','#711547']]
  const colors=[]
  ctx.choices(tones,0,i=>{thread=tones[i][1];ctx.note(tones[i][0]+' · '+guide)})
  const flip=document.createElement('button')
  flip.type='button'
  flip.textContent=lock?'逆绕':'先竖'
  ctx.svg.closest('.cm-stage').querySelector('.cm-tools').append(flip)
  flip.onclick=e=>{
    e.stopPropagation()
    if(n)return
    if(lock)stitches.splice(1,stitches.length-1,...stitches.slice(1).reverse())
    else if(flip.textContent==='先竖')stitches.unshift(...stitches.splice(-2))
    else stitches.push(...stitches.splice(0,2))
    flip.textContent=lock?(flip.textContent==='逆绕'?'顺绕':'逆绕'):(flip.textContent==='先竖'?'先横':'先竖')
    paint()
  }
  function paint(){
    const completed=arr(n,i=>{
      const [a,b]=stitches[i]
      const loop=lock&&i?line(b,stitches[i-1][1],colors[i],width*.82):''
      const close=lock&&i===stitches.length-1?line(b,stitches[0][1],colors[i],width*.82):''
      return loop+close+line(a,b,'#501a2155',width+5)+line(a,b,colors[i],width)+line(pt(a.x,a.y-3),pt(b.x,b.y-3),'#ffffff65',1.8,dash)
    })
    ctx.render(surface+arr(stitches.length,i=>line(...stitches[i],'#fff9edb0',5,dash))+completed)
    ctx.note(guide)
    ctx.progress(n,stitches.length)
    if(n<stitches.length)cue()
  }
  function cue(){
    const [a,b]=stitches[n]
    ctx.live(hint(a)+hint(b,false))
  }
  paint()
  return {
    start(p){if(dist(p,stitches[n][0])>43){ctx.note('白点出针，拉到金圈收针。',true);return false}},
    move(p){
      const [a,b]=stitches[n]
      ctx.live(hint(b,false)+line(a,p,thread,width)+line(p,pt(p.x+34,p.y-41),ink,6)+line(p,pt(p.x+34,p.y-41),'#eeffff',3))
    },
    cancel:cue,
    end(p){
      if(dist(p,stitches[n][1])>34){cue();ctx.note('线头松了，把针尖拉到金圈里再松开。',true);return}
      colors.push(thread);flip.disabled=true;n++;paint()
    }
  }
}

function patch({render,live,note,progress}){
  const c=pt(300,180),tray=[pt(118,430),pt(300,430),pt(482,430)]
  const shapes=['M0 55Q-92 4 0 -60Q92 4 0 55Z','M0 66Q-109 -40 0 -69Q109 -40 0 66Z','M-44 0A44 44 0 1 0 44 0A44 44 0 1 0 -44 0']
  const stock=[teal,silk,gold]
  const spots=Array.from({length:13},(_,i)=>i===12?c:polar(i*60+(i<6?30:0),i<6?103:82,c.x,c.y))
  const type=i=>Math.floor(i/6)
  const shape=(n,blank=false)=>path(shapes[n],blank?'none':stock[n],blank?ivory:'#69362b',3,blank?dash:'')+
    (blank?'':path(shapes[n],weave)+path('M0 25V-24M-18 -18L0 -3L18 -18','none',n===2?'#8e5923':'#ffeaa9',4))
  const hoop=dot(c,174,wood,'#552a19',4)+dot(c,161,'#37575e',gold,4)+dot(c,160,weave)
  const cut=new Set(),placed=new Set()
  let k
  function paint(){
    const pieces=arr(13,i=>at(spots[i],spin(i*60+(i<6?30:0),shape(type(i),!placed.has(i)),0,0)))
    const piecesLeft=i=>spots.some((_,j)=>type(j)===i&&!placed.has(j))
    render(hoop+pieces+arr(3,i=>!piecesLeft(i)?'':at(tray[i],cut.has(i)?group('scale(.78)',shape(i)):
      path('M-74 -52H76L69 51H-67Z',stock[i],'#804c35',3)+path('M-74 -52H76L69 51H-67Z',weave)+
      group('scale(.62)',shape(i,true))+line(pt(-68,0),pt(68,0),ivory,3,dash))),{pieces:placed})
    progress(placed.size+cut.size,16)
    note(cut.size<3?'沿下方虚线划过三块彩布，裁出花样。':placed.size===12?'最后贴上花心，盖住花瓣根部。':'拖动下方布片，先贴六片绿叶，再贴花瓣。')
  }
  function slice(p){
    const i=closest(tray,p,68)
    if(i>=0&&!cut.has(i)){cut.add(i);paint()}
  }
  paint()
  return {
    brush:true,
    start(p){
      k=closest(tray,p,77)
      if(k<0){note('从下方的彩布起手。',true);return false}
      if(cut.size<3){k=-1;slice(p)}
    },
    move(p){
      if(k<0){slice(p);return}
      const i=closest(spots,p,59)
      live(at(p,spin(i<0?0:i*60+(i<6?30:0),shape(k),0,0)))
    },
    end(p){
      if(k<0)return
      const i=closest(spots,p,60)
      if(k!==type(placed.size)){note(placed.size<6?'先铺底层的六片绿叶。':'先将花瓣贴在叶片上，再贴花心。',true);return}
      if(i<0||type(i)!==k||placed.has(i)){note('对照空着的虚线轮廓，拖到另一处。',true);return}
      placed.add(i);paint()
    }
  }
}

function rabbit({render,live,note,progress,choices,svg,signal}){
  const model=doughModel(svg,signal,5)
  const head=pt(300,302),cream='url(#cm-cream)'
  const bases=[pt(235,207),pt(365,207)],tips=[pt(158,51),pt(442,51)],eyes=[pt(232,302),pt(368,302)],seeds=[pt(252,459),pt(348,459)]
  const earDone=new Set(),grooves=new Set(),pupils=new Set()
  const mat=oval(300,380,164,38,'#85522645')
  const seed=oval(0,0,16,21,'url(#cm-dark)','#5d3316',3)+oval(5,-7,5,6,ivory)
  let k,prev,angle=0,rounded=false,style=0
  const show=(drag,amount=rounded?1:0)=>model?.({rounded,amount,earDone,grooves,pupils,bases,tips,eyes,seeds,drag})
  const arc=a=>polar(a,140,300,302)
  function ear(i,p,shadow=false){
    const a=bases[i],x=(a.x+p.x)/2,y=(a.y+p.y)/2
    const length=dist(a,p)/2
    return at(pt(x,y),spin(Math.atan2(p.x-a.x,a.y-p.y)*180/Math.PI,
      oval(0,0,46,length+15,shadow?'none':cream,'#985927',3,shadow?dash:'')+
      (grooves.has(i)?oval(0,0,22,length-12,'#ed9c85','#db7056',3):''),0,0))
  }
  function paint(){
    show()
    if(!rounded){
      render((model?'':mat+oval(300,306,142,91,cream,'#bf7733',3))+
        dot(head,140,'none','#985326',4,dash)+hint(arc(0))+path('M424 260L440 306L452 266','none','#7b4312',7))
      note('从白点开始，绕着面团顺时针揉一圈。')
      progress(0,7);return
    }
    const earPhase=earDone.size<2,groovePhase=!earPhase&&grooves.size<2
    render(model?arr(2,i=>earPhase?earDone.has(i)?'':ear(i,tips[i],true)+hint(bases[i])+hint(tips[i],false):
      groovePhase?grooves.has(i)?'':hint(tips[i])+hint(bases[i],false):pupils.has(i)?'':hint(eyes[i],false)):
      mat+arr(2,i=>ear(i,tips[i],!earDone.has(i)))+
      oval(300,300,147,114,cream,'#ad6832',3)+
      oval(300,344,20,14,silk)+path('M271 363Q288 377 300 351Q312 377 329 363','none','#673421',4)+
      arr(2,i=>oval(200+i*200,342,24,12,'#ed9c8590')+(earPhase?earDone.has(i)?'':hint(bases[i])+hint(tips[i],false):
        groovePhase?grooves.has(i)?'':hint(tips[i])+hint(bases[i],false):
        pupils.has(i)?at(eyes[i],seed):at(seeds[i],seed)+hint(eyes[i],false))))
    progress(1+earDone.size+grooves.size+pupils.size,7)
    note(earPhase?'拉到金圈附近，松手落点会保留耳朵的长短和朝向。':groovePhase?'沿耳朵从上往下划，压出耳槽。':'把下方两颗深色面粒送到眼窝里。')
  }
  choices([['展耳'],['立耳'],['侧耳']],0,i=>{
    const poses=[[158,51,442,51],[224,48,376,48],[101,118,416,58]]
    tips.forEach((end,k)=>{
      const dx=end.x-poses[style][2*k],dy=end.y-poses[style][2*k+1]
      tips[k]=pt(poses[i][2*k]+dx,Math.max(38,poses[i][2*k+1]+dy))
    })
    style=i
    paint()
  })
  const rad=p=>Math.atan2(p.y-head.y,p.x-head.x)
  function roll(p){
    const a=rad(p)
    const delta=Math.atan2(Math.sin(a-prev),Math.cos(a-prev))
    prev=a
    if(Math.abs(dist(p,head)-140)>56||Math.abs(delta)>1)return
    angle=Math.max(0,angle+delta)
    const n=Math.min(Math.round(angle*18/Math.PI),36)
    show(null,n/36)
    live((model?'':oval(300,302,142,91+n*.65,cream,'#bf7733',3))+arr(n,i=>dot(arc(i*10),6,'#237454')))
  }
  paint()
  return {
    start(p){
      if(!rounded){
        if(dist(p,arc(0))>52){note('从面团上方的白点开始揉。',true);return false}
        angle=0;prev=rad(p);return
      }
      const start=earDone.size<2?bases:grooves.size<2?tips:seeds
      k=closest(start,p,52)
      if(k<0||(earDone.size<2?earDone:grooves.size<2?grooves:pupils).has(k)){note('从白点或下方的面粒重新起手。',true);return false}
    },
    move(p){
      if(!rounded)roll(p)
      else if(earDone.size<2)model?show({kind:'ear',i:k,p}):live(ear(k,p))
      else if(grooves.size<2)live(line(tips[k],p,'#ec9a89',25))
      else model?show({kind:'eye',i:k,p}):live(at(p,seed))
    },
    cancel(){show()},
    end(p){
      show()
      if(!rounded){
        roll(p)
        if(angle<5.8){show();live('');note('这一圈还没揉好，顺箭头绕回白点。',true);return}
        live('');rounded=true;paint();return
      }
      const [ends,store]=earDone.size<2?[tips,earDone]:grooves.size<2?[bases,grooves]:[eyes,pupils]
      if(dist(ends[k],p)>45){note('还差一点，拉到同侧金圈再松开。',true);return}
      if(store===earDone)tips[k]=pt(Math.round(p.x),Math.max(38,Math.round(p.y)))
      if(store===pupils)eyes[k]=pt(Math.min(eyes[k].x+16,Math.max(eyes[k].x-16,p.x)),Math.min(316,Math.max(288,p.y)))
      store.add(k);paint()
    }
  }
}
function brow(ctx){
  const strokes=[[221,100,300,100],[300,100,379,100],[244,151,300,151],[300,151,356,151],[214,205,300,205],[300,205,386,205],[300,100,300,151],[300,151,300,205]]
  return sew(ctx,tigerHead(()=>true),strokes.map(([x,y,X,Y])=>[pt(x,y),pt(X,Y)]),ink,15,'从白点拉线到金圈，三横一竖绣出王字。')
}
function edge(ctx){
  const hoop=dot(base,233,wood,'#653d29',5)+dot(base,220,'#116965',gold,5)+dot(base,220,weave)+wreath(48,205,bud)
  const flower=wreath(6,0,path('M0 0Q-134 -151 0 -169Q134 -151 0 0Z',silk,'#8b2530',3)+path('M0 -42Q-52 -141 0 -144Q52 -141 0 -42Z',weave,'#f79a78',3)+path('M0 -45V-115M-23 -111L0 -75L23 -111','none',gold,5))
  const stitches=Array.from({length:18},(_,i)=>{
    const r=i%3?131:169
    return [polar(i*20,r-40),polar(i*20,r+5)]
  })
  return sew(ctx,hoop+flower+dot(base,59,gold,ivory,3)+wreath(12,38,bud)+dot(base,22,teal),stitches,'#ffe9a5',8,'从布片内侧白点向外拉到金圈，绕花一周。',true)
}

function warp({render,note,progress,live}){
  const order=[2,5,3,0,6,4,1],colors=['#ad2844','#193039','#c57a1e','#2e4a84','#934d82','#396638','#5d2e1c']
  const top=Array.from({length:7},(_,i)=>pt(66+78*i,67)),bottom=top.map(a=>pt(a.x,420))
  let selected
  const mark=(i,r=25)=>dot(pt(0,0),r,colors[i],ivory,2)+text(0,9,'梅兰竹菊桃杏莲'[i],25,ivory)
  const spool=(i)=>line(pt(-25,-30),pt(25,-30),wood,13)+line(pt(-25,30),pt(25,30),wood,13)+
    path('M-21 -24H21V24H-21Z',colors[i])+mark(i)
  function paint(){
    const n=order.filter((v,i)=>i===v).length
    const beam=line(pt(33,60),pt(567,60),wood,44)+line(pt(33,48),pt(567,48),'#f8dca1',2)
    render(beam+arr(7,i=>at(top[i],mark(i)))+
      arr(7,i=>{
        const j=order[i],a=pt(top[j].x,98),b=pt(bottom[i].x,390)
        const twist=arr(18,k=>{
          const t=(k+.5)/18,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t
          const theta=Math.atan2(b.y-a.y,b.x-a.x)-.84
          const u=4.9*Math.cos(theta),v=4.9*Math.sin(theta)
          return line(pt(x-u,y-v),pt(x+u,y+v),'#fff7bfa8',2)
        })
        return line(a,b,'#fff4ce',16)+line(a,b,colors[j],11)+twist
      })+arr(7,i=>at(bottom[i],(order[i]===i?dot(pt(0,0),38,'#7ccfaf6e','#127767',2):'')+spool(order[i]))))
    note('拖动下方两个线轴换位，让每根丝上下同字。')
    progress(n,7)
  }
  paint()
  return {
    start(p){selected=closest(bottom,p,55);if(selected<0){note('按住最下面的线轴，拖到另一枚上。',true);return false}},
    move(p){live(line(top[order[selected]],p,colors[order[selected]],6)+at(p,spool(order[selected])))},
    end(p){
      const i=closest(bottom,p,56)
      if(i<0||i===selected){note('拖到另一个线轴上松手，两轴换位。',true);return}
      const old=order[i]
      order[i]=order[selected];order[selected]=old
      paint()
    }
  }
}
function weft({render,live,note,progress,sound,choices,svg}){
  const patterns=[['00100','01010','10001','01010','00100'],['10001','01010','00100','01010','10001'],['10101','01010','10101','01010','10101']]
  let pattern=patterns[0]
  const x=i=>124+88*i
  const lift=[false,false,false,false,false],beam=y=>line(pt(85,y),pt(515,y),wood,32)
  const shuttle=path('M-53 0 Q-7 -51 53 0Q-7 51 -53 0Z',wood,'#693c18',3)+oval(0,0,27,12,teal,gold,3)+path('M-13 -6L-6 6M-3 -6L4 6M7 -6L14 6','none',ivory,3)
  let row=0
  const start=()=>pt(row%2?536:64,261)
  function paint(){
    const complete=row===5
    const sample=complete?'':arr(5,i=>dot(pt(x(i),46),21,pattern[row][i]==='1'?gold:ivory,'#704a2d',3))
    const warp=arr(5,i=>{
      const over=lift[i],a=pt(x(i),98),b=pt(x(i),450)
      return line(a,b,'#87511b',18)+line(a,b,gold,13)+line(a,b,'#fff7df',3,dash)+
        (complete?'':dot(pt(x(i),171),31,over?gold:ivory,'#87511b',3)+text(x(i),180,over?'提':'落',26))
    })
    const cloth=arr(row,j=>{
      const y=317+j*28
      return line(pt(105,y),pt(495,y),teal,28)+line(pt(105,y-8),pt(495,y-8),'#69c5b9',3)+
        arr(5,i=>pattern[j][i]==='1'?line(pt(x(i),y-12),pt(x(i),y+12),gold,20):'')
    })
    const s=start(),flow=complete?'':at(s,shuttle)+
      path(row%2?'M460 260H160L184 241M160 260L184 279':'M140 260H440L416 241M440 260L416 279','none','#602c18',6)
    render(sample+warp+beam(101)+beam(456)+cloth+flow)
    note('点“落”提起上方金点对应的经线，再顺箭头拖木梭。')
  }
  const ready=()=>lift.every((v,i)=>v===(pattern[row][i]==='1'))
  choices([['菱形'],['交叉'],['交错']],0,i=>{
    if(row)return
    pattern=patterns[i]
    lift.fill(false);paint()
  })
  paint();progress(0,5)
  return {
    start(p){
      if(dist(start(),p)<62){
        if(ready())return
        note('金点下要“提”，白点下要“落”。调整好再投梭。',true)
        return false
      }
      const i=Math.round((p.x-x(0))/88)
      if(i>=0&&i<5&&p.y<226){
        lift[i]=!lift[i]
        sound(lift[i]?520:320)
        paint()
        if(ready())note('经线已提好，顺箭头把木梭拖到另一头。')
      }else note('先点上方的提落钮，梭子在箭尾。',true)
      return false
    },
    move(p){
      const end=pt(Math.max(53,Math.min(547,p.x)),261)
      live(line(start(),end,teal,14)+at(end,shuttle))
    },
    end(p){
      if(row%2?p.x>124:p.x<476){note('还差一点，木梭要拉过最外侧的经线。',true);return}
      row++
      if(row===1)svg.closest('.cm-stage').querySelectorAll('.cm-tools button').forEach(b=>b.disabled=true)
      lift.fill(false);paint();progress(row,5)
    }
  }
}

function knead({render,live,choices,note,progress,svg,signal}){
  const model=doughModel(svg,signal,4)
  const colors=['url(#cm-cream)',silk],placed=new Set()
  let selected=0,pressTimer
  const tips=Array.from({length:8},(_,i)=>polar(i*45,i%2?147:202))
  const show=(drag,press=false)=>model?.({tips,placed,drag,press})
  const petal=(i,length,fill,edge,extra='')=>spin(i*45,path(`M300 245 C207 ${263-length} 253 ${229-length} 300 ${250-length} C347 ${229-length} 393 ${263-length} 300 245Z`,fill,edge,3,extra)+
    (fill==='none'?'':path(`M300 216Q270 ${286-length} 300 ${281-length} Q330 ${286-length} 300 216`, 'none','#88452572',5)))
  const mat=dot(base,236,wood,'#392c1f',4)+dot(base,222,'#bf9059','#ffe8a4',3)+dot(base,221,weave)+
    wreath(58,216,dot(pt(0,0),3,ivory))
  function paint(){
    show()
    render((model?'':mat)+arr(8,i=>placed.has(i)?model?'':petal(i,dist(tips[i],base),colors[i%2],'#8e431c'):
      petal(i,dist(tips[i],base),'none','#ffe9bd',dash)+dot(tips[i],21,colors[i%2],'#623517',3))+
      (model?'':dot(base,48,gold,'#9c5223',3))+hint(base))
    note(placed.size===8?'按住花心，等花纹压实后松开。':'看尖头颜色选面团，从中心拉到同色圆点松开。')
    progress(placed.size,9)
  }
  choices([['白面','#fff3d5'],['红面','#c43839']],0,i=>{selected=i;note('从花心拉出一瓣，松手时对准同色小圆点。')})
  paint()
  return {
    start(p){
      if(dist(base,p)>50){note('从圆心开始拉面。',true);return false}
      if(placed.size===8){
        live(`<circle cx="300" cy="250" r="43" fill="none" stroke="#7a341e" stroke-width="8" pathLength="1" stroke-dasharray="1" class="cm-press"/>`)
        pressTimer=setTimeout(()=>{
          show(null,true)
          if(model)render('')
          live(model?'':dot(base,47,silk,gold,3)+wreath(8,29,bud)+dot(base,12,gold))
          progress(9,9)
        },650)
      }else note('松手前，让面瓣尖头对上样色圆点。')
    },
    move(p){
      if(placed.size===8)return
      const t=Math.atan2(p.x-300,250-p.y)*180/Math.PI
      const i=closest(tips,p,34)
      const length=Math.max(48,Math.min(220,dist(base,p)))
      show({angle:t*Math.PI/180,length,color:selected})
      live((model?'':petal(t/45,length,colors[selected],'#934628'))+(i<0?'':hint(tips[i],false,22)))
    },
    end(p){
      if(placed.size===8){clearTimeout(pressTimer);note('再按久一点，等圆圈走完。',true);return}
      show()
      const i=closest(tips,p,35)
      if(i<0||placed.has(i)){note('长瓣和短瓣交错，拉到空着的圆点再松开。',true);return}
      if(i%2!==selected){note('这瓣要换成'+(i%2?'红':'白')+'面团。',true);return}
      tips[i]=polar(45*i,Math.min(i%2?166:208,Math.max(i%2?131:185,dist(base,p))))
      placed.add(i);paint()
    },
    cancel(){clearTimeout(pressTimer);show()},
    dispose(){clearTimeout(pressTimer)}
  }
}

function colorTile({svg,render,live,choices,note,progress}){
  const colors=[teal,'url(#cm-jade)',gold],stone='url(#cm-cream)'
  const motif=[[0,1,2,1],[1,0,1,2],[2,1,0,1],[1,2,1,0]][Math.floor(Math.random()*4)]
  const design=[...motif,...motif],marks=Array.from({length:8},()=>new Set())
  svg.dataset.glaze=design.join(',')
  const tip=i=>polar(45*i,217)
  const tile=dot(pt(300,258),232,wood)+dot(base,230,stone,'#754831',4)+dot(base,192,stone,'#965734',6)
  const leaf=(i,color)=>spin(i*45,
    path('M300 217 Q198 147 300 67 Q402 147 300 217Z',color,'#88502b',4)+
    path('M300 192Q238 144 300 90 Q362 144 300 192Z','none','#fffbca86',4)+
    path('M300 179V110M276 125L300 159L324 125','none','#8f541e85',5))
  const done=i=>marks[i].size===4
  const count=()=>marks.filter((_,i)=>done(i)).length
  let glaze=0,idx
  function paint(){
    render(tile+arr(8,i=>leaf(i,done(i)?colors[design[i]]:stone)+dot(tip(i),13,colors[design[i]],'#613817',2)+
      (done(i)?'':arr(4,k=>dot(polar(45*i,75+k*30),marks[i].has(k)?17:5,marks[i].has(k)?colors[design[i]]:'#824625',ivory,2))))+
      dot(base,52,stone,'#814d2b',4)+wreath(10,32,bud)+dot(base,15,gold))
    note(count()===8?'花心还差一抹黄釉，选好后点花心。':'看外沿色点选釉，沿一瓣抹过四个小点。')
  }
  function coat(p){
    const d=dist(base,p)
    if(d>200||d<48)return
    if(idx>=0&&done(idx)){
      const next=Math.round(Math.atan2(p.x-300,250-p.y)*4/Math.PI+8)%8
      if(design[next]===glaze&&!done(next))idx=next
    }
    if(idx<0||done(idx))return
    if(dist(p,polar(idx*45,d))>42)return
    const k=Math.max(0,Math.min(3,Math.round((d-75)/30)))
    if(marks[idx].has(k))return
    marks[idx].add(k)
    paint()
    if(done(idx))progress(count(),9)
  }
  choices([['绿釉','#107b70'],['蓝釉','#344e90'],['黄釉','#edaf33']],0,i=>{glaze=i;paint()})
  paint();progress(0,9)
  return {
    start(p){
      if(dist(base,p)<48){
        if(count()!==8||glaze!==2){note(count()===8?'花心用黄釉。':'先把八瓣施好釉，再点花心。',true);return false}
        live(dot(base,52,gold,'#653c1e',4)+wreath(10,32,bud)+dot(base,16,teal))
        progress(9,9)
        return false
      }
      idx=Math.round(Math.atan2(p.x-300,250-p.y)*4/Math.PI+8)%8
      if(done(idx)){note('这一瓣上过釉了，换一瓣。',true);return false}
      if(glaze!==design[idx]){note('比一比外沿的色点，这一瓣需要'+['绿','蓝','黄'][design[idx]]+'釉。',true);return false}
      coat(p)
    },
    brush:true,
    move(p){coat(p);live(dot(p,19,colors[glaze],ivory,3))},
    end(p){coat(p);if(!done(idx))note('这瓣还没抹匀，沿剩下的小点补釉。')}
  }
}

function joinRidge({render,live,note,progress}){
  const order=[3,0,4,2,1],up=[false,true,false,false,true],joined=new Set()
  const high=[-78,-31,-11,-11,-31,-78]
  const station=i=>pt(88+106*i,172),tray=order.map((_,i)=>pt(88+106*i,402))
  const block=(i,ghost=false)=>{
    const h=high[i],j=high[i+1]
    const lineTop=`M-53 ${h} Q0 ${(h+j)/2+(i===2?-24:5)} 53 ${j}`
    const edge=lineTop+'V61H-53Z'
    if(ghost)return path(edge,'#d9e0d2','#6a6750',3,dash)
    return spin(up[i]?0:180,
      path(edge,teal,'#144c52',3)+path(lineTop,'none',gold,8)+
      path('M-52 53H52','none',gold,5)+
      at(pt(0,20),oval(0,0,33,28,'url(#cm-jade)',gold,3)+path('M0 14C-8 5 -34 8 -22 -9L-10 -1Q-16 -17 0 -22Q16 -17 10 -1L22 -9Q34 8 0 14Z',gold)+dot(pt(0,0),6,teal)),0,0)
  }
  const roof=path('M36 231H564L591 287Q300 344 9 287Z','#25505b',ink,4)+
    arr(17,i=>line(pt(44+32*i,236),pt(20+35*i,287+28*Math.sin(i*Math.PI/16)),teal,19)+dot(pt(20+35*i,287+28*Math.sin(i*Math.PI/16)),13,teal,gold,2))+
    line(pt(31,239),pt(569,239),gold,10)
  let k
  function paint(){
    render(roof+arr(5,i=>at(station(i),block(i,!joined.has(i))))+
      arr(5,i=>joined.has(order[i])?'':at(tray[i],group('scale(.85)',block(order[i])))))
    progress(joined.size,5)
    note('金边朝上，底边放平。点按翻转，再按轮廓拖上屋脊。')
  }
  paint()
  return {
    start(p){
      k=closest(tray,p,77)
      if(k<0||joined.has(order[k])){note('从下排选择一段琉璃脊饰。',true);return false}
    },
    move(p){live(at(p,block(order[k])))},
    end(p){
      const i=order[k]
      if(dist(tray[k],p)<76){up[i]=!up[i];paint();return}
      if(!up[i]){note('构件倒放了。点按下排构件，翻到平底朝下。',true);return}
      if(closest(Array.from({length:5},(_,j)=>station(j)),p,83)!==i){note('曲线和屋脊对不上，换个位置。',true);return}
      joined.add(i);paint()
    }
  }
}
function light({render,live,note,progress}){
  const mid=[111,233,367,489],from=[175,267,333,425],top=[198,266,334,402]
  const fitted=new Set(),cloth=new Set()
  let k,lighting=false
  const rib=(i,x)=>`M${top[i]} 90 Q${2*x-top[i]} 235 ${top[i]} 380`
  const panel=i=>`${rib(i,mid[i])} H${top[i+1]} Q${2*mid[i+1]-top[i+1]} 235 ${top[i+1]} 90Z`
  const length=()=>fitted.size+cloth.size+(lighting?1:0)
  const cord=path('M300 0V75 M300 395V469','none','#bf8434',7)+
    oval(300,432,13,19,silk,gold,3)+arr(11,i=>line(pt(300,451),pt(276+i*5,490),gold,4))
  function paint(){
    const silhouette=arr(4,i=>path(rib(i,mid[i]),'none','#bb8643',4,dash))
    const frame=arr(4,i=>path(rib(i,fitted.has(i)?mid[i]:from[i]),'none','#394e5d',10)+
      path(rib(i,fitted.has(i)?mid[i]:from[i]),'none','#e5e3cd',3))
    const pattern=arr(3,i=>{
      if(!cloth.has(i))return ''
      const p=pt(171+i*129,235)
      return path(panel(i),lighting?gold:i===1?silk:teal)+path(panel(i),weave)+
        at(p,group(i===1?'':'scale(.76)',spin(15,wreath(6,0,path('M0 0Q-32 -47 0 -58Q32 -47 0 0Z',lighting?silk:gold,'#873b24',1.5),pt(0,0)),0,0)+dot(pt(0,0),16,teal,gold,3)))
    })
    const cap=arr(2,i=>line(pt(194,84+i*302),pt(406,84+i*302),wood,32)+line(pt(197,80+i*302),pt(403,80+i*302),gold,5))
    const guide=fitted.size<4?arr(4,i=>fitted.has(i)?'':hint(pt(from[i],235),true,13)+hint(pt(mid[i],235),false,13)):
      cloth.size<3?arr(3,i=>cloth.has(i)?'':hint(pt(232+i*68,112))+hint(pt(232+i*68,356),false)):
      lighting?'':dot(pt(300,235),46,ivory,gold,4)+text(300,243,'点灯',25)
    render((lighting?oval(300,235,265,235,'url(#cm-glow)'):'')+cord+silhouette+pattern+frame+cap+guide,{frame:fitted,on:lighting})
    note(fitted.size<4?'向外调整四根钢架，把白点拉到同侧最近的金圈。':cloth.size<3?'绷上三幅绸布，从上沿白点一直拉到下沿金圈。':'绸布绷好了，点亮花灯。')
    progress(length(),8)
  }
  const anchors=from.map(x=>pt(x,235)),tops=Array.from({length:3},(_,i)=>pt(232+68*i,112))
  paint()
  return {
    start(p){
      if(cloth.size===3){
        if(dist(p,pt(300,235))<53){lighting=true;paint()}
        return false
      }
      const frame=fitted.size<4
      k=closest(frame?anchors:tops,p,45)
      if(k<0||(frame?fitted:cloth).has(k)){note('从亮起的白点拉向金圈。',true);return false}
    },
    move(p){
      if(fitted.size<4)live(path(rib(k,p.x),'none','#376f7a',10))
      else live(`<clipPath id="cm-stretch"><rect width="600" height="${Math.max(0,p.y)}"/></clipPath>`+path(panel(k),k===1?silk:teal,'none',0,'clip-path="url(#cm-stretch)"'))
    },
    end(p){
      if(fitted.size<4){
        if(dist(p,anchors[k])<12||dist(p,pt(mid[k],235))>27){note('钢架要往外展，拉到最近的金圈。',true);return}
        fitted.add(k)
      }else{
        if(dist(p,pt(tops[k].x,356))>53){note('绸布还没拉平，拉到下方金圈再松开。',true);return}
        cloth.add(k)
      }
      paint()
    }
  }
}

function buff({render,live,note,progress}){
  const surface=path('M57 184V354Q300 488 543 354V184Z',silk,'#35141a',5)+
    path('M57 226Q300 355 543 226M57 319Q300 452 543 319','none',gold,8)+
    arr(13,i=>at(pt(81+i*36,275+64*Math.sin(i*Math.PI/12)),group('scale(1.5)',bud)))+
    oval(300,193,243,121,'url(#cm-dark)','#441e24',7)+oval(300,193,231,111,'none',gold,5)+
    oval(300,193,215,99,'none','#ae582b',3)
  const shine=path('M179 138Q300 82 442 146M219 143Q296 107 390 142','none','#fffde795',10)+
    oval(149,187,17,9,'#fff5dea0')
  const rows=[144,193,244]
  let count=0,from,to,furthest,reversed
  const mist=(k,width)=>`<clipPath id="cm-strip-${k}"><rect x="${width}" y="${rows[k]-26}" width="540" height="52"/></clipPath>`+
    oval(300,193,212,95,'#877367cf','none',0,`clip-path="url(#cm-strip-${k})"`)
  function paint(){
    const row=Math.floor(count/2)
    render(surface+shine+arr(3,i=>i<row?'':group('',mist(i,65),i===row&&count%2?'opacity=".54"':'')))
    progress(count,6)
    if(count===6){live('');return}
    const y=rows[row],x=row===1?112:150
    from=pt(x,y);to=pt(600-x,y)
    live(line(from,to,'#fff4c3',4,dash)+path(`M292 ${y-12}l18 12 -18 12`,'none',ivory,5)+hint(from)+hint(to,false))
    note(count%2?'抬手回到白点，朝右再推一遍。':'从白点推向右边金圈，用掌心同向取光。')
  }
  function move(p){
    if(furthest-p.x>34||Math.abs(p.y-from.y)>46)reversed=true
    furthest=Math.max(furthest,p.x)
    live(hint(to,false)+line(from,pt(Math.min(furthest,to.x),from.y),'#fffbdb69',43)+
      oval(p.x,p.y,36,26,'#ffeaba80','#fffae4',3))
  }
  paint()
  return {
    start(p){
      if(dist(p,from)>46){note('白点是起手处，向右推到金圈。',true);return false}
      furthest=p.x;reversed=false
    },
    move,cancel:paint,
    end(p){
      move(p)
      if(reversed||p.x<to.x-31){
        paint();note(reversed?'向右平推，回程前要抬手。':'还没推到金圈，往右再推远一点。',true);return
      }
      count++;paint()
    }
  }
}
function paperLamp({render,live,note,progress,choices,svg,signal,motion}){
  const paper=path('M300 0V500','none','#783524',9)+
    dot(base,223,wood,'#613619',4)+dot(base,207,'url(#cm-cream)',gold,5)+
    wreath(16,0,path('M0 -206V-15','none','#b8835260',3))+wreath(36,195,bud)+
    arr(2,i=>line(pt(235,37+426*i),pt(365,37+426*i),wood,32)+line(pt(230,34+426*i),pt(370,34+426*i),gold,4))
  let angles=[108,-61,70],targets=[0,215,128],petals=[9,7,5]
  const radii=[161,115,74]
  let n=0,prev,dragging=false,centered=true,last
  const layer=(i,guide=false)=>{
    const r=radii[i],shape=path(`M0 ${12-r}Q-36 ${-r} -43 ${-r-21}Q-15 ${-r-23} 0 ${-r-10} Q15 ${-r-23} 43 ${-r-21}Q36 ${-r} 0 ${12-r}Z`,guide?'none':[teal,silk,gold][i],guide?'#7a2e15':'#943e26',3,guide?dash:'')
    return wreath(petals[i],0,group(`scale(${[1,.86,.72][i]} 1)`,shape))
  }
  function show(){
    if(n>=3){live('');return}
    const target=targets[n],r=radii[n]
    live(spin(target,layer(n,true))+spin(angles[n],layer(n))+hint(polar(target,r),false)+hint(polar(angles[n],r)))
  }
  function paint(){
    render(paper+arr(n,i=>spin(targets[i],layer(i)))+dot(base,39,silk,gold,4)+wreath(9,23,bud)+dot(base,11,teal))
    progress(n,3)
    note('按住白点绕灯心转，把白点送进金圈。')
    show()
  }
  const angle=p=>Math.atan2(p.x-300,250-p.y)*180/Math.PI
  choices([['错瓣'],['叠瓣'],['团花']],0,i=>{
    if(n)return
    petals=[[9,7,5],[8,8,8],[12,8,4]][i]
    targets=[[0,215,128],[45,0,90],[15,-45,180]][i]
    angles=[[108,-61,70],[-60,171,-10],[178,42,-88]][i]
    paint()
  })
  function move(p){
    if(dist(p,base)<25)return
    angles[n]+=angle(p)-prev;prev=angle(p);show()
  }
  const aligned=()=>dist(polar(angles[n],radii[n]),polar(targets[n],radii[n]))<=22
  function seat(){
    if(!n)svg.closest('.cm-stage').querySelectorAll('.cm-tools button').forEach(b=>b.disabled=true)
    centered=false
    n++;paint()
  }
  function rotate(degrees){
    if(dragging||n===3||document.hidden||document.querySelector('dialog[open]'))return
    angles[n]+=degrees
    if(aligned())seat()
    else show()
  }
  motion?.({label:'左右倾斜转灯面',tilt(x){
    const now=performance.now(),dt=Math.min(.05,(now-(last??now))*.001)
    last=now
    if(Math.abs(x)<.08){centered=true;return}
    if(centered)rotate(x*130*dt)
  }})
  window.addEventListener('keydown',e=>{
    if(n===3||dragging||document.hidden||document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey)return
    if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return
    e.preventDefault()
    rotate((e.key==='ArrowRight'?1:-1)*(e.shiftKey?3:10))
  },{signal})
  paint()
  return {
    start(p){
      if(dist(p,polar(angles[n],radii[n]))>47){note('按住亮起的白点，沿圆周旋转。',true);return false}
      dragging=true;prev=angle(p)
    },
    move,cancel(){dragging=false;show()},
    end(p){
      dragging=false
      move(p)
      if(!aligned()){
        note('花样还没合上，顺着圆弧再转一点。',true);return
      }
      seat()
    }
  }
}
