import './high-theatre.css'
import {theatreData} from './high-theatre-data.js'
import {operaActor,towerLion} from './theatre-actors.js'

const red='#b7351e',green='#167656',gold='#ffc956',cream='#fff6d7',brown='#753b22'
const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x))
const close=([x,y],[a,b],r)=>Math.hypot(x-a,y-b)<r

function decorations(c){
  function line(a,b,color,width=2){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath()
    c.moveTo(...a);c.lineTo(...b);c.stroke()
  }
  function ring(x,y,r,fraction=0,fill=null){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2)
    if(fill){c.fillStyle=fill;c.fill()}
    c.strokeStyle=cream;c.lineWidth=7;c.stroke()
    c.strokeStyle=red;c.lineWidth=1.8;c.stroke()
    if(fraction){
      c.beginPath();c.arc(x,y,r,-Math.PI/2,-Math.PI/2+fraction*Math.PI*2)
      c.strokeStyle=green;c.lineWidth=7;c.stroke()
    }
  }
  function blossom(x,y,live,t){
    const radius=live?29+2*Math.sin(t*4):19
    line([x,5],[x,y+27],'#ac6529',2)
    if(live)ring(x,y,radius)
    c.save();c.translate(x,y)
    for(let i=0;i<6;i++){
      c.rotate(Math.PI/3)
      c.beginPath();c.ellipse(0,radius*.45,radius*.27,radius*.44,0,0,Math.PI*2)
      c.fillStyle=live?red:green;c.fill();c.strokeStyle=cream;c.lineWidth=1.4;c.stroke()
    }
    c.fillStyle=gold;c.beginPath();c.arc(0,0,radius*.24,0,Math.PI*2);c.fill()
    c.restore()
  }
  function platform(x,y,width,ready){
    const w=width/2
    const levels=Math.max(1,Math.round((342-y)/53)),h=(342-y)/levels
    for(let i=levels-1;i>=0;i--){
      const top=y+i*h,b=top+h,r=w+i*1.7
      line([x-r+8,top+17],[x+r-8,top+17],'#41201e',5)
      line([x-r+8,b-11],[x+r-8,b-11],'#562423',5)
      for(const s of [-1,1]){
        const a=x+s*(r-13),end=x+s*(r-9)
        line([a,top+7],[end,b],'#55201e',9)
        line([a-1,top+7],[end-1,b],'#a35135',2.5)
        line([a,top+15],[a-10*s,top+8],'#773221',5)
        line([a-4,top+15],[a+3,top+15],gold,2.5)
        if(i)line([a-2,b-13],[a+4*s,b-4],red,3)
      }
      line([x-r,top+6],[x+r,top+6],'#472022',11)
      line([x-r,top+4],[x+r,top+4],'#95452d',5)
      line([x-r,top+2],[x+r,top+2],'#d99057',2)
    }
    line([x-w,y+5],[x+w,y+5],ready?green:red,7)
    line([x-w,y+2],[x+w,y+2],gold,2)
    for(let i=0;i<5;i++)line([x-w+6+(width-12)*i/4,y+8],[x-w+6+(width-12)*i/4,y+9],gold,3)
  }
  return {line,ring,platform,blossom}
}

