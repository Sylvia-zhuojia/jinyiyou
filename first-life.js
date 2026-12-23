import './first-life.css'

export const lifeTitles={
  vinegar:'冬日捞冰',tiger:'虎头鞋点睛',noodles:'柳叶飞锅',luchou:'缫丝上车',
  dough:'面花绽开',fenjiu:'杏花村运粮',embroidery:'巧拼布花',lantern:'横渠亮灯'
}

const TAU=Math.PI*2, red='#b83c25',gold='#ffd678',leaf='#19695a',ink='#46241f',milk='#fff5cd'
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
const distance=(p,x,y)=>Math.hypot(p.x-x,p.y-y)
function paint(c){
  const finish=(fill,line,w=2)=>{
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}
  }
  function oval(x,y,rx,ry,fill,line,w,angle=0){
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU);finish(fill,line,w)
  }
  function path(data,fill,line,w=2){
    const p=new Path2D(data)
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
    return p
  }
  function stroke(x,y,u,v,w,color){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);finish(null,color,w)
  }
  function grad(x,y,u,v,...colors){
    const g=c.createLinearGradient(x,y,u,v)
    colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a))
    return g
  }
  function at(x,y,r,draw,s=1,sy=s){
    c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy);draw();c.restore()
  }
  function text(s,x,y,color=ink,size=20){
    c.textAlign='center';c.font='bold '+size+'px "Songti SC",serif';c.fillStyle=color;c.fillText(s,x,y)
  }
  function guide(x,y,r,t){
    c.save()
    c.setLineDash([6,5]);c.lineDashOffset=-t*25
    oval(x,y,r,r,null,'#803e23',5)
    oval(x,y,r,r,null,'#fff5a6',3)
    c.restore()
  }
  function arrow(x,y,u,v,t){
    const a=Math.atan2(v-y,u-x),s=Math.sin(t*4)*4
    at(x,y,a,()=>{
      const len=Math.hypot(v-y,u-x)+s
      for(const [w,color] of [[8,'#784424'],[4,milk]]){
        stroke(0,0,len,0,w,color)
        stroke(len-10,-9,len,0,w,color);stroke(len-10,9,len,0,w,color)
      }
    })
  }
  function flower(x,y,r,color,n=6){
    at(x,y,.1,()=>{
      for(let j=0;j<n;j++)at(0,0,j*TAU/n,()=>oval(0,-.52*r,.29*r,r*.49,color))
      oval(0,0,r*.22,r*.22,gold)
    })
  }
  const shadow=(x,y,w,h)=>oval(x,y,w,h,'#43231836')
  return {c,oval,path,stroke,grad,at,text,guide,arrow,flower,shadow}
}

// The stage extends to the screen edges. Gestures use the same 480 × 420 work area on every screen.
function setting(ctx,id,w,h,s){
  const {c,grad,oval,path,stroke,at,flower}=paint(ctx)
  const night=id==='lantern',winter=id==='vinegar',farm=id==='fenjiu'
  const sky=night?['#1d3141','#32646c','#779694']:winter?['#cedfdc','#f7ffeb','#98babc']:['#fff1cd','#f5e0b0','#e69c66']
  const y=h*(farm?.73:night?.85:.55)
  c.fillStyle=grad(0,0,0,y,...sky);c.fillRect(0,0,w,y)
  const sun=Math.min(w,h)*.066
  oval(.78*w,y*.41,sun,sun,night?milk:'#fff9dbb0')
  for(let j=0;j<3;j++){
    c.beginPath();c.moveTo(0,y)
    for(let i=0;i<=w+6;i+=5){
      c.lineTo(i,y*(.51+j*.14+.085*Math.sin(i*.017/s+j*2.3)+.031*Math.sin(i*.043/s+2*j)-.028*Math.cos(i*.055/s)))
    }
    c.lineTo(w,y)
    c.fillStyle=(night?['#354e53','#284453','#152f39']:winter?['#b5cfc8','#8faaa7','#577f7e']:['#c6bd88','#8eab82','#517d6b'])[j]
    c.fill()
  }
  const wall=night?'#423035':winter?'#ece6d7':'#e7c082'
  for(let j=0;j<Math.ceil(w/(144*s));j++){
    at(j*144*s+46*s,y,0,()=>{
      const h=50+j%3*14
      c.fillStyle=wall;c.fillRect(-65,-h,130,h)
      for(let i=-2;i<=2;i++){
        c.fillStyle=night?'#f8b25c':'#663f2e'
        c.fillRect(i*24-7,9-h,14,h-17)
        stroke(i*24,9-h,i*24,-8,2,wall)
        stroke(i*24-8,23-h,i*24+8,23-h,2,wall)
      }
      at(0,-h,0,()=>{
        path('M-83 -7 Q-40 -6 -10 -36 H10 Q40 -6 83 -7 L67 5H-67Z',night?'#1e2431':'#455758','#374440',2)
        for(let k=-6;k<=6;k++)stroke(k*5,-26+Math.abs(k)*3,k*11,-2,2,'#b5ba9c7d')
        path('M-83 -8 Q-40 -6 -10 -36 H10 Q40 -6 83 -8',null,winter?'#f3fffb':'#455758',5)
      })
    },s)
  }
  if(!winter)for(const side of [1,-1]){
    at(side>0?0:w,y*.33,0,()=>{
      path('M-4 -15 Q49 -2 119 18M15 -9Q46 32 78 44M52 7L86 -21',null,night?'#1d2630':'#72402c',5)
      for(const [x,z] of [[31,3],[65,33],[82,-17],[92,14],[117,17],[42,27]])flower(x,z,9+x%6,night?'#cb6849':'#fff5df',5)
    },side*s,s)
  }
  c.fillStyle=grad(0,y,0,h,...(farm?['#d1b454','#92702c','#503222']:night?['#28464e','#14262b']:['#c8844b','#97532f','#442416']))
  c.fillRect(0,y,w,h-y)
  for(let i=0;i<100;i++){
    const u=(i*113.67)%w,v=y+(i*53.64)%(h-y)
    stroke(u,v,u+30+i%80,v,1,'#fff0ca25')
  }
  if(!night&&!farm){
    for(let v=y;v<h;v+=52*s){
      stroke(0,v,w,v,2,'#3c281952');stroke(0,v+2,w,v+2,1,'#f9cf7e73')
    }
    for(const side of [1,-1])at(side>0?0:w,y,0,()=>{
      path('M-30 -2H62L116 550H-60Z','#296258')
      for(let j=0;j<10;j++)flower(15+j*5,28+52*j,17,'#c5964d')
    },side*s,s)
  }
  c.fillStyle=grad(0,h-Math.min(h*.2,115),0,h,'#1b221d00','#14231fcd','#0d1f1afc')
  c.fillRect(0,0,w,h)
}

