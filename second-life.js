import './second-life.css'

const red='#b53927',ink='#4a2923',cream='#fff8cf',jade='#196352',gold='#ffd27d',tau=2*Math.PI
const limit=(x,a=0,b=1)=>Math.max(a,Math.min(x,b))
const distance=(p,x,y)=>Math.hypot(p.x-x,p.y-y)

function painter(c){
  function shape(d,color,edge,w=2){
    const p=typeof d==='string'?new Path2D(d):d
    if(color){c.fillStyle=color;c.fill(p)}
    if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke(p)}
    return p
  }
  function oval(x,y,rx,ry,color,edge,w=2,a=0){
    const p=new Path2D()
    p.ellipse(x,y,rx,ry,a,0,tau)
    return shape(p,color,edge,w)
  }
  function rect(x,y,w,h,r,color,edge,l){
    const p=new Path2D()
    p.roundRect(x,y,w,h,r)
    return shape(p,color,edge,l)
  }
  function line(x,y,u,v,w,color){shape('M'+x+' '+y+'L'+u+' '+v,null,color,w)}
  function transform(x,y,a,fn,sx=1,sy=sx){
    c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);fn();c.restore()
  }
  function tint(x,y,u,v,...colors){
    const g=c.createLinearGradient(x,y,u,v)
    colors.forEach((b,i)=>g.addColorStop(i/(colors.length-1),b))
    return g
  }
  function label(str,x,y,color=ink,size=20){
    c.fillStyle=color;c.font='bold '+size+'px "Songti SC",serif';c.textAlign='center';c.fillText(str,x,y)
  }
  function arrow(x,y,u,v,t){
    const length=Math.hypot(u-x,v-y)+Math.sin(t*5)*4
    transform(x,y,Math.atan2(v-y,u-x),()=>{
      for(const [w,color] of [[8,ink],[4,cream]]){
        line(0,0,length,0,w,color)
        line(length-11,10,length,0,w,color)
        line(length-11,-10,length,0,w,color)
      }
    })
  }
  function ring(x,y,r,t){
    c.save();c.setLineDash([7,6]);c.lineDashOffset=-t*18
    oval(x,y,r,r,null,ink,6);oval(x,y,r,r,null,cream,3);c.restore()
  }
  const shadow=(x,y,w,h)=>oval(x,y,w,h,'#38180447')
  return {c,transform,tint,label,arrow,ring,oval,shape,rect,line,shadow}
}

function background(context,w,h,s,id){
  const {c,tint,shape,oval,line,transform}=painter(context)
  const loom=['luchou','tiger'].includes(id),out=['vinegar','fenjiu'].includes(id)
  const horizon=h*(out?.57:.36)
  c.fillStyle=tint(0,0,0,horizon,...(out?['#c8e6df','#f7edc7']:['#ffedbf','#e1b875']))
  c.fillRect(0,0,w,h)
  if(out){
    for(let j=0;j<2;j++){
      c.beginPath();c.moveTo(0,horizon)
      for(let x=0;x<w+4;x+=4)c.lineTo(x,horizon*(.69+j*.16+.07*Math.sin(x*.014/s+j*2)+.056*Math.cos(x*.031/s)))
      c.lineTo(w,horizon)
      c.fillStyle=['#91b5a0','#4e7965'][j];c.fill()
    }
  }
  for(const side of [1,-1]){
    transform(side===1?0:w,horizon,0,()=>{
      if(out){
        c.fillStyle='#efce9c';c.fillRect(0,-56,163,56)
        for(let j=0;j<5;j++){
          const x=8+j*29
          c.fillStyle='#784331';c.fillRect(x,-45,20,37)
          line(x+10,-45,x+10,-8,2,gold);line(x,-26,x+20,-26,2,gold)
        }
        shape('M0 -102H63Q102 -61 182 -70L162 -49H0Z','#40565a','#253d40')
        for(let j=0;j<8;j++)line(33+j*9,-88+j*4,43+j*17,-59,3,'#acbbb1')
      }else{
        for(let k=0;k<5;k++){
          const x=k*26
          line(x,-143,x,0,4,'#874f37')
          for(let j=0;j<3;j++){
            const y=-32-j*41
            shape('M'+x+' '+y+'l13 -19 13 19 -13 19Z',null,'#ac7643',2)
          }
        }
        line(0,-146,110,-146,10,'#874f37')
        line(0,0,114,0,12,'#874f37')
      }
    },s*side,s)
  }
  c.fillStyle=tint(0,horizon,0,h,...(loom?['#377a69','#185348','#173733']:['#e0aa66','#a96236','#442719']))
  c.fillRect(0,horizon,w,h-horizon)
  for(let j=0;j<80;j++){
    const x=j*153%w,y=horizon+(j*49)%(h-horizon)
    line(x,y,x+12+(j%8)*6,y,1,'#fff3cc26')
  }
  for(let y=horizon;y<h;y+=62*s){
    line(0,y,w,y,2,'#41271632');line(0,y+2,w,y+2,1,'#ffefab42')
  }
  for(const x of [w*.03,w*.97]){
    for(let y=horizon+21;y<h;y+=52*s){
      for(let k=0;k<5;k++)oval(x+8*Math.cos(k*tau/5),y+8*Math.sin(k*tau/5),5,5,'#ffde8a5c')
    }
  }
  c.fillStyle=tint(0,h-Math.min(125,h*.22),0,h,'#101f1b00','#14251ee3','#10261f')
  c.fillRect(0,0,w,h)
}