function plumage({c,advanced,tell,mark,win,tone,ring,blossom}){
  const sequence=[[415,84],[65,160],[65,84],[415,160]]
  for(let k=3;k>0;k--){const j=Math.floor(Math.random()*(k+1));[sequence[k],sequence[j]]=[sequence[j],sequence[k]]}
  if(!advanced)sequence.pop()
  const center=[240,145]
  let held=false,start,base,dx=0,dy=0,n=0,returning=false,still=0
  let fx=0,fy=0,streak=0,best=0,misses=0
  const trails=[[],[]]
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  function guide(){
    const [x,y]=sequence[n]
    c.canvas.dataset.flower=[x,y].join(',')
    tell('带动翎尖，往'+(x<240?'左':'右')+(y<128?'上':'下')+'方的花扫过去')
  }
  function complete(){
    best=Math.max(best,++streak)
    n++;mark(n,sequence.length);tone(512+n*65,.35)
    still=0;returning=false
    if(n===sequence.length)win((advanced?'四次亮相收稳。':'双翎扫过三朵花。')+' 最高连中 '+best+' 次')
    else guide()
  }
  guide();mark(0,sequence.length)
  return {
    steer(x,y){
      held=true
      dx=clamp(x,-1,1)*103
      dy=clamp(y,-1,1)*46
    },
    down(p){
      held=close(p,[240,173],117)
      if(!held){tell('从演员的戏帽起手');return}
      start=p;base=[dx,dy];misses=n
    },
    move([x,y]){
      if(!held)return
      dx=clamp(base[0]+x-start[0],-115,115)
      dy=clamp(base[1]+y-start[1],-62,62)
    },
    up(){
      if(held&&misses===n&&!returning&&sequence[n]){
        streak=0
        tell('差一点，盯住翎尖，顺着花的方向再扫一次。')
      }
      held=false;still=0;dx=dy=0
    },
    draw(t,dt){
      const damping=reduced?1:1-Math.exp(-22*dt)
      fx+=(dx-fx)*damping;fy+=(dy-fy)*damping
      const tips=[-1,1].map(s=>[240+101*s+fx*.72,121+fy*.85])
      if(!reduced)tips.forEach((p,i)=>{
        const tail=trails[i]
        tail.push(p)
        if(tail.length>11)tail.shift()
        tail.forEach(([x,y],k)=>{
          c.beginPath();c.arc(x,y,1+k*.34,0,Math.PI*2)
          c.fillStyle='rgba(185,89,33,'+(.07+k*.055)+')';c.fill()
        })
      })
      const target=sequence[n]
      if(target&&!returning){
        const flower=[target[0]+(reduced?0:Math.sin(t*2.6)*6),target[1]+(reduced?0:Math.cos(t*3)*8)]
        blossom(...flower,true,t)
        if(held&&tips.some(p=>close(p,flower,advanced?20:26))){
          if(advanced){returning=true;tone(700,.28);tell('拖回中间稳住，等金圈转满')}
          else complete()
        }
      }
      c.beginPath();c.ellipse(240,334,104,11,0,0,Math.PI*2);c.fillStyle='#874d2a33';c.fill()
      operaActor(c,{x:240,y:334+dy*.12,turn:dx/115,scale:.98,time:t,tips,pose:Math.abs(dy)/30})
      if(returning){
        const stable=held&&Math.abs(fx)<21&&Math.abs(fy)<21&&Math.hypot(dx-fx,dy-fy)<11
        still=stable?still+dt:0
        if(stable)tell('定势亮相，继续稳住',true)
        else tell(held?'拖回中间稳住，等金圈转满':'重新按住戏帽，稳住不动')
        ring(...center,56,clamp(still/.64))
        if(still>=.64)complete()
      }
    }
  }
}