import {earlyTextiles} from './folk-models.js'
export function firstLife(root,game,api){
  const id=game.id
  root.innerHTML='<section class="fl-game '+(id==='lantern'?'fl-night':'')+'"><canvas tabindex="0" role="application"></canvas>'+
    '<div class="fl-head">'+api.art(game)+'<div><small>'+game.city+' · '+game.label+'</small><strong>'+lifeTitles[id]+'</strong></div><output></output></div>'+
    '<div class="fl-foot"><b></b><span role="status"></span></div></section>'
  const scene=root.firstElementChild,canvas=scene.querySelector('canvas'),c=canvas.getContext('2d')
  const status=scene.querySelector('.fl-foot span'),title=scene.querySelector('.fl-foot b'),counter=scene.querySelector('output')
  const backdrop=document.createElement('canvas'),pen=paint(c),effects=[]
  const controller=new AbortController(),signal=controller.signal
  let pointer=null,w,h,x,y,s,ratio,frame,end=0,count=0,total=0,clock=0,finishText='',previous=0
  const resize=()=>{
    w=canvas.clientWidth;h=canvas.clientHeight
    if(!w||!h)return
    ratio=Math.min(2,window.devicePixelRatio||1)
    const short=h<=465,free=h-(short?90:Math.min(h*.31,206))
    s=Math.min(w/480,free/420,1.9)
    x=w*.5-240*s;y=h*.5-210*s+(short?0:4)
    canvas.width=backdrop.width=Math.round(w*ratio)
    canvas.height=backdrop.height=Math.round(h*ratio)
    const bg=backdrop.getContext('2d')
    bg.scale(ratio,ratio);setting(bg,id,w,h,s)
    canvas.dataset.rect=[x,y,s].join(',')
  }
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  function progress(n){
    count=n;canvas.dataset.count=n
    counter.innerHTML=n+' / '+total+'<span>'+Array.from({length:total},(_,i)=>'<i class="'+(i<n?'on':'')+'"></i>').join('')+'</span>'
  }
  function hint(message,warn=false){
    status.classList.toggle('warn',warn)
    status.textContent=message
  }
  function goal(n,instruction,tip,final){
    total=n;progress(0)
    title.textContent=instruction;canvas.setAttribute('aria-label',lifeTitles[id]+'。'+instruction+'。'+tip)
    hint(tip);finishText=final
  }
  const tone=(f,d=.14,v=.055)=>{if(!api.muted())api.tone(f,d,v)}
  function award(px,py,message){
    if(end)return
    progress(count+1)
    tone([392,494,587,659,784,880][(count-1)%6],.28)
    effects.push({x:px,y:py,t:clock})
    if(count===total){end=clock+.95;hint('完成了！');canvas.dataset.done='yes'}
    else hint(message)
  }
  const textile=earlyTextiles(canvas,id,1,signal)
  const play=activities[id]({...(textile?paint(textile.c):pen),hint,goal,award,tone,canvas})
  function dispatch(e,phase){
    if(end)return
    if(phase==='down'&&pointer===null){
      pointer=e.pointerId;canvas.setPointerCapture(pointer)
    }
    if(e.pointerId!==pointer)return
    const r=canvas.getBoundingClientRect(),p={x:(e.clientX-r.left-x)/s,y:(e.clientY-r.top-y)/s}
    if(phase==='up'||phase==='cancel')pointer=null
    play[phase]?.(p,clock)
  }
  for(const [event,phase] of [['pointerdown','down'],['pointermove','move'],['pointerup','up'],['pointercancel','cancel'],['lostpointercapture','cancel']]){
    canvas.addEventListener(event,e=>dispatch(e,phase),{signal})
  }
  function render(now){
    if(signal.aborted)return
    const dt=Math.min(.05,(now-(previous||now))*.001);previous=now
    clock+=dt
    c.setTransform(1,0,0,1,0,0);c.drawImage(backdrop,0,0)
    c.setTransform(s*ratio,0,0,s*ratio,x*ratio,y*ratio)
    c.lineCap=c.lineJoin='round'
    const surface=textile?.c||c
    if(textile)play.glow?.(c)
    textile?.clear()
    surface.save();play.draw(clock,dt);surface.restore()
    textile?.blit(c,clock,play.rotation?.()??0)
    for(let i=effects.length-1;i>=0;i--){
      const e=effects[i],a=(clock-e.t)/.65
      if(a>=1){effects.splice(i,1);continue}
      c.globalAlpha=1-a
      for(let j=0;j<12;j++){
        const u=e.x+(22+48*a)*Math.cos(j*TAU/12),v=e.y+(22+48*a)*Math.sin(j*TAU/12)-28*a
        pen.stroke(u-4,v,u+4,v,2,gold);pen.stroke(u,v-4,u,v+4,2,milk)
      }
      c.globalAlpha=1
    }
    if(end&&clock>end){api.win(finishText,canvas);return}
    frame=requestAnimationFrame(render)
  }
  function dispose(){observer.disconnect();controller.abort();cancelAnimationFrame(frame)}
  api.signal.addEventListener('abort',dispose,{once:true})
  frame=requestAnimationFrame(render)
  return dispose
}