import {earlyTextiles} from './folk-models.js'
export function secondLife(root,game,api){
  const {id}=game
  const [title,start]=games[id]
  root.innerHTML='<section class="fl-game sl-life"><canvas role="application"></canvas><div class="fl-head">'+api.art(game)+
    '<div><small>'+game.city+' · '+game.label+'</small><strong>'+title+'</strong></div><output></output></div>'+
    '<div class="fl-foot"><b></b><span role="status"></span></div></section>'
  const scene=root.firstElementChild,canvas=scene.querySelector('canvas'),c=canvas.getContext('2d')
  const footer=scene.querySelector('.fl-foot b'),note=scene.querySelector('[role=status]'),meter=scene.querySelector('output')
  const layer=document.createElement('canvas'),ctrl=new AbortController()
  let x,y,scale,ratio,frame,prev,t=0,end=0,message='',active=null
  function size(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    scale=Math.min(w/500,(h-(h<=465?94:Math.min(h*.36,215)))/400,2)
    x=w/2-250*scale;y=h/2-200*scale
    ratio=Math.min(2,devicePixelRatio||1)
    canvas.width=layer.width=Math.round(w*ratio)
    canvas.height=layer.height=Math.round(h*ratio)
    const bg=layer.getContext('2d');bg.scale(ratio,ratio)
    background(bg,w,h,scale,id)
    canvas.dataset.rect=[x,y,scale].join(',')
  }
  const resizer=new ResizeObserver(size)
  resizer.observe(canvas);size()
  const tone=(frequency,duration=.2)=>{if(!api.muted())api.tone(frequency,duration,.06)}
  function goal(line,tip){
    footer.textContent=line;note.textContent=tip
    canvas.setAttribute('aria-label',title+'。'+line+'。'+tip)
  }
  function hint(msg,warn=false){
    note.classList.toggle('warn',warn);note.textContent=msg
  }
  function progress(current,max){
    const p=Math.floor(100*limit(current/max))
    if(canvas.dataset.progress===String(p))return
    canvas.dataset.progress=p
    meter.textContent=p+'%'
    meter.style.setProperty('--filled',p+'%')
  }
  function win(msg){
    if(end)return
    progress(1,1);tone(760,.35);end=t+.85;message=msg;canvas.dataset.done='yes'
    hint('完成了！')
  }
  progress(0,1)
  const textile=earlyTextiles(canvas,id,2,ctrl.signal)
  const craft=start({...painter(textile?.c||c),canvas,tone,goal,hint,progress,win})
  for(const [key,event] of Object.entries({down:'pointerdown',move:'pointermove',up:'pointerup',cancel:'pointercancel',lost:'lostpointercapture'})){
    canvas.addEventListener(event,e=>{
      if(end)return
      if(key==='down'&&active===null){active=e.pointerId;canvas.setPointerCapture(active)}
      if(active!==e.pointerId)return
      if(key!=='down'&&key!=='move')active=null
      const r=canvas.getBoundingClientRect()
      const p={x:(e.clientX-r.left-x)/scale,y:(e.clientY-r.top-y)/scale}
      craft[key==='lost'?'cancel':key]?.(p,t)
    },{signal:ctrl.signal})
  }
  function run(now){
    if(ctrl.signal.aborted)return
    const dt=Math.min(.05,(now-(prev||now))*.001)
    prev=now;t+=dt
    c.setTransform(1,0,0,1,0,0);c.drawImage(layer,0,0)
    c.setTransform(ratio*scale,0,0,ratio*scale,x*ratio,y*ratio)
    c.lineJoin=c.lineCap='round'
    const surface=textile?.c||c
    textile?.clear()
    surface.save();craft.draw(t,dt);surface.restore()
    textile?.blit(c,t)
    if(end&&t>=end){api.win(message,canvas);return}
    frame=requestAnimationFrame(run)
  }
  function dispose(){ctrl.abort();resizer.disconnect();cancelAnimationFrame(frame)}
  api.signal.addEventListener('abort',dispose,{once:true})
  frame=requestAnimationFrame(run)
  return dispose
}

