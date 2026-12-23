import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// Each model is projected in the same coordinates as the existing interaction plane.
// The GPU is only needed when the profile, colour or pose changes.
const pi=Math.PI,tau=2*pi
let stage
const cache=new Map()
function atelier(){
  const canvas=document.createElement('canvas')
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true})
  if(!context)return null
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true,preserveDrawingBuffer:true})
  const scene=new T.Scene()
  const light=(hex,intensity,x,y,z)=>{
    const lamp=new T.DirectionalLight(hex,intensity)
    lamp.position.set(x,y,z)
    scene.add(lamp)
  }
  light(0xfff2d8,1.85,-.6,.84,.7)
  light(0xc4ebff,1.12,.84,.46,-.82)
  scene.add(new T.HemisphereLight(0xfff4d8,0x8b7872,1.4))
  // Panoramic light cards provide reflections at grazing angles and inside the rim.
  const paper=document.createElement('canvas')
  paper.width=768;paper.height=384
  const c=paper.getContext('2d'),g=c.createLinearGradient(0,0,0,384)
  ;['#fff7d7','#a7bbca','#343e43','#b09779','#8b715a'].forEach((v,i)=>g.addColorStop(i/4,v))
  c.fillStyle=g;c.fillRect(0,0,768,384)
  for(const [x,y,w,h] of [[78,57,60,165],[153,56,18,165],[290,49,47,146],[346,49,66,146],[548,54,11,162],[654,34,80,183]]){
    c.fillStyle='#fffff7';c.fillRect(x,y,w,h)
  }
  const env=new T.CanvasTexture(paper)
  env.mapping=T.EquirectangularReflectionMapping
  env.colorSpace=T.SRGBColorSpace
  const grain=document.createElement('canvas')
  grain.width=grain.height=256
  const rough=grain.getContext('2d'),pixels=rough.createImageData(256,256)
  let seed=3917
  for(let i=0;i<pixels.data.length;i+=4){
    seed=(seed*16807)%2147483647
    const n=seed%175+80
    pixels.data.set([n,n,n,255],i)
  }
  rough.putImageData(pixels,0,0)
  const bump=new T.CanvasTexture(grain)
  bump.wrapS=bump.wrapT=T.RepeatWrapping;bump.repeat.set(3,2)
  const material=(color,finish='glaze')=>{
    const [shine,reflection,roughness]={
      glaze:[92,.14,.025],bronze:[58,.29,.16],silk:[85,.09,.02],raw:[6,.02,.21],
      iron:[13,.15,.31],glass:[105,.19,.014],heat:[15,.09,.055],wood:[9,.05,.26]
    }[finish]
    return new T.MeshPhongMaterial({color,side:T.DoubleSide,specular:finish==='raw'?0x251c11:0x858783,shininess:shine,
      envMap:env,combine:T.MixOperation,reflectivity:reflection,bumpMap:bump,bumpScale:roughness})
  }
  const camera=new T.OrthographicCamera(-270,270,220,-220,1,1800)
  camera.position.set(0,0,1000);camera.lookAt(0,0,0)
  function render(type,w,h,a,b){
    const group=new T.Group()
    scene.add(group)
    const add=(geometry,mat,x=0,y=0,z=0)=>{
      const mesh=new T.Mesh(geometry,mat)
      mesh.position.set(x,y,z);group.add(mesh);return mesh
    }
    const lathe=(points,mat)=>add(new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),112),mat)
    const torus=(r,d,y,mat)=>{
      const m=add(new T.TorusGeometry(r,d,8,112),mat,0,y)
      m.rotation.x=pi/2;return m
    }
    const ball=(x,y,z,rx,ry,rz,mat)=>{
      const m=add(new T.SphereGeometry(1,28,20),mat,x,y,z)
      m.scale.set(rx,ry,rz);return m
    }
    const cube=(x,y,z,width,height,depth,r,mat)=>add(new RoundedBoxGeometry(width,height,depth,3,r),mat,x,y,z)
    const gold=material('#df9835','bronze')
    const bronze=material('#c5673d','bronze')
    const earth=material('#c79061','raw')
    const black=material('#161a22')
    const lacquer=material('#8c1113','silk')
    const wood=material('#c3874b','wood')
    const steel=material('#555d5c','iron')
    let rx=0,rz=0
    if(type==='anvil'){
      rx=.41
      lathe([[0,-146],[94,-146],[98,-140],[98,-127],[94,-121],[85,-115],[83,-44],[90,-38],[90,-24],[92,-22],[92,-13],[0,-13]],wood)
      for(const h of [-119,-47]){
        lathe([[81,h-9],[92,h-8],[92,h+6],[82,h+8]],steel)
        for(let i=0;i<16;i++){
          const q=i*tau/16
          ball(92*Math.sin(q),h,92*Math.cos(q),3,3,3,bronze)
        }
      }
      lathe([[0,-31],[88,-31],[116,-18],[119,-12],[119,4],[115,8],[100,8],[0,9]],steel)
      torus(114,2,7,bronze)
      torus(100,1.1,8,steel)
    }else if(type==='blank'){
      rx=.45
      lathe([[0,-6],[99,-6],[101,-4],[101,3],[98,5],[0,5]],bronze)
      torus(98,1.6,5,gold)
      for(let i=1;i<12;i++)torus(8*i,.28,5,bronze)
    }else if(type==='footwheel'){
      rx=.22
      lathe([[0,-42],[120,-42],[130,-38],[130,-29],[112,-24],[110,-21],[110,-7],[144,-5],[155,0],[155,10],[150,15],[0,15]],wood)
      lathe([[119,-29],[133,-31],[133,-37],[129,-39]],steel)
      torus(153,2,4,bronze)
      for(const r of [26,52,79,105,129,146])torus(r,.8,15,earth)
      for(let i=0;i<24;i++){
        const q=i*tau/24
        ball(132*Math.sin(q),-35,132*Math.cos(q),2.5,2.5,2.5,gold)
      }
    }else if(type==='crucible'){
      rx=.36
      const heat=material('#fc6c18','heat')
      heat.emissive.set('#cc4b04')
      lathe([[0,-89],[146,-89],[150,-85],[175,-54],[180,-13],[175,8],[172,12],[150,12],[143,3],[141,-55],[0,-59]],earth)
      lathe([[0,-40],[146,-40],[146,4],[0,4]],heat)
      for(const [r,y] of [[168,-66],[179,-18],[177,8]]){
        torus(r,8,y,steel)
        torus(r+3,1.2,y+6,bronze)
        for(let i=0;i<20;i++){
          const q=i*tau/20
          ball((r+8)*Math.sin(q),y,(r+8)*Math.cos(q),3,3,3,gold)
        }
      }
      torus(148,5,10,bronze)
    }else if(type==='copper'||type==='cauldron'){
      const shallow=type==='copper'
      const depth=shallow?48:55+a*101
      rx=shallow?1:.36
      lathe([[0,-depth],[70,-depth],[89,-depth+3],[136,-depth*.8],[170,-depth*.43],[187,-9],[191,-4],[191,0],[188,3],[179,2],[176,-2],[164,-depth*.33],[130,-depth*.66],[84,-depth*.82],[0,-depth*.82]],bronze)
      torus(187,4,0,gold)
      torus(179,1.3,-3,gold)
      torus(175,1.5,-9,bronze)
      if(shallow){
        const lining=material('#909ea1','bronze')
        lathe([[58,-depth*.75],[116,-depth*.51],[135,-depth*.45],[137,-depth*.4]],lining)
        lathe([[58,-41],[56,-38],[42,14],[37,48],[34,50],[29,49],[27,42],[26,-33]],bronze)
        torus(34,3,48,gold)
        lathe([[0,12],[31,12],[30,44]],steel)
        for(let i=0;i<54;i++){
          const q=i*tau/54
          ball(183*Math.sin(q),2.1,183*Math.cos(q),2.3,2,2.3,gold)
        }
      }else{
        for(const sign of [-1,1]){
          const m=add(new T.TorusGeometry(37,8,10,44),bronze,sign*183,-29,0)
          m.scale.set(1.2,.72,1);m.rotation.y=.26*sign
        }
        torus(84,6,-depth,bronze)
      }
    }else if(type==='bottle'||type==='jar'){
      const rise=type==='jar'?a:1
      const outer=type==='bottle'||b?black:earth
      rx=.21
      const y=116+rise*143
      const points=[[0,0],[78,0],[81,4],[82,12],[94,14],[116,32],[146,75],[166,123],[170,156],[165,185],[148,203],[110,224],[74,239],[65,252],[65,264],[73,269],[74,276],[70,279],[61,279],[58,274],[57,250],[63,236],[110,213],[140,196],[157,169],[149,116],[129,79],[92,33],[0,26]]
      const scale=y/279
      lathe(points.map(([r,h])=>[r,h*scale]),outer)
      torus(66,5,276*scale,outer)
      torus(83,3,9*scale,earth)
      for(const [r,h] of [[74,239],[82,236],[99,19]])torus(r,1.4,h*scale,outer)
      lathe([[0,72*scale],[132,72*scale]],material('#110d0d','raw'))
    }else if(type==='cup'||type==='testCup'){
      rx=type==='testCup'?1.29:.28
      const outer=b||type==='testCup'?black:earth
      const wide=86+a*96
      lathe([[0,-154],[49,-154],[54,-150],[54,-138],[wide*.55,-119],[wide*.73,-97],[wide*.88,-66],[wide*.95,-27],[wide,0],[wide-2,6],[wide-8,6],[wide-10,2],[wide*.88,-46],[wide*.73,-86],[wide*.48,-115],[0,-126]],outer)
      torus(52,4,-154,earth)
      torus(wide-5,3,4,b||type==='testCup'?bronze:earth)
    }else if(type==='teabox'||type==='case'||type==='cover'){
      rx=type==='teabox'?.96:.71
      const mat=a?lacquer:wood
      const w=type==='teabox'?420:385,d=type==='teabox'?333:220
      if(type!=='cover'){
        cube(0,-47,0,w-15,70,d-16,13,mat)
        cube(0,-77,0,w-12,5,d-10,2,a?gold:wood)
        cube(0,-28,0,w-9,4,d-12,1.5,a?gold:wood)
        cube(0,-48,d/2-6,37,28,7,3,gold)
        ball(0,-48,d/2,7,7,7,steel)
      }
      if(type!=='case'){
        cube(0,0,0,w,37,d,14,mat)
        for(let i=0;i<4;i++)cube(0,19+i*.8,0,w-15-i*7,1.7,d-15-i*7,.6,i%2===0&&a?gold:mat)
      }
    }else if(type==='tile'){
      rx=1.27
      const glaze=a?material(a):earth
      lathe([[0,-23],[102,-23],[106,-18],[107,0],[104,5],[99,9],[94,6],[93,2],[0,2]],glaze)
      torus(99,4,4,glaze)
      torus(88,2,3,glaze)
      for(let i=0;i<12;i++){
        const q=i*tau/12
        const m=ball(52*Math.sin(q),4,52*Math.cos(q),13,10,34,glaze)
        m.rotation.y=q
        const v=ball(55*Math.sin(q),13,55*Math.cos(q),1.8,2.2,17,glaze)
        v.rotation.y=q
        ball(20*Math.sin(q),16,20*Math.cos(q),3,4,3,glaze)
      }
      ball(0,3,0,27,18,27,glaze)
    }else if(type==='glass'){
      const r=64+34*a,h=80+99*a
      rx=.1
      const mat=a===1?material('#75bcca','glass'):material('#fa7915','heat')
      if(a<1)mat.emissive.set('#a83900')
      else{mat.transparent=true;mat.opacity=.61;mat.depthWrite=false;mat.emissive.set('#194445')}
      lathe([[0,-h],[r*.78,-h],[r*.93,-h+4],[r,-h+12],[r,-h*.52],[r*.95,-h*.35],[r*.82,-h*.19],[r*.52,-h*.1],[18,0],[9,0],[9,-2],[r*.76,-h*.2],[r*.86,-h*.54],[r*.87,-h*.89],[r*.7,-h*.94],[0,-h*.94]],mat)
      torus(r*.88,3,-h+5,mat)
      if(b)rz=pi/2
    }else if(type==='ridge'){
      const green=material('#0c7360'),yellow=material('#e4a31d'),blue=material('#11578d')
      cube(0,-97,0,271,38,86,8,green)
      cube(0,-76,0,253,11,79,5,yellow)
      cube(0,-123,0,293,16,105,6,blue)
      for(let k=0;k<8;k++)ball(-117+k*33,-96,39,12,12,9,yellow)
      const body=new T.CatmullRomCurve3([[-91,-15,0],[-61,-9,0],[0,-9,0],[50,25,0],[78,100,0],[53,146,0],[13,143,0],[-4,116,0],[8,96,0]].map(p=>new T.Vector3(...p)))
      add(new T.TubeGeometry(body,64,27,20,false),green)
      ball(-31,-23,0,81,59,44,green)
      for(let i=0;i<4;i++)for(let j=0;j<3;j++)ball(-44+i*19,-48+j*20,39-i*2,15,12,9,j%2?green:blue)
      ball(-94,-6,0,52,55,53,green)
      ball(-115,-30,4,47,21,56,yellow)
      ball(-102,7,51,21,21,9,yellow)
      ball(-106,9,59,10,10,5,black)
      ball(-110,13,63,4,4,3,earth)
      for(let j=0;j<6;j++)ball(82-j*9,74+j*15,18,12,11,8,yellow)
      rx=.11
    }else if(type==='mould'){
      rx=1.19
      cube(0,-27,0,303,47,236,12,steel)
      cube(0,-4,0,298,8,229,4,steel)
      for(const x of [-130,130])for(const z of [-93,93]){
        add(new T.CylinderGeometry(8,10,7,8),bronze,x,2,z)
      }
    }
    group.rotation.order='ZXY'
    group.rotation.x=rx;group.rotation.z=rz
    group.updateMatrixWorld()
    const box=new T.Box3().setFromObject(group,true),centre=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3())
    group.position.sub(centre)
    camera.left=-size.x*.505;camera.right=-camera.left
    camera.top=size.y*.505;camera.bottom=-camera.top;camera.updateProjectionMatrix()
    const image=document.createElement('canvas')
    image.width=w*2;image.height=h*2
    renderer.setSize(image.width,image.height,false)
    renderer.render(scene,camera)
    image.getContext('2d').drawImage(canvas,0,0)
    const materials=new Set([gold,bronze,earth,black,lacquer,wood,steel])
    group.traverse(m=>{if(m.isMesh){m.geometry.dispose();materials.add(m.material)}})
    for(const m of materials)m.dispose()
    scene.remove(group)
    return image
  }
  return (...args)=>context.isContextLost()?null:render(...args)
}