import {kitchen} from './kitchen.js'
function vinegar({c,at,oval,grad,path,stroke,text,shadow,goal,hint,award,tone}){
  goal(5,'拖动笊篱捞起浮冰，松手滤掉醋液','一勺能捞好几块，试试沿着冰块滑动。','清徐醋坊冬天捞走表面浮冰，缸里的醋慢慢浓缩。')
  const ice=[[121,145],[229,106],[343,139],[184,218],[315,218]]
  const taken=new Set(),batch=new Set()
  let dip=null,rise=-1
  function sweep(p){
    dip={x:clamp(p.x,62,418),y:clamp(p.y,66,259)}
    ice.forEach(([x,y],i)=>{
      if(!taken.has(i)&&!batch.has(i)&&distance(dip,x,y)<48){
        batch.add(i);tone(670+.1*x)
        hint('捞到 '+batch.size+' 块，松手提起笊篱。')
      }
    })
  }
  function shard(x,y,r){
    at(x,y,r,()=>{
      path('M-26 -6L-7 -22L24 -10L25 10L1 20L-26 10Z','#8bc6d3','#c8fbff')
      path('M-26 -6L-7 -22L24 -10L1 4Z','#dcffff',milk)
      path('M1 4L1 20L25 10V-10Z','#5d9fc0')
      path('M-19 -7L-7 -14L4 -10 M-16 4L-10 7',null,'white',3)
    })
  }
  return {down:sweep,move:sweep,cancel(){batch.clear();dip=null},up(p,t){
    sweep(p)
    if(!batch.size){hint('贴近蓝白色的浮冰再捞。',true);dip=null;return}
    for(const i of batch){taken.add(i);award(...ice[i],'还有 '+(5-taken.size)+' 块浮冰，继续捞。')}
    batch.clear();dip=null;rise=t
  },draw(t){
    for(let i=0;i<24;i++)oval(i*37%480,(i*81+t*35)%410,2.1,2.1,'#fffef6d9')
    shadow(240,350,179,34)
    if(!kitchen(c,'vat',240,209,415,413)){
    path('M34 166 Q47 383 240 376 Q433 383 446 166',grad(34,0,446,0,'#4a302d','#965744','#573532','#371d24'),ink,5)
    for(const j of [0,10,53])path('M61 '+(248+j)+' Q240 '+(321+j)+' 419 '+(248+j),null,'#ee947478',3)
    at(240,321,Math.PI/4,()=>{c.fillStyle=red;c.fillRect(-34,-34,68,68);c.strokeStyle=gold;c.strokeRect(-29,-29,58,58)})
    text('醋',240,333,gold,32)
    oval(240,163,207,125,'#774833',ink,5);oval(240,161,199,117,'#37201b','#f2b46b',4)
    oval(240,166,187,106,grad(0,70,0,270,'#381920','#642120','#ae4c25','#613027'))
    }else text('醋',240,331,'#f6d091',28)
    for(let j=0;j<10;j++)stroke(137+j*23,143+Math.sin(j*9)*55,151+j*23,143+Math.sin(j*9)*55,2,'#ffaa6155')
    ice.forEach(([x,y],i)=>{
      if(taken.has(i)||batch.has(i))return
      oval(x,y+5,32+Math.sin(t*3+i)*4,19,null,'#fbd69974')
      shard(x+5*Math.sin(t+i),y+4*Math.cos(t+i),Math.sin(i*86)*.42)
    })
    const px=dip?.x??388,py=dip?.y??(261-18*Math.max(0,1-(t-rise)*2))
    at(px,py,0,()=>{
      stroke(30,-22,118,-138,14,ink);stroke(30,-22,118,-138,8,'#eda650')
      oval(0,0,49,36,'#c4cab53b','#563e31',6)
      oval(0,0,49,36,null,'#f2dc9e',3)
      for(let j=-5;j<=5;j++){
        const d=Math.sqrt(1-j*j/36)
        stroke(j*8,-35*d,j*8,35*d,1.2,'#ffeeb6ae');stroke(-48*d,j*6,48*d,j*6,1.2,'#ffeeb6ae')
      }
      Array.from(batch).forEach((i,j)=>shard(j%2*20-11,8-j*5,i*.34))
    })
  }}
}

