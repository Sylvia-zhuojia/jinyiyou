import { puppetPainter, scenery, curtain, lantern, lampFixture } from './shadow-art.js'
import {Vector3} from 'three'
import './shadow.css'

const limit = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
const mix = (x, y, a) => x + (y - x) * a
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y)
const names = ['身签 · 过门','右签 · 接灯','左签 · 挑帘']
const start = [{x:-188,y:0},{x:70,y:-97},{x:-69,y:-82}]
const home = {x:95,y:0}, rise = {x:207,y:-245}, cord = {x:5,y:-220}, drop = {x:-30,y:-168}
function read(track,t) {
  let i=0, j=track.length-1
  while(i<j) {
    const m=(i+j)>>1
    if(track[m].t<t) i=m+1
    else j=m
  }
  if (i===0||track[i].t<=t) return track[i]
  const a=track[i-1], b=track[i], f=(t-a.t)/(b.t-a.t)
  return { x:mix(a.x,b.x,f), y:mix(a.y,b.y,f) }
}
function reach(loc, pos, side) {
  const x=pos.x-loc.x-side*17, y=pos.y-loc.y+164
  const r=Math.hypot(x,y)
  const k=limit(r,15,135)/(r||1)
  return {x:side*17+x*k,y:y*k-164}
}
const add = (a,b) => ({x:a.x+b.x,y:a.y+b.y})
export default function mount(root, api) {
  const tier=api.level||1
  const {signal,icon} = api
  root.innerHTML = `<div class="sx-ly">
    <div class="ly-stage"><canvas aria-label="纸窗戏台"></canvas>
      <div class="ly-badge">过门接灯</div>
      <button data-a="light" title="移动光源" aria-label="移动光源">${icon('Sun',19)}</button>
      <div class="ly-hint" aria-live="polite"></div>
    </div>
    <div class="ly-console">
      <div class="ly-tracks">${names.map((name,i)=>`<button data-i="${i}"><i></i>${name}</button>`).join('')}</div>
      <div class="ly-transport">
        <button data-a="redo" title="本签重录" aria-label="本签重录">${icon('RotateCcw',19)}</button>
        <button data-a="play">${icon('Play',18)}台前回放</button>
        <button data-a="next" hidden>${icon('RefreshCw',17)}再演一场</button>
      </div>
    </div>
  </div>`
  const $=s=>root.querySelector(s), canvas=$('.ly-stage canvas')
  const c=canvas.getContext('2d'), backdrop=document.createElement('canvas')
  const actors=document.createElement('canvas'),a=actors.getContext('2d')
  const source=new Vector3(),board=new Vector3()
  const paint=puppetPainter(), hint=$('.ly-hint'), play=$('[data-a="play"]')
  const trackButtons = [...root.querySelectorAll('.ly-tracks button')]
  const next=$('[data-a="next"]'), light=$('[data-a="light"]')
  const tracks=start.map(pos=>[{...pos,t:0}])
  const done=[false,false,false]
  let active=0, t=0, running=false, playing=false, front=false, win=false
  let heldAt=Infinity, pulledAt=Infinity, level=tier-1, handoff={x:198,y:[-167,-208,-109][level]}
  let posed=tier===1,balanced=tier<3
  let lifted=false, cue=0, movement=0, startDrag, lastNoteIndex=-1
  let id=null, offset, raf, frame=0, lampMode=false, lamp=0, lightX=0,shown=0
  let w,h,scale,line,top,px,half, lastNote=0, redraw=true
  const now=()=>performance.now()
  const all=()=>done.every(Boolean)
  const duration=()=>Math.max(...tracks.map(tr=>tr.at(-1).t))
  function gripAt(index){
    const body=read(tracks[0],t)
    return index===0?{x:body.x,y:body.y-128}:add(body,read(tracks[index],t))
  }
  function targetAt(step){
    return [{x:-44,y:-204},posed?{x:95,y:-128}:{x:0,y:-196},handoff,balanced?rise:{x:224,y:-172},cord,drop][step]
  }
  function prompt(){
    if(lampMode){api.guide?.(cue,'[data-a="light"]');return}
    if(all()&&front){api.guide?.(6,'.ly-transport [data-a=play]');return}
    if(front||done[active]){
      const resume=done.indexOf(false)
      api.guide?.(all()?6:cue,all()?'[data-a="play"]':`[data-i="${resume}"]`)
      return
    }
    cue=active===0?+lifted:active===1?(heldAt===Infinity?2:3):(pulledAt===Infinity?4:5)
    const k=cue,index=active
    api.guide?.(k,()=>{
      const b=canvas.getBoundingClientRect(),a=gripAt(index),goal=targetAt(k)
      return {x:b.left+w/2+a.x*scale,y:b.top+line+a.y*scale,toX:b.left+w/2+goal.x*scale,toY:b.top+line+goal.y*scale}
    })
  }
  const say=s=>{if(hint.textContent!==s)hint.textContent=s}
  function resize() {
    w=canvas.clientWidth;h=canvas.clientHeight
    if(!w||!h)return
    px=Math.min(devicePixelRatio||1,2.25,2304/w)
    canvas.width=backdrop.width=Math.round(w*px)
    canvas.height=backdrop.height=Math.round(h*px)
    scale=Math.min(w/787,h/525)
    actors.width=Math.max(2,Math.floor(848*Math.min(2.5,scale*px)))
    actors.height=Math.max(1,Math.round(actors.width*412/848))
    line=h/2+173*scale
    half=w/(2*scale);top=-line/scale
    const bg=backdrop.getContext('2d')
    bg.setTransform(px*scale,0,0,px*scale,w*px/2,line*px)
    scenery(bg,half,top,(h-line)/scale)
    redraw=true
  }
  function help(){
    if(lampMode)return say('灯位试演 · 影随灯移，远近虚实')
    if(playing)return say('台前 · 过门接灯')
    if(front)return say(all()?'纸窗映灯影 · 孝义皮腔以唢呐主伴奏':'台前试演 · 还能接着排练')
    if(done[active])return say(all()?'三签已齐 · 随时合演':`这一签已录好 · ${names[done.indexOf(false)].slice(0,2)}待演`)
    if(!active)return say(lifted?(posed?'越过门槛 · 落脚':'先在门槛上方绿圈亮相'):'一过门 · 抬脚')
    if(active===1&&heldAt!==Infinity&&!balanced)return say('灯已在手 · 先平举到右侧绿圈')
    if(active===1)return say(heldAt===Infinity?'二接灯 · 灯柄在前':'灯已在手 · 举灯照路')
    say(pulledAt===Infinity?'三挑帘 · 金珠垂悬':'帘穗在手 · 好戏开场')
  }
  function ui() {
    trackButtons.forEach((el,i)=>{
      el.classList.toggle('ly-ok',done[i])
      el.setAttribute('aria-pressed',String(!front&&active===i))
      el.disabled=i>0&&!done[i-1]
    })
    play.innerHTML=playing?icon('Pause',18)+'暂停':front&&!all()?icon('ArrowLeft',18)+'继续操演':icon('Play',18)+(front&&t<duration()?'继续回放':'台前回放')
    play.disabled=!duration()
    next.hidden=!win
    light.setAttribute('aria-pressed',String(lampMode))
    light.title=lampMode?'回到戏台':'移动光源'
    light.setAttribute('aria-label',light.title)
    light.innerHTML=icon(lampMode?'X':'Sun',19)
    $('.ly-badge').textContent=front?'台前 · 过门接灯':['过门接灯','第二场 · 高灯','第三场 · 低灯'][level]
    help();prompt();redraw=true
  }
  function select(i) {
    if(i>0&&!done[i-1])return
    active=i; playing=front=lampMode=false; id=null
    running=i>0&&!done[i]&&tracks[i].length===1
    t=running?0:duration()
    if(!done[i]&&!running)t=tracks[i].at(-1).t
    ui()
  }
  function reset(i) {
    if(i>0&&!done[i-1])return
    done[i]=false
    if(i===0){lifted=false;posed=tier===1}
    if(i===1){heldAt=Infinity;balanced=tier<3}
    if(i===2)pulledAt=Infinity
    tracks[i]=[{...start[i],t:0}]
    select(i)
    if(done.some(Boolean))say(`${names[i].slice(0,2)}重录 · 其余已录好的签保留`)
  }
  function replay() {
    if(!duration())return
    if(front&&!playing&&!all()){select(done.indexOf(false));return}
    if (playing) playing=false
    else {
      if(!front||t>=duration())t=0
      lastNoteIndex=-1
      playing=true
    }
    running=lampMode=false;front=true; id=null;ui()
  }
  function commit() {
    done[active]=true; id=null
    // Rehearsing a replacement track preserves the later events' timing
    // relative to the end of this gesture.
    for(let i=active+1;i<3;i++){
      if(!done[i])continue
      const offset=tracks[i-1].at(-1).t-tracks[i][1].t
      tracks[i].slice(1).forEach(p=>p.t+=offset)
      if(i===1)heldAt+=offset
      if(i===2)pulledAt+=offset
    }
    api.tone([392,523,659][active],.3)
    api.learn?.(['rod','lamp','voice'][active])
    if(all()) { front=false;replay() }
    else select(done.findIndex(d=>!d))
  }
  function push(p) {
    const tr=tracks[active], prev=tr.at(-1)
    t=Math.max(t,prev.t+Math.max(5,distance(prev,p)*2.5))
    tr.push({...p,t})
    running=true;redraw=true
    if(play.disabled)play.disabled=false
  }
  function move(target, released=false) {
    const pos=read(tracks[0],t)
    if(active===0) {
      let x=limit(target.x,-266,155), y=limit(target.y,-84,0)
      if(!posed&&Math.abs(x)<=28&&y<=-49){
        posed=true;api.tone(415,.12);prompt()
      }
      if(!posed)x=Math.min(x,28)
      const cross=Math.min(pos.x,x)<58&&Math.max(pos.x,x)>-94
      if(!lifted&&y<=-42){
        lifted=true;prompt()
        api.tone(330,.085,.04)
      }else if(lifted&&x<-94&&y>-42){
        lifted=false;prompt()
      }
      if(cross&&y>-42&&pos.y>-42) {
        x=pos.x<0?Math.min(-94,x):Math.max(58,x)
        say('脚尖碰到门槛了，往上提一提')
        if(now()-lastNote>350){api.tone(139,.1);lastNote=now()}
      } else {
        if(cross&&x>-94&&x<58)y=Math.min(y,-43)
        if(x>58) say('门槛已过 · 落脚')
        else help()
      }
      // Keep the recorded feet above the sill even for sparse pointer events.
      if(x>=58&&pos.x<58&&pos.y<=-42&&y>-42)push({x:58,y:-43})
      if(pos.x<=-94&&x>-94&&pos.y>-42&&y<=-42)push({x:-94,y:-43})
      if(x>=58&&lifted&&Math.abs(y)<(released?34:12)){
        push({x:home.x,y:0});commit();return
      }
      push({x,y})
      return
    }
    const right=active===1
    const holding=Number.isFinite(right?heldAt:pulledAt)
    const mark=right?(holding?targetAt(3):handoff):(holding?drop:cord)
    const p=reach(pos,target,right?1:-1)
    const radius=level===1?20:level===2?24:28
    const close=distance(add(pos,p),mark)<radius && distance(pos,home)<4
    if(close) {
      push(reach(pos,mark,right?1:-1))
      if(right&&holding&&!balanced){
        balanced=true;api.tone(554,.14);help();prompt();return
      }
      if(holding) {commit();return}
      if(right)heldAt=t
      else pulledAt=t
      api.tone(right?494:587,.17);help();prompt()
    } else {
      if (distance(pos,home)>4) say('脚步尚未停稳')
      else help()
      push(p)
    }
  }
  function point(e) {
    const b=canvas.getBoundingClientRect()
    return {x:(e.clientX-b.left-w/2)/scale,y:(e.clientY-b.top-line)/scale}
  }
  function alterLight(p) {
    lightX=limit(p.x/half,-.85,.85);lamp=limit(-(p.y+160)/300,-.39,.66);redraw=true
  }
  canvas.addEventListener('pointerdown',e=>{
    if(id!==null||e.button!==0)return
    const q=point(e)
    if(lampMode) {id=e.pointerId;canvas.setPointerCapture(id);alterLight(q);return}
    if(front){replay();return}
    if(done[active]){help();return}
    const pos=read(tracks[0],t),grip=gripAt(active)
    if(distance(q,grip)>Math.max(42,24/scale)&&!(
      active===0&&Math.abs(q.x-pos.x)<54&&q.y>pos.y-260&&q.y<pos.y-20
    )){
      say(`还没握住${names[active].slice(0,2)} · 签柄在金圈中`);return
    }
    if(active&&t<tracks[active-1].at(-1).t) {
      t=tracks[active-1].at(-1).t
    }
    id=e.pointerId;canvas.setPointerCapture(id)
    const pt=active?grip:pos
    offset={x:pt.x-q.x,y:pt.y-q.y}
    movement=0;startDrag=q
    help()
  },{signal})
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerId!==id)return
    if(lampMode)alterLight(point(e))
    else {
      const p=point(e)
      const moved=movement>4
      movement=Math.max(movement,distance(p,startDrag))
      if(!moved&&movement>4)push(read(tracks[active],t))
      if(movement>4)move(add(p,offset))
    }
  },{signal})
  function end(e){
    if(e.pointerId!==id)return
    if(!lampMode&&movement>4&&e.type==='pointerup')move(add(point(e),offset),true)
    if(!lampMode&&movement<=4&&e.type==='pointerup')say(`${names[active].slice(0,2)}停在原处 · 绿圈是目标`)
    if(e.type==='pointercancel')say('签子已停稳 · 可以原地接着演')
    id=null
  }
  canvas.addEventListener('pointerup',end,{signal})
  canvas.addEventListener('pointercancel',end,{signal})
  canvas.addEventListener('lostpointercapture',end,{signal})
  root.querySelector('.ly-console').addEventListener('click',e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    if(btn.dataset.i!==undefined)select(+btn.dataset.i)
    else if(btn===play)replay()
    else if(btn===next){
      level=(level+1)%3;handoff={x:198,y:[-167,-208,-109][level]}
      posed=tier===1;balanced=tier<3
      lifted=win=false;done.fill(false);heldAt=pulledAt=Infinity
      tracks.forEach((_,i)=>tracks[i]=[{...start[i],t:0}]);select(0)
    }else reset(active)
  },{signal})
  light.addEventListener('click',()=>{
    lampMode=!lampMode;playing=false;id=null
    if(lampMode)api.learn?.('lamp')
    ui()
  },{signal})
  window.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||document.querySelector('[aria-modal="true"],dialog[open]'))return
    if(e.key===' '&&!e.target.closest?.('button')){e.preventDefault();replay()}
    if(['1','2','3'].includes(e.key))select(+e.key-1)
  },{signal})
  function lineTo(a,b,tone,width) {
    c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y)
    c.lineWidth=width;c.strokeStyle=tone;c.stroke()
  }
  function bamboo(g,index) {
    const end=new Vector3(g.x+[-107,50,-62][index],48,132)
    const tip=new Vector3(g.x,g.y,6)
    const point=u=>{
      const p=tip.clone().lerp(end,u),k=830/(830-p.z)
      return {x:p.x*k,y:(p.y+100)*k-100}
    }
    const shaft=point(1),grasp=point(.76)
    const wide=active===index?6.2:4.8
    lineTo(g,shaft,'#3a1b15',wide)
    lineTo(g,shaft,active===index?'#ffca63':'#c08d52',wide-2.3)
    lineTo(grasp,shaft,'#321517',wide*1.95)
    lineTo(grasp,shaft,'#933a22',wide*1.46)
    for(const j of [.14,.37,.62,.78,.83,.91,.96]){
      lineTo(point(j),point(j+.012),j<.75?'#805435':'#e7b969',j<.75?wide:wide*1.84)
    }
  }
  function ring(p,r,color,line,fill) {
    c.beginPath();c.arc(p.x,p.y,r,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=line
    if(fill){c.fillStyle=fill;c.fill()}
    c.stroke()
  }
  function guide(a,target,stamp) {
    const r=Math.max(23,15/scale), pulse=Math.sin(stamp/285)
    const dx=target.x-a.x,dy=target.y-a.y
    c.save()
    c.lineCap='round'
    c.setLineDash([4,9]);c.lineDashOffset=-stamp/49
    c.beginPath();c.moveTo(a.x,a.y)
    if(!active&&a.x<-65)c.bezierCurveTo(-156,-244,-89,-227,target.x,target.y)
    else c.lineTo(a.x+dx,a.y+dy)
    c.strokeStyle='#7e351f';c.lineWidth=3;c.stroke();c.setLineDash([])
    ring(target,r+2*pulse,'#fff7cd',7)
    ring(target,r+2*pulse,'#0a6454',3,'#ffe49b55')
    lineTo({x:target.x-6,y:target.y},{x:target.x+6,y:target.y},'#0a6454',3)
    lineTo({x:target.x,y:target.y-6},{x:target.x,y:target.y+6},'#0a6454',3)
    ring(a,r+4*pulse,'#fff3c4',3)
    ring(a,r*.66,'#722124',3,'#ffbf55')
    ring(a,r*.3,'#722124',2.5,'#fffbe8')
    c.restore()
  }
  function draw(stamp) {
    c.setTransform(1,0,0,1,0,0)
    c.drawImage(backdrop,0,0)
    c.setTransform(px*scale,0,0,px*scale,w*px/2,line*px)
    const pos=read(tracks[0],t),right=read(tracks[1],t),left=read(tracks[2],t)
    const armR=add(pos,right),armL=add(pos,left)
    const grips=[{x:pos.x,y:pos.y-128},armR,armL]
    const has=t>=heldAt, tie=t>=pulledAt, lev=tie?limit((armL.y+220)/52,0,1):0
    const lag=read(tracks[0],t-110), stride=Math.sin(pos.x/23)*limit(Math.abs(pos.x-lag.x)/18,0,1)*.58
    curtain(c,half,top,lev)
    if(!front&&!lampMode)grips.forEach(bamboo)
    const ease=has?limit((t-heldAt)/420,0,1):0
    const second={x:mix(110,76,ease),y:mix(handoff.y,-122,ease)}
    a.setTransform(1,0,0,1,0,0)
    a.clearRect(0,0,actors.width,actors.height)
    const k=actors.width/848
    a.setTransform(k,0,0,k,424*k,405*k)
    paint(a,308,0,second,{x:-47,y:-100},0,-.08+.09*ease,true)
    paint(a,pos.x,pos.y,right,left,stride,Math.sin(stamp/964)*.025+(has?-.075:0))
    // Ray through a raised hide figure projected onto the paper screen, z=0.
    const depth=front||lampMode?25:8
    source.set(340*lightX,-151-300*lamp,690-298*lamp)
    const mag=source.z/(source.z-depth)
    board.set(-424,-405,depth).sub(source).multiplyScalar(mag).add(source)
    const bulbX=lightX*Math.min(half,420),bulbY=source.y
    const warm=c.createRadialGradient(bulbX,bulbY,12,bulbX,bulbY,419-84*lamp)
    warm.addColorStop(0,'#fff7c8ae');warm.addColorStop(.66,'#ffac311d');warm.addColorStop(1,'#f99e2000')
    c.fillStyle=warm;c.fillRect(-half,top,half*2,-top)
    c.save()
    c.shadowColor='#53201880'
    c.shadowBlur=Math.min(12,(1.2+depth*.16+lamp*3.5)*k)
    c.shadowOffsetX=(3-lightX*9)*k
    c.shadowOffsetY=1.7*k
    if(front||lampMode){
      c.globalAlpha=.97
      c.globalCompositeOperation='multiply'
      c.drawImage(actors,board.x,board.y,848*mag,412*mag)
      c.globalAlpha=1
      c.globalCompositeOperation='source-over'
    }else{
      c.globalAlpha=.33
      c.drawImage(actors,board.x-2,board.y,848*mag,412*mag)
      c.globalAlpha=1
      c.shadowColor='transparent'
      c.drawImage(actors,-424,-405,848,412)
    }
    c.restore()
    const l=has?armR:handoff,drift=read(tracks[1],t-140)
    const swing=has?limit((right.x-drift.x)/180,-.27,.27):0
    const beam=front||lampMode?mag:1
    lantern(c,source.x+(l.x-source.x)*beam,source.y+(l.y-source.y)*beam,Math.sin(stamp/352)*.058+swing)
    if(!front&&!lampMode) {
      const target=targetAt(cue)
      if(!active&&posed) {
        ring({x:95,y:-6},7,'#356244',3,'#fece63')
        for(let i=0;i<3;i++)lineTo({x:95,y:-97+i*24},{x:95,y:-84+i*24},'#33694e',3)
      }
      if(!done[active])guide(grips[active],target,stamp)
    }
    if(lampMode)lampFixture(c,bulbX,bulbY,top,stamp)
  }
  function tick(stamp) {
    const dt=limit(stamp-frame,0,65)
    if(redraw||(!document.hidden&&(dt>=33||dt>=18&&id!==null)&&(!front||playing||stamp-shown>750))){
      frame=stamp;redraw=false
      shown=stamp
      if(!lampMode&&playing) {
        t=Math.min(duration(),t+dt)
        const beat=Math.floor(t/330)
        if(beat!==lastNoteIndex){
          lastNoteIndex=beat
          const note=[392,440,523,440,587,0,523,392][beat%8]
          if(note)api.tone(note,.28,.03,'triangle')
        }
      }
      else if(!lampMode&&running){
        const speed=active&&!done[active]&&tracks[active].length===1?Math.max(1,duration()/920):1
        t=Math.min(t+dt*speed,duration()+(id===null?260:900))
      }
      draw(stamp)
      if(playing&&t>=duration()){
        playing=false;ui()
        if(all()&&!win) {
          win=true;next.hidden=false
          api.learn?.('stage')
          api.tone(784,.45)
          api.win('三签合演《过门接灯》，灯已照亮归路。',canvas)
        }
      }
    }
    if(!signal.aborted)raf=requestAnimationFrame(tick)
  }
  const observer=new ResizeObserver(resize)
  observer.observe(canvas);resize();ui();tick(now())
  return ()=>{observer.disconnect();cancelAnimationFrame(raf)}
}
