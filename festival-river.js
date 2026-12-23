import './festival-river.css'
import {riverData} from './festival-river-data.js'

const tau=2*Math.PI,amber='#ffbc53',gold='#ffe794',ivory='#fff7ce'
const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(x,h))
const near=(p,q,r)=>Math.hypot(p.x-q.x,p.y-q.y)<=r
const facts=[
  '每年农历七月十五，河曲人在黄河岸边相会。',
  '灯会把山西、陕西、内蒙古三地的人们聚在一起。',
  '河路社、渡口社等河运组织在夜间主持放灯。',
  '河灯寄托追思与平安愿。灯距是游戏里的练习。',
  '灯会持续三天，夜夜有戏乐。拨水是游戏里的练习。'
]
function brush(c){
  function line(x,y,a,b,color,w=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b)
    c.strokeStyle=color;c.lineWidth=w;c.stroke()
  }
  function oval(x,y,w,h,fill,edge,width=1){
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau)
    if(fill){c.fillStyle=fill;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
  }
  function fill(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function path(s,color,edge,width=1){
    const p=new Path2D(s)
    if(color){c.fillStyle=color;c.fill(p)}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p)}
  }
  function group(x,y,angle,scale,draw){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);draw();c.restore()
  }
  function grad(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
  }
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
    oval(x,y,r,r,g)
  }
  return {c,line,oval,fill,path,group,grad,glow}
}

// The shore is painted once. Thin strips of its reflection move with the surface.
function landscape(view){
  const {w,h,scale,x0,y0}=view
  const shore=document.createElement('canvas')
  shore.width=w;shore.height=h
  const ctx=shore.getContext('2d')
  ctx.setTransform(scale,0,0,scale,x0,y0)
  const {line,oval,fill,path,group,grad,glow}=brush(ctx)
  let seed=15106
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const left=-x0/scale,right=(w-x0)/scale,top=-y0/scale,bottom=(h-y0)/scale
  fill(left,top,right-left,211-top,grad(top,211-top,'#05172e','#192f4f','#395779','#e6896b'))
  for(let k=0;k<Math.floor((right-left)*.35);k++){
    const x=left+random()*(right-left),y=top+random()*(170-top)
    oval(x,y,.28+random()*.65,.46,random()>.8?'#fff5bd':'#cde6ff8c')
  }
  glow(341,102,98,'#ffcc7b69')
  oval(341,102,28,28,grad(74,56,'#fffbe6','#ffdf94'))
  for(let i=0;i<4;i++){
    const x=270+i*28,y=105+i*3
    line(x,y,x+56,y,'#ffe1be7a',1.2)
  }
  for(let k=0;k<3;k++){
    ctx.beginPath();ctx.moveTo(left,210)
    for(let x=left;x<right+5;x+=4){
      const y=142+19*k+Math.sin(x/57+k)*16+Math.sin(x/23-4*k)*7+Math.cos(x/14)*3+random()*2
      ctx.lineTo(x,y)
    }
    ctx.lineTo(right,211);ctx.closePath()
    ctx.fillStyle=['#47516a','#263955','#132943'][k];ctx.fill()
  }
  for(let x=left-20;x<right+20;x+=22+random()*10){
    const y=172+random()*20
    const width=20+random()*20
    fill(x,y,width,210-y,'#122234')
    path('M'+(x-4)+' '+y+'l5 -1l8 -6h'+(width-15)+'l10 7l4 -1l-3 4h-'+(width+6)+'Z','#091a2e','#866147',.6)
    for(let j=4;j<width-5;j+=8)if(random()>.32){
      const tint=random()>.4?'#ffc366':'#dd7144'
      fill(x+j,y+6,4,8,tint);glow(x+j+2,y+9,10,'#ffb33755')
      line(x+j+2,y+5,x+j+2,y+14,'#663c2a',.65)
    }
  }
  function stage(x,y,s){
    group(x,y,0,s,()=>{
      fill(-51,-42,102,42,'#2f1b25')
      fill(-34,-35,68,33,grad(-37,37,'#872f27','#d76633','#ffbc51'))
      for(let k=-3;k<=3;k++)line(k*8,-33,k*8,-1,'#86321e',1)
      for(const a of [-46,-31,31,46]){
        fill(a-2,-44,5,43,'#af3522');fill(a-2,-37,5,3,gold)
        line(a-2,-39,a-2,-3,'#ef9247',.8)
      }
      path('M-69 -56Q-51 -42 -26 -67L26 -67Q50 -42 69 -56Q66 -39 14 -41H-14Q-66 -39 -69 -56Z','#0b1d30','#eb9753',1.4)
      path('M-45 -76Q-28 -61 0 -85Q28 -61 45 -76L39 -65Q12 -61 -39 -65Z','#102838','#e5944e',1.2)
      for(let j=-3;j<=3;j++)line(j*8,-64,j*12,-48,'#65584a',1)
      for(const side of [-1,1]){
        for(const x of [25,56]){
          const a=side*x
          line(a,-45,a,-21,'#eeae45')
          glow(a,-34,19,'#ff892b88')
          oval(a,-34,5,7,'#ff6a2d','#ffd777')
        }
        oval(12*side,-24,3,4,'#2e1825')
        path('M'+side*12+' -21l-4 2l-6 -2l2 7l5 1l-3 12h13l-4 -11l7 -5l-1 -7l-4 4Z',side<0?'#873029':'#12605c',gold,.5)
      }
      fill(-56,-4,112,6,'#501f21');fill(-56,-4,112,2,'#edb55f')
    })
  }
  stage(102,202,.88);stage(480,199,.53)
  for(let x=left;x<right;x+=6+random()*7){
    const y=198+random()*9
    oval(x,y,2,3,'#101c2b');fill(x-2.8,y+2,6,9,'#101c2b')
    if(random()>.66){oval(x+3,y+5,1.8,2,amber);glow(x+3,y+5,6,'#fa892488')}
  }
  fill(left,210,right-left,bottom-210,grad(210,bottom-210,'#31526b','#16465b','#0d3647','#071f32','#061522'))
  return shore
}