function leap({c,advanced,tell,mark,win,tone,line,ring,platform}){
  const jitter=()=>Math.round((Math.random()-.5)*44)
  const stages=advanced?[[360+jitter(),226],[108+jitter(),186],[358+jitter(),158]]:[[335+jitter(),227],[111+jitter(),188]]
  let home=[94,278]
  let n=0,phase='aim',aim=190,held=false,start,flight=0,still=0,impact=0,rise=52,perfect=0
  const target=()=>stages[Math.min(n,stages.length-1)]
  const clearance=()=>n===1?76:n===2?60:48
  const good=()=>Math.abs(aim-target()[0])<=(advanced?17:28)&&rise>=clearance()
  function ready(){
    phase='aim';aim=214;flight=0;impact=0;held=false;rise=52;still=0
    c.canvas.dataset.jump=[...home,...target(),clearance()].join(',')
    tell('从狮身往'+(target()[0]>home[0]?'右':'左')+(n?'上方':'')+'拖，让虚线越过金线')
  }
  function complete(){
    mark(++n,stages.length);tone(421+n*80,.26)
    if(n===stages.length){phase='done';win('连跃 '+n+' 台，正中台心 '+perfect+' 次。')}
    else{phase='rest';impact=.46;tell('落稳了，准备下一跳',true)}
  }
  ready();mark(0,stages.length)
  return {
    down(p){
      const [x,y]=phase==='steady'?target():home
      held=(phase==='aim'||phase==='steady')&&close(p,[x,y-43],86)
      if(!held)return
      start=p
      if(phase==='aim')tell('左右定落点，上拖抬高弧线。')
    },
    move(p){
      if(!held)return
      if(phase==='steady'){
        if(!close(p,start,27)){held=false;still=0;tell('再按住狮身，保持不动')}
        return
      }
      aim=clamp(home[0]+p[0]-start[0],78,402)
      rise=clamp(52+(start[1]-p[1])*.65,32,Math.min(93,(home[1]+target()[1])/2-100))
      tell(good()?'弧线变绿，松手起跳！':rise<clearance()?'继续上拖，让弧线越过金线。':aim>target()[0]?'落点左移一点':'落点右移一点',good())
    },
    up(_,cancel){
      if(phase==='aim'&&held&&!cancel){
        if(good()){
          if(Math.abs(aim-target()[0])<9)perfect++
          phase='air';tone(196,.3,.07,'triangle');tell('起跃！')
        }else tell(rise<clearance()?'弧线太低，再朝斜上方拉。':'落点偏了，从狮身重新拉。')
      }
      held=false;still=0
    },
    draw(t,dt){
      if(phase==='rest'&&(impact-=dt)<=0){home=stages[n-1];ready()}
      const [dest,y]=phase==='rest'?stages[n-1]:target()
      platform(...home,115,true);platform(dest,y,advanced?100:119,good()||phase!=='aim')
      if(phase==='air'){
        flight=clamp(flight+dt/.62)
        if(flight>=1){
          tone(140,.38,.1,'triangle')
          if(advanced){phase='steady';tell('落台了！按住狮身，稳住定势')}
          else complete()
        }
      }
      const u=flight,arc=Math.sin(u*Math.PI)
      const px=home[0]+(dest-home[0])*u,py=home[1]+(y-home[1])*u-rise*arc
      if(phase==='aim'){
        const gate=(dest+home[0])/2,height=(home[1]+y)/2-clearance()
        line([gate-25,height],[gate+25,height],gold,5)
        ring(gate,height,5,0,gold)
        let p=home
        for(let i=1;i<=26;i++){
          const v=i/26
          const q=[home[0]+(aim-home[0])*v,home[1]+(y-home[1])*v-rise*Math.sin(v*Math.PI)]
          if(i%2)line(p,q,good()?green:red,2.5)
          p=q
        }
        ring(aim,y-6,13,good()?1:0,good()?green:cream)
      }
      towerLion(c,{x:px,y:py,time:t,scale:.56,step:u*Math.PI*2,jump:arc,crouch:held&&phase==='aim'?.6:0})
      if(phase==='steady'){
        if(held){still+=dt;tell('前后脚一起稳住',true)}
        ring(px,py-47,55,clamp(still/.66))
        if(still>=.66)complete()
      }
    }
  }
}