function luchou({c,at,oval,grad,path,stroke,guide,shadow,text,goal,hint,award,tone}){
  goal(2,'绕着木轮转两圈，把蚕丝卷上去','按住轮边顺时针转动，松手也能接着转。','从蚕茧引出丝叫缫丝。织潞绸还要络丝、整经、上机织造。')
  let angle=0,last=null,n=0
  const polar=p=>Math.atan2(p.y-177,p.x-282)
  function turn(p){
    if(distance(p,282,177)<52){last=null;return}
    const a=polar(p)
    if(last!==null){
      const diff=Math.atan2(Math.sin(a-last),Math.cos(a-last))
      if(diff<-.1)hint('顺着箭头，往顺时针方向绕。',true)
      angle=clamp(angle+diff,n*TAU,2*TAU)
      if(angle>=(n+1)*TAU){n++;award(282,177,'丝绕上第一圈啦，再转一圈。')}
    }
    last=a
  }
  return {rotation:()=>angle,down(p){if(distance(p,282,177)<52)hint('从外圈开始，绕着轮心转。',true);turn(p)},move:turn,up(p){turn(p);last=null},cancel(){last=null},draw(t){
    shadow(237,361,210,27)
    for(const a of [-1,1]){
      stroke(282,170,282+95*a,349,22,ink);stroke(282,170,282+95*a,349,15,'#be6936')
    }
    stroke(164,350,401,350,22,ink);stroke(164,346,401,346,13,'#e9a95c')
    at(282,177,angle,()=>{
      for(let j=0;j<10;j++)at(0,0,j*TAU/10,()=>{
        stroke(0,0,0,-121,15,ink);stroke(0,0,0,-119,10,'#d08a49')
        stroke(2,-42,2,-109,2,'#ffd694')
      })
      for(const [r,w,b] of [[125,28,ink],[125,21,'#b05e2c'],[126,11,'#df9653'],[131,2,gold]])oval(0,0,r,r,null,b,w)
      for(let j=0;j<10;j++)oval(Math.sin(j*TAU/10)*123,Math.cos(j*TAU/10)*123,5,5,gold,ink)
      oval(0,0,39,39,leaf,ink,4);oval(0,0,31,31,null,gold,2)
      oval(125,0,18,18,red,gold,4);oval(121,-4,6,6,milk)
    })
    for(let i=0;i<Math.floor(angle*1.75);i++)oval(282,177,42+i*.94,42+i*.94,null,i%2?milk:gold,1.5)
    for(const [w,col] of [[4,ink],[2,milk]]){
      stroke(87,295,83,147,w,col);stroke(83,147,282,135-angle*1.6,w,col)
    }
    oval(83,147,9,9,gold,ink,3)
    path('M11 294Q27 362 90 356Q145 356 159 294',leaf,ink,4)
    oval(85,294,74,23,'#8dc8b7',gold,4)
    for(let j=0;j<5;j++){
      const a=29+j*27,b=295+7*Math.cos(j*4+angle)
      oval(a,b,19,12,milk,'#ca964f',1.7,j*.43)
      oval(a,b,13,7,null,'#ffdaa1',1.4,j*.43)
    }
    text('蚕茧',84,389,milk)
    text(Math.floor(angle/(2*TAU)*100)+'%',282,184,milk,17)
    if(n<2){
      const theta=t*1.5
      guide(282+125*Math.cos(theta),177+125*Math.sin(theta),22,t)
      path('M209 46Q282 2 357 46L335 45M357 46L349 27',null,ink,5)
    }
  }}
}