import {lotusModel} from './folk-models.js'
function riverArt(c,lotus){
  const {line,oval,group,path,grad,fill,glow}=brush(c)
  function water(view,t){
    const {w,h,x0,y0,scale,shore}=view
    c.setTransform(1,0,0,1,0,0)
    c.drawImage(shore,0,0)
    const base=210*scale+y0
    for(let j=0;j<64;j++){
      const dx=scale*(Math.sin(t*2.3+j*2)+Math.sin(t+j))*j*.15
      c.globalAlpha=.4*(1-j/64)
      c.drawImage(shore,0,base-(j+1)*scale,w,scale*1.15,dx,base+2*j*scale,w,scale*2.05)
    }
    c.globalAlpha=1
    c.setTransform(scale,0,0,scale,x0,y0)
    const l=-x0/scale,r=(w-x0)/scale,b=(h-y0)/scale
    for(let i=0;i<460;i++){
      const x=l+((i*89.72+t*(5+i%12))%(r-l)),y=214+(i*39.168)%(b-214)
      const d=(y-210)*.06
      line(x,y,x+7+d,y,'#92e8df1e',.7)
    }
    for(let i=0;i<96;i++){
      const x=341+Math.sin(i*77+t*.7)*(13+i*.42),y=214+i*2
      line(x,y,x+7+i*.13+Math.sin(t*1.5+i)*6,y,'#ffda7950',1.3)
    }
    for(let i=0;i<32;i++){
      const y=222+i*31%64,x=l+((i*236.21+t*(8+i%6))%(r-l))
      glow(x,y,10,'#fda52491')
      oval(x,y,4,1.8,'#ff8f45')
      line(x,y,x,y-3,ivory,1.5)
      line(x+Math.sin(t+i),y+4,x+1,y+11,'#ffdd704e',1.2)
    }
  }
  function lamp(p,t,size=1,lit=true,word=''){
    const {x,y}=p
    const a=.05*Math.sin(t*2.1+x*.15)+clamp((p.vy||0)/800,-.15,.15)
    group(x,y+Math.sin(t*2.7+x)*1.2,a,size,()=>{
      if(lit){
        glow(0,-8,77,'#ff9b2988')
        for(let k=0;k<11;k++){
          const d=13-k*.86,z=Math.cos(t*3+k)*4
          line(-d+z,21+k*3.4,d+z,21+k*3.4,'#ffbd695c',2.3)
        }
      }
      oval(0,14,45,7,'#00182c6e','#a2ebe77d')
      if(lotus)lotus.paint(c,t,lit)
      else{
      path('M-39 4Q0 14 39 4L29 17Q0 24 -29 17Z','#963022',amber,1.4)
      for(let i=-2;i<=2;i++)group(i*10,3,i*.54,1,()=>{
        path('M0 7Q-26 -6 0 -34Q25 -6 0 7Z',lit?grad(-34,40,'#ffde87','#fb8052','#c72c35'):'#875367',lit?gold:'#e0a278',1.3)
        line(0,0,0,-26,'#fff3ab66')
      })
      fill(-8,-19,16,21,lit?'#fff3b3':'#eee3b5')
      line(0,-18,0,-27,'#382138',2.5)
      if(lit)group(0,-21,.09*Math.sin(t*7),1,()=>{
        glow(0,-11,31,'#ffcf53d9')
        path('M0 0Q-15 -5 2 -31Q17 -7 0 0Z','#ffc54f')
        path('M0 0Q-7 -6 2 -19Q8 -2 0 0Z',ivory)
      })
      for(let i=-1;i<=1;i++)group(i*13,14,i*.86,1,()=>{
        path('M0 1Q-21 -8 0 -26Q22 -9 0 1Z',lit?grad(-26,29,'#ffe292','#f88450','#d33436'):'#b04f58',amber)
      })
      }
      if(word){
        oval(0,0,17,17,'#882f25',gold,1.5)
        c.font='700 21px "Noto Serif SC",serif';c.fillStyle=ivory;c.textAlign='center';c.textBaseline='middle';c.fillText(word,0,-1)
      }
    })
  }
  function circle(p,t,f=0,round=false){
    const r=42+Math.sin(t*3)*2
    group(p.x,p.y,0,1,()=>{
      if(!round)c.scale(1,.54)
      oval(0,0,r,r,'#ffe67a20','#fff7bb',2.5)
      if(!f){c.setLineDash([4,8]);oval(0,0,r+6,r+6,null,amber,2);c.setLineDash([])}
      else{c.beginPath();c.arc(0,0,r,-tau/4,tau*f-tau/4);c.strokeStyle=amber;c.lineWidth=6;c.stroke()}
    })
  }
  function quay(){
    group(98,421,-.09,1,()=>{
      for(let j=0;j<5;j++){
        fill(-450,-28+j*15,508,14,grad(-28+j*15,14,'#cd8a53','#73402e','#61382b'))
        line(-330,-26+j*15,50,-26+j*15,'#efc37777')
      }
      for(const x of [-88,52]){
        fill(x,-22,13,79,'#522d24');oval(x+6.5,-22,6.5,4,'#c57e47')
        for(let k=0;k<3;k++)line(x,-10+k*4,x+13,-10+k*4,amber,2)
      }
    })
  }
  return {line,oval,group,path,grad,fill,glow,water,lamp,circle,quay}
}