import {kitchen} from './kitchen.js'
function vinegar({c,transform,tint,oval,label,shape,line,arrow,shadow,goal,hint,tone,progress,win,canvas}){
  goal('晴天揭盖晒醋，雨来合盖护缸','夏伏晒 · 抬起缸盖，等阳光照进缸里。')
  let stage=0,cover=0,base=0,timer=0,origin=null
  function move(p){if(origin!==null)cover=limit(base+(origin-p.y)/114)}
  return {down(p){origin=p.y;base=cover},move,up(p){move(p);origin=null;cover=cover>.5?1:0},cancel(){origin=null;cover=base},draw(t,dt){
    const rain=stage===1
    canvas.dataset.sky=rain?'rain':'sun'
    if(stage<3&&(rain?cover<.15:cover>.85)){
      timer+=dt
      progress(stage+timer/.78,3)
      if(timer>=.78){
        timer=0;stage++
        if(stage===3)win('夏伏晒让部分水分蒸发，是清徐老陈醋陈酿中的一道工夫。')
        else{tone(475+stage*60);hint(stage===1?'乌云来了，快把缸盖往下合。':'雨停天晴，再揭一次盖。')}
      }
    }
    for(let i=0;i<5;i++){
      const x=67+i*92
      oval(x,36,22,22,i===4?red:jade,cream,2)
      label('蒸酵熏淋陈'[i],x,43,cream,23)
      if(i<4)line(x+24,36,x+68,36,3,'#723b21')
    }
    if(rain){
      for(let i=0;i<32;i++){
        const x=i*73%478,y=64+(t*240+i*73)%175
        line(x,y,x-6,y+19,3,'#3a7b90')
      }
      for(let i=0;i<5;i++)oval(50+i*20,97-15*Math.sin(i*.8),25,21,'#65858e')
    }else{
      for(let j=0;j<10;j++)transform(83,114,j*tau/10+t*.14,()=>line(0,-36,0,-48,5,'#c16a18'))
      oval(83,114,26,26,'#ffb33d','#dc741c',4)
    }
    shadow(250,366,143,25)
    if(!kitchen(c,'summer',250,264,308,326)){
    shape('M94 226Q108 387 250 378Q392 387 406 226Z',tint(94,0,406,0,'#45222a','#89472c','#b4683a','#572727','#211f26'),ink,4)
    for(let j=0;j<2;j++)shape('M118 '+(283+j*9)+' Q250 '+(348+j*9)+' 382 '+(283+j*9),null,'#f2b563',3)
    oval(250,225,157,53,'#512f27',ink,5);oval(250,225,145,44,'#361b1b','#e9ae6d',4)
    oval(250,231+stage*2,140-4*stage,36-stage*3,tint(0,210,0,267,'#421a1a','#bc4d25','#8d311a'))
    }
    if(!rain&&cover>.8)for(let i=0;i<7;i++){
      const v=(t*.83+i*.15)%1
      c.globalAlpha=1-v;oval(141+36*i,228-73*v,3,7,cream);c.globalAlpha=1
    }
    transform(250,222-cover*103,-cover*.07,()=>{
      oval(0,4,167,52,'#9b5632',ink,4)
      oval(0,-6,167,50,tint(0,-52,0,34,'#f7cc7d','#c88340'),ink,4)
      for(let j=-5;j<=5;j++){
        const w=158*Math.sqrt(1-j*j/33)
        line(-w,j*8-6,w,j*8-6,2,'#935630')
      }
      shape('M-31 -15V-38H31V-15',null,ink,12);shape('M-31 -15V-38H31V-15',null,gold,5)
    })
    transform(250,317,Math.PI/4,()=>{c.fillStyle=red;c.fillRect(-35,-35,70,70);c.strokeStyle=gold;c.strokeRect(-30,-30,60,60)})
    label('醋',250,330,gold,35)
    if(stage<3)arrow(445,rain?119:230,445,rain?230:119,t)
  }}
}

