import {kitchen} from './kitchen.js'
import {instrument,performer,studioArt,ensemble,svg,each,key,strip} from './stage-masters.js'
import {instrumentViews} from './stage-instruments.js'
import {operaActor,towerLion} from './theatre-actors.js'

const lesson=(title,goal,help)=>({title,goal,help})
export const soloLessons={
  copper:lesson('铜沿找平','读铜沿的高低，选轻锤或重锤修平','看锅口放大图。轻锤下一格，重锤下两格。先修高处，再用轻锤收边。锅口齐到金线就停手。格数只用于练习。'),
  glass:lesson('转杆匀吹','带着吹杆转动，让玻璃泡均匀长大','按住转轮顺着圆周转两圈，也可以顺次点各个刻度。转动时自动吹气。游戏分段显示吹制效果。'),
  noodles:lesson('一片三棱','调整面叶的横截面，削出三片柳叶面','各处点一下减薄一层，最薄后回到最厚。看虚线，面叶要两边薄、中间厚。对齐后飞面入锅。'),
  jinju:lesson('双翎亮相','让演员从摆动中定住三个亮相姿态','拖动身段尺，让演员和金色身影叠合。等双翎不再摆动，点亮相。三种姿态只用于练习。'),
  puju:lesson('梆点托腔','给两句练习唱腔补上枣梆','看唱腔上的重音记号，点下方对应的格子放梆点。再点取消，配好后听合奏。谱例只用于这次练习。'),
  lion:lesson('高台定势','调好前后重心，让狮子稳在高台','根据台面下方的重心标记，点向前或向后移重心，回到金区后定势。这是平衡游戏，请勿模仿高台动作。'),
  parasol:lesson('扇风来逗趣','找到穿插在秧歌队中的丑角扇风','在队里找戴丑角脸妆的扇风。打鼓手挎鼓，拉花手持折扇。每次换场，扇风的位置也会变。'),
  sheng:lesson('笙管对听','配对音高相同的参照音与笙音','先点一根参照管，再点下方同一音高的笙管。留意音高线，不要只看管子的位置。音高和管数是游戏示意。'),
  suona:lesson('吐音拖腔','轻点吐短音，按住吹长音','看短点和长线，用手指、鼠标或空格键控制时长。长音要保持到刻线后再放开。'),
  cymbals:lesson('合镲止振','击镲后分开留音，贴合收音','轻点两片镲让它们碰响后分开，按住则让镲面相贴止振。听长短两种余音，按谱完成四声。'),
  power:lesson('四响齐收','把锣、鼓、铙、镲的尾拍调齐','点各行的最后一拍，四行都到金线为止。注意金线位置会变。点齐奏听四声怎样一起收住。')
}
export function solo(root,game,api){
  const {id}=game,{title,goal}=soloLessons[id]
  const ctrl=new AbortController(),signal=ctrl.signal,timers=new Set()
  let done=false
  const on=(el,type,fn)=>el.addEventListener(type,e=>{if(!done)fn(e)},{signal})
  function wait(ms,fn){
    const t=setTimeout(()=>{timers.delete(t);if(!signal.aborted)fn()},ms)
    timers.add(t)
  }
  root.innerHTML='<section class="sm sm-'+id+' solo" data-solo="'+id+'">'+studioArt()+
    '<div class="sm-frame"><header><small>'+game.city+' · 原创练习</small><h2>'+title+'</h2><output></output></header>'+
    '<p class="sm-goal">'+goal+'</p><div class="sm-play"></div><div class="sm-tip" role="status"></div></div></section>'
  const find=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)]
  const board=find('.sm-play'),tip=find('.sm-tip'),meter=find('output')
  const say=(text,bad=false)=>{tip.textContent=text;tip.classList.toggle('warn',bad)}
  function update(n,total){
    meter.textContent=n+' / '+total
    meter.style.setProperty('--done',n/total*100+'%')
    if(!done&&n===total){
      done=true
      say('「'+title+'」已完成，准备答题。')
      wait(680,()=>api.win('完成了「'+title+'」的练习。'))
    }
  }
  const tap=fn=>on(board,'click',e=>{
    const b=e.target.closest('[data-sm]')
    if(b&&!b.disabled)fn(b.dataset.sm,b)
  })
  const play={copper:rim,glass:glassWheel,noodles:noodles,jinju:plumes,lion:lion,puju:clapper,parasol:jester,
    sheng:matchPitch,suona:voice,cymbals:voice,power:finale}[id]
  play({id,board,find,all,tap,on,wait,say,update,api,signal,sound:ensemble(api,signal),art:api.art(game)})
  instrumentViews(board,signal)
  const dispose=()=>{ctrl.abort();timers.forEach(clearTimeout);timers.clear()}
  api.signal.addEventListener('abort',dispose,{once:true})
  return dispose
}