function first({lamp,circle,quay,tell,step,win,splash}){
  const p={x:91,y:388},dest={x:343,y:319}
  let fire=0,held=false,afloat=false,drag=false
  tell('先按住灯心，等金光转满')
  return {
    down(q){
      held=near(p,q,68);drag=held&&fire===1
      if(!held)tell('按住左下角渡头的河灯')
    },
    move(q){if(drag){p.x=clamp(q.x,48,494);p.y=clamp(q.y,235,450)}},
    up(_,cancel){
      if(drag&&!cancel&&near(p,dest,66)){
        afloat=true;step(2);splash(p);win('一盏灯离开渡头，顺着黄河水漂向远处。')
      }else if(drag){
        p.x=91;p.y=388;tell('再把灯放进水面上的金圈')
      }else if(fire<1){fire=0;tell('再按久一点，等一圈金光转满')}
      held=drag=false
    },
    draw(t,dt){
      quay()
      if(held&&fire<1){
        fire=clamp(fire+dt/.64)
        if(fire===1){step(1);tell('把点亮的灯拖进水面的月光圈');drag=true}
      }
      if(afloat)p.x+=dt*53
      else if(fire===1)circle(dest,t)
      else circle({x:p.x,y:p.y-19},t,fire,true)
      lamp(p,t,1.14,fire===1)
    }
  }
}