function noodles({c,transform,oval,rect,label,line,ring,shape,arrow,tint,shadow,goal,hint,progress,tone,win}){
  goal('双向揉面，把圆面团搓成长筒','从面团上往前推，再拉回来。')
  let y=null,n=0,moveY=0,phase=0
  function move(p){
    if(y===null||n===6)return
    const diff=(y-p.y)*(n%2?-1:1)
    if(diff<0)y=p.y
    phase=limit(diff/69)
    moveY=(phase-(n%2))*18*(n%2?1:-1)
    progress(n+phase,6)
    if(phase===1){
      n++;y=p.y;phase=0;tone(310+n*45)
      if(n===6)win('先把面揉成长筒，再一片片削进锅。')
      else hint(n%2?'往回拉，把面团揉匀。':'再向前推，看看面团变长了多少。')
    }
  }
  return {down(p){
    if(Math.abs(p.y-193)<165)y=p.y
  },move,up(p){move(p);y=null},cancel(){y=null},draw(t){
    shadow(253,315,211,48)
    rect(24,34,452,307,27,'#ad5b2b',ink,4)
    rect(24,18,452,307,27,tint(24,18,476,325,'#fce1ad','#e3a263','#b66133'),ink,4)
    for(let j=0;j<13;j++)line(45,43+j*21,455,43+j*21,1,'#75432057')
    for(let i=0;i<90;i++)oval(64+i*83%370,60+i*11%210,2+i%4,1.6,'#fff7dc93')
    const k=(n+phase)/6,r=100-42*k,w=202+175*k
    const b=181+moveY
    shadow(251,b+r-3,w/2,21)
    if(!kitchen(c,'dough',250,b,w,r*2.24)){
    rect(250-w/2,b-r,w,2*r,r,tint(0,b-r,0,b+r,'#ffefbb','#fffce6','#ffe9af','#df9d4d'),'#926236',3)
    oval(250+w/2-r*.55,b,r*.46,r*.85,'#ffe5a56b','#d49a54',2)
    }
    for(const side of [-1,1])transform(250+side*(52+k*24),b+85+moveY,side*.12,()=>{
      if(n===6)return
      rect(-29,-40,58,79,23,'#e99e66',ink,3)
      for(let j=0;j<4;j++)rect(j*13-27,-63-Math.sin(j)*7,14,45,7,'#ffd29c',ink,1.5)
      rect(-36,13,72,48,7,jade,ink,3)
      line(-30,24,30,24,4,gold)
    })
    if(n<6)arrow(245,n%2?64:158,245,n%2?157:62,t)
    label(n===6?'面已成筒':(n%2?'拉回来':'向前推'),250,383,cream,23)
  }}
}