import {vessel} from './kiln-studio.js'
function rim({board,find,all,tap,update,say,api}){
  const heights=[1,3,0,2,0,3,1],n=heights.length
  for(let i=n-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[heights[i],heights[j]]=[heights[j],heights[i]]
  }
  let force=1
  const pot='<path d="M12 39Q10 98 64 117H96Q150 98 148 39" stroke="#8d5429" fill="url(#sm-wood)"/><path d="M27 76Q80 108 133 76M46 102Q80 119 114 102" fill="none" stroke="url(#sm-gold)" stroke-width="4"/><ellipse cx="80" cy="39" rx="68" ry="24" fill="url(#sm-copper)" stroke="url(#sm-gold)" stroke-width="6"/><path d="M55 53L64 9H96L105 53Q83 70 55 53" fill="url(#sm-wood)"/><ellipse cx="80" cy="9" rx="16" ry="5" fill="#41201a" stroke="#ebbd79" stroke-width="3"/>'
  board.innerHTML='<div class="so-pot">'+svg(pot,'0 0 160 125')+'</div><div class="so-rim">'+each(n,i=>key(i,'铜沿第'+(i+1)+'段','<i></i>'))+'</div>'
  const subject=document.createElement('canvas')
  subject.width=480;subject.height=390;subject.style.cssText='height:100%;display:block;max-width:100%;margin:auto;object-fit:contain'
  if(vessel(subject.getContext('2d'),'copper',240,195,476,386))find('.so-pot').replaceChildren(subject)
  board.insertAdjacentHTML('beforeend','<div class="so-mallet">'+key('light','轻锤一格','轻锤 · 一格')+key('heavy','重锤两格','重锤 · 两格')+'</div>')
  const draw=()=>{
    all('.so-rim button').forEach((b,j)=>{
      b.style.setProperty('--steps',heights[j])
      b.dataset.height=heights[j]
      b.firstElementChild.textContent=heights[j]||'✓'
      b.setAttribute('aria-label','铜沿第'+(j+1)+'段，'+(heights[j]?'高出'+heights[j]+'层':'已齐'))
    })
    all('.so-mallet button').forEach((b,i)=>b.setAttribute('aria-pressed',i+1===force))
    update(10-heights.reduce((a,b)=>a+b),10)
  }
  say('先选锤。两格以上用重锤，余下一格轻锤收边。')
  tap(k=>{
    if(k==='light'||k==='heavy'){
      force=k==='light'?1:2
      say(force===1?'轻锤修一格，点细小的凸起。':'重锤修两格，找高出两格以上的铜沿。')
      draw();return
    }
    if(!heights[k])return say('这段已经齐了，换一处凸起。',true)
    if(heights[k]<force)return say('只差一格。换轻锤，别把锅口锤低了。',true)
    if(heights[k]===3&&force===1)return say('这处高三格，先用重锤修形再轻锤收边。',true)
    heights[k]-=force;api.tone((force===1?350:175)+Number(k)*47,.15,.06)
    say(heights[k]?'还差一格，换轻锤收边。':'这一段已平。')
    draw()
  })
  draw()
}
function glassWheel({board,find,all,on,tap,update,say,api}){
  let n=0,drag=null,last=-1
  board.innerHTML='<div class="so-wheel">'+svg('<circle cx="100" cy="100" r="79" fill="none" stroke="#f9e6c07a" stroke-width="2"/><g class="so-pipe"><rect x="97" y="16" width="6" height="80" fill="url(#sm-gold)"/><circle class="so-air" cx="100" cy="100" r="22" fill="url(#sm-jade)" stroke="#b6f6ed" stroke-width="2"/><ellipse cx="94" cy="90" rx="9" ry="4" fill="#fff8"/></g>','0 0 200 200')+
    each(8,i=>key(i,'转到第'+(i+1)+'格',i+1))+'</div>'
  const wheel=find('.so-wheel')
  const glass=document.createElement('canvas')
  glass.width=glass.height=320
  glass.style.cssText='position:absolute;inset:22%;width:56%;height:56%;pointer-events:none;transition:transform .14s linear'
  const glassContext=glass.getContext('2d')
  wheel.append(glass)
  all('.so-wheel button').forEach((el,i)=>{
    el.style.left=50+39*Math.sin(i*Math.PI/4)+'%'
    el.style.top=50-39*Math.cos(i*Math.PI/4)+'%'
  })
  const draw=()=>{
    find('.so-pipe').style.transform='rotate('+Math.max(0,n-1)*45+'deg)'
    find('.so-air').setAttribute('r',22+n*2)
    glassContext.clearRect(0,0,320,320)
    if(vessel(glassContext,'glass',160,160,106+n*9,156+n*7,n/16)){
      find('.so-air').style.visibility='hidden'
      glass.style.transform='rotate('+Math.max(0,n-1)*45+'deg)'
    }
    all('.so-wheel button').forEach((b,j)=>b.className=j===n%8?'sm-selected':j<n%8?'sm-good':'')
    update(n,16)
  }
  function spin(k,slide){
    if(n===16)return
    if(k!==n%8){if(!slide)say('顺着转，下一格是 '+(n%8+1)+'。',true);return}
    n++;api.tone(280+12*n,.17,.03)
    say(n<8?'第一圈 · 顺着刻度边吹边转。':'第二圈 · 玻璃泡继续长大。');draw()
  }
  function sweep(e){
    const b=wheel.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5
    const r=Math.hypot(x,y)
    if(r<.2||r>.61){last=-1;return}
    const i=(8+Math.round(Math.atan2(x,-y)*4/Math.PI))%8
    if(i===last)return
    const step=(i-last+8)%8
    if(last>=0&&step>=2&&step<=3)for(let j=1;j<step;j++)spin((last+j)%8,true)
    if(last>=0&&step>5)say('方向反了，沿亮起的刻度顺时针转。',true)
    spin(i,last>=0)
    last=i
  }
  on(wheel,'pointerdown',e=>{
    if(drag!==null||e.button)return
    e.preventDefault()
    drag=e.pointerId;wheel.setPointerCapture(drag)
    last=-1;sweep(e)
  })
  on(wheel,'pointermove',e=>{
    if(drag!==e.pointerId||!e.buttons)return
    sweep(e)
  })
  on(wheel,'lostpointercapture',()=>{drag=null})
  tap(k=>{if(document.activeElement===find('[data-sm="'+k+'"]'))spin(+k,true)})
  say('从 1 开始，顺着刻度划或点两圈，转动时吹气。');draw()
}
function noodles({board,find,all,tap,say,update,wait,api}){
  const profiles=[[2,2,3],[3,1,2],[2,1,3]]
  let n=0,busy=false
  board.innerHTML='<div class="so-slice">'+svg('<image class="so-noodle" x="-45" y="-105" width="390" height="390"/><path fill="url(#sm-hide)" class="so-leaf"/><path d="M18 152L109 120L200 152" fill="none" stroke="#85401d" stroke-width="4"/><path d="M18 152L109 120L200 152" fill="none" stroke="#fff5cc" stroke-width="2.5" stroke-dasharray="6 4"/>','0 0 300 180')+'</div>'+
    strip(['左边','中间','右边'].map((v,j)=>key(j,v)).join(''))+strip(key('cut','削面入锅','削面入锅','sm-primary'))
  const draw=()=>{
    const [a,b,c]=profiles[n]
    const pic=document.createElement('canvas')
    pic.width=pic.height=600
    if(kitchen(pic.getContext('2d'),'slice'+a+b+c,300,300,600/1.3))
      find('.so-noodle').setAttribute('href',pic.toDataURL())
    else find('.so-leaf').setAttribute('d','M18 '+(168-16*a)+'L109 '+(168-16*b)+'L200 '+(168-16*c)+'L200 162H18Z')
    profiles[n].forEach((v,j)=>find('[data-sm="'+j+'"]').textContent=['左边','中间','右边'][j]+' · '+v)
    update(n,3)
  }
  tap(k=>{
    if(busy)return
    const p=profiles[n]
    if(k==='cut'){
      if(p.join('')!=='131')return say('两边薄到 1，中间厚到 3，沿虚线削。',true)
      busy=true
      find('.so-slice').classList.add('so-flying')
      api.tone(421,.19,.05)
      say('这一片中间起棱，边上轻薄。换下一片。')
      if(++n===3)return update(n,3)
      return wait(400,()=>{find('.so-slice').classList.remove('so-flying');busy=false;draw()})
    }
    p[k]=p[k]===1?3:p[k]-1
    say(p.join('')==='131'?'三棱形对齐，削面入锅。':'点一下减一层，1 再点回到 3。')
    api.tone(345,.055,.05);draw()
  })
  say('点各处减薄，最薄后回到厚面。中间要留棱。');draw()
}

