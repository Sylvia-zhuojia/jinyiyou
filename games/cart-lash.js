import * as T from 'three'
import {createView} from './cart-view.js'
import './cart-lash.css'

const V=(...a)=>new T.Vector3(...a)
const {PI,cos,sin}=Math
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const feet=[[-1,1],[1,1],[1,-1],[-1,-1]]
const faces=[[-1,0],[0,1],[1,0],[0,-1]]
const faceName=['左','后','右','前']
const footName=['左后','右后','右前','左前']

// A plied line with a small wrap at each end. Geometry is rebuilt only when it moves.
function hemp(parent){
  const rope=new T.Group()
  parent.add(rope)
  const pieces=[0x96613a,0xf6c983,0xce914a,0xdca85c].map((color,i)=>{
    const part=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({color,roughness:.92}))
    part.castShadow=part.receiveShadow=true
    rope.add(part)
    return part
  })
  function knot(){
    const g=new T.Group()
    for(let i=0;i<4;i++){
      const m=new T.Mesh(new T.TorusGeometry(.063,.019,8,20),pieces[i%3+1].material)
      m.position.z=(i-1.5)*.031
      m.castShadow=true
      g.add(m)
    }
    rope.add(g);return g
  }
  const locks=[knot(),knot()]
  function stretch(a,b,bend){
    const mid=a.clone().lerp(b,.5)
    mid.y+=bend
    const arc=new T.CatmullRomCurve3([a,mid,b])
    const n=94,frames=arc.computeFrenetFrames(n,false)
    locks.forEach((lock,i)=>{
      lock.position.copy(i?b:a)
      lock.quaternion.setFromUnitVectors(V(0,0,1),mid.clone().sub(lock.position).normalize())
    })
    pieces.forEach((part,j)=>{
      const path=j?new T.CatmullRomCurve3(Array.from({length:n+1},(_,i)=>{
        const phi=2*PI*(j/3+10*i/n)
        return arc.getPointAt(i/n).addScaledVector(frames.normals[i],.033*cos(phi)).addScaledVector(frames.binormals[i],.033*sin(phi))
      })):arc
      part.geometry.dispose()
      part.geometry=new T.TubeGeometry(path,j?n:22,j?.015:.036,j?5:10,false)
    })
    return mid
  }
  return {rope,stretch}
}