function luchou({c,transform,oval,rect,label,line,ring,shape,arrow,tint,shadow,goal,hint,progress,tone,win}){
  goal('把丝头牵到上方的木钉，排成经线','缫丝后还要络丝、整经。每一束丝都挂在正上方。')
  const cols=[100,175,250,325,400],colors=[gold,'#fe755d',cream,'#fe755d',gold]
  const fixed=new Set()
  let index=-1,end=null
  function move(p){if(index!==-1)end=p}
  return {down(p){
    index=cols.findIndex((x,i)=>!fixed.has(i)&&distance(p,x,316)<42)
    if(index===-1)hint('从下方线轴的彩丝头出发。',true)
    else end=p
  },move,cancel(){index=-1},up(p){
    if(index<0)return
    if(distance(p,cols[index],61)<41){
      fixed.add(index);tone(345+index*80);progress(fixed.size,5)
      if(fixed.size===5)win('五束丝整齐排好。整经排的是经线，织造时还要穿入纬线。')
      else hint('一束丝排好了，换个线轴继续。')
    }else hint('经线要平行，挂到正上方的木钉。',true)
    index=-1
  },draw(t){
    shadow(250,357,218,22)
    for(const x of [50,450]){
      rect(x-14,27,28,325,7,'#985431',ink,4);line(x-5,39,x-5,342,4,'#e7a75c')
    }
    for(const y of [60,322])rect(21,y-18,458,36,9,tint(0,y-18,0,y+18,'#e7a761','#88411c'),ink,4)
    cols.forEach((x,i)=>{
      const color=colors[i]
      oval(x,61,14,14,gold,ink,3)
      c.setLineDash([4,10]);line(x,86,x,303,2,'#fbe9a677');c.setLineDash([])
      if(fixed.has(i)||i===index){
        const point=fixed.has(i)?{x,y:61}:end
        for(let k=-3;k<=3;k++)line(x+k*5,315,point.x+k*4,point.y,3,k%2===0?color:'#fff1c5')
        oval(point.x,point.y,13,13,color,ink)
      }
      rect(x-26,300,52,55,6,color,ink,2)
      for(let j=0;j<8;j++)line(x+21,305+j*6,x-21,312+j*6,1.5,'#83433195')
      for(const y of [296,354])rect(x-33,y,66,9,4,ink)
      if(!fixed.has(i))oval(x,318,12,12,color,ink,3)
    })
    const i=index>=0?index:cols.findIndex((_,j)=>!fixed.has(j))
    if(i>=0){
      ring(cols[i],61,23,t)
      if(index<0)arrow(cols[i],271,cols[i],172,t)
    }
  }}
}

function dough({c,transform,oval,line,shape,tint,shadow,arrow,ring,goal,hint,progress,tone,win,canvas}){
  goal('按住面团压出花形，合上蒸笼','三个面团各压出一朵花。')
  const points=[[180,207],[320,207],[250,298]],filled=[0,0,0]
  let active=-1,origin=null,cover=0,steam=0
  function move(p){if(origin!==null)cover=limit((p.y-origin)/124)}
  return {down(p){
    if(filled.every(v=>v===1)){origin=p.y;return}
    active=points.findIndex(([x,y],i)=>filled[i]<1&&distance(p,x,y)<68)
    if(active<0)hint('按住一团白面，等花瓣显出来。',true)
  },move,up(p){move(p);active=-1;origin=null;if(cover<.86)cover=0},cancel(){active=-1;origin=null},draw(t,dt){
    if(active!==-1){
      filled[active]=limit(filled[active]+dt*1.65)
      if(filled[active]===1){
        tone(490+active*75)
        active=-1
        if(filled.every(v=>v===1)){canvas.dataset.ready='yes';hint('花形压好了，把上方笼盖往下拉。')}
      }
    }
    if(cover>=.86){
      steam+=dt;cover=1
      if(steam<.8)hint('笼里冒热气了。')
      else win('面团捏出花形，才能上笼蒸出定襄面花。')
    }
    progress(filled.reduce((sum,v)=>sum+v,0)+limit(steam/.8),4)
    shadow(250,351,190,38)
    if(!kitchen(c,'tray',250,252,406,403)){
    shape('M47 230L54 292Q63 383 250 386Q437 383 446 292L453 230Z',tint(50,0,445,0,'#89431d','#f6bc65','#965125'),ink,4)
    for(const [rx,ry,color] of [[203,137,'#e4a351'],[184,123,'#a66a41'],[173,115,'#fff4c9']])oval(250,232,rx,ry,color,ink,3)
    }
    points.forEach(([x,y],i)=>{
      const k=filled[i]
      shadow(x,y+18,54,27)
      if(kitchen(c,k>0?'flower':'disc',x,y,107,94)){
        if(k<1)ring(x,y,34,t)
        return
      }
      oval(x,y,53-20*k,46-k*14,'#fffceb','#c78240',2)
      if(k>0)transform(x,y,0,()=>{
        for(let j=0;j<6;j++)transform(0,0,tau*j/6,()=>{
          oval(0,-30,18,28,tint(-16,0,16,0,'#eaaa58','#fffdee','#ffe09b'),'#c57838',2)
          line(0,-22,0,-42,2,'#ebb573')
        })
        oval(0,0,17,17,red,ink,2)
        oval(-4,-5,5,4,'#f1a063')
      },k,.8*k)
      if(filled[i]<1)ring(x,y,34,t)
    })
    const lid=cover*(1-limit((steam-.68)/.5))
    const sy=66+lid*165
    transform(250,sy,0,()=>{
      if(kitchen(c,'cover',0,12,410,392))return
      for(const [r,v] of [[204,'#ac6431'],[196,'#efc278'],[182,'#d79b57']])oval(0,0,r,r*.66,v,ink,3)
      c.save();c.clip(oval(0,0,180,118))
      for(let i=-15;i<=15;i++)for(const a of [-1,1])line(i*23,-121,i*23+180*a,121,2,'#a35c2b7e')
      c.restore()
      shape('M-38 4Q-34 -48 0 -47Q34 -48 38 4',null,ink,14)
      shape('M-38 4Q-34 -48 0 -47Q34 -48 38 4',null,gold,7)
    },1,.42+.58*lid)
    if(filled.every(v=>v===1)&&cover<.8)arrow(250,97,250,204,t)
    if(steam>0)for(let j=-2;j<=2;j++){
      transform(250+j*67,99+Math.sin(7*t+j)*14,0,()=>shape('M0 0C-27 -34 12 -29 0 -77',null,'#fff9dfeb',6))
    }
  }}
}

