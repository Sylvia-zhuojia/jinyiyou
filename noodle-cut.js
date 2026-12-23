import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {group,shape,material,grain,ball,tube,lathe,bake,texture} from './games/craft.js'
import './noodle-cut.css'

const clamp=T.MathUtils.clamp
const place=(x,v,h)=>[x,h,(v-300)*Math.SQRT2+h]
const round=(parent,mat,x,y,z,w,h,d,r)=>shape(parent,new RoundedBoxGeometry(w,h,d,3,r),mat,x,y,z)
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i))

// A willow-leaf profile with a raised central ridge and two thin edges.
function leaf(mesh,length,thickness,flex,t){
  const geo=mesh.geometry
  if(!geo.getAttribute('position')){
    geo.setAttribute('position',new T.BufferAttribute(new Float32Array(25*9),3))
    const triangles=[]
    for(let j=0;j<24;j++)for(let i=0;i<3;i++){
      const a=j*3+i,b=j*3+(i+1)%3
      triangles.push(a,b,a+3,b,b+3,a+3)
    }
    geo.setIndex(triangles)
  }
  const pos=geo.getAttribute('position')
  for(let j=0;j<=24;j++){
    const u=j/24,width=Math.sin(u*Math.PI)**.84
    const x=(u-.5)*length,y=flex*(10*Math.sin(u*5+t*5)+17*Math.cos(u*4+t*3)),z=flex*7*Math.sin(6*u+t*7)
    pos.setXYZ(j*3,x,y,z-width*14)
    pos.setXYZ(j*3+1,x,y+thickness*width,z)
    pos.setXYZ(j*3+2,x,y,z+width*14)
  }
  pos.needsUpdate=true
  geo.computeVertexNormals();geo.computeBoundingSphere()
}