function dough({c,at,oval,path,stroke,grad,shadow,flower,arrow,goal,hint,award}){
  goal(6,'从面团边缘往中心捏出六片花瓣','从金点向红枣滑，捏过的地方会留下花褶。','定襄面花能装点节日，也能作为礼物送给亲友。')
  const petals=Array(6).fill(false)
  let which=-1,fold=0
  const point=i=>[240+136*Math.sin(i*TAU/6),210-136*Math.cos(i*TAU/6)]
  function pinch(p){
    if(which<0)return
    fold=clamp((138-distance(p,240,210))/70,0,1)
    if(fold===1){
      const j=which;which=-1;fold=0;petals[j]=true
      award(...point(j),'花褶捏好了，换一个金点试试。')
    }
  }
  return {down(p){
    which=petals.findIndex((done,i)=>!done&&distance(p,...point(i))<50)
    if(which<0)hint('从还没捏过的金点开始。',true)
  },move:pinch,up(p){pinch(p);if(which>=0)hint('再往花心多捏一点。',true);which=-1;fold=0},cancel(){which=-1;fold=0},draw(t){
    shadow(240,238,200,180)
    for(const [r,color] of [[200,'#563d32'],[195,'#fdf3d1'],[187,leaf],[166,gold],[161,'#fff1ce']])oval(240,210,r,r,color)
    for(let i=0;i<24;i++)flower(240+176*Math.sin(i*TAU/24),210-176*Math.cos(i*TAU/24),8,gold)
    kitchen(c,'disc',240,210,289)||oval(240,210,142,142,grad(112,93,304,321,'#fffceb','#ffdca2','#cb8946'),'#ce8c40',3)
    for(let i=0;i<6;i++)at(240,210,i*TAU/6,()=>{
      if(petals[i]||which===i){
        const v=petals[i]?1:fold
        at(0,0,0,()=>{
          if(kitchen(c,'petal',0,-86,124,134))return
          path('M0 -17C-28 -49 -85 -112 0 -152C85 -112 28 -49 0 -17Z',grad(-41,0,41,0,'#e6a761','#fff3bc','#fffcdf','#e4a45d'),'#bf7536',3)
          for(let j=-1;j<=1;j++)path('M0 -45Q'+j*35+' -94 '+j*19+' -114',null,'#dc9342',4)
          for(const side of [-1,1])at(0,-74,side*.56,()=>{
            path('M0 0Q-16 -17 0 -39Q16 -17 0 0',grad(-8,-22,10,-22,'#297c3a','#81b54b','#3c8b43'),'#428340',1)
            stroke(0,-2,0,-32,2,'#d4db80')
            for(let n=0;n<3;n++)stroke(0,-6-n*7,side*5,-12-n*7,1.6,'#c4db7a')
          })
          for(let k=0;k<7;k++)at(0,-121,k*TAU/7,()=>{
            oval(0,-9,5,8,grad(-4,-16,5,-2,'#fff1ae','#f25237','#b32427'))
          })
          oval(0,-121,5,5,gold,'#b65b1b')
        },1,.65+.35*v)
      }else{
        oval(0,-136,15,15,gold,'#a55324',3)
        if(i===petals.indexOf(false))arrow(0,-127,0,-69,t)
      }
    })
    flower(240,210,50,leaf);oval(240,210,27,29,red,ink,3)
    oval(231,198,7,9,'#f88e58')
  }}
}

function tiger({c,at,oval,grad,path,stroke,guide,shadow,text,flower,goal,hint,award,tone}){
  goal(3,'照着左鞋，点亮右鞋的同一处绣纹','先看左鞋金圈，再点右鞋对应的虚线。','雁绣传承人高凤兰展示的虎头鞋用的是立体绣。')
  const marks=[[90,153],[149,209],[89,262]],sewn=[]
  let next=0
  function shoe(x,t,isLeft){
    at(x,0,0,()=>{
      shadow(0,340,105,29)
      oval(0,170,84,148,'#d65639','#6d3024',5)
      oval(0,125,67,87,'#4d2625',gold,6)
      oval(0,139,55,66,'#f0aa58','#935131',4)
      flower(0,96,25,red)
      oval(0,235,103,119,milk,ink,4)
      oval(0,223,103,117,grad(-98,90,99,308,'#ffbc5a','#ed5f2a','#982528'),leaf,6)
      c.setLineDash([3,6]);oval(0,224,94,107,null,milk,2);c.setLineDash([])
      for(const a of [-1,1])at(0,0,0,()=>{
        path('M29 126C54 73 111 81 87 150Q65 125 29 126Z',red,ink,4)
        path('M42 120Q87 79 80 137Z',gold)
        oval(34,209,37,35,'#fff0c4',ink,4)
        path('M12 172L50 156M46 136L71 154',null,ink,6)
        oval(26,262,33,28,milk,ink,3)
        stroke(19,293,61,284,3,gold)
      },a,1)
      path('M78 149Q67 131 35 151L24 162Q59 145 78 149Z',leaf,milk,3)
      for(let k=-1;k<2;k++)stroke(32,262+k*6,67,262+k*13,3,ink)
      path('M-13 133H13M-10 144H10M-18 155H18M0 128V165',null,ink,5)
      path('M-15 238Q0 232 15 238L0 253Z',ink)
      stroke(0,250,0,269,3,ink)
      flower(0,311,15,gold)
      for(let j=0;j<3;j++){
        let px=marks[j][0]-115,py=marks[j][1]
        if(!isLeft&&!sewn[j]){
          c.setLineDash([4,5]);oval(px,py,22,18,'#6c281944',milk,3);c.setLineDash([])
          continue
        }
        at(px,py,0,()=>{
          if(j===0)path('M-29 -4Q-18 -22 13 -2L25 9Q-9 -2 -29 -4Z',leaf,milk,3)
          if(j===1){oval(0,0,20,21,leaf,ink,4);oval(0,0,12,14,ink);oval(-6,-7,5,6,'white')}
          if(j===2)for(let k=-1;k<2;k++)stroke(-6,k*6,-41,k*13,3,ink)
        },isLeft?1:clamp((t-sewn[j])/.22,.1,1))
      }
      oval(-34,209,20,21,leaf,ink,4);oval(-34,209,12,14,ink);oval(-39,202,5,6,'white')
      if(isLeft&&next<3)guide(marks[next][0]-115,marks[next][1],28,t)
    })
  }
  return {down(p,t){
    const [x,y]=marks[next]
    if(distance(p,x+250,y)>39){tone(184);hint('看左鞋金圈里的'+['眉毛','眼珠','虎须'][next]+'，在右鞋找同一处。',true);return}
    sewn[next++]=t||.001;award(x+250,y,['','再把眼珠绣圆。','最后添几根虎须。'][next])
  },draw(t){
    shoe(115,t,true);shoe(365,t,false)
    for(const [x,s] of [[115,'样鞋'],[365,'绣一绣']])text(s,x,391,milk,20)
  }}
}