function fenjiu({c,transform,oval,line,rect,shape,tint,label,shadow,arrow,goal,hint,progress,tone,win,canvas}){
  goal('左右摇动簸箕，簸去高粱里的碎秸秆','晃一晃，把红高粱留下来。')
  let x=null,dx=0,n=0,up=null,lift=0
  function move(p){
    if(up!==null){
      lift=limit((up-p.y)/130)
      if(lift===1)win('簸去杂物，选出红高粱，送进杏花村的粮仓。')
      return
    }
    if(x===null||n>=6)return
    const shift=(p.x-x)*(n%2?-1:1)
    if(shift<0)x=p.x
    dx=limit(shift/90)*70*(n%2?-1:1)
    if(shift>=90){
      n++;x=p.x;progress(n,7);tone(295+n*42)
      if(n===6){canvas.dataset.ready='yes';hint('筛好了，松手再向上推，把高粱送入粮仓。')}
    }
  }
  return {down(p){if(n===6)up=p.y;else x=p.x},move,up(p){move(p);x=up=null;if(lift<1)lift=0},cancel(){up=x=null;lift=0},draw(t,dt){
    if(x===null||n===6)dx*=Math.exp(-dt*7)
    rect(120,52,260,193,4,'#e4b97a',ink,4)
    rect(183,95,134,145,3,'#593624',ink,4)
    shape('M76 62Q178 53 212 11H288Q325 53 424 62L386 79H114Z',jade,ink,3)
    rect(202,41,96,42,4,red,gold,3);label('粮仓',250,70,cream,25)
    for(const u of [155,345])for(let j=0;j<4;j++)line(u-22,106+j*23,u+22,106+j*23,4,'#bc703e')
    shadow(250,350,175,36)
    transform(250+dx*.56,271-lift*100,dx*.0017,()=>{
      if(!kitchen(c,'sieve',0,0,333,311)){
      oval(0,0,166,105,'#8e5028',ink,4)
      oval(0,-11,165,100,'#eab362',ink,3)
      c.save();c.clip(oval(0,-11,152,89))
      for(let j=-9;j<=9;j++)for(const a of [-1,1])line(j*19,-93,j*19+60*a,90,3,'#b4793c')
      c.restore()
      }
      for(let i=0;i<110;i++){
        const a=2.4*i,r=Math.sqrt(i)*12
        const u=Math.cos(a)*r-dx*.23,v=Math.sin(a)*r*.55-3+Math.cos(i*17+t*9)*dx*.047
        if(!kitchen(c,'grain',u,v,19,18)){
          oval(u,v,9,8,'#be462a','#762b23',1.4)
          oval(u-3,v-3,3,2,'#f2a65a')
        }
      }
      for(let j=n;j<6;j++)transform(-89+j*36,Math.sin(j*4)*33,j*2,()=>{
        line(0,-21,0,21,8,ink);line(0,-21,0,21,5,cream)
      })
    },1-.55*lift)
    if(n<6)arrow(n%2?335:165,152,n%2?165:335,152,t)
    else if(lift<1)arrow(250,242,250,121,t)
  }}
}

