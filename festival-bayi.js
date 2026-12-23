import * as T from 'three'
import {glazeData} from './festival-bayi-data.js'
import './festival-bayi.css'

const pi=Math.PI,tau=pi*2
const list=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const polar=(r,a)=>[r*Math.sin(a),-r*Math.cos(a)]
const palette=['#b53522','#216344','#cf8213'],hues=['红','绿','黄']
const areas=[[0,0],...list(6,i=>polar(.39,i*tau/6)),...list(12,i=>polar(.81,i*tau/12))]
const spiral=list(18,i=>polar(.053*i,i*tau/9))
const strokes=[
  [[-.18,-.135],[.18,-.135]],[[0,-.22],[0,-.03]],[[-.14,-.03],[.14,-.03]],
  [[-.12,.045],[-.12,.194]],[[-.12,.045],[.12,.045],[.12,.194]],[[-.12,.177],[.12,.177]]
]
const edges=list(12,i=>polar(.899,i*tau/12))
const brush=(c,path,color,width)=>{
  if(path.length<2)return
  c.strokeStyle=color;c.lineWidth=width
  c.beginPath();path.forEach(([x,y])=>c.lineTo(x,y));c.stroke()
}
const ring=(c,r,color,width,start=0,end=tau)=>{
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(0,0,r,start-pi/2,end-pi/2);c.stroke()
}
const dot=(c,x,y,r,color)=>{
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
const height=r=>.016+.198*((Math.max(0,r-.54))/.46)**1.82

// One continuous profile carries the painting from the well onto the curved rim.
function porcelain(canvas){
  const paint=document.createElement('canvas')
  paint.width=paint.height=896
  const c=paint.getContext('2d')
  c.translate(448,448);c.scale(448,448)
  c.lineCap=c.lineJoin='round'
  let renderer
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true})
  if(!gl){
    const flat=canvas.getContext('2d')
    canvas.width=canvas.height=860
    let glazed=false
    const draw=(x=0,y=0)=>{
      const depth=Math.cos(.337+x),drop=6+39*Math.abs(Math.sin(x))
      const rim=flat.createLinearGradient(39,0,821,0)
      ;['#987452','#f1dcaf','#fff7da','#e9c692','#855f37'].forEach((color,i)=>rim.addColorStop(i/4,color))
      flat.clearRect(0,0,860,860)
      flat.fillStyle=rim
      for(let i=drop;i>0;i-=2){
        flat.beginPath();flat.ellipse(430,430+i,392-i*.24,391*depth,0,0,tau);flat.fill()
      }
      flat.save();flat.translate(430,430);flat.scale(1,depth)
      flat.beginPath();flat.arc(0,0,391,0,tau);flat.clip()
      flat.save();flat.rotate(-y);flat.drawImage(paint,-391,-391,782,782);flat.restore()
      if(glazed){
        const shine=flat.createLinearGradient(-250,-205,225,240)
        ;[[0,.04],[.13,.28],[.23,0],[.69,0],[1,.14]].forEach(([p,a])=>shine.addColorStop(p,'rgba(255,255,255,'+a+')'))
        flat.fillStyle=shine;flat.fillRect(-391,-391,782,782)
      }
      flat.restore()
    }
    return {c,show(isGlazed){glazed=isGlazed;draw()},tilt:draw,
      project:([x,y])=>[50+x*45.45,50+y*42.9],dispose(){}}
  }
  renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,preserveDrawingBuffer:true})
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.1,1.1,1.1,-1.1,.1,14)
  camera.position.set(0,5,.96);camera.up.set(0,0,-1);camera.lookAt(0,.085,0);camera.updateMatrixWorld()
  scene.add(new T.HemisphereLight(0xfffbf6,0xbfa274,1.72))
  const lamp=new T.DirectionalLight(0xfff6df,1.23)
  lamp.position.set(-2,3,-1);scene.add(lamp)
  const rim=new T.DirectionalLight(0xb2e0f2,.69)
  rim.position.set(2,1,2);scene.add(rim)
  const points=[[0,-.064],[.32,-.064],[.34,-.075],[.35,-.115],[.365,-.129],[.397,-.129],[.404,-.095],[.415,-.05],[.48,-.048],
    ...list(26,i=>{const r=.5+i*.02;return [r,height(r)-.047]}),[1.009,.191],[1.005,.21],
    ...list(51,i=>{const r=1-i*.02;return [r,height(r)]})]
  const geo=new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),144)
  const {position,uv}=geo.attributes
  for(let i=0;i<position.count;i++)uv.setXY(i,(position.getX(i)+1)/2,(position.getZ(i)+1)/2)
  const texture=new T.CanvasTexture(paint)
  texture.flipY=false;texture.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshPhongMaterial({map:texture,specular:0x4f4c44,shininess:64,side:T.DoubleSide})
  const plate=new T.Mesh(geo,mat);scene.add(plate)
  const render=()=>renderer.render(scene,camera)
  const resize=()=>{const side=Math.min(1160,Math.max(360,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2))));renderer.setSize(side,side,false);render()}
  const observer=new ResizeObserver(resize)
  observer.observe(canvas);resize()
  return {c,show(glazed){
    texture.needsUpdate=true;mat.specular.setHex(glazed?0x5a5044:0x17100b)
    mat.shininess=glazed?90:12;render()
  },tilt(x,y){plate.rotation.set(x,y,0);render()},
  project:([x,z])=>{
    const p=new T.Vector3(x,height(Math.hypot(x,z)),z).project(camera)
    return [50+50*p.x,50-50*p.y]
  },
  dispose(){observer.disconnect();geo.dispose();mat.dispose();texture.dispose();renderer.dispose()}}
}

