import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import './craft.css'

export const { PI, sin, cos } = Math
export const clamp = T.MathUtils.clamp
export function group(parent, x=0, y=0, z=0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x,y,z)
  return g
}
export function material(color, roughness=.7, extra={}) {
  return new T.MeshStandardMaterial({ color, roughness, ...extra })
}
export function shape(parent, geometry, mat, x=0,y=0,z=0) {
  const m = new T.Mesh(geometry,mat)
  m.castShadow = m.receiveShadow = true
  m.position.set(x,y,z)
  parent.add(m)
  return m
}
export function lathe(parent, points, mat, x=0,y=0,z=0, steps=40) {
  return shape(parent,new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),steps),mat,x,y,z)
}
export function ball(parent, mat, x,y,z, a,b=a,c=a, n=20) {
  const m=shape(parent,new T.SphereGeometry(1,n,Math.ceil(n*.7)),mat,x,y,z)
  m.scale.set(a,b,c)
  return m
}
export function tube(parent,mat,points,r,n=18,sides=8) {
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  return shape(parent,new T.TubeGeometry(path,n,r,sides,false),mat)
}
// Bake static details by material. Retain independently moving assemblies.
export function bake(parent) {
  const batches=new Map()
  parent.updateWorldMatrix(true,true)
  const inverse=parent.matrixWorld.clone().invert()
  parent.traverse(m=>{
    if(!m.isMesh) return
    const geo=m.geometry
    const g=geo.index?geo.toNonIndexed():geo.clone()
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld))
    if(!batches.has(m.material)) batches.set(m.material,[])
    batches.get(m.material).push(g)
    geo.dispose()
  })
  parent.clear()
  for(const [mat,geos] of batches) {
    shape(parent,mergeGeometries(geos),mat)
    geos.forEach(g=>g.dispose())
  }
}
export function texture(size, draw) {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  draw(canvas.getContext('2d'),size)
  const t=new T.CanvasTexture(canvas)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.anisotropy=4
  return t
}
export function grain(mode) {
  return texture(512,(ctx,w)=>{
    const d=ctx.createImageData(w,w)
    for(let x=0;x<w;x++) for(let y=0;y<w;y++) {
      const dx=x-171,dy=y-224,knot=Math.exp(-dx*dx/11000-dy*dy/2200)
      const t=mode==='end'?Math.hypot(dx,.87*dy)+3*sin(y*.034+x*.022):y+3*sin(x*.019+y*.04)+5*cos(.02*y+x*.01)+dy*knot*.86
      const v=mode==='meal'?217+Math.random()*38-(Math.random()<.039?60:0):
        212+cos(t*.49)*16+sin(t*.129)*16+Math.random()*19-43*Math.pow(Math.abs(sin(t*.264)),14)
      d.data.set([v,v,v,255],4*(y*w+x))
    }
    ctx.putImageData(d,0,0)
  })
}
// An analytical studio reflection map. The bright windows catch on small bevels.
function windows(){
  const tex=texture(256,(ctx,w)=>{
    ctx.fillStyle='#402c24';ctx.fillRect(0,0,w,w)
    ctx.fillStyle='#749397';ctx.fillRect(0,0,w,115)
    ctx.fillStyle='#181e23';ctx.fillRect(0,90,w,63)
    for(const x of [12,22,53,111,122,169,211,220,229]){
      ctx.fillStyle=x%2?'#fae3b1':'#f3ffff'
      ctx.fillRect(x,39,8,92)
    }
  })
  tex.mapping=T.EquirectangularReflectionMapping
  tex.colorSpace=T.SRGBColorSpace
  return tex
}
export function desk(root,api,opts) {
  const {signal,icon}=api
  root.innerHTML='<section class="ci '+opts.game+'"><div class="ci-stage"></div><div class="ci-goal"><span></span><h2></h2></div><div class="ci-tools"></div><div class="ci-dock"><div class="ci-note" role="status"></div><div class="ci-bar"></div></div></section>'
  const find=s=>root.querySelector('.ci-'+s)
  const stage=find('stage'), bar=find('bar'), tip=find('note'), tools=find('tools')
  const button=(id,name,iconName='',cls='')=>'<button type="button" data-op="'+id+'" class="'+cls+'" title="'+name+'" aria-label="'+name+'">'+(iconName?icon(iconName,18):'')+(cls.includes('ci-icon')?'':name)+'</button>'
  tools.innerHTML=button('in','放大','Plus','ci-icon')+button('out','缩小','Minus','ci-icon')+button('home','恢复视角','Focus','ci-icon')
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const canvas=renderer.domElement
  stage.append(canvas)
  canvas.setAttribute('aria-label',opts.label)
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-5,5,5,-5,.1,75)
  scene.environment=windows()
  scene.environmentIntensity=.63
  const light=new T.DirectionalLight(0xffe9cb,1.97)
  light.position.set(-4,9,5)
  light.castShadow=true
  light.shadow.mapSize.set(1536,1536)
  Object.assign(light.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:.5,far:22})
  light.shadow.normalBias=.006
  light.shadow.bias=-.00012
  const rim=new T.DirectionalLight(0xdff4ff,1.65)
  rim.position.set(3,1.6,-5)
  scene.add(light,rim,new T.HemisphereLight(0xfff9dd,0xdca678,.91))
  const floor=shape(scene,new T.PlaneGeometry(100,100),new T.ShadowMaterial({opacity:.17}))
  floor.rotation.x=-PI/2
  floor.castShadow=false
  floor.position.y=-.005
  const contact=texture(128,(ctx,w)=>{
    const a=ctx.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2)
    a.addColorStop(0,'#32170491')
    a.addColorStop(.66,'#3217045c')
    a.addColorStop(1,'#32170400')
    ctx.fillStyle=a;ctx.fillRect(0,0,w,w)
  })
  const shade=shape(scene,new T.PlaneGeometry(opts.width*1.13,opts.width*1.13),new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false}))
  shade.castShadow=false;shade.rotation.x=-PI/2
  const ray=new T.Raycaster()
  const view={...opts,zoom:1,x:0,z:0}
  let frame=0,animation
  function draw() {
    const {yaw,pitch,width,height,center,zoom}=view
    const w=stage.clientWidth||1,h=stage.clientHeight||1
    const half=Math.max(height,width*h/w)*.5/zoom
    camera.left=-half*w/h
    camera.right=-camera.left
    camera.top=half
    camera.bottom=-half
    camera.position.set(18*cos(pitch)*sin(yaw),center+18*sin(pitch),18*cos(pitch)*cos(yaw))
    camera.position.x+=view.x;camera.position.z+=view.z
    camera.lookAt(view.x,center,view.z)
    camera.updateProjectionMatrix()
    renderer.render(scene,camera)
    world.afterDraw?.()
  }
  function tick(now) {
    frame=0
    if(signal.aborted) return
    let done
    if(animation){
      const a=animation, t=clamp((now-a.start)/a.ms,0,1)
      a.update(t*t*(3-2*t),t)
      if(t>=1) {animation=null; done=a.done}
      else invalidate()
    }
    draw()
    done?.()
  }
  function invalidate(){if(!frame&&!signal.aborted)frame=requestAnimationFrame(tick)}
  function animate(ms,update,done){
    animation={ms:matchMedia('(prefers-reduced-motion: reduce)').matches?1:ms,start:performance.now(),update,done}
    invalidate()
  }
  const ro=new ResizeObserver(()=>{
    renderer.setSize(stage.clientWidth||1,stage.clientHeight||1,false)
    invalidate()
  })
  ro.observe(stage)
  function zoom(d){view.zoom=clamp(view.zoom*d,.78,3.6);invalidate()}
  function xy(e){
    const r=canvas.getBoundingClientRect()
    ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),camera)
    return ray
  }
  let drag=null
  function orbit(dx,dy){
    view.yaw-=dx
    view.pitch=clamp(view.pitch+dy,.18,1.535)
    invalidate()
  }
  canvas.addEventListener('pointerdown',e=>{
    if(drag||animation||e.button>0)return
    canvas.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0}
    drag.mode=world.down?.(xy(e),drag,e)
  },{signal})
  canvas.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id||animation)return
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y
    if(drag.mode) world.move?.(xy(e),drag,dx,dy,e)
    else orbit((dx-drag.dx)*.009,(dy-drag.dy)*.006)
    drag.dx=dx;drag.dy=dy
    invalidate()
  },{signal})
  const end=e=>{
    if(drag?.id!==e.pointerId)return
    const d=drag
    drag=null
    if(!animation&&e.type==='pointerup')world.up?.(xy(e),d,e)
    else world.cancel?.(d)
    invalidate()
  }
  canvas.addEventListener('pointerup',end,{signal})
  canvas.addEventListener('pointercancel',end,{signal})
  canvas.addEventListener('wheel',e=>{
    e.preventDefault()
    zoom(Math.exp(-.0013*e.deltaY))
  },{signal,passive:false})
  root.addEventListener('click',e=>{
    const op=e.target.closest('button')?.dataset.op
    if(!op||animation||drag)return
    if(op==='in') zoom(1.2)
    else if(op==='out') zoom(1/1.2)
    else if(op==='home') Object.assign(view,{yaw:opts.yaw,pitch:opts.pitch,zoom:1,center:opts.center,x:0,z:0})
    else world.action?.(op)
    invalidate()
  },{signal})
  window.addEventListener('keydown',e=>{
    if(signal.aborted||animation||drag||e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]'))return
    if(e.target.closest?.('input,textarea,[contenteditable]'))return
    if(e.key==='ArrowLeft')orbit(-.1,0)
    else if(e.key==='ArrowRight')orbit(.1,0)
    else if(e.key==='ArrowUp')orbit(0,.06)
    else if(e.key==='ArrowDown')orbit(0,-.06)
    else if(e.key==='+')zoom(1.1)
    else if(e.key==='-')zoom(.91)
    else if(!world.key?.(e.key,e))return
    e.preventDefault()
    invalidate()
  },{signal})
  function dispose(){
    ro.disconnect()
    cancelAnimationFrame(frame)
    const resources=new Set()
    scene.traverse(m=>{
      if(m.geometry)resources.add(m.geometry)
      if(m.material){
        resources.add(m.material)
        for(const t of Object.values(m.material))if(t?.isTexture)resources.add(t)
      }
    })
    resources.forEach(r=>r.dispose())
    scene.environment.dispose()
    light.shadow.dispose()
    renderer.dispose()
  }
  const world={scene,view,camera,canvas,stage,tip,button,bar,tools,animate,draw,invalidate,dispose,
    project(v){
      const r=canvas.getBoundingClientRect(),pt=v.clone().project(camera)
      return {x:r.left+r.width*(1+pt.x)*.5,y:r.top+r.height*(1-pt.y)*.5}
    },
    title(kicker,title){
      find('goal').firstElementChild.textContent=kicker
      find('goal').lastElementChild.textContent=title
    },
    note(text,error=false) {
      tip.textContent=text
      tip.classList.toggle('ci-error',error)
    }}
  return world
}