function tiger({c,transform,oval,line,rect,ring,shape,arrow,goal,hint,progress,tone,win}){
  goal('线穿针眼，再把彩线绣进布里','将红线头从左往右穿过银色针眼。')
  let n=0,hold=false,thread={x:114,y:168}
  const points=[[114,168],[326,168],[171,232],[266,249],[356,209]]
  function move(p){
    if(!hold||n>=4)return
    thread=p
    const [x,y]=points[n+1]
    if(distance(p,x,y)<38||(n===0&&p.x>=271&&Math.abs(p.y-168)<36)){
      n++;progress(n,4);hold=false;tone(390+n*72)
      thread={x,y}
      if(n===4)win('从穿针到绣出虎须，再收住线头，一根彩线就有了神气。')
      else hint(['','穿过了！牵到左下方的金圈落针。','把彩线拉向下一个金圈。','再向右上方拉紧，收住线尾。'][n])
    }
  }
  return {down(p){
    hold=distance(p,...points[n])<53
    if(!hold)hint('先捏住红线头。',true)
  },move,up(p){move(p);hold=false;thread={x:points[n][0],y:points[n][1]}},cancel(){hold=false;thread={x:points[n][0],y:points[n][1]}},draw(t){
    for(const [r,b] of [[185,ink],[180,'#e8ab5b'],[169,ink],[164,'#ffd899']])oval(250,202,r,r,b)
    c.save();c.clip(oval(250,202,162,162))
    for(let i=0;i<37;i++){
      const x=85+i*9
      line(x,37,x,367,1.4,'#a775504d');line(85,x-46,416,x-46,1.4,'#a775504d')
    }
    for(const dx of [-1,1])transform(250,124,0,()=>{
      shape('M13 5Q59 -38 114 -21Q81 -19 13 5Z',ink)
      oval(65,24,33,34,cream,ink,4);oval(65,24,19,20,jade,ink,3);oval(59,16,6,6,'white')
      for(let k=0;k<2;k++)line(20,91+k*19,116,70+k*25,4,ink)
    },dx,1)
    shape('M228 185H272L250 207Z',ink)
    c.restore()
    if(!n){
      rect(231,91,38,207,16,'#bacbd0','#4d5152',3)
      oval(250,168,11,26,ink,cream,2)
      arrow(147,131,205,131,t)
      shape('M17 247C144 322 28 139 '+thread.x+' '+thread.y,null,red,8)
      ring(250,168,35,t)
    }else{
      if(n<4)ring(...points[n+1],25,t)
      for(let i=2;i<n;i++){
        const route=i===2?'M171 232Q211 271 266 249':'M266 249Q311 245 356 209'
        shape(route,null,'#852822',8)
        shape(route,null,'#f44a2f',4)
      }
      if(hold)line(...points[n],thread.x,thread.y,7,red)
    }
    oval(thread.x,thread.y,n===4?5:12,n===4?5:12,red,cream,3)
    if(n<4)ring(thread.x,thread.y,18,t)
  }}
}

const games={
  vinegar:['醋坊看天晒醋',vinegar],tiger:['穿针绣虎须',tiger],noodles:['揉面作长筒',noodles],
  luchou:['丝线上经架',luchou],dough:['面花上笼',dough],fenjiu:['簸箕选高粱',fenjiu]
}