export function highTheatre(root,game,api){
  const {title,goal}=theatreData[game.id][api.level-4]
  const lion=game.id==='lion'
  const fact=lion?'天塔狮舞在高台上表现起落和造型。请勿模仿高台动作。':'晋剧演员转动头颈舞起长翎，动作收住后定势亮相。'
  root.innerHTML='<section class="fs-game ht-stage" data-id="'+game.id+'"><header>'+api.art(game)+
    '<div><small>'+game.city+' · 第'+api.level+'关</small><h2>'+title+'</h2></div><div class="fs-meter"></div></header>'+
    '<div class="fs-scene"><canvas width="1200" height="900" aria-label="'+goal+'"></canvas></div>'+
    '<div class="fs-help"><strong>'+goal+'</strong><output aria-live="polite"></output></div>'+
    '<footer><b>台前幕后</b><span>'+fact+'</span></footer></section>'
  const canvas=root.querySelector('canvas'),c=canvas.getContext('2d'),meter=root.querySelector('.fs-meter'),tip=root.querySelector('output')
  c.scale(2.5,2.5);c.lineCap='round'
  let end=0,pointer=null,frame,prev=performance.now()
  function tell(s,ready=false){
    if(end)return
    if(s!==tip.textContent)tip.textContent=s
    tip.classList.toggle('is-ready',ready)
  }
  function win(s){
    if(!end){tell(s,true);end=performance.now()+880}
  }
  function mark(n,total){
    meter.innerHTML='<b>'+n+' / '+total+'</b>'+'<i class="on"></i>'.repeat(n)+'<i></i>'.repeat(total-n)
  }
  const {signal,tone}=api
  const scene=(lion?leap:plumage)({c,advanced:api.level===5,tell,mark,win,tone,...decorations(c)})
  if(!lion){
    const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],
      KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]}
    const pressed=new Set()
    const paused=()=>end||document.hidden||document.querySelector('dialog[open]')||signal.aborted
    let keyUntil=0
    function keys(e){
      if(!directions[e.code])return
      if(e.type==='keyup'){
        if(!pressed.delete(e.code))return
      }else{
        if(paused()||pointer!==null||e.altKey||e.metaKey||e.ctrlKey||e.target.closest?.('input,textarea,select,[contenteditable]'))return
        pressed.add(e.code)
      }
      if(pointer!==null||paused())return
      e.preventDefault()
      let x=0,y=0
      for(const code of pressed){x+=directions[code][0];y+=directions[code][1]}
      keyUntil=performance.now()+1100
      scene.steer(x,y)
    }
    function release(){
      if(pressed.size&&pointer===null)scene.up()
      pressed.clear();keyUntil=0
    }
    window.addEventListener('keydown',keys,{signal})
    window.addEventListener('keyup',keys,{signal})
    window.addEventListener('blur',release,{signal})
    canvas.addEventListener('pointerdown',release,{signal})
    canvas.setAttribute('aria-keyshortcuts',Object.keys(directions).slice(0,4).join(' ')+' W A S D')
    api.motion?.({label:'倾斜舞翎',tilt(x,y){
      if(paused()||pointer!==null||pressed.size||performance.now()<keyUntil)return
      const normalized=v=>Math.abs(v)<.12?0:clamp(v*1.35,-1,1)
      scene.steer(normalized(x),normalized(y))
    }})
  }
  function pos(e){
    const r=canvas.getBoundingClientRect()
    return [(e.clientX-r.left)*480/r.width,(e.clientY-r.top)*360/r.height]
  }
  canvas.addEventListener('pointerdown',e=>{
    if(end||pointer!==null||e.button!==0)return
    pointer=e.pointerId;canvas.setPointerCapture(pointer);scene.down(pos(e))
  },{signal})
  canvas.addEventListener('pointermove',e=>{
    if(!end&&pointer===e.pointerId)scene.move(pos(e))
  },{signal})
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{
    if(pointer===e.pointerId){
      pointer=null
      if(!end)scene.up(pos(e),e.type!=='pointerup')
    }
  },{signal})
  function animate(time){
    if(signal.aborted)return
    c.clearRect(0,0,480,360)
    scene.draw(time/1000,clamp((time-prev)/1000,0,.07))
    prev=time
    if(end&&time>=end){api.win(tip.textContent,canvas);return}
    frame=requestAnimationFrame(animate)
  }
  frame=requestAnimationFrame(animate)
  return ()=>cancelAnimationFrame(frame)
}