function kitchen(host){
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true})
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-350,350,300,-300,1,3000)
  camera.position.set(350,1000,1000);camera.lookAt(350,0,0)
  renderer.setPixelRatio(1)
  renderer.setSize(1050,900,false)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  host.prepend(renderer.domElement)
  const light=new T.DirectionalLight(0xfff1d1,2.15)
  light.position.set(18,900,325);light.target.position.set(350,0,0)
  light.castShadow=true
  Object.assign(light.shadow.camera,{left:-540,right:540,top:520,bottom:-520,near:10,far:1550})
  light.shadow.mapSize.set(1024,1024);light.shadow.bias=-.0003;light.shadow.normalBias=1
  const rim=new T.DirectionalLight(0xfffdea,1.25)
  rim.position.set(420,310,-710)
  scene.add(light,light.target,rim,new T.HemisphereLight(0xfff8ee,0x929492,1.75))
  const flour=grain('meal'),woodMap=grain('side')
  const dough=material('#ffdfac',.93,{map:flour,bumpMap:flour,bumpScale:1.9})
  const wood=material('#c6803c',.7,{map:woodMap}),edge=material('#663613',.8,{map:woodMap})
  const bronze=material('#994327',.34,{metalness:.29}),brass=material('#e99a41',.32,{metalness:.31})
  const steel=material('#a5bdc5',.25,{metalness:.46}),silver=material('#ebfaff',.2,{metalness:.14})
  const blue=material('#14574d',.8),milky=material('#fff1cf',.92,{side:T.DoubleSide,flatShading:true})
  const still=group(scene)
  const base=group(still,...place(280,228,0))
  base.rotation.y=.055
  round(base,wood,0,-17,0,495,35,247,15)
  for(const x of [-225,225]){
    round(base,edge,x,0,0,7,3,222,1)
    for(const z of [-78,78])ball(base,brass,x,1,z,6,3,6)
  }
  for(let i=0;i<70;i++){
    const x=Math.sin(i*37.2)*208,z=Math.cos(i*27.5)*108
    ball(base,milky,x,3,z,1+i%3,1,2+i%2,6)
  }
  const sidecloth=group(still,...place(580,179,-36))
  sidecloth.rotation.y=-.2
  round(sidecloth,blue,0,0,0,134,12,272,6)
  for(let i=0;i<4;i++)round(sidecloth,brass,0,7,-122+i*7,128,1.4,2.5,1)
  for(const [x,z] of [[-12,40],[12,43]]){
    const stick=group(sidecloth,x,14,z)
    shape(stick,new T.CylinderGeometry(4.8,2.6,210,14),edge).rotation.x=Math.PI/2
    for(let j=0;j<3;j++)shape(stick,new T.CylinderGeometry(4,4,4,14),brass,0,0,74-j*8).rotation.x=Math.PI/2
  }
  const loaf=group(still,...place(274,194,54))
  const flourRoll=lathe(loaf,[[0,-205],[32,-204],[59,-194],[71,-176],[75,-142],[75,125],[72,158],[63,183],[32,198],[0,200]],dough,0,0,0,64)
  flourRoll.rotation.z=-Math.PI/2
  loaf.rotation.y=.055
  bake(still)
  const knife=group(scene)
  const blade=new T.Shape()
  blade.moveTo(0,-69);blade.lineTo(-44,-69);blade.quadraticCurveTo(-66,0,-45,69);blade.lineTo(0,69);blade.lineTo(0,-69)
  const tip=shape(knife,new T.ExtrudeGeometry(blade,{depth:6,bevelThickness:1.5,bevelSize:1,bevelSegments:2}),steel)
  tip.rotation.x=Math.PI/2
  round(knife,silver,0,0,0,4,4,138,1)
  round(knife,brass,-57,0,0,28,19,23,4)
  round(knife,edge,-111,0,0,99,24,29,10)
  for(let i=0;i<2;i++)ball(knife,brass,-87-i*47,12,0,4,1,4)
  knife.rotation.z=-.33;knife.rotation.y=.08
  bake(knife)
  const pot=group(scene),shell=group(pot)
  lathe(shell,[[0,-99],[91,-99],[118,-83],[134,-48],[143,-4],[142,0],[132,0],[126,-53],[104,-82],[0,-90]],bronze,0,0,0,72)
  lathe(shell,[[142,0],[144,5],[139,10],[131,5],[130,-16]],brass,0,0,0,72)
  for(const a of [-1,1]){
    tube(shell,edge,[[a*128,-17,-33],[a*165,-12,-30],[a*171,-6,0],[a*165,-12,30],[a*128,-17,33]],7)
  }
  const water=texture(512,(ctx,w)=>{
    const g=ctx.createRadialGradient(245,272,40,256,256,256)
    g.addColorStop(0,'#e8faff');g.addColorStop(.8,'#addbf2');g.addColorStop(1,'#4c859a')
    ctx.fillStyle=g;ctx.fillRect(0,0,w,w)
    ctx.lineCap='round'
    for(let i=0;i<54;i++){
      ctx.beginPath();ctx.arc(256,256,35+i*4.2,i*1.84,i*1.84+.06+(i%8)*.068)
      ctx.lineWidth=2+i%6
      ctx.strokeStyle=i%3?'#ffffff9a':'#5c919a54'
      ctx.stroke()
    }
  })
  const broth=material('#74acb6',.25,{metalness:.08,map:water})
  const surface=shape(pot,new T.CylinderGeometry(131,130,7,64),broth,0,-11,0)
  surface.castShadow=false
  bake(shell)
  const bubbles=range(36,i=>{
    const r=i%2?108:66+47*Math.sin(1.72*i)
    const bubble=ball(pot,silver,r*Math.sin(i*4.54),-7,r*Math.cos(i*4.54),4,3,4,8)
    bubble.castShadow=false
    return bubble
  })
  const noodle=shape(scene,new T.BufferGeometry(),milky)
  noodle.visible=false
  const pieces=range(4,i=>{
    const m=shape(pot,new T.BufferGeometry(),milky,-18+24*Math.sin(i*3.57),-5+i,43-i*31)
    m.rotation.y=-.16+i*.11;m.visible=false;return m
  })
  function dispose(){
    const materials=new Set()
    scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();materials.add(o.material)}})
    materials.forEach(m=>m.dispose());flour.dispose();woodMap.dispose();water.dispose()
    light.shadow.dispose();renderer.dispose()
  }
  return {knife,pot,pieces,noodle,bubbles,surface,dispose,canvas:renderer.domElement,
    render(){renderer.render(scene,camera)}}
}