function fenjiu({at,c,path,oval,grad,stroke,shadow,arrow,text,goal,hint,award,tone,canvas}){
  goal(3,'左右移动车子，把三袋粮食运进村','先移到高粱下面，再接大麦和豌豆。','高粱、大麦、豌豆，三袋粮食都送到了汾阳杏花村。')
  const cargo=[['高粱',89,'#c44c32'],['大麦',384,'#de9724'],['豌豆',221,'#728d3b']]
  let x=224,aim=x,n=0,fall=0,started=false,angle=0
  function sack(i,x,y,s=1){
    const [name,,color]=cargo[i]
    at(x,y,0,()=>{
      if(kitchen(c,'grain'+i,0,0,104,103)){
        oval(0,16,29,16,'#faf1d7cc')
        text(name,0,23,ink,22)
        return
      }
      path('M-24 -23L-33 -41Q0 -49 33 -41L24 -23C53 16 43 42 24 42H-24C-43 42 -53 16 -24 -23Z',grad(-38,0,38,0,'#b3753a','#ffe8ab','#d89f59'),ink,3)
      oval(0,-40,35,12,color,ink,2)
      for(let k=0;k<11;k++){
        oval((k%5-2)*12+(k%2?3:0),-42+6*Math.sin(k*8),i===1?3:6,i===1?10:6,color,ink,1,i===1?.5:0)
      }
      stroke(-24,-23,24,-23,7,red);text(name,0,20,ink,24)
    },s)
  }
  function move(p){started=true;aim=clamp(p.x,78,402)}
  return {down:move,move,draw(t,dt){
    for(let j=0;j<24;j++){
      const xx=j*22,yy=269+Math.sin(j*12)*17
      stroke(xx,322,xx+6,yy,4,'#80722d')
      for(let i=0;i<4;i++)oval(xx+i*2,yy-i*7,6,11,j%2?gold:'#eb9a33','#99632b',1,.45)
    }
    const dx=clamp(aim-x,-700*dt,700*dt)
    x+=dx;angle+=dx/21
    if(n<3){
      const [,target]=cargo[n]
      if(started)fall+=dt
      const y=84+202*(fall/1.82)**2
      c.setLineDash([3,9]);stroke(target,y,target,299,3,milk);c.setLineDash([])
      sack(n,target,y)
      if(!started)arrow(213,253,120,253,t)
      if(y>=286){
        if(Math.abs(x-target)<76){
          n++;award(target,295,n===3?'进村了！':'接住了，下一袋是'+cargo[n][0]+'。')
        }else{tone(182);hint('差一点！对准粮袋下方再接一次。',true)}
        fall=0
      }
    }
    at(x,0,0,()=>{
      shadow(0,385,91,13)
      for(const side of [-1,1])at(side*46,360,angle,()=>{
        oval(0,0,24,24,'#e4b371',ink,7)
        for(let i=0;i<4;i++)at(0,0,i*TAU/8,()=>stroke(0,-22,0,22,3,ink))
        oval(0,0,6,6,gold,ink)
      })
      for(let j=0;j<n;j++)sack(j,42*(j-1),298,.58)
      path('M-81 302H81L66 344H-66Z','#8a482d',ink,4)
      stroke(-76,308,76,308,5,gold);text('杏花村',0,333,milk,20)
    })
  }}
}