function meeting({lamp,circle,line,tell,step,win,splash}){
  const lamps=[{x:72,y:312},{x:460,y:305},{x:267,y:440}]
  const dest=[{x:205,y:294},{x:334,y:304},{x:265,y:365}]
  let n=0,held=false,start,slide=false
  const guide=()=>tell(['从“晋”灯往右轻推','把“陕”灯往左推','把“蒙”灯往上推'][n])
  guide()
  return {
    down(p){
      held=!slide&&near(p,lamps[n],61);start=p
      if(!held&&!slide)guide()
    },
    up(p,cancel){
      if(!held)return
      held=false
      const a=lamps[n],b=dest[n],x=b.x-a.x,y=b.y-a.y
      const power=((p.x-start.x)*x+(p.y-start.y)*y)/Math.hypot(x,y)
      if(cancel||power<29){guide();return}
      a.vx=(x*2.2);a.vy=(y*2.2);slide=true;splash(a)
    },
    draw(t,dt){
      const a=lamps[n],b=dest[n]
      if(slide){
        a.vx+=((b.x-a.x)*42-11*a.vx)*dt
        a.vy+=((b.y-a.y)*42-11*a.vy)*dt
        a.x+=a.vx*dt;a.y+=a.vy*dt
        if(near(a,b,6)){
          Object.assign(a,b);slide=false;splash(a);step(++n)
          if(n===3)win('晋、陕、蒙三盏灯汇到了一起。')
          else guide()
        }
      }else if(a){
        circle(b,t);circle(a,t,.04,true)
        line(a.x,a.y,b.x,b.y,'#ffd47982',2)
      }
      lamps.forEach((p,i)=>lamp(p,t,.93,true,'晋陕蒙'[i]))
    }
  }
}