const actorCanvas='<canvas class="so-figure" width="800" height="800" aria-hidden="true"></canvas>'
function plumes({board,find,on,wait,tap,say,update,sound,signal}){
  const poses=[-4,3,-2]
  let step=0,still=true,revision=0,frame,start=0
  board.innerHTML='<div class="so-plumes"><div>'+actorCanvas+'</div><div>'+actorCanvas+'</div></div>'+
    '<div class="sm-slider">左<input type="range" aria-label="调节身段" min="-5" max="5" value="0">右</div>'+strip(key('pose','亮相','亮相','sm-primary'))
  const range=find('.sm-slider input'),actor=find('.so-plumes>div:last-child')
  const gold=find('.so-plumes>div'),target=gold.firstChild.getContext('2d'),player=actor.firstChild.getContext('2d')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  function pose(c,value,lag=0){
    const turn=value/5
    c.clearRect(0,0,800,800)
    const tips=[-1,1].map(s=>[400+278*s+turn*58+lag,262+turn*s*74+lag*s*.5])
    operaActor(c,{x:400,y:745,turn,scale:2.23,tips,pose:Math.abs(turn)})
  }
  function swing(now){
    const u=Math.min(1,Math.max(0,(now-start)/320))
    pose(player,+range.value,54*Math.sin(u*2*Math.PI)*(1-u))
    if(u<1&&still===false)frame=requestAnimationFrame(swing)
  }
  signal.addEventListener('abort',()=>cancelAnimationFrame(frame),{once:true})
  function draw(){
    const diff=poses[step]-range.value
    actor.style.setProperty('--pose',range.value)
    if(gold.style.getPropertyValue('--pose')!==String(poses[step])){
      gold.style.setProperty('--pose',poses[step])
      pose(target,poses[step])
    }
    pose(player,+range.value)
    say(diff?(diff<0?'再往左一点。':'再往右一点。'):still?'定住了，点「亮相」。':'双翎还在摆动，等一等。')
  }
  on(range,'input',()=>{
    still=false
    const version=++revision
    cancelAnimationFrame(frame)
    draw()
    start=performance.now()
    if(!reduce)frame=requestAnimationFrame(swing)
    wait(320,()=>{if(version===revision){still=true;cancelAnimationFrame(frame);draw()}})
  })
  tap(()=>{
    if(!still||Number(range.value)!==poses[step])return say('先对准金影，等翎子收住再亮相。',true)
    sound('锣')
    update(++step,3)
    if(step<3)draw()
  })
  draw();update(0,3);say('拖动身段尺，让演员向左靠近金影。')
}
function lion({board,find,tap,say,update,sound}){
  const balances=[3,-4,5]
  let i=0
  board.innerHTML='<div class="so-lion"><div>'+actorCanvas+'</div></div><div class="so-balance"><i></i></div>'+
    strip(key('left','向左','向左')+key('pose','定势','定势','sm-primary')+key('right','向右','向右'))
  const c=find('.so-lion canvas').getContext('2d')
  function draw(){
    const b=balances[i]
    find('.so-lion>div').style.setProperty('--lean',b)
    c.clearRect(0,0,800,800)
    towerLion(c,{x:400,y:786,scale:2.68,look:b/5,time:b*.25,open:b?.46:.9,crouch:Math.abs(b)*.12})
    find('.so-balance i').style.left=50+b*9+'%'
    say(b?'狮身偏'+(b>0?'右，向左':'左，向右')+'移重心。':'高台上稳住了，点「定势」。')
  }
  tap(k=>{
    if(k==='pose'){
      if(balances[i])return say('还在摇晃，把重心移进中央金区。',true)
      sound('锣')
      update(++i,3)
      if(i<3)draw()
    }else{
      balances[i]=Math.max(-5,Math.min(5,balances[i]+(k==='left'?-1:1)))
      sound('鼓');draw()
    }
  })
  draw();update(0,3)
}
function jester({board,tap,say,update,sound}){
  let n=0,roles=[]
  function draw(){
    const old=roles.indexOf(2),total=[4,6,8][n]
    roles=Array.from({length:total},(_,j)=>(j+n)%2)
    const p=Math.floor(Math.random()*(total-1))
    roles[p>=old?p+1:p]=2
    board.innerHTML='<div class="so-crowd" style="--count:'+total/2+'">'+roles.map((v,j)=>key(j,'第'+(j+1)+'位角色',svg(performer(v)))).join('')+'</div>'
  }
  tap(k=>{
    const role=roles[k]
    sound(['鼓','笛','枣梆'][role])
    if(role!==2)return say(role?'这位是拉花，手里有展开的折扇。':'这位是打鼓，看看脸上有白色丑角妆的。',true)
    say('扇风登场！他又跑到哪儿去了？')
    update(++n,3)
    if(n<3)draw()
  })
  say('点出脸上画着白色丑角妆的「扇风」。');draw();update(0,3)
}
function matchPitch({board,all,tap,find,update,say,sound}){
  let chosen=-1,count=0
  const notes=[330,392,494,587],cols=[0,1,2,3,2,0,3,1]
  board.innerHTML='<div class="so-match">'+['参照音','笙管'].map((v,row)=>'<b>'+v+'</b><div>'+each(4,j=>{
    const i=j+row*4
    return key(i,v+(j+1)+'，音高第'+(cols[i]+1)+'档',instrument('笙')+'<i style="--tone:'+cols[i]+'"></i>')
  })+'</div>').join('')+'</div>'
  const keys=all('.so-match button')
  tap((k,el)=>{
    k=+k
    sound('笙',notes[cols[k]])
    if(k<4){
      if(chosen>=0)keys[chosen].className=''
      chosen=k;el.className='sm-selected';say('听笙音，在下排找同样高的声音。')
      return
    }
    if(chosen<0)return say('先在上排选一个参照音。',true)
    if(cols[chosen]!==cols[k])return say('这根笙管的音'+(cols[k]>cols[chosen]?'偏高':'偏低')+'，比较金线的位置。',true)
    el.disabled=keys[chosen].disabled=true
    el.className=keys[chosen].className='sm-good'
    chosen=-1;say('这一对合音了，继续对听。')
    update(++count,4)
  })
  update(0,4);say('上排选参照音，下排找同音高的笙管。金线提示音高。')
}
function clapper({board,all,tap,say,update,sound,wait}){
  const bars=[[0,2,4],[0,1,3,5]],pitch=[330,392,494,392,440,330]
  let row=0,busy=false
  const marked=new Set()
  function draw(){
    board.innerHTML='<div class="so-clapper">'+instrument('枣梆')+'<div>'+each(6,j=>'<span style="--h:'+pitch[j]+'">'+(bars[row].includes(j)?'重':'轻')+'</span>')+
      each(6,j=>key(j,'第'+(j+1)+'拍','·'))+'</div></div>'+strip(key('play','合奏','合奏','sm-primary'))
  }
  tap((k,el)=>{
    if(busy)return say('正在合奏，听完这句再放梆点。')
    if(k!=='play'){
      k=+k
      if(marked.has(k))marked.delete(k)
      else{marked.add(k);sound('枣梆')}
      el.classList.toggle('sm-selected',marked.has(k))
      el.textContent=marked.has(k)?'梆':'·'
      say('梆点配好后，点合奏。')
      return
    }
    busy=true
    const labels=all('.so-clapper span')
    pitch.forEach((hz,j)=>wait(j*320,()=>{
      labels[j].classList.add('sm-lit')
      wait(250,()=>labels[j].classList.remove('sm-lit'))
      sound('歌',hz)
      if(marked.has(j))sound('枣梆')
    }))
    wait(1920,()=>{
      busy=false
      const miss=pitch.findIndex((_,i)=>marked.has(i)!==bars[row].includes(i))
      if(miss>=0)return say('第 '+(miss+1)+' 拍'+(marked.has(miss)?'留空，点一下去掉梆点。':'是重音，补一个梆点。'),true)
      say('梆点托住了唱腔，换一句再来。')
      update(++row,2)
      if(row<2){marked.clear();draw()}
    })
  })
  draw();say('在每个「重」下方放一记枣梆，再点合奏。');update(0,2)
}