function embroidery({at,c,path,oval,grad,stroke,shadow,guide,flower,goal,hint,award,tone}){
  goal(3,'把下方三块余布拖到相同的轮廓里','看清花朵和叶尖的朝向，松手把布贴好。','高平布贴绣把裁衣余料剪成花样，堆贴在底布上，再锁边。')
  const pieces=[
    [83,353,310,191,1.09,'#338778'],
    [240,353,240,112,0,red],
    [392,353,170,191,-1.09,'#274e68']
  ]
  let drag=-1,pos=null
  const set=new Set()
  const petal='M0 -32C-35 -85 -76 -34 -39 -9C-98 22 -28 73 0 35C29 72 97 19 39 -9C75 -34 35 -84 0 -32Z'
  const blade='M0 -65Q-67 0 0 55Q68 0 0 -65Z'
  function patch(i,x,y,ghost){
    const color=pieces[i][5]
    at(x,y,pieces[i][4],()=>{
      if(ghost)c.setLineDash([6,5])
      const fabric=path(i===1?petal:blade,ghost?'#e4bd80':color,ghost?'#6f3d24':ink,3)
      c.setLineDash([])
      if(ghost)return
      c.save();c.clip(fabric)
      for(let j=-4;j<=4;j++){
        stroke(-60,j*15,60,j*15,2,'#ffdfa844')
        stroke(j*15,-80,j*15,80,2,'#ffdfa844')
      }
      for(let x=-40;x<=40;x+=20)for(let y=-40;y<=40;y+=20)oval(x,y,2.5,2.5,'#ffdf9e98')
      c.restore()
      if(i===1){flower(0,0,32,gold,7);oval(0,0,12,12,red,milk)}
      else{
        stroke(0,-48,0,46,3,gold)
        for(const d of [-1,1])for(const k of [-5,15])stroke(0,k+9,d*17,k-9,2.5,milk)
      }
    })
  }
  return {down(p){
    drag=pieces.findIndex(([x,y],i)=>!set.has(i)&&distance(p,x,y)<72)
    pos=p
    if(drag<0)hint('从下方拿一块彩布。',true)
  },move(p){pos=p},cancel(){drag=-1},up(p){
    if(drag<0)return
    const [,,x,y]=pieces[drag]
    if(distance(p,x,y)<57){set.add(drag);award(x,y,'贴好了，再来一块。')}
    else{hint('找上面相同的轮廓，再松手。',true);tone(182)}
    drag=-1
  },draw(t){
    shadow(240,220,196,76)
    path('M60 22H420V271H60Z',grad(60,0,420,0,'#ffde9b','#fff1c8','#efc580'),'#693e32',4)
    path('M69 31H411V262H69Z',null,leaf,6)
    for(let i=0;i<14;i++)stroke(79,44+i*16,400,44+i*16,1,'#cc94592b')
    for(const x of [95,385])for(const y of [55,238])flower(x,y,14,red)
    path('M240 238V141M239 226L278 209M239 226L202 209',null,leaf,9)
    pieces.forEach(([x,y,u,v],i)=>{
      patch(i,u,v,!set.has(i))
      if(!set.has(i)&&i!==drag){
        shadow(x,y+10,56,30);patch(i,x,y,false)
      }
    })
    if(drag>=0){
      const [,,x,y]=pieces[drag]
      guide(x,y,64,t);patch(drag,pos.x,pos.y,false)
    }
  }}
}

function lantern({c,at,oval,path,grad,stroke,flower,arrow,goal,hint,award,tone}){
  goal(4,'沿着竹篾从上往下，把四面宣纸抹平','顺着箭头滑到下边缘，让灯一面面亮起来。','早年的横渠花灯用竹篾作骨、宣纸作面。')
  const fills=[0,0,0,0]
  let active=-1
  function move(p){
    if(active<0)return
    const x=132+72*active
    if(Math.abs(p.x-x)>61)return
    fills[active]=Math.max(fills[active],clamp((p.y-98)/192,0,1))
    if(fills[active]===1){
      award(x,203,'这一面透亮了，接着糊下一面。')
      active=-1
    }
  }
  function radiance(ctx){
    const n=fills.reduce((sum,v)=>sum+v,0)
    const glow=ctx.createRadialGradient(240,200,32,240,200,265)
    glow.addColorStop(0,'#ffe283');glow.addColorStop(1,'#fd9a3900')
    ctx.save()
    ctx.globalAlpha=.22+.18*n;ctx.fillStyle=glow;ctx.fillRect(-25,-65,530,530)
    ctx.restore()
  }
  return {glow:radiance,down(p){
    const i=Math.floor((p.x-96)/72)
    if(i<0||i>3||fills[i]===1||p.y>148+fills[i]*193){hint('从没亮的灯面上方往下抹。',true);return}
    active=i;move(p)
  },move,up(p){move(p);active=-1},cancel(){active=-1},draw(t){
    if(!c.canvas.dataset.textile)radiance(c)
    path('M207 34Q240 -17 273 34',null,gold,5)
    oval(240,10,8,8,red,gold,3)
    for(const d of [-1,1])at(240+d*116,305,.1*Math.sin(t*2),()=>{
      stroke(0,0,0,36,3,gold);oval(0,28,9,12,red,gold,2)
      for(let j=-4;j<=4;j++)stroke(j,42,j*3,97,j%2?3:4,j%2?'#f8942d':'#c73e1e')
    })
    path('M95 96L191 32H289L385 96V304L294 345H186L95 304Z','#b93925',gold,4)
    for(let i=0;i<4;i++){
      const x=96+i*72,v=fills[i]
      c.fillStyle='#173139';c.fillRect(x,95,72,210)
      for(let j=0;j<5;j++)stroke(x,114+j*41,x+72,114+j*41,3,'#9c7343')
      c.fillStyle=grad(x,0,x+72,0,'#e88d38','#fff6a3','#ffcd55','#ee8633')
      c.fillRect(x,95,72,210*v)
      if(v===1){
        flower(x+36,203,32,red,5)
        for(let j=-1;j<=1;j+=2)flower(x+36,203+j*62,14,leaf)
      }else{
        const cy=99+v*208
        stroke(x+3,cy,x+69,cy,10,milk)
        arrow(x+36,Math.min(cy+14,243),x+36,Math.min(cy+72,282),t)
      }
    }
    for(let j=0;j<=4;j++){
      const x=96+72*j
      stroke(x,94,x,306,7,'#973725');stroke(x-2,94,x-2,306,2,gold)
      stroke(x,94,192+24*j,33,2,gold)
    }
    for(const y of [93,306]){
      stroke(85,y,395,y,12,'#7f2720');stroke(85,y-2,395,y-2,4,gold)
    }
    for(const y of [34,346])stroke(184,y,296,y,11,gold)
  }}
}