export function vessel(c,type,x,y,w,h,a=0,b=0){
  if(stage===undefined)stage=atelier()
  if(!stage)return false
  const t=typeof a==='string'?a:Math.round(a*10)/10
  const [width,height]=['jar','cup','glass','cauldron'].includes(type)?[390,362]:[Math.round(w),Math.round(h)]
  const key=[type,t,b,width,height].join('/')
  if(!cache.has(key)){
    const image=stage(type,width,height,t,b)
    if(!image)return false
    cache.set(key,image)
    if(cache.size>14)cache.delete(cache.keys().next().value)
  }
  c.drawImage(cache.get(key),x-w/2,y-h/2,w,h)
  c.canvas.dataset.vessel=type
  return true
}

export function alignmentImage(id){
  const type={iron:'mould',bayi:'cup',liuli:'ridge'}[id]
  if(!type)return
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=640
  const c=canvas.getContext('2d')
  c.scale(2,2)
  if(!vessel(c,type,160,160,310,id==='bayi'?217:273,1,1))return
  if(id==='iron'){
    c.fillStyle='#152021';c.strokeStyle='#b5bfb5';c.lineWidth=3
    const p=new Path2D('M48 210 Q54 90 229 57 L275 66 Q286 202 188 239 Q67 253 48 210Z')
    c.fill(p);c.stroke(p)
    c.lineWidth=2;c.strokeStyle='#586664'
    c.stroke(new Path2D('M63 210 Q63 107 238 77 M82 228Q244 226 255 122'))
    for(const x of [130,180]){
      c.beginPath();c.arc(x,169,9,0,tau);c.fillStyle='#9ba59c';c.fill()
    }
  }else if(id==='bayi'){
    for(let i=0;i<213;i++){
      const u=23+i*1.28,h=31+32*Math.cos(73*i)+19
      const y=96+52*Math.sqrt(Math.max(0,1-((160-u)/147)**2))
      c.beginPath();c.moveTo(u,y)
      c.quadraticCurveTo(u+(160-u)*.09,y+h*.65,u+(160-u)*.34,y+h)
      c.strokeStyle=i%5?'#bda15baf':'#f4e6a7bd';c.lineWidth=i%4?.75:1.3;c.stroke()
    }
  }
  return '<img alt="" src="'+canvas.toDataURL('image/png')+'">'
}