// The floral medallion is an original study, not a tracing of an artefact.
function blossoms(c,parts){
  const [red,green,yellow]=palette
  for(let i=0;i<4;i++){
    c.save();c.rotate(i*pi/2)
    const painted=k=>parts.has(i*3+k)
    c.save();c.globalAlpha=painted(1)?1:.18
    c.beginPath();c.moveTo(-.065,-.42);c.bezierCurveTo(.16,-.35,.33,-.65,.035,-.68)
    c.strokeStyle=green;c.lineWidth=.013;c.stroke()
    for(let j=0;j<4;j++){
      c.save()
      c.translate(...[[-.14,-.45],[.21,-.49],[.31,-.5],[.3,-.59]][j])
      c.rotate([-.77,.25,1.18,.76][j])
      c.fillStyle=j%2?green:'#317a50'
      c.beginPath();c.moveTo(0,.12);c.bezierCurveTo(.14,.015,.04,-.095,0,-.15)
      c.bezierCurveTo(-.025,-.09,-.113,.028,0,.12);c.fill()
      brush(c,[[0,.1],[0,-.089]],'#efd893',.005)
      for(let k=0;k<3;k++)brush(c,[[0,.055-k*.043],[.036,.015-k*.045]],'#efd893',.004)
      c.restore()
    }
    c.restore();c.save();c.globalAlpha=painted(0)?1:.18;c.translate(0,-.63)
    for(let j=0;j<8;j++){
      c.rotate(tau/8)
      c.fillStyle=j%2?red:'#d4552f'
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-.064,-.027,-.095,-.17,-.02,-.174)
      c.quadraticCurveTo(.04,-.219,.064,-.151);c.quadraticCurveTo(.1,-.092,0,0);c.fill()
      brush(c,[[0,-.04],[-.009,-.097],[.002,-.147]],'#faaf72',.007)
    }
    dot(c,0,0,.061,'#e1a249');dot(c,0,0,.027,red)
    for(let j=0;j<10;j++)dot(c,...polar(.043,j*tau/10),.007,'#fff6cd')
    c.restore();c.save();c.globalAlpha=painted(2)?1:.23
    c.translate(-.35,-.475)
    for(let j=0;j<6;j++)dot(c,...polar(.066,j*tau/6),.044,yellow)
    dot(c,0,0,.047,'#d14025')
    dot(c,0,0,.018,'#fff3ba')
    c.restore();c.restore()
  }
  ring(c,.321,red,.016);ring(c,.296,green,.008)
}
function background(c,bare=false){
  const grad=c.createRadialGradient(-.14,-.14,.02,0,0,1.015)
  const shades=bare?['#c7986c','#b78458','#9b6646','#dbab78']:['#fffef4','#f5eacc','#e0d1af','#fffefa']
  ;[0,.54,.75,1].forEach((s,i)=>grad.addColorStop(s,shades[i]))
  c.fillStyle=grad;c.fillRect(-1,-1,2,2)
  for(let i=0;i<16;i++)ring(c,.025+i*.058,'#bc844c1c',.003)
  ring(c,.99,bare?'#805334':'#bd8757',.013)
}
function finishBorder(c,p){
  if(!p)return
  const end=p/12*tau
  ring(c,.875,palette[1],.009,0,end)
  ring(c,.899,palette[0],.019,0,end)
  ring(c,.954,palette[0],.007,0,end)
  for(let i=0;i<p*4;i++)dot(c,...polar(.929,(i+.5)*tau/48),.011,palette[i%2?1:2])
}