export function lash(root,api){
  const hard=api.level===5,total=hard?4:8
  const el=q=>root.querySelector(q)
  const button=(action,label,icon)=>`<button data-rig="${action}" title="${label}">${api.icon(icon,17)}${label}</button>`
  root.innerHTML=`<section class="lc ${hard?'lc-joint':'lc-feet'}">
    <div class="lc-view"><canvas aria-label="独辕四景车 · ${hard?'调节主架接绳':'牵绳扎紧架脚'}"></canvas>
      <div class="lc-marks" aria-hidden="true"><i class="lc-track"></i><i class="lc-target"></i><i class="lc-other"></i><i class="lc-handle">${api.icon(hard?'Move':'Hand',22)}</i></div>
      <header><div><small>平顺 · ${hard?'主架相接':'底板立架'}</small><h2>${hard?'四面合架':'四脚八绳'}</h2></div>
       ${button('view','看整车','Scan')}</header>
    </div>
    <aside><div class="lc-status"><b></b><output></output></div>
      <nav>${(hard?faceName:footName).map((n,i)=>`<button data-part="${i}">${n}${hard?'面':'脚'}<i></i></button>`).join('')}</nav>
      <p role="status"></p><div class="lc-buttons">${hard?button('loose','放松','ArrowDown')+button('tight','收紧','ArrowUp')+button('pair','联动','Repeat2'):button('tie','牵一根','Hand')+button('undo','撤回','Undo2')}${button('next',hard?'换面':'换脚','RotateCw')}</div>
    </aside>
  </section>`
  const area=el('.lc-view'),canvas=el('canvas'),mark=el('.lc-marks')
  const world=createView(area,canvas,hard?'joint':'feet')
  const {tower,pivot,top,cam}=world
  const ropes=Array.from({length:total},()=>hemp(tower))
  const points=[]
  const ties=[],original=[-2,1,2,-1]
  let t=original.slice(),paired=false,side=0,overview=false,done=false,drag,frame,steps=0
  let angle=1.17,zoom=0,fromAngle=1.17,fromZoom=0,start=0,duration=0,goal=0
  let oldFocus=V(),focus=V()
  let source,targets,active,geometry='',lastDraw=0,shown=0
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const part=i=>el('[data-part="'+i+'"]')
  const control=k=>el('[data-rig="'+k+'"]')
  const current=()=>hard?faceName[side]+'面':footName[side]+'脚'
  const remaining=i=>[i*2,i*2+1].filter(k=>!ties.includes(k))
  const ready=i=>hard?t[i]===0:!remaining(i).length
  const progress=()=>hard?t.filter(n=>!n).length:ties.length
  const note=s=>el('.lc p').textContent=s
  const pos=(s,[x,y])=>{const o=el(s);o.style.left=x+'px';o.style.top=y+'px'}
  function update(){
    const n=progress()
    canvas.dataset.count=n
    if(hard)canvas.dataset.tension=t.join()
    el('.lc-status b').textContent=done?'四景车 · 扎架完成':overview?'独辕四景车':current()+' · '+(hard?'接架绳':'架脚绳')
    el('.lc-status output').textContent=n+' / '+total+(hard?' 面':' 根')
    for(let i=0;i<4;i++){
      part(i).setAttribute('aria-pressed',!overview&&i===side)
      part(i).classList.toggle('fixed',ready(i))
      part(i).querySelector('i').textContent=ready(i)?'✓':hard?(t[i]>0?'紧':'松')+Math.abs(t[i]):(2-remaining(i).length)+'/2'
    }
    control('view').title=overview?'回近景':'看整车'
    control('view').innerHTML=api.icon(overview?'ZoomIn':'Scan',17)+(overview?'回近景':'看整车')
    if(hard){
      control('pair').setAttribute('aria-pressed',paired)
      control('tight').disabled=control('loose').disabled=ready(side)
    }else{
      control('tie').disabled=ready(side)
      control('undo').disabled=!ties.length
    }
    if(done)return note(hard?'两节主架头对头，四面绳都已紧固。':'四只架脚各扎两根麻绳，底板不用开榫眼。')
    if(overview)return note(hard?'看第二道彩檐下的接缝，四面各有一根绳。':'看底层彩檐下的四只架脚，每脚要扎两根绳。')
    if(ready(side))return note(current()+'已扎稳。'+(hard?'换一面，继续调绳。':'换一只架脚，接着扎。'))
    if(hard)note((paired?'联动 · 对面也会动。':'')+(t[side]<0?'绳松了，向上拖到白线。':'绳太紧，向下拖到白线。'))
    else note(remaining(side).length===2?'从柱上的金圈牵绳，拉到车板上任一白圈。':'再从金圈拉到剩下的白圈。')
  }
  function model(){
    const key=hard?t.join():ties.join()
    if(key===geometry&&points.length)return
    geometry=key
    if(hard){
      pivot.rotation.set((t[1]-t[3])*.017,0,(t[0]-t[2])*.017)
      pivot.updateMatrix();top.updateMatrix()
      faces.forEach(([x,z],i)=>{
        const a=V(x*.804-z*.708,3.917,z*.898+x*.79).applyMatrix4(top.matrix).applyMatrix4(pivot.matrix)
        const b=V(x*.803+z*.708,3.115,z*.9-x*.79)
        const mid=ropes[i].stretch(a,b,t[i]*.154)
        points[i]=[mid,V(mid.x,(a.y+b.y)*.5,mid.z)]
      })
    }else{
      feet.forEach(([x,z],i)=>{
        const a=V(x*.715,1.36,z*.88)
        for(let j=0;j<2;j++){
          const k=i*2+j,b=V(x*(j?1.008:.182),.073,z*1.24)
          points[k]=[a,b]
          if(ties.includes(k)&&!ropes[k].rope.visible)ropes[k].stretch(a,b,-.018)
          ropes[k].rope.visible=ties.includes(k)
        }
      })
    }
  }
  function project(p){
    const v=tower.localToWorld(p.clone()).project(cam)
    return [(v.x+1)*area.clientWidth/2,(1-v.y)*area.clientHeight/2]
  }
  function locate(){
    const list=hard?[side]:remaining(side)
    mark.hidden=!!duration||overview||done||ready(side)
    canvas.dataset.busy=duration?'1':'0'
    if(mark.hidden){canvas.dataset.next='';return}
    source=project(points[list[0]][0])
    targets=list.map(i=>[...project(points[i][1]),i])
    active=targets[0]
    const a=drag&&!hard?drag.p:source
    pos('.lc-handle',a)
    el('.lc-handle').style.opacity=hard&&drag?.v===0?'.45':'1'
    pos('.lc-target',active)
    el('.lc-other').hidden=targets.length<2
    if(targets[1])pos('.lc-other',targets[1])
    const end=hard?active:drag?drag.p:source
    const track=el('.lc-track')
    pos('.lc-track',source)
    track.style.width=Math.hypot(end[0]-source[0],end[1]-source[1])+'px'
    track.style.transform='rotate('+Math.atan2(end[1]-source[1],end[0]-source[0])+'rad)'
    canvas.dataset.next=[...source,...active.slice(0,2)].map(n=>n.toFixed(2)).join()
  }
  function draw(now){
    const [x,z]=(hard?faces:feet)[side]
    const center=hard?V(x*.796,3.5,z*.9):V(x*.551,.754,z*1.035)
    if(duration){
      const fraction=clamp((now-start)/duration,0,1)
      focus.copy(oldFocus).lerp(center,fraction*fraction*(3-2*fraction))
    }else focus.copy(center)
    const reach=hard?Math.max(2.61,3.35/cam.aspect):Math.max(3.34,3.34/cam.aspect)
    model()
    world.inspect(angle,zoom,focus,reach,now/1000)
    world.show();locate()
    lastDraw=now
  }
  function loop(now){
    frame=requestAnimationFrame(loop)
    if(duration){
      const p=clamp((now-start)/duration,0,1),k=p*p*(3-2*p)
      zoom=fromZoom+((overview?0:1)-fromZoom)*k
      angle=fromAngle+(goal-fromAngle)*k
      if(p===1)duration=0
    }else if(now-lastDraw<85)return
    draw(now)
    if(done&&!duration&&!shown){
      shown=1
      const message=hard?'四面绳稳住两节主架。'+(paired?'联动调绳用了 '+steps+' 步。':''):'四脚立在底板，八根麻绳扎好了。'
      const id=setTimeout(()=>{if(!api.signal.aborted)api.win(message,canvas)},850)
      api.signal.addEventListener('abort',()=>clearTimeout(id),{once:true})
    }
  }
  function turn(i,far=false,intro=false){
    oldFocus.copy(focus)
    side=i;overview=far;fromZoom=zoom;fromAngle=angle
    const [x,z]=(hard?faces:feet)[i]
    const target=far?1.17:hard?Math.atan2(x,z)+.068:Math.atan2(x*.21,z)
    const d=target-angle
    goal=angle+Math.atan2(sin(d),cos(d))
    start=performance.now()+(intro&&!reduced?590:0)
    duration=reduced?1:intro?1050:far?850:480
    update();locate()
  }
  function finishMove(){
    const ok=ready(side)
    api.tone(ok?659:438,ok?.24:.1,.054)
    if(progress()===total){
      done=true
      root.querySelectorAll('.lc button').forEach(b=>b.disabled=true)
      turn(side,true)
    }else{
      update()
      draw(performance.now())
    }
  }
  function tie(id){
    if(!remaining(side).includes(id))return
    ties.push(id);finishMove()
  }
  function adjust(v,values=t){
    const i=side
    t=values.slice();t[i]=clamp(v,-3,3)
    if(paired)t[(i+2)%4]=-t[i]
  }
  function next(){
    for(let j=1;j<=4;j++)if(!ready((side+j)%4))return (side+j)%4
    return side
  }
  el('.lc').onclick=e=>{
    const b=e.target.closest('button')
    if(!b||drag||done)return
    if(b.dataset.part!==undefined)return turn(+b.dataset.part)
    const k=b.dataset.rig
    if(k==='view')return turn(side,!overview)
    if(k==='next')return turn(next())
    if(k==='undo'){
      const i=ties.pop()
      if(i!==undefined)turn(Math.floor(i/2))
      return
    }
    if(k==='pair'){
      paired=!paired;steps=0
      const n=()=>Math.random()<.5?-3:2
      const a=n(),b=n()
      t=paired?[a,b,-a,-b]:original.slice()
      turn(0)
      return
    }
    if(overview)turn(side)
    if(k==='tie')return tie(remaining(side)[0])
    if((k==='loose'||k==='tight')&&t[side]){
      adjust(t[side]+(k==='tight'?1:-1));steps++;finishMove()
    }
  }
  const local=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.x,e.clientY-r.y]}
  const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
  canvas.onpointerdown=e=>{
    if(done||drag)return
    if(overview||duration){turn(side);duration=1;start=0;return}
    if(ready(side))return turn(next())
    const p=local(e)
    if(near(p,source)>42)return note(hard?'从绳中央的金色绳结起手。':'按住架脚上的金圈，向下牵绳。')
    canvas.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,p,y:p[1],before:t.slice(),v:t[side],step:hard?(active[1]-source[1])/t[side]:0}
  }
  function move(e){
    if(!drag||e.pointerId!==drag.id)return
    drag.p=local(e)
    if(hard){
      const v=clamp(drag.before[side]-Math.round((drag.p[1]-drag.y)/drag.step),-3,3)
      if(drag.v!==v){
        drag.v=v;adjust(v,drag.before)
        draw(performance.now())
        note(v===0?'对齐了，松手扎紧。':v<0?'再向上收。':'往下放一点。')
      }
    }else locate()
  }
  canvas.onpointermove=move
  canvas.onpointerup=e=>{
    if(!drag||e.pointerId!==drag.id)return
    move(e)
    const d=drag;drag=null
    if(hard){if(d.before[side]!==t[side])steps++;finishMove()}
    else{
      const target=targets.find(q=>near(d.p,q)<38)
      if(target)tie(target[2])
      else{locate();note('绳头还没落到白圈里，再牵一次。')}
    }
  }
  canvas.onpointercancel=()=>{
    if(drag)t=drag.before
    drag=null;update();draw(performance.now())
  }
  window.addEventListener('keydown',e=>{
    if(done||drag||document.querySelector('dialog[open]')||e.metaKey||e.altKey||e.ctrlKey)return
    if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp',' '].includes(e.key))return
    if(e.key===' '&&e.target.closest?.('button'))return
    e.preventDefault()
    if(e.repeat)return
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')turn((side+(e.key==='ArrowLeft'?3:1))%4)
    else if(ready(side))turn(next())
    else if(!hard)control(e.key==='ArrowUp'?'undo':'tie').click()
    else if(e.key===' ')turn(next())
    else control(e.key==='ArrowUp'?'tight':'loose').click()
  },{signal:api.signal})
  const observer=new ResizeObserver(()=>{world.resize();draw(performance.now())})
  observer.observe(area)
  turn(0,false,true)
  loop(performance.now())
  return ()=>{cancelAnimationFrame(frame);observer.disconnect();world.dispose()}
}