function drifting({level,step,tell,win,splash,circle,lamp,line,header,api}){
  const advanced=level===5
  const circles=advanced?[{x:336,y:290},{x:376,y:402},{x:412,y:302}]:[{x:220,y:295},{x:409,y:402}]
  const p={x:70,y:advanced?387:400,vy:0}
  const moored=[]
  let n=0,prev,started=false,held=false,still=0,nearby=false
  let steer=0,lastSample=0,key=0,guided=false
  const original=circles.slice()
  const alternate=advanced?[{x:254,y:399},{x:401,y:288},{x:316,y:396}]:[{x:220,y:415},{x:414,y:298}]
  const route=document.createElement('button')
  route.className='rv-route'
  route.textContent='换水路'
  header.insertBefore(route,header.lastElementChild)
  let switched=false
  route.onclick=()=>{
    if(started||n)return
    switched=!switched
    route.textContent=switched?'原水路':'换水路'
    p.y=switched?286:advanced?387:400
    circles.splice(0,circles.length,...(switched?alternate:original))
    hint()
  }
  if(advanced){
    const signal=api.signal
    const active=()=>!document.hidden&&!document.querySelector('dialog[open]')
    const begin=()=>{
      started=guided=true
      p.vy=0
      route.hidden=true
    }
    api.motion?.({label:'上下倾斜引灯',tilt(_,y){
      if(prev||key||n===circles.length)return
      steer=Math.abs(y)<.08?0:y
      lastSample=performance.now()
      if(steer)begin()
    }})
    window.addEventListener('keydown',e=>{
      if(n===circles.length||prev||!active()||e.altKey||e.ctrlKey||e.metaKey)return
      if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return
      e.preventDefault()
      if(e.repeat)return
      begin()
      steer=0
      key=e.key==='ArrowDown'?1:-1
      p.y=clamp(p.y+key*9,258,453)
    },{signal})
    window.addEventListener('keyup',e=>{
      if(e.key===(key>0?'ArrowDown':'ArrowUp'))key=0
    },{signal})
    const release=()=>{key=steer=still=0}
    window.addEventListener('blur',release,{signal})
    document.addEventListener('visibilitychange',release,{signal})
  }
  function hint(){
    if(n===circles.length)return
    const target=circles[n],dy=p.y-target.y
    const name=advanced?'第'+'一二三'[n]+'夜 · ':''
    tell(name+(nearby?(guided?'稳住灯，等金光转满':'按住圈里的灯，等金光转满'):Math.abs(dy)<30?'对准了，等水流送灯入圈':dy>0?'向上拨水，让灯靠近金圈':'向下拨水，让灯靠近金圈'))
  }
  hint()
  return {
    down(q){
      started=true;prev=q
      guided=false;key=steer=still=0
      route.hidden=true
      held=nearby&&near(p,q,72)
      if(!held)splash(q)
    },
    move(q){
      if(held)return
      if(prev)p.vy=clamp(p.vy+4.95*(q.y-prev.y),-760,760)
      prev=q
    },
    up(){held=false;still=0;prev=null},
    draw(t,dt){
      for(const item of moored)lamp(item,t,.49)
      const q=circles[n]
      if(!q){lamp(p,t);return}
      if(guided){
        if(document.hidden||document.querySelector('dialog[open]')){key=steer=still=0;circle(q,t);lamp(p,t);return}
        if(performance.now()-lastSample>240)steer=0
        const direction=key||steer
        p.y=clamp(p.y+direction*dt*146,258,453)
        held=nearby&&!direction
        if(!held)still=0
      }
      if(started&&!held){
        const next=p.x+dt*(advanced?120+n*16:105)
        p.x=Math.min(q.x,next)
        const damp=Math.exp(-5.7*dt)
        p.y=clamp(p.y+p.vy*(1-damp)/5.7+Math.sin(2.2*t)*dt*6,258,453)
        p.vy*=damp
      }
      const aligned=near(p,q,advanced?36:31)
      nearby=advanced&&aligned
      if(!nearby)held=false
      if(nearby&&held)still+=dt
      hint()
      if(!aligned){
        circle(q,t)
        if(Math.abs(p.y-q.y)>40){
          const s=Math.sign(q.y-p.y),x=p.x+48
          line(x,p.y,x,p.y+s*54,ivory,3)
          for(const k of [-1,1])line(x,p.y+s*54,x+k*8,p.y+s*43,ivory,3)
        }
      }
      lamp(p,t)
      if(nearby)circle(p,t,clamp(still/.56),true)
      if(aligned&&(!advanced||still>=.56)){
        splash(p);step(++n);still=0;held=false;nearby=false;prev=null
        if(n===circles.length){win(advanced?'三夜灯火相伴，河上的月光映亮了归途。':'两道月光过去，灯顺着河水漂远了。');return}
        if(advanced){
          key=steer=0;guided=false
          moored.push({x:p.x-80,y:p.y})
          Object.assign(p,{x:70,y:switched?(n===1?400:297):(n===1?297:400),vy:0});started=false
        }
      }
    }
  }
}

function spacing({tell,step,win,circle,line,lamp,fill,splash}){
  const queue=[],origin={x:69,y:354}
  let n=0,active=true
  tell('轻点左边的河灯，放出第一盏')
  return {
    down(p){
      if(!near(origin,p,66))return
      if(!active){tell('再等等，让前一盏先进金色水纹');return}
      splash(origin);queue.push({...origin});step(++n);active=false
      if(n===4)win('四盏灯次第漂开，把平安愿送向远处。')
      else tell('等前灯进入金色水纹')
    },
    draw(t,dt){
      if(n<4){
        fill(175,286,104,143,active?'#ffd64e2b':'#faae3911')
        for(const x of [175,279])for(let i=0;i<9;i++)line(x,291+i*16,x,299+i*16,gold,2)
      }
      for(const p of queue){
        p.x+=dt*108;p.y=354+Math.sin(p.x/77)*7
        lamp(p,t,.9)
      }
      if(n===4)return
      if(n){
        const q=queue.at(-1)
        active=q.x>=175&&q.x<279
        if(q.x>279){
          q.x=76;tell('灯又回到渡头了，等它漂进金色水纹')
        }else if(active)tell('现在，轻点左侧的灯！')
        else if(q.x>100)tell('等前灯进入金色水纹')
      }
      if(active)circle(origin,t,.12,true)
      lamp(origin,t,1,active)
    }
  }
}