function noodles({at,c,path,oval,grad,stroke,shadow,arrow,goal,hint,award,tone}){
  goal(3,'从面团向右上方划，让面叶飞进锅','沿箭头划出一片柳叶面，松手看它落在哪里。','一片片柳叶面削进开水锅，面条呈三棱形。')
  let start,drag,flight,n=0,splash=-1
  const strip=(x,y,a)=>at(x,y,a,()=>{
    path('M-36 0Q0 -19 36 0Q0 15 -36 0Z','#ffeb99','#a1652e',2)
    path('M-31 0Q0 -5 31 0',null,'#fffdea',3)
  })
  return {down(p){
    if(flight)return
    if(distance(p,117,225)>115){hint('从左侧的面团起手。',true);return}
    start=p;drag=p
  },move(p){if(start)drag=p},cancel(){start=drag=null},up(p,t){
    if(!start)return
    const dx=p.x-start.x,dy=p.y-start.y
    start=drag=null
    if(dx<42||dy>12){hint('从左往右多划一点，带一点向上的劲。',true);return}
    flight={t,x:clamp(192+dx*1.13,210,472),h:clamp(86-.6*dy,70,150)}
    tone(355,.13)
  },draw(t){
    shadow(355,343,106,26)
    if(!kitchen(c,'pot',350,251,197,245)){
    path('M246 221Q259 364 356 352Q454 354 466 221',grad(240,0,463,0,'#272e33','#80918b','#454747','#1f2e2f'),ink,5)
    for(const x of [244,447])oval(x,234,21,14,null,'#33463f',8)
    oval(355,221,111,40,'#424a43','#a9b6a7',5)
    oval(355,227,103,30,'#b0dccd',ink,2)
    }
    for(let j=0;j<25;j++)oval(355+83*Math.sin(j*5),226+11*Math.cos(j*1.2),4+2*Math.sin(j+t*7),3,null,'#fffeee',1.5)
    for(let j=-1;j<=1;j++)at(355+53*j,195+Math.sin(t*4+j)*9,0,()=>path('M0 0C-30 -40 25 -45 0 -95',null,'#fffef284',7))
    for(let i=0;i<n;i++)strip(300+i*53,223+(i%2)*9,-.11)
    shadow(119,338,99,24)
    at(113,236,-.26,()=>{
      path('M-106 58L100 42V56L-106 77Z','#d89442',ink,3)
      if(kitchen(c,'dough',0,0,176,132))return
      path('M-82 52Q-97 -45 -23 -62Q72 -75 85 -10Q93 48 76 47Z',grad(0,-60,0,50,'#ffffea','#ffedb8','#d8a25e'),'#ad732f',3)
      oval(50,1,34,45,'#ffedbd','#c79651',2)
      for(let j=0;j<7;j++)stroke(-61+j*3,15-j*8,28+j*2,4-j*7,3,'#d6af736e')
      for(let j=0;j<n;j++)stroke(-38,3+j*9,50,5+j*9,5,'#c78e50')
    })
    if(start){
      stroke(start.x,start.y,drag.x,drag.y,8,milk)
      strip(drag.x,drag.y,-.42)
    }else if(!flight&&n<3)arrow(92,218,235,152,t)
    if(flight){
      const f=clamp((t-flight.t)/.65,0,1)
      strip(159+(flight.x-159)*f,210+14*f-flight.h*4*f*(1-f),-.52+f*.78)
      if(f===1){
        if(Math.abs(flight.x-355)<99){
          n++;splash=t;award(flight.x,218,'入锅了！再削一片。')
        }else hint(flight.x<355?'差一点，下一片往右多划些。':'飞过头了，下一片划短些。',true)
        flight=null
      }
    }
    if(t-splash<.48)for(let j=-4;j<=4;j++){
      const u=(t-splash)/.48
      oval(355+24*j*u,223-(69+26*Math.sin(j*3))*u*(1-u)*4,4,7,'#dbfdfb')
    }
  }}
}

const activities={vinegar,tiger,noodles,luchou,dough,fenjiu,embroidery,lantern}
