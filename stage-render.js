import * as T from 'three'

// One offscreen context for all stages. The game canvases keep their original
// pointer coordinates, overlays and capture path, including the small encores.
const models=new Map(), materials=new Map(), meshes=new Map()
let engine
const pi=Math.PI
const V=(...p)=>new T.Vector3(...p)
export const alloy='#d89a39',bronze='#a85b21',silver='#fff6cd',red='#bc2d24',jade='#086863',ink='#241625',wood='#793119'
function studio(){
  if(engine!==undefined)return engine
  engine=null
  const canvas=document.createElement('canvas')
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!gl)return null
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-240,240,180,-180,1,2000)
  camera.position.z=900
  scene.add(new T.HemisphereLight(0xfff7e8,0xe4ad97,1.25))
  for(const [x,y,z,color,strength] of [[-4,7,5,0xffecd0,2.05],[6,2,3,0xd8eeff,1.1],[-2,4,-4,0xffd288,2.3]]){
    const light=new T.DirectionalLight(color,strength)
    light.position.set(x,y,z)
    scene.add(light)
  }
  const faces=Array.from({length:6},(_,i)=>{
    const f=document.createElement('canvas')
    f.width=f.height=128
    const c=f.getContext('2d'),g=c.createLinearGradient(0,0,22,128)
    for(const [u,col] of [[0,'#fbd791'],[.25,'#fff9de'],[.46,'#602815'],[.53,'#481f0c'],[.66,'#ffd278'],[1,'#8a4520']])g.addColorStop(u,col)
    c.fillStyle=g;c.fillRect(0,0,128,128)
    c.fillStyle='#fffbdb';c.fillRect(14+12*(i%4),9,15,110)
    c.fillStyle='#582010';c.fillRect(81,8,6,106)
    return f
  })
  const reflections=new T.CubeTexture(faces)
  reflections.colorSpace=T.SRGBColorSpace
  reflections.needsUpdate=true
  engine={renderer,gl,canvas,camera,scene,reflections}
  return engine
}
function material(color){
  if(color?.isMaterial)return color
  if(!materials.has(color)){
    const metal=color===alloy||color===bronze
    const m=new T.MeshPhongMaterial({color,shininess:metal?34:22,
      specular:metal?0xffce81:color===ink?0x292026:0x342822,
      ...(metal?{envMap:engine.reflections,combine:T.MixOperation,reflectivity:.39}:{})})
    materials.set(color,m)
  }
  return materials.get(color)
}
function geo(key,make){
  if(!meshes.has(key))meshes.set(key,make())
  return meshes.get(key)
}
function add(parent,obj,x,y,z){
  obj.position.set(x,y,z)
  parent.add(obj)
  return obj
}
export function group(parent,x=0,y=0,z=0){
  return add(parent,new T.Group(),x,y,z)
}
export function mesh(parent,geometry,color,x=0,y=0,z=0){
  return add(parent,new T.Mesh(geometry,material(color)),x,y,z)
}
export function oval(parent,x,y,z,w,h,d,col){
  const detail=Math.max(w,h,d)>16?28:14
  const o=mesh(parent,geo('s'+detail,()=>new T.SphereGeometry(1,detail,detail/2)),col,x,y,z)
  o.scale.set(w,h,d)
  return o
}
export function box(parent,x,y,z,w,h,d,col){
  const b=mesh(parent,geo('box',()=>new T.BoxGeometry()),col,x,y,z)
  b.scale.set(w,h,d)
  return b
}
export function cylinder(parent,x,y,z,r,h,col,rBase=r){
  const k=r/Math.max(.001,rBase)
  const a=mesh(parent,geo('c'+k,()=>new T.CylinderGeometry(k,1,1,36)),col,x,y,z)
  a.scale.set(rBase,h,rBase)
  return a
}
export function lathe(parent,profile,color){
  return mesh(parent,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),64),color)
}
export function ring(parent,x,y,z,r,t,col,flat=false){
  const size=t/r
  const obj=mesh(parent,geo('r'+size,()=>new T.TorusGeometry(1,size,8,48)),col,x,y,z)
  obj.scale.setScalar(r)
  if(flat)obj.rotation.x=pi/2
  return obj
}
export function tube(parent,pts,r,color){
  const path=new T.CatmullRomCurve3(pts.map(p=>V(...p)))
  return mesh(parent,new T.TubeGeometry(path,Math.max(8,pts.length*4),r,7,false),color)
}
// Collapse repeating static details (pearls, drum tacks, tufts) while leaving
// moving joints and the deformable feather mesh independent.
export function batch(parent){
  const groups=new Map()
  parent.updateWorldMatrix(true,true)
  const inverse=parent.matrixWorld.clone().invert()
  parent.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh)return
    const id=o.geometry.id+':'+o.material.id
    if(!groups.has(id))groups.set(id,[])
    groups.get(id).push(o)
  })
  for(const parts of groups.values()){
    if(parts.length<3)continue
    const {geometry,material}=parts[0]
    const m=new T.InstancedMesh(geometry,material,parts.length)
    parts.forEach((o,i)=>{
      m.setMatrixAt(i,inverse.clone().multiply(o.matrixWorld))
      o.removeFromParent()
    })
    parent.add(m)
  }
}
export function project(name,build,pose,paint){
  const env=studio()
  if(!env||env.gl.isContextLost())return false
  const {canvas,renderer,scene,camera}=env
  if(!models.has(name)){
    const root=new T.Group()
    models.set(name,{root,...build(root)})
  }
  const model=models.get(name)
  const {root,width,height,centerX=0,centerY=0}=model
  const density=pose.density||2,w=Math.round(width*density),h=Math.round(height*density)
  root.rotation.set(0,0,0)
  model.update?.(pose)
  if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false)
  camera.left=centerX-width/2;camera.right=centerX+width/2
  camera.top=centerY+height/2;camera.bottom=centerY-height/2
  camera.updateProjectionMatrix()
  scene.add(root)
  renderer.render(scene,camera)
  scene.remove(root)
  paint(canvas,model)
  return true
}
export function renderAt(c,name,build,x,y,pose={}){
  const scale=pose.scale??1
  return project(name,build,pose,(canvas,{width,height,centerX=0,centerY=0})=>{
    c.drawImage(canvas,x+(centerX-width/2)*scale,y-(centerY+height/2)*scale,width*scale,height*scale)
  })
}