export function cutNoodles(root,game,api){
  const hard=api.level===5,total=hard?4:3,{signal}=api
  root.innerHTML='<section class="nc-game"><header><h2>'+(hard?'一锅齐整':'削出柳叶')+'</h2><output></output></header><div class="nc-field"><canvas class="nc-guide" width="1400" height="1200" aria-hidden="true"></canvas></div><footer><b></b><div role="status"></div></footer></section>'
  const field=root.querySelector('.nc-field'),status=root.querySelector('[role=status]'),summary=root.querySelector('footer b')
  const ctx=field.querySelector('canvas').getContext('2d')
  ctx.scale(2,2)
  const world=kitchen(field)
  world.canvas.setAttribute('aria-label','案板上的长面团、削面刀和一锅开水')
  const starts=hard?[[156,158],[176,184],[131,202],[157,169]]:[[157,152],[153,188],[146,208]]
  const stops=hard?[[395,171],[415,166],[370,185],[396,193]]:[[383,144],[408,180],[390,199]]
  const lanes=Array.from({length:total},(_,i)=>(i%2?455:240)+Math.round(Math.random()*80-40))
  let chain=0,best=0,precision=0
  let count=0,phase,drag=null,potX=hard?508:457,frame=0,disposed=false
  let start,stop,catchX,bladeX,bladeY,length,thickness,launch=0,landed=0,last=0
  const phaseTo=value=>{phase=field.dataset.phase=value}
  function note(text,bad=false){
    if(status.textContent!==text)status.textContent=text
    status.classList.toggle('nc-error',bad)
  }
  function updateCount(){
    field.dataset.count=String(count)
    root.querySelector('output').textContent='入锅 '+count+' / '+total
  }
  function reset(warning){
    drag=null;world.noodle.visible=false
    start=starts[count];stop=stops[count];catchX=hard?lanes[count]:potX
    ;[bladeX,bladeY]=start
    Object.assign(field.dataset,{start,goal:stop,catch:catchX,pot:potX})
    phaseTo('ready')
    summary.textContent='从白点起刀，向右划到金圈松手'
    note(warning||(hard?'刀路影响落点。拖锅接面，连中锅心，看能稳住几刀。':'刀削面两头尖，中间厚，像一片柳叶。'),!!warning)
  }
  const xy=e=>{
    const r=field.getBoundingClientRect()
    return [(e.clientX-r.left)*700/r.width,(e.clientY-r.top)*600/r.height]
  }
  let leaning=0,leanTime=0
  if(hard)api.motion?.({label:'左右倾斜移锅',tilt:x=>{
    leaning=x;leanTime=performance.now()
  }})
  function shiftPot(x){
    potX=clamp(x,179,521)
    field.dataset.pot=String(Math.round(potX))
    note(Math.abs(catchX-potX)<82?'稳住锅，等面叶入水。':catchX<potX?'锅再往左一点。':'锅再往右一点。')
  }
  function move(e){
    if(drag?.id!==e.pointerId)return
    const [x,y]=e.point||xy(e)
    if(phase==='flight'){
      shiftPot(x-drag.offset)
      return
    }
    if(phase!=='cut')return
    bladeX=clamp(x,start[0],520);bladeY=clamp(y,67,281)
    const fraction=(bladeX-start[0])/(stop[0]-start[0])
    const delta=bladeY-(start[1]+fraction*(stop[1]-start[1]))
    if(fraction>.16&&fraction<.86&&Math.abs(delta)>72)drag.stray=true
    length=(bladeX-start[0])*.65
    thickness=clamp(11+delta*.2,2.5,24)
    if(hard){
      catchX=Math.round(clamp(lanes[count]+(bladeX-stop[0])*2.7-delta*2,180,520))
      field.dataset.catch=catchX
    }
    drag.warning=drag.stray?'刀路偏了，尽量贴着亮线划。':
      bladeX<stop[0]-38?'这片偏短，再往右划一点。':
      bladeX>stop[0]+38?'这片偏长，往左收一点。':
      hard&&delta>27?'这片太厚，刀尖抬高一点。':
      hard&&delta< -27?'这片太薄，刀尖放低一点。':
      Math.abs(delta)>46?'刀路偏了，尽量贴着亮线划。':''
    note(drag.warning||'刀路正好，松开手！')
  }
  field.addEventListener('pointerdown',e=>{
    if(e.button>0||drag||!['ready','flight'].includes(phase))return
    const [x,y]=xy(e)
    if(phase==='ready'){
      if(Math.hypot(start[0]-x,start[1]-y)>57){note('先按住刀刃上的白点，再向右划。',true);return}
      phaseTo('cut');drag={id:e.pointerId}
      api.tone(188,.055,.04,'triangle')
    }else{
      if(!hard||y<294||Math.abs(x-potX)>190)return
      drag={id:e.pointerId,offset:x-potX}
    }
    field.setPointerCapture(e.pointerId)
    move(e)
  },{signal})
  field.addEventListener('pointermove',move,{signal})
  const up=e=>{
    if(e.pointerId!==drag?.id)return
    if(e.type==='pointerup')move(e)
    const {warning}=drag
    drag=null
    if(phase!=='cut')return
    if(e.type!=='pointerup')return reset()
    if(warning){
      chain=0
      api.tone(133,.11,.036,'triangle')
      return reset(warning+' 再试一刀。')
    }
    precision=Math.max(0,100-Math.round(Math.hypot((bladeX-stop[0])*1.8,(bladeY-stop[1])*2)))
    launch=performance.now()
    phaseTo('flight')
    summary.textContent=hard?'拖锅，让锅心对准落点':'看，面叶飞起来了'
    note(hard?(catchX<potX?'按住锅，往左拖。':'按住锅，往右拖。'):'仔细看面叶中间的棱，横截面呈三棱形。')
    api.tone(472,.085,.05,'triangle')
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(event,up,{signal})
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]')||drag&&drag.id!=='keys')return
    const dx=(e.key==='ArrowRight')-(e.key==='ArrowLeft'),dy=(e.key==='ArrowDown')-(e.key==='ArrowUp')
    const release=e.key===' '||e.key==='Enter'
    if(!dx&&!dy&&!release||release&&e.target.closest?.('button'))return
    e.preventDefault()
    if(phase==='flight'&&hard&&dx){shiftPot(potX+dx*38);return}
    if(phase==='ready'&&dx>0){
      phaseTo('cut');drag={id:'keys'}
      api.tone(188,.055,.04,'triangle')
    }
    if(phase!=='cut')return
    if(release)return up({pointerId:'keys',point:[bladeX,bladeY],type:'pointerup'})
    move({pointerId:'keys',point:[bladeX+dx*24,bladeY+dy*9]})
  },{signal})
  function land(now){
    drag=null;world.noodle.visible=false
    if(Math.abs(catchX-potX)>=82){
      chain=0
      potX=count%2?194:508
      api.tone(138,.14,.04,'triangle')
      return reset('没接住！面叶飞起后拖动锅，接到标记下方。')
    }
    const perfect=precision>=70&&Math.abs(catchX-potX)<41
    chain=perfect?chain+1:0
    best=Math.max(best,chain)
    const m=world.pieces[count++]
    leaf(m,length,thickness,.22,count)
    m.visible=true
    landed=now
    updateCount()
    summary.textContent=count===total?'柳叶面出锅了':'接住了！'
    note(perfect?'落在锅心 · 连中 '+chain+' 刀':'削面讲究长短一致、厚薄均匀。')
    phaseTo(count===total?'done':'splash')
    api.tone(417+count*65,.19,.045,'sine')
  }
  function oval(x,y,rx,ry,stroke,weight,fill){
    ctx.beginPath()
    ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2)
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke()}
  }
  function drawGuides(t){
    const [x,y]=start,[a,b]=stop
    if(phase==='ready'||phase==='cut'){
      if(hard){
        oval(catchX,429,41,26,'#fff2aa',5,'#12595188')
        oval(catchX,429,7,5,null,0,'#fff6cd')
      }
      ctx.lineCap='round'
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b)
      ctx.strokeStyle='#743d2099';ctx.lineWidth=11;ctx.stroke()
      ctx.strokeStyle='#fff9db';ctx.lineWidth=5;ctx.stroke()
      ctx.save();ctx.translate((x+a)/2,(y+b)/2);ctx.rotate(Math.atan2(b-y,a-x))
      ctx.beginPath();ctx.moveTo(-10,-12);ctx.lineTo(9,0);ctx.lineTo(-10,12)
      ctx.strokeStyle='#984421';ctx.lineWidth=7;ctx.stroke();ctx.restore()
      oval(x,y,17,17,'#156255',6,'#fff')
      const r=29+Math.cos(t*4)*2.5
      oval(a,b,r,r,'#9e4819',10,'#ffcb372a')
      oval(a,b,r,r,'#ffd663',5)
      oval(a,b,4,4,null,0,'#8a4121')
    }else if(phase==='flight'&&hard){
      const on=Math.abs(catchX-potX)<82
      const color=on?'#175547':'#94311b'
      oval(catchX,429,84,48,color,8,'#ffda7244')
      oval(catchX,429,84,48,'#ffea88',4)
      oval(catchX,429,10,6,null,0,color)
      if(!on){
        ctx.save()
        ctx.translate(potX,462);ctx.scale(Math.sign(catchX-potX),1)
        ctx.beginPath();ctx.moveTo(-39,0);ctx.lineTo(39,0);ctx.moveTo(16,-20);ctx.lineTo(39,0);ctx.lineTo(16,20)
        ctx.strokeStyle='#184c41';ctx.lineWidth=15;ctx.stroke()
        ctx.strokeStyle='#fff8dd';ctx.lineWidth=8;ctx.stroke();ctx.restore()
      }
    }
    if(chain>0){
      ctx.save();ctx.textAlign='center';ctx.font='bold 28px serif'
      ctx.fillStyle='#184d42';ctx.fillText('连中 '+chain+' 刀',123,535)
      ctx.restore()
    }
    if(landed&&t-landed/1000<.54){
      const f=(t-landed/1000)/.54
      ctx.save();ctx.globalAlpha=1-f
      oval(potX,427,98*f,51*f,'#fff',5)
      for(let i=0;i<12;i++){
        const u=i*Math.PI/6
        oval(potX+91*f*Math.cos(u),427+58*f*Math.sin(u)-340*f*(1-f),4,7,null,0,'#eaffff')
      }
      ctx.restore()
    }
    for(let i=0;i<4;i++){
      const u=(t*.5+i*.25)%1,x=potX-74+49*i+Math.sin(u*9)*8,y=394-u*124
      ctx.save();ctx.globalAlpha=.58*Math.sin(Math.PI*u)
      ctx.beginPath();ctx.moveTo(x,y)
      ctx.bezierCurveTo(x+17,y-14,x-13,y-26,x+4,y-40)
      ctx.strokeStyle='#fff';ctx.lineWidth=6;ctx.stroke();ctx.restore()
    }
  }
  function tick(now){
    if(disposed||signal.aborted)return
    frame=requestAnimationFrame(tick)
    if(document.querySelector('dialog[open]')){
      if(last)launch+=now-last
      last=now;return
    }
    if(['ready','cut'].includes(phase)&&now-last<30)return
    if(phase==='flight'&&hard&&!drag&&leaning&&now-leanTime<350)shiftPot(potX+leaning*Math.min(60,now-last)*.47)
    last=now
    const t=now/1000
    world.pot.position.set(...place(potX,425,70))
    world.surface.rotation.y=.14*t
    world.bubbles.forEach((m,i)=>{
      m.position.y=-8+Math.max(0,Math.cos(i+t*5))*6
      m.scale.setScalar(3+Math.sin(t*6+i)*1.9)
    })
    const {knife,noodle}=world
    knife.position.set(...place(phase==='done'?start[0]:bladeX,phase==='done'?start[1]:bladeY,141))
    if(phase==='cut'&&length>2){
      leaf(noodle,length,thickness,.2,t)
      noodle.position.set(...place(bladeX-length/2,bladeY-46,207))
      noodle.rotation.set(.38,0,0)
      noodle.visible=true
    }else if(phase==='flight'){
      const u=clamp((now-launch)/(hard?2350-count*205:1040),0,1),jump=4*u*(1-u)
      const x=T.MathUtils.lerp(bladeX-length/2,catchX,u)
      const y=T.MathUtils.lerp(bladeY-46,426,u)-jump*139
      noodle.position.set(...place(x,y,207*(1-u)+75*u+144*jump))
      noodle.rotation.set(.38+u*Math.PI*2,.32*jump,jump*.27)
      leaf(noodle,length,thickness,.2+.6*jump,t)
      noodle.visible=true
      if(u===1)land(now)
    }else noodle.visible=false
    if(phase==='splash'&&now-landed>620)reset()
    world.render()
    ctx.clearRect(0,0,700,600)
    drawGuides(t)
    if(phase==='done'&&now-landed>900){
      cancelAnimationFrame(frame)
      api.win('本局最准连中 '+best+' 刀。刀削面形似柳叶，横截面呈三棱形。刀下功夫还在于长短和厚薄均匀。',world.canvas)
    }
  }
  function dispose(){
    if(disposed)return
    disposed=true
    cancelAnimationFrame(frame)
    world.dispose()
  }
  signal.addEventListener('abort',dispose,{once:true})
  updateCount()
  reset()
  frame=requestAnimationFrame(tick)
  return dispose
}