export function glaze(root,game,api){
  const level=api.level,lesson=glazeData.levels[level-1]
  const ctrl=new AbortController(),signal=ctrl.signal,timers=new Set()
  let done=false,locked=false,press=null,frame=0,inspect=false
  root.innerHTML='<section class="glaze-school" data-level="'+level+'"><div class="glaze-layout">'+
    '<header><small>长治 · 上党区</small><h2>'+lesson.title+'</h2><output></output></header>'+
    '<p class="glaze-goal">'+lesson.goal+'</p><div class="glaze-studio"><div class="glaze-work"><canvas aria-label="八义窑花盘"></canvas><div class="glaze-points"></div></div></div>'+
    '<div class="glaze-tools"></div><div role="status" class="glaze-tip"></div></div></section>'
  const find=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)]
  const work=find('.glaze-work'),points=find('.glaze-points'),tools=find('.glaze-tools'),tip=find('.glaze-tip')
  const vessel=porcelain(find('canvas')),c=vessel.c
  const say=(text,bad=false)=>{tip.textContent=text;tip.classList.toggle('bad',bad)}
  const progress=(n,m)=>{find('output').textContent=n+' / '+m}
  const on=(el,type,fn)=>el.addEventListener(type,e=>{if(!done&&!locked)fn(e)},{signal})
  const wait=(ms,fn)=>{
    const t=setTimeout(()=>{timers.delete(t);if(!signal.aborted)fn()},ms)
    timers.add(t)
  }
  function finish(){
    if(done)return
    done=true;points.innerHTML=''
    say('「'+lesson.title+'」完成，准备答题。')
    api.tone(669,.32,.056)
    wait(710,()=>api.win('完成了「'+lesson.title+'」的练习。'))
  }
  const button=(key,name,body=name)=>'<button data-glaze="'+key+'" aria-label="'+name+'">'+body+'</button>'
  const anchor=(p,key,name,inside='')=>{
    const [x,y]=vessel.project(p)
    return '<button aria-label="'+name+'" data-paint="'+key+'" style="left:'+x+'%;top:'+y+'%">'+inside+'</button>'
  }
  const filled=new Set(),parts=new Set(level>3?list(12,i=>i):[])
  let count=0,chosen=0,stroke=level>4?6:0,sample=0,border=level>4?12:0
  const floral=list(12,i=>{
    const a=Math.floor(i/3)*pi/2,[x,y]=[[0,-.63],[.247,-.498],[-.35,-.475]][i%3]
    return [Math.cos(a)*x-Math.sin(a)*y,Math.sin(a)*x+Math.cos(a)*y]
  })
  function paint(){
    background(c,level===1&&filled.size<areas.length)
    if(level===1&&filled.size<areas.length){
      filled.forEach(i=>{
        const [x,y]=areas[i]
        dot(c,x,y,.326,'#f6edcf')
        ring(c,1,'#885740',.007)
      })
      points.innerHTML=areas.map((p,i)=>filled.has(i)?'':anchor(p,i,'涂白土第'+(i+1)+'处')).join('')
    }else if(level===2){
      brush(c,spiral.slice(0,count),'#bee7e4',.33)
      brush(c,spiral.slice(0,count),'#fffcf0',.31)
      if(count<spiral.length){
        c.setLineDash([.024,.026])
        brush(c,spiral.slice(count),'#ac8366',.013);c.setLineDash([])
        points.innerHTML=anchor(spiral[count],count,'施釉第'+(count+1)+'处')
      }else points.innerHTML=''
    }else if(level>=3){
      blossoms(c,parts)
      if(level===3){
        points.innerHTML=floral.map((p,i)=>parts.has(i)?'':anchor(p,i,hues[i%3]+'彩第'+(i+1)+'处','<i style="--pigment:'+palette[i%3]+'">'+hues[i%3]+'</i>')).join('')
      }
      strokes.forEach((path,i)=>{
        if(i<stroke)brush(c,path,palette[0],.038)
        else{
          brush(c,path,'#dbbf97',.031)
          if(i===stroke)brush(c,path.slice(0,sample),'#b53522',.033)
        }
      })
      finishBorder(c,border)
      if(level===4){
        if(stroke<6)points.innerHTML=anchor(strokes[stroke][sample],stroke+'-'+sample,'第'+(stroke+1)+'笔，第'+(sample+1)+'点')
        else if(border<12){
          c.setLineDash([.026,.04]);ring(c,.9,'#a67240',.014,border*tau/12,tau);c.setLineDash([])
          points.innerHTML=anchor(edges[border],'edge-'+border,'沿边第'+(border+1)+'点')
        }else points.innerHTML=''
      }
    }
    vessel.show(level>=2)
  }
  function mark(key){
    if(done||locked||level===5)return
    const k=+key
    if(level===1){
      if(filled.has(k))return
      filled.add(k)
      say('坯色还露在外面的地方，再铺一笔。')
      progress(filled.size,areas.length)
    }else if(level===2){
      if(count>=spiral.length)return
      count++
      progress(count,spiral.length)
      if(count===1)say('亮点沿螺旋向外走，跟着它施透明釉。')
      if(count===spiral.length){
        tools.innerHTML=button('fire','初烧白釉')
        say('透明釉覆好了，送入窑内初烧。')
      }
    }else if(level===3){
      if(k%3!==chosen){
        say('这里用'+hues[k%3]+'彩，先换笔色。',true)
        return
      }
      parts.add(k)
      progress(parts.size,12)
      say(parts.size%4===0?'看看还缺哪种颜色。':'画好一处，继续用这支笔或换彩。')
    }else{
      if(stroke<6){
        if(++sample===strokes[stroke].length){
          stroke++;sample=0
          say(stroke===6?'吉字写成了。沿盘边顺时针描一周。':'接着写第 '+(stroke+1)+' 笔。')
        }
      }else border++
      progress(stroke+border,18)
    }
    api.tone(282+39*((filled.size+count+parts.size+stroke+border)%6),.105,.039)
    paint()
    if(level===1&&filled.size===areas.length||level===3&&parts.size===12||level===4&&border===12)finish()
  }
  function locate(x,y,moving=false){
    if(level===5)return
    const b=work.getBoundingClientRect()
    const nodes=all('[data-paint]')
    const nearest=nodes.map(el=>{
      const r=el.getBoundingClientRect()
      return {el,d:Math.hypot(x-r.left-r.width*.5,y-r.top-r.height*.5)}
    }).sort((a,b)=>a.d-b.d)[0]
    if(!nearest)return
    const limit=Math.max(17,b.width*([0,.115,.068,.09,.049][level]))
    if(nearest.d<=limit)mark(nearest.el.dataset.paint)
    else if(!moving)say(level===3?'找带颜色字样的小样落笔。':'从圆点处落笔，可以接着涂。',true)
  }
  let angle=0,tilt=0,examined=false
  on(work,'pointerdown',e=>{
    if(e.button||!e.isPrimary||press)return
    e.preventDefault()
    press={x:e.clientX,y:e.clientY,id:e.pointerId,angle,tilt}
    work.setPointerCapture(e.pointerId)
    locate(e.clientX,e.clientY)
  })
  on(work,'pointermove',e=>{
    if(e.pointerId!==press?.id||!e.buttons)return
    if(inspect){
      const dx=e.clientX-press.x,dy=e.clientY-press.y
      tilt=T.MathUtils.clamp(press.tilt+dy*.012,-.48,.95);angle=press.angle+dx*.013
      vessel.tilt(tilt,angle)
      if(Math.abs(dx)+Math.abs(dy)>12){examined=true;say('翻看花盘，点「收盘」留住成品。')}
    }else locate(e.clientX,e.clientY,true)
  })
  ;['pointercancel','pointerup','lostpointercapture'].forEach(name=>on(work,name,()=>{press=null}))
  on(points,'click',e=>{
    const el=e.target.closest('[data-paint]')
    if(el&&!e.detail)mark(el.dataset.paint)
  })
  function choose(k){
    chosen=k
    all('[data-color]').forEach((el,j)=>el.setAttribute('aria-pressed',String(j===chosen)))
    say('已蘸'+hues[k]+'彩 · 画'+['花冠','枝叶','花苞'][k]+'。')
  }
  on(tools,'click',e=>{
    const el=e.target.closest('button')
    if(!el)return
    if(el.hasAttribute('data-color'))return choose(+el.dataset.color)
    if(el.dataset.glaze==='fire'){
      locked=true;work.classList.add('in-fire');say('第一次入窑，烧成白釉瓷。')
      tools.innerHTML=''
      wait(830,()=>{
        background(c);vessel.show(true);work.classList.remove('in-fire')
        say('白釉盘出窑，等它自然风干。')
        wait(970,finish)
      })
    }else if(el.dataset.glaze==='inspect'){
      examined=true;angle+=pi*.5;tilt=angle%pi<.2?.12:.76
      vessel.tilt(tilt,angle);say('釉上花纹随盘子转动，点「收盘」完成。')
    }else if(el.dataset.glaze==='keep'){
      if(!examined)return say('先拖动盘子，或点「转盘」看看侧面。',true)
      vessel.tilt(0,0);finish()
    }
  })
  function fire(){
    work.classList.add('in-fire')
    tools.innerHTML='<div class="glaze-heat"><div><i></i><b>约 800℃</b></div><input type="range" min="0" max="20" value="2" aria-label="调节烘彩火候"></div>'
    const dial=find('.glaze-heat input'),pointer=find('.glaze-heat i')
    const sign=Math.random()<.5?1:-1
    const drifts=[0,(4+Math.floor(Math.random()*3))*sign,-(4+Math.floor(Math.random()*3))*sign]
    dial.dataset.goal=10
    let kept=0,tick=0
    function heat(now){
      if(signal.aborted)return
      const current=+dial.value+drifts[count]
      const ok=Math.abs(current-10)<=1
      const dt=tick?Math.min(64,now-tick):0
      tick=now
      if(!ok){
        kept=Math.max(0,kept-dt*.5)
        say(current<10?'火候偏低，向右添火。':'火候偏高，向左收火。')
      }else{
        kept+=dt
        say('稳在约 800℃，注意接下来的窑火变化。')
      }
      pointer.style.left=T.MathUtils.clamp(current*5,0,100)+'%'
      work.style.setProperty('--warm',T.MathUtils.clamp(current/12,.1,.92))
      dial.parentElement.style.setProperty('--held',Math.min(100,kept/8)+'%')
      if(kept>=800){
        count++;kept=0
        if(count<3)dial.dataset.goal=10-drifts[count]
        progress(count,3);api.tone(390+count*81,.3,.06)
      }
      if(count<3)frame=requestAnimationFrame(heat)
      else{
        inspect=true;work.classList.remove('in-fire')
        tools.innerHTML=button('inspect','转盘')+button('keep','收盘')
        say('红绿彩出窑。拖动花盘或点「转盘」赏釉。')
      }
    }
    frame=requestAnimationFrame(heat)
  }
  say(['','点涂泥色圆点，或在坯上来回抹匀。','从盘心亮点起笔，沿螺旋向外走。','先蘸彩，再涂盘上的同色小样。','先点亮处，再连到下一点，写完吉字添边线。','调节火候，让指针落在彩色区。'][level])
  progress(0,[0,areas.length,spiral.length,12,18,3][level])
  if(level===3){
    tools.innerHTML=hues.map((h,i)=>'<button data-color="'+i+'" aria-pressed="'+(i===0)+'"><i style="--pigment:'+palette[i]+'"></i>'+h+'彩</button>').join('')
  }
  paint()
  if(level===5)fire()
  const dispose=()=>{
    if(signal.aborted)return
    ctrl.abort();timers.forEach(clearTimeout);cancelAnimationFrame(frame);vessel.dispose()
  }
  api.signal.addEventListener('abort',dispose,{once:true})
  return dispose
}