function voice({id,board,on,find,all,say,update,sound,api,signal}){
  const horn=id==='suona'
  const phrase=horn?[0,0,1,0,1]:[0,1,1,0],names=horn?['短','长']:['留音','止振']
  const control=horn?'按住吹奏':'击镲'
  let started=null,n=0,fade=null
  board.innerHTML='<div class="sm-line">'+phrase.map(l=>'<span>'+names[l]+'</span>').join('')+'</div>'+
    key('play',control,instrument(horn?'唢呐':'镲')+'<span></span><b>'+control+'</b>','so-hold')
  const button=find('.so-hold'),labels=all('.sm-line span')
  function draw(){
    labels.forEach((el,i)=>el.className=i<n?'played':i===n?'next':'')
    update(n,phrase.length)
  }
  function ring(){
    if(api.muted?.()||!window.AudioContext||!api.audio)return ()=>{}
    const ctx=api.audio(),time=ctx.currentTime,bus=ctx.createGain()
    bus.connect(ctx.destination)
    bus.gain.value=.9
    ;(horn?[1,2,3,4]:[1,1.43,2.08,3.19,4.64]).forEach((r,i)=>{
      const osc=ctx.createOscillator(),vol=ctx.createGain()
      osc.frequency.value=(horn?[440,494,587,494,440][n]:610)*r
      vol.gain.setValueAtTime(0,time)
      vol.gain.linearRampToValueAtTime(.079/(1+.58*i),time+.008)
      vol.gain.exponentialRampToValueAtTime(horn?.041/(1+.58*i):.00001,time+(horn?3:1.7))
      osc.connect(vol).connect(bus)
      osc.start(time);osc.stop(time+3.01)
    })
    signal.addEventListener('abort',()=>bus.disconnect(),{once:true})
    return ()=>bus.gain.setTargetAtTime(0,ctx.currentTime,.012)
  }
  function start(){
    if(started!=null)return
    started=performance.now()
    button.classList.add('active')
    fade?.();fade=ring()
    say(horn?'保持到金条填满就是长音。':'轻点分开留音，按到金条填满止振。')
  }
  function end(cancel){
    if(started==null)return
    const held=performance.now()-started>=420
    started=null
    button.classList.remove('active')
    if(held||horn||cancel)fade?.()
    if(cancel)return say('这一声已取消，再来一次。')
    if(+held!==phrase[n])return say(held?'这一下轻点就好。':'再按久一点，金条满了再松。',true)
    n++
    say(names[+held]+' · 接着演奏下一声。')
    draw()
  }
  on(button,'pointerdown',e=>{
    if(!e.isPrimary||e.button)return
    button.setPointerCapture(e.pointerId);start()
  })
  on(button,'pointerup',e=>{if(e.isPrimary)end(false)})
  on(button,'lostpointercapture',()=>end(true))
  on(button,'contextmenu',e=>e.preventDefault())
  on(button,'keydown',e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)start()}})
  on(button,'keyup',e=>{if([' ','Enter'].includes(e.key))end(false)})
  on(button,'blur',()=>end(true))
  draw()
  say(horn?'短音轻点，长音按到金条满再松。':'轻点留住余音，长按让镲面贴合止振。')
}
function finale({board,tap,find,sound,wait,say,update}){
  const names=['锣','鼓','铙','镲'],rows=[[2,3,6,1],[5,6,3,4]],ends=[4,2]
  let n=0,busy=false
  function draw(){
    board.innerHTML='<div class="so-tail">'+names.map((v,i)=>'<div>'+instrument(v)+each(6,j=>key(i+'-'+(j+1),v+'收在第'+(j+1)+'拍',j<rows[n][i]?'●':'·',(j+1===ends[n]?'so-goal ':'')+(j<rows[n][i]?'sm-good':'')))+'</div>').join('')+'</div>'+strip(key('play','齐奏','齐奏','sm-primary'))
    say('点每行的最后一拍，四行都留到第 '+ends[n]+' 拍。')
  }
  draw();update(0,2)
  tap(k=>{
    if(busy)return say('听听这次有没有一起收住。')
    const lengths=rows[n]
    if(k!=='play'){
      const [i,v]=k.split('-').map(Number)
      lengths[i]=v;sound(names[i]);draw();return
    }
    busy=true
    const length=Math.max(...lengths)
    for(let j=0;j<length;j++)wait(330*j,()=>{
      names.forEach((v,i)=>{
        if(j>=lengths[i])return
        sound(v)
        const el=find('[data-sm="'+i+'-'+(j+1)+'"]')
        el.classList.add('sm-lit')
        wait(280,()=>el.classList.remove('sm-lit'))
      })
    })
    wait(length*330,()=>{
      busy=false
      const wrong=lengths.findIndex(v=>v!==ends[n])
      if(wrong>=0)return say(names[wrong]+'要收在第 '+ends[n]+' 拍，对准金线。',true)
      update(++n,2)
      if(n<2)draw()
    })
  })
}
