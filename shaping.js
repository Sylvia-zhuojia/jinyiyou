import * as T from 'three'
import {advanced} from './advanced.js'
import './shaping.css'

const TAU=Math.PI*2
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const shapingHelp={
  copper:'点凹陷处把铜壁逐渐锤开。每次落锤只改变一小段，修到金线后再换地方。这里截取锅身修形的一步，真实制作还要反复加热。',
  glass:'从下往上，依次按住发亮的部位吹气。轮廓接近模具线时松手。吹过头会退回当前一节。分段控气用于模拟均匀成形。',
  blackglaze:'按住坯体右边缘向内收或向外拉，逐段修到金线。顾及小口和圆肩，松手后再修下一处。浅色是未施黑釉的坯体。',
  bayi:'横向拖动茶盏外缘，让口沿、腰线和底足依样成形。器形轮廓是练习样，窑变釉色在烧成时才会出现。'
}
export function shaping(root,game,api){
  const id=game.id,{title,pattern:goal}=advanced[id][0]
  const glass=id==='glass',copper=id==='copper',bowl=id==='bayi'
  const names=glass?['杯口','收腰','杯腹','下腹','底足']:copper?['口沿','锅身','中腹','下腹','锅底']:bowl?['口沿','上腹','腰线','下腹','圈足']:['罐口','颈部','罐肩','腹部','底足']
  const initial=goal.map((v,i)=>glass?v-23:copper?v-6*(i%3+2):v+(i%2===0?-16:19))
  const radii=initial.slice()
  root.innerHTML=`<section class="turnware ${id}">
    <header><div><small>${game.city} · ${game.label}</small><h2>${title}</h2></div><output></output></header>
    <div class="tw-scene"><div class="tw-holder"><canvas class="tw-overlay" width="960" height="960" aria-label="${title}"></canvas></div></div>
    <div class="tw-toolbar"><button title="退回上一步" aria-label="退回上一步">${api.icon('Undo2')}</button><strong role="status"></strong><button title="查看小样" aria-label="查看小样" aria-pressed="false">${api.icon('Eye')}</button></div>
    <footer>${shapingHelp[id]}</footer></section>`
  const $=s=>root.querySelector(s),holder=$('.tw-holder'),overlay=$('canvas'),c=overlay.getContext('2d')
  const undo=$('button'),sample=$('.tw-toolbar button:last-child')
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
  renderer.setSize(960,960,false)
  holder.prepend(renderer.domElement)
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-160,160,160,-160,.1,950)
  camera.position.set(0,105,510);camera.lookAt(0,0,0)
  const light=(x,y,z,intensity,color)=>{
    const l=new T.DirectionalLight(color,intensity)
    l.position.set(x,y,z);scene.add(l)
  }
  scene.add(new T.HemisphereLight(0xfff4df,0x6e645c,1.6))
  light(-140,320,200,2.35,0xffe0bb);light(100,65,-100,2.8,0xbdefef);light(24,20,175,.48,0xffe9dd)
  const wheel=new T.Group()
  scene.add(wheel)
  const mat=(color,metalness=0,roughness=.61)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide})
  function add(geometry,material,y){
    const o=new T.Mesh(geometry,material)
    o.position.y=y;wheel.add(o);return o
  }
  const glow=mat('#e6b474',.4,.35)
  const depth=bowl||copper?118:170,top=depth/2
  const yAt=i=>top-i*depth/4
  const base=-top-10
  add(new T.CylinderGeometry(96,86,15,128),mat('#593425'),base)
  add(new T.CylinderGeometry(88,95,10,128),mat('#372527'),base-12)
  add(new T.CylinderGeometry(96.4,96.4,1.6,128),glow,base)
  for(let i=0;i<36;i++){
    const a=i*TAU/36,bead=add(new T.SphereGeometry(1.45,8,6),glow,base-4)
    bead.position.x=Math.cos(a)*93;bead.position.z=Math.sin(a)*93
  }
  const painted=document.createElement('canvas')
  painted.width=768;painted.height=512
  const paint=painted.getContext('2d')
  paint.fillStyle=copper?'#bf643c':glass?'#66bec6':bowl?'#986e57':'#bd7350'
  paint.fillRect(0,0,768,512)
  for(let i=0;i<512;i++){
    paint.fillStyle='rgba(255,220,177,'+(.07+.06*Math.cos(i*.55))+')'
    paint.fillRect(0,i,768,.65)
  }
  for(let i=0;i<(copper?850:glass?70:5200);i++){
    const x=(Math.sin(i*124.32)*.5+.5)*768,y=i*131.134%512
    paint.fillStyle=i%2?'#fff9d51e':'#351b2419'
    paint.beginPath();paint.ellipse(x,y,copper?12:1.2,copper?5:1,0,0,TAU);paint.fill()
  }
  const tex=new T.CanvasTexture(painted)
  tex.colorSpace=T.SRGBColorSpace
  const material=new T.MeshPhysicalMaterial({map:tex,side:T.DoubleSide,roughness:glass?.12:copper?.34:.75,metalness:copper?.43:.06,clearcoat:glass?.94:copper?.4:.02,transparent:glass,opacity:glass?.75:1})
  const vessel=add(new T.BufferGeometry(),material,0)
  const lip=add(new T.TorusGeometry(1,.022,10,112),mat(copper?'#f69b48':glass?'#c3ffff':'#db976f',.2,.33),top)
  lip.rotation.x=Math.PI/2
  const pad=add(new T.CylinderGeometry(1,1,4.5,96),material,-top-1)
  function rebuild(){
    const contour=radii.map((w,i)=>new T.Vector2(w,yAt(i)))
    const curve=new T.SplineCurve(contour)
    const pts=curve.getPoints(52)
    const wall=glass?2.3:copper?3:4
    const inside=pts.slice(0,-2).map(v=>new T.Vector2(v.x-wall,v.y))
    const section=[new T.Vector2(0,-top),...pts.reverse(),...inside,new T.Vector2(0,inside.at(-1).y)]
    vessel.geometry.dispose()
    vessel.geometry=new T.LatheGeometry(section,112)
    lip.scale.setScalar(radii[0]);pad.scale.set(radii[4],1,radii[4])
    renderer.render(scene,camera)
  }
  const history=[]
  const tol=glass?4.5:2.5
  const right=i=>Math.abs(goal[i]-radii[i])<=tol
  const next=()=>[4,3,2,1,0].find(i=>!right(i))
  const message=s=>$('strong').textContent=s
  let index=-1,pointer=null,prev=0,frame,view=false,complete=false,flash,timeout
  const yLine=i=>160-yAt(i)*.97945
  function renderGuides(){
    c.setTransform(3,0,0,3,0,0);c.clearRect(0,0,320,320)
    if(complete)return
    c.lineCap='round'
    c.beginPath()
    for(const sign of [-1,1]){
      const curve=new T.SplineCurve(goal.map((w,i)=>new T.Vector2(160+w*sign,yLine(i))))
      curve.getPoints(40).forEach((point,i)=>c[i?'lineTo':'moveTo'](point.x,point.y))
    }
    c.lineWidth=3;c.strokeStyle='#43312466';c.stroke()
    c.lineWidth=1.6;c.setLineDash(view?[]:[4,3]);c.strokeStyle='#ffd376';c.stroke();c.setLineDash([])
    radii.forEach((r,i)=>{
      const active=glass?i===next():i===index
      const y=yLine(i)
      c.fillStyle=right(i)?'#2b7467':active?'#ecae49':'#263b44'
      c.beginPath();c.arc(160+r,y,active?9:6,0,TAU);c.fill()
      c.strokeStyle='#fff9e4';c.lineWidth=1.3;c.stroke()
      if(!right(i)){
        c.strokeStyle='#d18135';c.beginPath();c.moveTo(160+r,y);c.lineTo(160+goal[i],y);c.stroke()
      }
      c.fillStyle=right(i)?'#215448':'#422c2b';c.textAlign='left';c.font='bold 10px sans-serif'
      c.fillText(names[i],274,y+3)
      if(active){
        c.beginPath();c.arc(160+r,y,12,0,TAU);c.strokeStyle='#ffedb5';c.stroke()
      }
    })
    if(flash){
      const p=flash
      c.save();c.translate(p.x,p.y);c.rotate(-1.12)
      c.fillStyle='#86532f';c.fillRect(2,-2,32,5)
      c.fillStyle='#334448';c.fillRect(-6,-13,14,24)
      c.fillStyle='#d49b60';c.fillRect(-6,8,14,4)
      c.restore()
    }
  }
  function info(){
    const ready=goal.filter((v,i)=>right(i)).length
    $('output').textContent=ready+' / 5'
    undo.disabled=!history.length
    if(ready===5){
      complete=true
      message('轮廓已合样')
      renderGuides()
      const result=document.createElement('canvas');result.width=result.height=960
      const g=result.getContext('2d');g.fillStyle='#f6edda';g.fillRect(0,0,960,960);g.drawImage(renderer.domElement,0,0)
      api.win('完成「'+title+'」器形练习。',result)
      return
    }
    message(glass?'按住'+names[next()]+'吹气，贴近金线松开':copper?'沿凹处落锤，修到金线':'横向拖动外缘，贴合金线')
    renderGuides()
  }
  const location=e=>{
    const b=overlay.getBoundingClientRect()
    return [(e.clientX-b.left)*320/b.width,(e.clientY-b.top)*320/b.height]
  }
  function hold(ms){
    if(pointer==null)return
    radii[index]+=Math.min(60,ms-prev)*.024;prev=ms
    if(radii[index]>goal[index]+tol){
      radii[index]=history.pop()[index];pointer=null;message('吹得太满，这一段重新控气');api.tone(150,.16);rebuild();renderGuides();return
    }
    message(right(index)?'现在松手':'吹气中 · 看金线')
    rebuild();renderGuides()
    frame=requestAnimationFrame(hold)
  }
  function drag(e){
    if(pointer!==e.pointerId||glass||copper)return
    const [x]=location(e)
    radii[index]=clamp(Math.abs(x-160),10,108)
    message(names[index]+(right(index)?' · 已合样':radii[index]<goal[index]?' · 再向外拉':' · 向内收一点'))
    rebuild();renderGuides()
  }
  overlay.onpointerdown=e=>{
    if(!e.isPrimary||complete)return
    const [x,y]=location(e)
    const i=Math.round((y-yLine(0))/(yLine(1)-yLine(0)))
    if(i<0||i>4||Math.abs(x-160)>113)return
    if(glass&&i!==next())return message('先吹亮圈所在的'+names[next()])
    if(copper&&Math.abs(Math.abs(x-160)-radii[i])>18)return message('把锤头落到铜壁外沿的标记上')
    if(copper&&right(i))return message('此处已平，换到下一处')
    index=i;history.push(radii.slice())
    if(copper){
      radii[i]=Math.min(goal[i],radii[i]+6)
      flash={x:160+radii[i],y:yLine(i)-10}
      clearTimeout(timeout);timeout=setTimeout(()=>{flash=null;renderGuides()},170)
      api.tone(272+i*42,.29,.07,'triangle');rebuild();info();return
    }
    pointer=e.pointerId;overlay.setPointerCapture(pointer)
    if(glass){prev=performance.now();frame=requestAnimationFrame(hold)}
    else drag(e)
  }
  overlay.onpointermove=drag
  overlay.onpointerup=e=>{
    if(pointer!==e.pointerId)return
    drag(e);pointer=null;cancelAnimationFrame(frame)
    if(right(index)){radii[index]=goal[index];api.tone(560+index*43,.22)}
    rebuild();info()
  }
  overlay.onpointercancel=()=>{pointer=null;cancelAnimationFrame(frame);if(!complete)info()}
  undo.onclick=()=>{
    if(!history.length||complete||pointer!==null)return
    radii.splice(0,5,...history.pop());index=-1;rebuild();info()
  }
  sample.onclick=()=>{
    if(complete)return
    view=!view;sample.setAttribute('aria-pressed',String(view))
    renderGuides();if(view)message('小样 · '+names.map((s,i)=>s+(right(i)?'✓':'')).join(' '));else info()
  }
  rebuild();info()
  return ()=>{
    clearTimeout(timeout);cancelAnimationFrame(frame)
    scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});tex.dispose();renderer.dispose()
  }
}
