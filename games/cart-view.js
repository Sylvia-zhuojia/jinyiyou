import * as T from 'three'
import { makeCart, procession } from './cart-model.js'
import { village, grainMap } from './cart-village.js'
import { road, hill, yaw, slope, routeOffset } from './cart-road.js'

export const points = [
  ['独辕双牛','两头牛合力牵车，车身向前只伸出这一根长辕。','找牛和车之间的长杆','shaft'],
  ['活动木犋','三根湿榆木棒做成木犋，连环相套，转弯时能活动又不脱辕。','找两牛之间能转动的连接处','yoke'],
  ['四脚立架','四只架脚直接立在底板上，八根麻绳扎稳车架，不开榫眼。','找底板上立柱的根部','feet'],
  ['主架相接','第二节和第三节主架头对头，四面用四根麻绳紧固。','找彩幔间两节立柱交接的绳结','joint'],
]

const {sin,cos,PI} = Math
const vec = (x,y,z) => new T.Vector3(x,y,z)
export function createView(root, canvas, work) {
  const gpu = new T.WebGLRenderer({canvas,alpha:false,antialias:true,preserveDrawingBuffer:true})
  gpu.shadowMap.enabled=true
  gpu.shadowMap.type=T.PCFSoftShadowMap
  const scene = new T.Scene()
  scene.fog = new T.FogExp2(0xf5e8c9,.022)
  scene.background = new T.Color(0xaddfe4)
  const cam = new T.PerspectiveCamera(54,1,.12,300)
  const soft=new T.HemisphereLight(0xd4ebfc,0xfbc486,1.56)
  const sun=new T.DirectionalLight(0xffe5c1,2.46)
  const rim=new T.DirectionalLight(0xfff0cf,.77)
  rim.position.set(-4,4,-6)
  scene.add(rim)
  sun.castShadow=true
  sun.shadow.mapSize.set(1024,1024)
  sun.shadow.bias=-.00032
  sun.shadow.normalBias=.038
  Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:.1,far:94})
  sun.shadow.camera.updateProjectionMatrix()
  scene.add(soft,sun,sun.target)
  const mat=new T.MeshLambertMaterial({vertexColors:true,map:grainMap('stone')})
  const skyMat=new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`
      varying vec3 v;
      void main(){
        vec3 d=normalize(v);
        float y=smoothstep(-.045,.48,d.y);
        vec3 haze=mix(vec3(.97,.86,.65),vec3(.22,.62,.81),pow(y,.52));
        float light=max(0.,dot(normalize(vec3(-.83,.21,-.73)),d));
        gl_FragColor=vec4(haze+pow(light,27.)*vec3(.5,.28,.09),1.);
        #include <colorspace_fragment>
      }`
  })
  const sky=village(scene,mat,skyMat)
  const {cart,shaft,yoke,tower,update,top,pivot}=makeCart(scene,new T.MeshStandardMaterial({
    vertexColors:true,roughness:.651,metalness:.056,map:grainMap('oak')
  }),work)
  const walk=procession(scene,mat)
  const signs=[]
  const chevron=new T.Shape()
  chevron.moveTo(-.44,.04)
  chevron.lineTo(0,.36)
  chevron.lineTo(.44,.04)
  chevron.lineTo(.44,-.119)
  chevron.lineTo(0,.164)
  chevron.lineTo(-.44,-.119)
  const g=new T.ShapeGeometry(chevron)
  const arrowMat=new T.MeshBasicMaterial({color:0xfff2bc,side:T.DoubleSide})
  for(let i=0;i<6;i++){
    const arrow=new T.Mesh(g,arrowMat)
    scene.add(arrow)
    signs.push(arrow)
  }
  let w=1, h=1, quality=1, targetRatio=1.6
  function resize() {
    w=Math.max(1,root.clientWidth)
    h=Math.max(1,root.clientHeight)
    targetRatio=Math.min(window.devicePixelRatio||1,Math.sqrt(2350000/w/h),1.8)
    gpu.setPixelRatio(Math.max(.75,targetRatio*quality))
    gpu.setSize(w,h,false)
    cam.aspect=w/h
  }
  resize()
  function lowerQuality(){
    if(quality<.75)return
    quality=.7
    sun.shadow.mapSize.set(512,512)
    sun.shadow.map?.dispose()
    sun.shadow.map=null
    resize()
  }
  const targets=()=>[
    shaft.localToWorld(vec(.09,.167,-1.752)),
    yoke.localToWorld(vec(.142,.196,0)),
    tower.localToWorld(vec(.845,.217,.816)),
    tower.localToWorld(vec(.845,3.479,.816))
  ]
  function draw(f,view,time) {
    update(f,time)
    walk(f)
    const s=f.s, a=yaw(s)*.78+yaw(s+6)*.22
    const x=road(s)+f.x,z=-s,y=hill(s)
    const portrait=cam.aspect<1
    const towards=Math.atan2(road(f.lead)+routeOffset(f.lead,f.lap)-x,f.lead-s)
    const ang=view==='match'?1.458-yaw(s):view==='side'?1.12-a:
      view==='yoke'?1.984-a+f.steer*.3:portrait?.493-(.25*a+.75*towards):.702-a
    const scale=view==='match'?Math.max(1,1.203/cam.aspect):view==='side'?1.09:1
    sun.position.set(x+16,y+28,z+10)
    sun.target.position.set(x,y,z-4)
    for(let i=0;i<signs.length;i++) {
      const d=s+2.72+i*1.15
      signs[i].visible=view==='lead'
      signs[i].position.set(road(d)+routeOffset(d,f.lap),hill(d)+.071,-d)
      signs[i].rotation.set(-PI/2+Math.atan(slope(d)),-yaw(d),0,'YXZ')
    }
    const center=view==='match'?cart.localToWorld(vec(0,2.685,-2.021)):
      view==='yoke'?yoke.localToWorld(vec(0,-.116,.706)):
      vec(x+1.26*cos(a)+1.824*sin(a),y+4.24,z-1.824*cos(a)+1.26*sin(a))
    if (view==='yoke'){
      cam.near=.12
      const arm=portrait?5.367:3.621
      cam.position.set(center.x+arm*sin(ang),center.y+2.067,center.z+arm*cos(ang))
      cam.fov=portrait?54:48
    } else if (view==='match') {
      const arm=9.19*scale
      // The inspection camera pulls past village trees on narrow screens.
      cam.near=Math.max(.12,arm-6.75)
      cam.position.set(center.x+arm*sin(ang),center.y+arm*.152,center.z+arm*cos(ang))
      cam.fov=47
    } else {
      const distance=portrait?15.554:15.16
      cam.near=distance-7
      cam.position.set(x+distance*sin(ang),y+8.308+Math.max(0,slope(s))*.74,z+distance*cos(ang))
      cam.fov=(portrait?64:53)*scale
    }
    cam.lookAt(center)
    cam.updateProjectionMatrix()
    sky.position.copy(cam.position)
    gpu.render(scene,cam)
    if(view==='match'){
      return targets().map(p=>{
        p.project(cam)
        return [(1+p.x)*w/2,(1-p.y)*h/2]
      })
    }
  }
  function crops(){
    const focus=targets()
    const result=[]
    for (let i=0;i<4;i++) {
      const p=focus[i]
      const lens=new T.PerspectiveCamera(45,1,.115,32)
      const point=[
        ()=>shaft.localToWorld(vec(3.28,2.61,-1.494)),
        ()=>yoke.localToWorld(vec(.21,1.44,.69)),
        ()=>tower.localToWorld(vec(2.19,.94,1.917)),
        ()=>tower.localToWorld(vec(1.944,3.283,1.619)),
      ][i]()
      lens.position.copy(point)
      lens.lookAt(p)
      const target=new T.WebGLRenderTarget(176,176,{samples:2})
      target.texture.colorSpace=T.SRGBColorSpace
      const pixels=new Uint8Array(176*176*4)
      gpu.setRenderTarget(target)
      gpu.render(scene,lens)
      gpu.readRenderTargetPixels(target,0,0,176,176,pixels)
      gpu.setRenderTarget(null)
      target.dispose()
      const img=document.createElement('canvas')
      img.width=img.height=176
      const ctx=img.getContext('2d')
      const output=ctx.createImageData(176,176)
      const row=176*4
      for (let j=0;j<176;j++) output.data.set(pixels.subarray(j*row,(j+1)*row),(175-j)*row)
      ctx.putImageData(output,0,0)
      result.push(img)
    }
    return result
  }
  function inspect(angle,zoom,focus,reach,time){
    const f={s:6,x:0,distance:0,steer:0,wheelGap:0,stepGap:0,v:0,tilt:0,swing:0}
    update(f,time)
    tower.rotation.set(0,0,0)
    const center=vec(.25,4.2,-1.45).lerp(focus,zoom)
    const arm=(1-zoom)*Math.max(14.2,10.9/cam.aspect)+zoom*reach
    const elev=.14+(work==='joint'?-.12:.075)*zoom
    const local=vec(arm*sin(angle),arm*elev,arm*cos(angle)).add(center)
    cam.position.copy(tower.localToWorld(local))
    cam.fov=44
    cam.near=Math.max(.075,arm-(zoom>.98?4.2:7))
    cam.lookAt(tower.localToWorld(center))
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    sun.position.copy(cart.position).add(vec(12,19,9))
    sun.target.position.copy(cart.position)
    sky.position.copy(cam.position)
  }
  if(work){
    for(const arrow of signs)arrow.visible=false
    Object.assign(sun.shadow.camera,{left:-7,right:7,top:13,bottom:-6})
    sun.shadow.camera.updateProjectionMatrix()
  }
  return {draw,resize,crops,lowerQuality,tower,top,pivot,cam,inspect,show:()=>gpu.render(scene,cam),dispose(){
    const all=new Set()
    scene.traverse(obj=>{
      if(obj.geometry)all.add(obj.geometry)
      if(obj.material)all.add(obj.material)
      if(obj.material?.map)all.add(obj.material.map)
    })
    for(const item of all)item.dispose()
    sun.shadow.dispose()
    gpu.dispose()
  }}
}