export function river(root,game,api){
  const {level,signal,tone}=api
  const current=riverData.levels[level-1],total=[2,3,2,4,3][level-1]
  root.innerHTML='<section class="rv-night" data-level="'+level+'"><canvas aria-label="'+current.goal+'"></canvas>'+
    '<header><div><small>河曲 · 第'+level+'关</small><h2>'+current.title+'</h2></div><aside></aside></header>'+
    '<footer><strong>'+current.goal+'</strong><output aria-live="polite"></output><p>'+facts[level-1]+'</p></footer></section>'
  const canvas=root.querySelector('canvas'),c=canvas.getContext('2d'),caption=root.querySelector('output'),progress=root.querySelector('aside')
  let frame,ptr=null,view,end=0,prev=performance.now()
  const ripples=[]
  function resize(){
    const box=canvas.getBoundingClientRect()
    if(!box.width||!box.height)return
    const dpr=clamp(devicePixelRatio,1,2)
    const w=canvas.width=Math.round(box.width*dpr),h=canvas.height=Math.round(box.height*dpr)
    const scale=Math.min(w/540,h/575),x0=(w-scale*540)*.5,y0=(h-scale*575)*.5
    view={w,h,scale,x0,y0}
    view.shore=landscape(view)
    c.lineCap=c.lineJoin='round'
  }
  resize()
  const observer=new ResizeObserver(resize);observer.observe(canvas)
  function step(n){
    progress.innerHTML='<b>'+n+' / '+total+'</b>'+'<i class="lit"></i>'.repeat(n)+'<i></i>'.repeat(total-n)
    if(n){tone([0,392,494,587,739][n],.74,.068);tone([0,784,988,1174,1478][n],.42,.017)}
  }
  function tell(text){if(!end&&text!==caption.textContent)caption.textContent=text}
  function win(text){tell(text);end=performance.now()+1200}
  function splash(p){ripples.push({x:p.x,y:p.y,age:0})}
  step(0)
  const lotus=lotusModel()
  if(lotus)canvas.dataset.model='lotus'
  const art=riverArt(c,lotus)
  const scene=[first,meeting,drifting,spacing,drifting][level-1]({...art,level,tell,step,win,splash,api,header:root.querySelector('header')})
  function loc(e){
    const b=canvas.getBoundingClientRect(),{w,h,x0,y0,scale}=view
    return {x:((e.clientX-b.left)*w/b.width-x0)/scale,y:((e.clientY-b.top)*h/b.height-y0)/scale}
  }
  canvas.addEventListener('pointerdown',e=>{
    if(end||ptr!==null||e.button!==0)return
    ptr=e.pointerId;canvas.setPointerCapture(ptr);scene.down(loc(e))
  },{signal})
  canvas.addEventListener('pointermove',e=>{if(ptr===e.pointerId&&!end)scene.move?.(loc(e))},{signal})
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{
    if(ptr!==e.pointerId)return
    ptr=null;if(!end)scene.up?.(loc(e),e.type!=='pointerup')
  },{signal})
  function animate(now){
    if(signal.aborted)return
    const dt=clamp((now-prev)*.001,0,.06),t=now*.001
    prev=now
    if(view){
      art.water(view,t)
      for(let i=ripples.length-1;i>=0;i--){
        const r=ripples[i];r.age+=dt
        c.globalAlpha=Math.max(0,1-r.age)
        for(let k=0;k<3;k++)art.oval(r.x,r.y,10+k*15+r.age*75,6+k*7+r.age*28,null,'#ffdd9166',1.6)
        c.globalAlpha=1
        if(r.age>=1)ripples.splice(i,1)
      }
      scene.draw(t,dt)
    }
    if(end&&now>=end){api.win(caption.textContent,canvas);return}
    frame=requestAnimationFrame(animate)
  }
  frame=requestAnimationFrame(animate)
  return ()=>{cancelAnimationFrame(frame);observer.disconnect();lotus?.dispose()}
}
