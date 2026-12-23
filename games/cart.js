import { initial, advance, DT, LENGTH, marks, clamp } from './cart-road.js'
import { createView, points } from './cart-view.js'
import './cart.css'

const stages=['出村','绕弯','上坡','入会']
const stage = s=>s<13?0:s<55?1:s<88?2:3
const time = t=>Math.floor(t/60)+'′'+String(Math.floor(t%60)).padStart(2,'0')+'″'
const show=(el,on)=>el.hidden=!on
const text=(el,str)=>{if(el.textContent!==str)el.textContent=str}

export default function mount(root,api) {
  const tier=api.level||1,threshold=45+tier*10,seconds=tier*4
  const [origin,limit,route,title]=[
    [0,27,'出村','独辕双牛'],
    [27,55,'过弯','活动木犋'],
    [55,LENGTH,'入会','过坡入会']
  ][tier-1]
  const targets=tier===1?[0,1]:tier===2?[]:[0,1,2,3]
  const findLabel=tier===1?'找辕和木犋':'找四景'
  const readyFrame=lap=>initial(lap,origin,limit)
  const {icon,signal,tone}=api
  const $=q=>root.querySelector(q)
  const $$=q=>[...root.querySelectorAll(q)]
  const on=(el,type,cb)=>el.addEventListener(type,cb,{signal})
  const button=(key,label,glyph,cls='',print=true)=>'<button type="button" data-cart="'+key+'" title="'+label+'" aria-label="'+label+'" class="'+cls+'">'+icon(glyph,18)+(print?label:'')+'</button>'
  root.innerHTML=`<div class="sxcar">
    <canvas class="sc-view" aria-label="平顺独辕四景车与社火队"></canvas>
    <div class="sc-live">
      <div class="sc-trip">
        <span class="sc-seal">平<br>顺</span>
        <div><strong>出村</strong><small></small><div class="sc-track"><i></i></div></div>
      </div>
      <div class="sc-tools">
        ${button('help','行车辅助','Settings2','',false)}
        ${button('rewind','回退 5 秒','Undo2','',false)}
        ${button('pause','暂停','Pause','',false)}
      </div>
      <div class="sc-speed"><strong>0.0</strong> 米/秒<span>前队 10 米</span>
        <div class="sc-gap"><i></i><b></b></div>
        <div class="sc-sway"><span></span>车身回摆</div>
        <div class="sc-score"><i></i><small>0</small></div>
      </div>
      <div class="sc-dial" aria-label="牛车方向和步速">
        ${icon('ArrowUp',20)}${icon('ArrowRight',20)}${icon('ArrowDown',20)}${icon('ArrowLeft',20)}
        <i>${icon('FerrisWheel',25)}</i>
        <span class="sc-steering"></span>
      </div>
      <div class="sc-voice"></div>
      <div class="sc-start">${button('start','跟队出发','Play','sc-red')}</div>
    </div>
    <div class="sc-bend" hidden>
      <div class="sc-bend-note"><b></b><span></span></div>
      <div class="sc-bend-tool">
        <label><strong></strong><input type="range" min="-100" max="100" step="1" value="0" aria-label="引牛队转向"></label>
        ${button('cross','过弯','ArrowUp','sc-red')}
      </div>
    </div>
    <div class="sc-overlay" hidden><div role="dialog" aria-modal="true" class="sc-paper"></div></div>
    <div class="sc-review" hidden>
      <div class="sc-return">${button('done','成绩','ArrowLeft')}${targets.length?button('find',findLabel,'Scan','sc-red'):''}</div>
      <div class="sc-player">
        <div class="sc-telemetry"><b></b><span></span><span></span></div>
        <div class="sc-observe"></div>
        <div class="sc-cams">${button('lead','跟车','Eye')}${button('side','侧面','Camera')}${button('yoke','木犋','Focus')}</div>
        <div class="sc-line">${button('play','暂停','Pause','',false)}<input type="range" min="0" max="1" value="0" step="1" aria-label="回放进度"><small></small><button type="button" data-cart="slow" aria-label="回放速度">0.5×</button></div>
      </div>
    </div>
    <div class="sc-puzzle" hidden>
      <div class="sc-return">${button('back','回看','ArrowLeft')}${button('done','成绩','Award')}</div>
      <div class="sc-explain" aria-live="polite"></div>
      ${points.map((p,i)=>'<button class="sc-dest" data-dest="'+i+'" aria-label="位置'+(i+1)+'">'+(i+1)+'</button>').join('')}
      <div class="sc-parts"></div>
    </div>
  </div>`
  const box=$('.sxcar'), canvas=$('.sc-view')
  const view=createView(box,canvas)
  const panel=$('.sc-paper'), dial=$('.sc-dial'), knob=$('.sc-dial i'), voice=$('.sc-voice')
  const slider=$('.sc-player input'), pieces=$('.sc-parts'), prompt=$('.sc-explain')
  const tags=$$('.sc-dest')
  const btn=k=>$('[data-cart="'+k+'"]')
  const hasModal=()=>!!document.querySelector('dialog[open]')
  const control={pace:0, dir:0, speedHelp:false, turnHelp:true}
  const keys=new Set()
  let lap=tier-1,f=readyFrame(lap),history=[f], phase='ready', from='ready', drag=null
  const bend=$('.sc-bend'),steerBar=bend.querySelector('input')
  let turnDrag=null,turnGoal=0,turnTolerance=0
  let angle='lead', playback=0, play=true, rate=.5, selected=-1, moving=null
  let matches=new Set(), changed=true, pending=0, frames=0, spent=0, timeNow=0, previous=0, animation=0
  let guide=-1, rolling=false, earned=false, highlight=0
  const clues=new Set()
  function learn(key){
    if(clues.has(key))return
    clues.add(key)
    api.learn?.(key)
  }
  const goalMet=()=>tier===1||(tier===2?f.turns===2:f.ascent>=3&&f.descent>=3)
  const routePassed=m=>Math.min(m.near,m.steady,m.line)>=threshold && f.driven>=seconds && f.safe>=seconds && !f.danger&&goalMet()
  function guideTo(i,repeat=false){
    if(guide===i&&!repeat)return
    guide=i
    box.dataset.guide=i
    api.guide?.(i)
  }
  const stat={
    heading:$('.sc-trip strong'), distance:$('.sc-trip small'), progress:$('.sc-track i'), speed:$('.sc-speed strong'),
    team:$('.sc-speed>span'), gap:$('.sc-gap b'), sway:$('.sc-sway span'), replay:$('.sc-line small'),
    prompt:$('.sc-steering'), observation:$('.sc-observe')
  }
  function stops() {
    drag=null
    keys.clear()
    control.pace=control.dir=0
    knob.style.transform=''
  }
  function mode(next){
    phase=next
    const live=next==='ready'||next==='race'
    box.dataset.phase=next
    show($('.sc-live'),live)
    show($('.sc-start'),next==='ready')
    show($('.sc-review'),next==='review')
    show(bend,next==='bend')
    show($('.sc-puzzle'),next==='puzzle')
    show($('.sc-overlay'),!live&&next!=='review'&&next!=='puzzle'&&next!=='bend')
    if(next!=='race')stops()
    pending=0
    changed=true
  }
  function start(){
    if(phase==='ready'){tone(330,.21,.059);learn(['procession','yoke','slope'][tier-1])}
    mode('race')
    if(!rolling)guideTo(1)
  }
  function rewind(){
    const target=Math.max(0,history.length-1-5/DT)
    history=history.slice(0,target+1)
    f=history.at(-1)
    stops()
    mode('race')
    tone(218,.19,.043)
  }
  function replay(){
    lap++
    f=readyFrame(lap)
    history=[f]
    matches.clear()
    clues.clear()
    rolling=earned=false
    mode('ready')
    guideTo(0)
  }
  function options(){
    if(phase==='race'||phase==='ready')from=phase
    mode('settings')
    panel.innerHTML=`<h2>行车辅助</h2>
      <label>转向辅助<input type="checkbox" data-hint="turnHelp" ${control.turnHelp?'checked':''}></label>
      <label>步速辅助<input type="checkbox" data-hint="speedHelp" ${control.speedHelp?'checked':''}></label>
      <div class="sc-actions">${button('resume',from==='ready'?'回到村口':'继续行进','Play','sc-red')}</div>`
  }
  function pause(){
    if(phase!=='race') return
    mode('pause')
    panel.innerHTML=`<small>暂歇 · ${time(f.t)}</small><h2>${stages[stage(f.s)]}途中</h2>
    <div class="sc-actions">${button('resume','继续','Play','sc-red')}${button('rewind','退回 5 秒','Undo2')}
    ${button('help','行车辅助','Settings2')}</div>`
    from='race'
  }
  function lost(){
    mode('lost')
    tone(139,.43,.09,'triangle')
    panel.innerHTML=`<small>本段还有 ${Math.ceil(limit-f.s)} 米</small><h2>${f.danger}</h2>
      <p>${f.danger.includes('太近')?'牛车赶得太急，前队还没走远。':f.danger.includes('轮')?'入弯时收一收步子，留出回摆的余地。':f.danger.includes('摆')?'变向太急，彩车还没回正。':'前队的旗子快看不见了，再多赶几步。'}</p>
      <div class="sc-actions">${button('rewind','退回 5 秒','Undo2','sc-red')}${button('retry','本段重来','RotateCcw')}</div>`
  }
  function reward(){
    if(earned||!routePassed(marks(f))||matches.size<targets.length)return
    earned=true
    guideTo(4)
    if(tier===3)learn('festival')
    view.draw(f,tier===2?'yoke':'lead',f.t)
    api.win(['双牛共牵一根长辕。下一段进弯，试试能活动的木犋。','两次顺弯转动木犋，牛队换了方向，长辕依然连在车上。','过坡入会，四景齐了。下一关把四只架脚用八根麻绳扎牢。'][tier-1]+' 本段 '+time(f.t)+'，得分 '+marks(f).total+'。',canvas)
    changed=true
  }
  function finish(arrived=false){
    mode('finish')
    const m=marks(f)
    const passed=routePassed(m)
    if(arrived)highlight=Math.max(0,history.findIndex(p=>Math.abs(p.tilt)>=f.peak*.999)-100)
    const next=tier===2?'两次弯都过了，观察木犋怎么跟着牛队转。':tier===1?'认出双牛和车之间的长辕，再找活动木犋。':'在车上找齐四景。下一关要给四只架脚系绳。'
    const missed=tier===3&&!goalMet()?(f.ascent<3?'上坡':'过坡后')+'稳跟不足 3 秒。':''
    panel.innerHTML=`<small>平顺 · ${title} · ${time(f.t)}</small><h2>${passed?['随队出村','双弯过关','跟队入会'][tier-1]:'行程结束'} · ${m.total} 分</h2>
      <div class="sc-eval">${[['跟队',m.near],['平稳',m.steady],['循迹',m.line]].map(([name,n])=>'<div class="'+(n<threshold?'low':'')+'"><small>'+name+'</small><strong>'+n+'</strong></div>').join('')}</div>
      <p>${passed?next:missed+'三项各需 '+threshold+' 分，操控与稳跟各满 '+seconds+' 秒。'}</p>
      <small>操控 ${Math.floor(f.driven)} 秒 · 稳定跟队 ${Math.floor(f.safe)} 秒 · 回摆峰值 ${Math.round(f.peak*180/Math.PI)}°</small>
      <div class="sc-actions">${button('review','行程回放','Camera')}${passed?(tier===2?button('answer','关末一问','ArrowRight','sc-red'):button('find',findLabel+' '+matches.size+'/'+targets.length,'Scan','sc-red')):''}${button('retry','本段重来','Repeat2')}</div>`
    if(!earned&&passed&&targets.length)guideTo(3,true)
  }
  function playButton(){
    btn('play').innerHTML=icon(play?'Pause':'Play',18)
    btn('play').title=play?'暂停':'播放'
    btn('play').setAttribute('aria-label',btn('play').title)
  }
  function camera(viewName){
    angle=viewName
    for(const b of $$('.sc-cams button')) b.setAttribute('aria-pressed',String(b.dataset.cart===viewName))
    changed=true
  }
  function review(reset){
    mode('review')
    learn('frame')
    if(matches.size<targets.length)api.guide?.(3,'.sc-review [data-cart=find]')
    if(reset){
      playback=highlight
      camera(tier===2?'yoke':'side')
    }
    play=true
    slider.max=history.length-1
    playButton()
  }
  function placeTags(xy){
    for(const [i,el] of tags.entries()){
      show(el,targets.includes(i))
      el.style.left=xy[i][0]+'px'
      el.style.top=xy[i][1]+'px'
      el.classList.toggle('is-done',matches.has(i))
      el.setAttribute('aria-label',matches.has(i)?points[i][0]:'位置'+(i+1))
      el.innerHTML=matches.has(i)?icon('Check',18):i+1
    }
  }
  function choose(i) {
    selected=i
    for(const b of pieces.children)b.setAttribute('aria-pressed',String(+b.dataset.part===i))
    if(i!==-1) {
      prompt.dataset.answer=''
      text(prompt,points[i][0]+' · '+points[i][2])
    }
    if(matches.size<targets.length)api.guide?.(3,i===-1?'.sc-parts button:not([disabled])':()=>null)
  }
  const allDone='四景齐了！独辕、木犋、架脚和主架合成一辆彩车。'
  function inspect(){
    mode('puzzle')
    const xy=view.draw(f,'match',f.t)
    placeTags(xy)
    const pics=view.crops()
    pieces.replaceChildren()
    for (const i of [2,0,3,1]){
      if(!targets.includes(i))continue
      const b=document.createElement('button')
      b.dataset.part=i
      b.disabled=matches.has(i)
      b.append(pics[i],points[i][0])
      pieces.append(b)
    }
    choose(-1)
    prompt.dataset.answer=''
    text(prompt,tier===1?'把长辕和木犋分别配到车上。':matches.size===4?allDone:'“四景”藏在车上的哪四个地方？')
  }
  function answer(i){
    if(matches.has(i)){
      prompt.dataset.answer='yes'
      text(prompt,points[i][0]+' · '+points[i][1])
      return
    }
    if(selected===-1){
      text(prompt,['一根长杆把牛的拉力传给车。','转弯时，哪处连接会随牛转动？','哪一处负责托住高大的车架？','两节立柱靠什么绑在一起？'][i])
      return
    }
    if(selected!==i){
      tone(157,.21,.046)
      prompt.dataset.answer='no'
      text(prompt,'这里是'+points[i][0]+'。'+points[selected][2]+'。')
      if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
        tags[i].animate([{translate:'0px'},{translate:'-5px'},{translate:'5px'},{translate:'0px'}],{duration:260})
      }
      return
    }
    matches.add(i)
    learn(points[i][3])
    pieces.querySelector('[data-part="'+i+'"]').disabled=true
    tags[i].classList.add('is-done')
    tags[i].setAttribute('aria-label',points[i][0])
    tags[i].innerHTML=icon('Check',18)
    prompt.dataset.answer='yes'
    text(prompt,(matches.size===4?'四景齐了！':points[i][0]+' · ')+points[i][1])
    tone(330+matches.size*83,.35,.069)
    choose(-1)
    if(matches.size===targets.length){
      if(!routePassed(marks(f)))text(prompt,'配对正确。驾驶还需练习，回到成绩页重来本段。')
      else reward()
    }
  }
  function turnInput(value){
    steerBar.value=clamp(Math.round(value),-100,100)
    const offset=turnGoal-Number(steerBar.value),aligned=Math.abs(offset)<=turnTolerance
    const action=btn('cross')
    if(aligned&&action.disabled)tone(565,.17,.045)
    action.disabled=!aligned
    text(bend.querySelector('strong'),aligned?'木犋转到位，合力过弯':offset<0?'向左带牛，靠近金色区':'向右带牛，靠近金色区')
    changed=true
  }
  function bendPractice(){
    mode('bend')
    const second=f.turns===1
    turnGoal=second?46:-64
    turnTolerance=second?11:16
    text(bend.querySelector('b'),second?'第二弯 · 向右收回':'第一弯 · 向左入弯')
    text(bend.querySelector('span'),second?'木犋随双牛活动，长辕仍然连着车。':'三根湿榆木棒连环相套，做成活动木犋。')
    steerBar.style.setProperty('--from',(100+turnGoal-turnTolerance)/2+'%')
    steerBar.style.setProperty('--to',(100+turnGoal+turnTolerance)/2+'%')
    turnInput(0)
  }
  on(steerBar,'input',()=>turnInput(steerBar.value))
  on(root,'change',e=>{
    if(e.target.dataset.hint)control[e.target.dataset.hint]=e.target.checked
  })
  on(root,'click',e=>{
    const node=e.target.closest('button')
    if(!node)return
    if(node.dataset.dest!=null){answer(+node.dataset.dest);return}
    if(node.dataset.part!=null){
      if(!node.disabled&&(e.detail===0||selected!==+node.dataset.part))choose(+node.dataset.part)
      return
    }
    const key=node.dataset.cart
    if(key==='resume')mode(from)
    if(key==='start')start()
    if(key==='rewind')rewind()
    if(key==='retry')replay()
    if(key==='answer'&&phase==='finish')reward()
    if(key==='cross'&&phase==='bend'&&!node.disabled){
      f={...f,turns:f.turns+1}
      history[history.length-1]=f
      turnDrag=null
      rolling=false
      mode('race')
      tone(485,.19,.048)
    }
    if(key==='pause')pause()
    if(key==='done')finish()
    if(key==='help')options()
    if(key==='review')review(true)
    if(key==='back')review(false)
    if(key==='find')inspect()
    if(['side','lead','yoke'].includes(key))camera(key)
    if(key==='play'){
      if(playback>=history.length-1)playback=0
      play=!play
      playButton()
    }
    if(key==='slow'){
      rate=rate===.5?1:rate===1?2:.5
      text(node,rate+'×')
    }
  })
  on(slider,'input',()=>{
    playback=Number(slider.value)
    play=false
    playButton()
    changed=true
  })
  function dialTo(dx,dy){
    control.dir=clamp(dx,-1,1)
    control.pace=clamp(dy,-1,1)
    const r=Math.max(1,Math.hypot(control.dir,control.pace))
    knob.style.transform='translate('+(control.dir/r*44)+'%,'+(-control.pace/r*44)+'%)'
    if(!rolling&&phase==='race'&&control.pace>.125){rolling=true;guideTo(2)}
  }
  function steer(e) {
    if(!drag || e.pointerId!==drag.id)return
    dialTo((e.clientX-drag.x)/drag.size,(drag.y-e.clientY)/drag.size)
  }
  on(box,'pointerdown',e=>{
    if(e.button!==0 || hasModal())return
    if(phase==='bend'&&!e.target.closest('label,button')&&!turnDrag){
      turnDrag={id:e.pointerId,x:e.clientX,start:Number(steerBar.value)}
      box.setPointerCapture(e.pointerId)
      return
    }
    const b=e.target.closest('[data-part]')
    if(phase==='puzzle'&&b&&!b.disabled){
      choose(+b.dataset.part)
      moving={el:b,x:e.clientX,y:e.clientY,id:e.pointerId}
      b.setPointerCapture(e.pointerId)
      return
    }
    if((phase!=='race'&&phase!=='ready')||e.target.closest('button')||drag)return
    if(phase==='ready')start()
    const area=dial.getBoundingClientRect()
    const isDial=dial.contains(e.target)
    drag={id:e.pointerId,x:isDial?area.x+area.width/2:e.clientX,
      y:isDial?area.y+area.height/2:e.clientY,size:isDial?area.width*.425:Math.min(113,box.clientHeight*.133)}
    box.setPointerCapture(e.pointerId)
    steer(e)
  })
  on(box,'pointermove',e=>{
    if(turnDrag?.id===e.pointerId){
      turnInput(turnDrag.start+(e.clientX-turnDrag.x)*100/Math.min(220,.4*box.clientWidth))
      return
    }
    if(moving&&moving.id===e.pointerId){
      const b=moving.el
      b.style.transform='translate('+(e.clientX-moving.x)+'px,'+(e.clientY-moving.y)+'px)'
      b.style.zIndex=4
    }else steer(e)
  })
  function release(e){
    if(turnDrag?.id===e.pointerId)turnDrag=null
    if(moving&&moving.id===e.pointerId){
      const b=moving.el
      b.style.transform=b.style.zIndex=''
      const dx=e.clientX-moving.x,dy=e.clientY-moving.y
      if(e.type==='pointerup'&&Math.hypot(dx,dy)>9) {
        const rank=tags.map((tag,i)=>{
          const r=tag.getBoundingClientRect()
          return {i,dist:Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)}
        }).filter(({i})=>targets.includes(i)).sort((a,b)=>a.dist-b.dist)
        if(rank[0].dist<42)answer(rank[0].i)
        else text(prompt,'还没到标记处，'+points[selected][2]+'。')
      }
      moving=null
    }
    if(drag?.id===e.pointerId){drag=null;dialTo(0,0)}
  }
  on(box,'pointerup',release)
  on(box,'pointercancel',release)
  on(box,'lostpointercapture',release)
  api.motion?.({label:'倾斜转向',tilt:(x,y)=>{
    if(hasModal()||drag||turnDrag||keys.size)return
    if(phase==='race')dialTo(x,-y*(y<0?.54:.3))
    else if(phase==='bend'&&Math.abs(x)>.05)turnInput(x*100)
  }})
  const keysToInput=()=>dialTo(+keys.has('ArrowRight')-keys.has('ArrowLeft'),+keys.has('ArrowUp')*.54-keys.has('ArrowDown')*.3)
  on(window,'keydown',e=>{
    if(hasModal()||e.altKey||e.metaKey||e.ctrlKey)return
    if(e.key==='Escape'&&!e.repeat) {
      if(phase==='race')pause()
      else if(['pause','settings'].includes(phase))mode(from)
    }
    if(!['race','ready'].includes(phase)||!e.key.startsWith('Arrow'))return
    e.preventDefault()
    keys.add(e.key)
    if(phase==='ready')start()
    keysToInput()
  })
  on(window,'keyup',e=>{ if(keys.delete(e.key))keysToInput() })
  on(window,'blur',pause)
  on(document,'visibilitychange',()=>{if(document.hidden)pause()})

  function live(){
    const gap=f.lead-f.s
    const offset=f.mismatch
    const motion=!rolling?'up':Math.abs(f.x)>2.23?f.x>0?'left':'right':
      gap<8.12||f.shake>.103?'down':gap>11.92?'up':Math.abs(offset)>1.08?offset>0?'left':'right':''
    const cue=f.danger || (f.shake>.103?'车身回摆，先稳住':Math.abs(f.x)>2.23?'车轮接近路边':
      gap<8.12?'前队放慢了':gap>11.92?'前队走远了':'')
    const action={left:'向左回正',right:'向右回正',up:'催步',down:'收步'}
    if(dial.dataset.motion!==motion)dial.dataset.motion=motion
    text(stat.prompt,!rolling?'向上推，跟队走':action[motion]||'保持步速')
    const near=gap>7.8&&gap<12.2
    text(voice,cue)
    voice.classList.toggle('sc-alert',!!f.danger)
    show(voice,!!cue&&phase==='race'&&rolling&&(guide>=3||!!f.danger))
    text(stat.heading,tier===3&&f.s<88?'上坡':route)
    text(stat.distance,Math.floor(f.s-origin)+' / '+(limit-origin)+' 米')
    stat.progress.style.width=((f.s-origin)/(limit-origin)*100)+'%'
    text(stat.speed,f.v.toFixed(1))
    text(stat.team,'前队 '+gap.toFixed(1)+' 米')
    stat.gap.style.left=clamp((gap-4)*7.69,0,100)+'%'
    stat.sway.style.transform='rotate('+(-f.tilt*125)+'deg)'
    box.classList.toggle('sc-risk',f.risk>.02)
    box.classList.toggle('sc-pace',near)
    $('.sc-score i').style.width=clamp(Math.min(f.driven,f.safe)*100/seconds,0,100)+'%'
    text($('.sc-score small'),f.driven<seconds?'操控 '+Math.floor(f.driven)+' / '+seconds+' 秒':f.safe<seconds?'稳跟 '+Math.floor(f.safe)+' / '+seconds+' 秒':'操控达标')
    if(tier>1)text($('.sc-seal'),tier===2?'弯 '+f.turns+'/2':(f.s<88?'坡 ':'会 ')+Math.min(3,Math.floor(f.s<88?f.ascent:f.descent))+'/3')
    btn('rewind').disabled=history.length<15
    btn('pause').disabled=phase!=='race'
  }
  const input={...control}
  function step(){
    const old=f
    input.turnHelp=control.turnHelp&&Math.abs(control.dir)<.1
    input.speedHelp=control.speedHelp&&Math.abs(control.pace)<.095
    input.dir=control.dir
    input.pace=control.pace
    f=advance(f,input)
    if(old.s<55&&f.s>=55)learn('slope')
    if(guide===2&&f.driven>=seconds&&f.safe>=seconds)guideTo(3)
    history.push(f)
    const k=Math.floor(f.distance*1.35)
    if(k!==Math.floor(old.distance*1.35)){
      tone(k%2?92:118,.096,.045,'triangle')
      if(!(k%4)) tone(692,.226,.016)
    }
    if(stage(f.s)!==stage(old.s))tone(440,.43,.06)
    if(f.risk>1.65||f.s===limit&&f.danger)lost()
    else if(tier===2&&f.turns<2&&f.s>=[33,47][f.turns])bendPractice()
    else if(f.s===limit)finish(true)
  }
  const observer=new ResizeObserver(()=>{view.resize();changed=true})
  observer.observe(box)
  mode('ready')
  guideTo(0)
  function tick(now) {
    if(signal.aborted)return
    const delta=previous?Math.min(.12,(now-previous)/1000):0
    previous=now
    animation=requestAnimationFrame(tick)
    if(hasModal()){stops();return}
    if(phase==='race'||phase==='ready') {
      timeNow+=delta
      if(phase==='race'&&rolling){
        pending+=delta
        while(pending>=DT&&phase==='race'){pending-=DT;step()}
      }
      live()
      if(phase==='bend')view.draw({...f,steer:0},'yoke',f.t)
      else view.draw(f,'lead',phase==='ready'?timeNow:f.t)
      if(frames<50){
        spent+=delta
        if(++frames===50&&spent>1.54)view.lowerQuality()
      }
    } else if(phase==='review'&&(play||changed)) {
      if(play)playback=Math.min(history.length-1,playback+rate*delta/DT)
      if(playback>=history.length-1){play=false;playButton()}
      const frame=history[Math.floor(playback)]
      const info=$$('.sc-telemetry span')
      text($('.sc-telemetry b'),stages[stage(frame.s)])
      text(info[0],'车距 '+(frame.lead-frame.s).toFixed(1)+' 米')
      text(info[1],'回摆 '+Math.round(Math.abs(frame.tilt)*180/Math.PI)+'°')
      const gap=frame.lead-frame.s
      text(stat.observation,angle==='yoke'?'两牛转向时，木犋跟着转，车辕仍连在车上。':
        angle==='side'? Math.abs(frame.tilt)>.04?'看车顶和垂穗，牛已转向，车架还在回摆。':'高架落在底板上，绳结把上下两节连在一起。':
        gap>12.2?'两队渐远，前队的旗子是跟队参照。':gap<7.8?'车辕前方已靠近前队，收步能留出距离。':'前队有旗牌、伞和锣鼓，彩车跟着社火队同行。')
      slider.value=Math.floor(playback)
      text(stat.replay,time(frame.t))
      view.draw(frame,angle,frame.t)
    }else if(changed){
      if(phase==='puzzle')placeTags(view.draw(f,'match',f.t))
      else if(phase==='bend')view.draw({...f,steer:Number(steerBar.value)*.005},'yoke',f.t)
      else view.draw(f,'lead',f.t)
    }
    changed=false
  }
  tick(performance.now())
  return ()=>{observer.disconnect();cancelAnimationFrame(animation);view.dispose()}
}
