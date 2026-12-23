import * as T from 'three'

const tau=Math.PI*2
const bell=x=>Math.exp(-x*x)
function flour(){
  const pixels=new Uint8Array(256*256*4)
  let seed=2086
  const next=()=>{seed=seed*16807%2147483647;return seed/2147483647}
  for(let i=0;i<pixels.length;i+=4){
    const v=233+next()*22-(next()<.018?56:0)
    pixels.set([v,v,v,255],i)
  }
  const t=new T.DataTexture(pixels,256,256)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.magFilter=T.LinearFilter
  t.minFilter=T.LinearMipmapLinearFilter
  t.generateMipmaps=t.needsUpdate=true
  return t
}

// Orthographic world coordinates mirror the gesture viewBox, including its letterboxing.
export function doughModel(svg,signal,level){
  const canvas=document.createElement('canvas')
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true})
  if(!gl)return
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,preserveDrawingBuffer:true})
  renderer.setSize(1080,900,false)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene(),camera=new T.OrthographicCamera(0,600,500,0,1,1500)
  camera.position.z=840
  const key=new T.DirectionalLight(0xffefd7,2.1)
  key.target.position.set(300,250,0)
  key.position.set(60,520,730)
  key.castShadow=true
  key.shadow.mapSize.set(1024,1024)
  Object.assign(key.shadow.camera,{left:-360,right:360,top:354,bottom:-354,near:20,far:1250})
  key.shadow.normalBias=.7
  key.shadow.bias=-.00025
  const fill=new T.DirectionalLight(0xffefd9,.66)
  fill.position.set(1,.3,.6)
  scene.add(key,key.target,fill,new T.HemisphereLight(0xfff7e8,0xa14f2e,1.34))
  const grain=flour()
  const dough=(color,roughness=.68,extra={})=>new T.MeshStandardMaterial({color,roughness,map:grain,bumpMap:grain,bumpScale:.42,...extra})
  const cream=dough(0xffebbb),rose=dough(0xe33936),yellow=dough(0xffb741),peach=dough(0xff8b69)
  const dark=dough(0x381f1b,.24),white=dough(0xfffdf0,.16),edge=dough(0xa95223)
  const sphere=new T.SphereGeometry(1,40,26)
  const put=(geometry,material,x,y,z)=>{
    const mesh=new T.Mesh(geometry,material)
    mesh.position.set(x,500-y,z)
    mesh.castShadow=mesh.receiveShadow=true
    scene.add(mesh)
    return mesh
  }
  const ball=(x,y,z,w,h,d,m)=>{
    const o=put(sphere,m,x,y,z)
    o.scale.set(w,h,d)
    return o
  }
  // One deformed, closed surface per piece. Negative offsets press in a groove.
  function sculpt(color,form){
    const geometry=new T.SphereGeometry(1,80,64),v=geometry.attributes.position
    const tint=[]
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),y=v.getY(i),z=v.getZ(i)
      const [u,w,d,a=1,b=1,c=1]=form(x,y,z)
      v.setXYZ(i,u,w,d)
      tint.push(a,b,c)
    }
    geometry.setAttribute('color',new T.Float32BufferAttribute(tint,3))
    geometry.computeVertexNormals()
    const mat=color.clone()
    mat.vertexColors=true
    return put(geometry,mat,0,0,0)
  }
  function blossom(){
    const plate=put(new T.CylinderGeometry(233,225,17,96),dough(0xca8c58),300,250,-40)
    plate.rotation.x=Math.PI/2
    for(const [r,d,m] of [[230,9,edge],[218,2,cream],[208,1.5,edge]]){
      put(new T.TorusGeometry(r,d,12,128),m,300,250,-28)
    }
    const petals=Array.from({length:9},(_,i)=>sculpt(i%2?rose:cream,(x,y,z)=>{
      const groove=bell(x/.165)*bell((y-.08)/.54)*Math.max(0,z)
      const pinch=1-.32*y*y+.17*y
      return [x*pinch,y,z-.59*groove,1-.25*groove,1-.44*groove,1-.51*groove]
    }))
    const center=ball(300,250,45,50,50,25,yellow)
    const buds=Array.from({length:8},(_,i)=>{
      const a=tau*i/8
      const bead=ball(300+29*Math.sin(a),250-29*Math.cos(a),67,6,12,6,cream)
      bead.rotation.z=-a
      return bead
    })
    buds.push(ball(300,250,70,13,13,7,yellow))
    const set=(m,a,length,i)=>{
      m.position.set(300+length*.5*Math.sin(a),250+length*.5*Math.cos(a),i%2?13:2)
      m.rotation.z=-a
      m.scale.set(i%2?40:43,length*.5,32)
    }
    return ({tips,placed,press,drag})=>{
      tips.forEach((p,i)=>{
        const m=petals[i]
        m.visible=placed.has(i)
        set(m,Math.atan2(p.x-300,250-p.y),Math.hypot(p.x-300,p.y-250),i)
      })
      const preview=petals[8]
      preview.visible=!!drag
      if(drag){
        preview.material.color.copy(drag.color?rose.color:cream.color)
        set(preview,drag.angle,drag.length,drag.color)
        preview.position.z+=22
      }
      center.material=press?rose:yellow
      buds.forEach(b=>b.visible=!!press)
    }
  }
  function rabbit(){
    const head=sculpt(cream,(x,y,z)=>{
      const cheek=1-.075*y
      const socket=bell((Math.abs(x)-.46)/.192)*bell(y/.17)*Math.max(0,z)
      return [x*cheek,y,z-.106*socket,1-.09*socket,1-.21*socket,1-.24*socket]
    })
    head.position.set(300,198,54)
    const beads=[0,1].map(()=>[ball(0,0,0,17,21,14,dark),ball(0,0,0,4.8,5.5,3,white)])
    const snout=[ball(300,344,141,18,12,10,rose)]
    for(const s of [-1,1]){
      snout.push(ball(300+s*89,339,116,22,11,7,peach))
      const points=[[300,350,144],[300+s*12,364,138],[300+s*23,364,135],[300+s*30,358,133]]
      const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,500-y,z)))
      snout.push(put(new T.TubeGeometry(path,16,2.6,7),dark,0,500,0))
    }
    const ears=[0,1].map(()=>[0,1].map(grooved=>sculpt(cream,(x,y,z)=>{
      const recess=grooved*bell(x/.44)*bell((y-.08)/.72)*Math.max(0,z)
      return [x*(.95+.13*y),y,z-.67*recess,1,1-.72*recess,1-.73*recess]
    })))
    return ({rounded,amount=0,earDone,grooves,pupils,bases,tips,eyes,seeds,drag})=>{
      head.scale.set(142+amount*5,91+amount*23,72+amount*25)
      snout.forEach(m=>m.visible=!!rounded)
      ears.forEach((pair,i)=>{
        const pulling=drag?.i===i&&drag.kind==='ear'
        const p=pulling?drag.p:tips[i],a=bases[i]
        const dx=p.x-a.x,dy=a.y-p.y
        pair.forEach((m,j)=>{
          m.visible=!!rounded&&(earDone.has(i)||pulling)&&Number(grooves.has(i))===j
          m.position.set(a.x+dx/2,500-a.y+dy/2,32)
          m.rotation.z=-Math.atan2(dx,dy)
          m.scale.set(Math.min(47,12+Math.hypot(dx,dy)*.24),Math.hypot(dx,dy)/2+16,31)
        })
        const [eye,shine]=beads[i],moving=drag?.i===i&&drag.kind==='eye'
        const pt=moving?drag.p:pupils.has(i)?eyes[i]:seeds[i]
        eye.visible=shine.visible=!!rounded&&grooves.size===2
        eye.position.set(pt.x,500-pt.y,pupils.has(i)?139:165)
        shine.position.copy(eye.position).add(new T.Vector3(-5,7,13))
      })
    }
  }
  const set=level===4?blossom():rabbit()
  const wrapper=document.createElement('div')
  wrapper.className='folk-board'
  canvas.className='folk-relief'
  canvas.style.visibility='visible'
  canvas.setAttribute('aria-hidden','true')
  svg.replaceWith(wrapper)
  wrapper.append(canvas,svg)
  svg.dataset.model='dough'
  signal.addEventListener('abort',()=>{
    const geometries=new Set(),materials=new Set([cream,rose,peach,white,edge,yellow,dark])
    scene.traverse(m=>{if(m.isMesh){geometries.add(m.geometry);materials.add(m.material)}})
    geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose())
    grain.dispose();key.shadow.dispose();renderer.dispose()
  },{once:true})
  return state=>{set(state);renderer.render(scene,camera)}
}
