import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// World units project directly onto the 700×500 touch plane.
const V=(x,y,z=0)=>new T.Vector3(x,500-y,z)
const tau=Math.PI*2
function grain(){
  const paper=document.createElement('canvas')
  paper.width=512;paper.height=128
  const c=paper.getContext('2d')
  c.fillStyle='#eec9a1';c.fillRect(0,0,512,128)
  for(let k=0;k<205;k++){
    c.strokeStyle=k%3?'#77320d36':'#fff5d380'
    c.lineWidth=.4+(k%9)/7
    c.beginPath()
    for(let i=0;i<=64;i++){
      const y=.75*k-10+4*Math.sin(i*.12+k*.1)+2*Math.cos(i*.14+k*.4)
      c.lineTo(8*i,y+Math.exp(-((i-21)**2)/35)*9*Math.cos(.22*k))
    }
    c.stroke()
  }
  const tex=new T.CanvasTexture(paper)
  tex.colorSpace=T.SRGBColorSpace
  return tex
}

let engine
function createEngine(){
  const canvas=document.createElement('canvas')
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!context)return
  const r=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  r.setSize(1400,1000,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
  const camera=new T.OrthographicCamera(0,700,500,0,1,2600)
  camera.position.z=1320
  return {canvas,r,camera,context,grain:grain()}
}

export function timberStudio(c,build){
  engine??=createEngine()
  if(!engine)return ()=>false
  const {canvas,r,camera,context,grain}=engine
  const view=document.createElement('canvas')
  view.width=1400;view.height=1000
  const copy=view.getContext('2d')
  let previous
  return key=>{
    if(previous!==key){
      if(context.isContextLost())return false
      const scene=new T.Scene()
      const sun=new T.DirectionalLight(0xffead1,2.35)
      sun.position.set(-185,1050,520);sun.target.position.set(350,200,0)
      sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
      Object.assign(sun.shadow.camera,{left:-520,right:520,top:535,bottom:-535,near:20,far:2050})
      sun.shadow.normalBias=1;sun.shadow.bias=-.00018
      scene.add(sun,sun.target,new T.HemisphereLight(0xfffaf1,0xd5ccbc,1.66))
      build(parts(scene,grain))
      r.render(scene,camera)
      copy.clearRect(0,0,1400,1000);copy.drawImage(canvas,0,0)
      const mats=new Set()
      scene.traverse(m=>{if(m.isMesh){m.geometry.dispose();mats.add(m.material)}})
      mats.forEach(m=>m.dispose());sun.shadow.dispose()
      previous=key
      c.canvas.dataset.model='timber'
    }
    c.drawImage(view,0,0,700,500)
    return true
  }
}

function parts(scene,grain){
  const mat=(color,map=null,shininess=9)=>new T.MeshPhongMaterial({color,map,shininess,specular:0x43332a})
  const wood=mat(0xd58a52,grain),dark=mat(0x8b4726,grain),light=mat(0xffcb8f,grain)
  const jade=mat(0x166354),gold=mat(0xffb743,null,36),red=mat(0xc73823),hemp=mat(0xffda8b)
  function mesh(geometry,material,p){
    const m=new T.Mesh(geometry,material)
    m.position.copy(p);m.castShadow=true;m.receiveShadow=true;scene.add(m)
    return m
  }
  const orient=(obj,axis,v)=>{obj.quaternion.setFromUnitVectors(axis,v.clone().normalize());return obj}
  const bar=(a,b,w,h,m=wood,up)=>{
    const axis=b.clone().sub(a).normalize()
    const o=mesh(new RoundedBoxGeometry(a.distanceTo(b),h,w,2,Math.min(2,h*.2)),m,a.clone().lerp(b,.5))
    if(!up)return orient(o,new T.Vector3(1,0,0),axis)
    const z=axis.clone().cross(up).normalize()
    o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(axis,z.clone().cross(axis),z))
    return o
  }
  const post=(a,b,w,m=wood,r=w)=>{
    const g=new T.CylinderGeometry(r,w,a.distanceTo(b),32)
    for(let i=0;i<g.attributes.uv.count;i++){
      const uv=g.attributes.uv
      uv.setXY(i,uv.getY(i),uv.getX(i))
    }
    return orient(mesh(g,m,a.clone().lerp(b,.5)),new T.Vector3(0,1,0),b.clone().sub(a))
  }
  const band=(p,r,d,m,axis)=>orient(mesh(new T.TorusGeometry(r,d,8,36),m,p),new T.Vector3(0,0,1),axis)
  function twine(a,b,sag=0){
    const axis=b.clone().sub(a).normalize(),side=new T.Vector3(-axis.y,axis.x,0).normalize(),normal=axis.clone().cross(side)
    const count=Math.ceil(a.distanceTo(b)*.52)
    for(let k=0;k<2;k++){
      const points=[]
      for(let i=0;i<=count;i++){
        const t=i/count,angle=t*a.distanceTo(b)*.55+k*Math.PI
        const v=a.clone().lerp(b,t).addScaledVector(side,2*Math.sin(angle)).addScaledVector(normal,2*Math.cos(angle))
        v.y-=sag*4*t*(1-t);points.push(v)
      }
      mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),count,2.65,7,false),k?hemp:light,new T.Vector3())
    }
  }
  return {wood,dark,light,jade,gold,red,hemp,bar,post,band,twine,mesh,mat}
}

export function cartFrame({wood,dark,light,jade,gold,red,hemp,bar,post,band,twine,mesh},feet,anchors,fixed,tension,hard){
  const up=new T.Vector3(0,1,.63).normalize(),front=new T.Vector3(0,0,1)
  const deck=([x,y])=>V(x,y,(y-300)*1.58)
  for(const x of [112,588]){
    const hub=V(x,408,-82)
    band(hub,69,13,dark,front);band(hub,57,3,light,front)
    for(let j=0;j<12;j++){
      const angle=tau*j/12
      post(hub,V(x+68*Math.sin(angle),408+68*Math.cos(angle),-82),4,wood)
    }
  }
  for(let j=0;j<10;j++){
    const y=216+24*j,w=278+j*5
    bar(deck([350-w,y]),deck([350+w,y]),45,18,j%2?light:wood,up)
  }
  bar(deck([28,452]),deck([672,452]),18,27,dark,up)
  for(const x of [42,658])bar(deck([x,432]),deck([x<100?78:622,206]),17,16,dark,up)
  for(let i=0;i<4;i++){
    const a=deck(feet[i]),b=V(i<2?(i%2?477:223):(i%2?395:305),i<2?158:185,i<2?12:225)
    post(a,b,14,dark,12)
    for(const t of [.06,.09,.12,.91,.94])band(a.clone().lerp(b,t),14,2.4,hemp,b.clone().sub(a))
  }
  const shift=hard?(tension[1]-tension[0])*9:0,tilt=hard?(tension[2]-tension[3])*6:0
  const top=(x,y,z=230)=>V(x+shift,y*.94+tilt*(x-350)/120,z)
  bar(V(222,185,225),V(478,185,225),29,25,dark)
  bar(V(205,158,12),V(495,158,12),29,25,wood)
  bar(top(219,172),top(481,172),30,22,wood)
  bar(top(226,111),top(474,111),21,16,light)
  for(const x of [250,450]){
    post(top(x,176),top(x,67),13,dark)
    bar(top(x,197,225),top(x,168,12),20,19,wood)
    for(const y of [146,151,156])band(top(x,y),13,2.6,hemp,new T.Vector3(0,1,0))
  }
  for(let j=0;j<33;j++){
    const u=(j-16)/16,x=350+u*170,y=85-u**6*20
    const end=top(x,y,266)
    post(top(350+u*52,24,131),end,10,jade,7)
    post(end,top(x,y+3,273),6,gold)
    if(j)post(top(x-170/16,85-((j-17)/16)**6*20,266),end,4,dark)
  }
  bar(top(289,21,132),top(411,21,132),16,12,jade)
  for(const x of [207,493]){
    post(top(x,79),top(x,148),2,gold)
    const m=mesh(new T.SphereGeometry(1,18,14),red,top(x,109))
    m.scale.set(17,23,17)
    for(const s of [-1,1])post(top(x,109+s*21),top(x,109+s*25),8,gold)
  }
  if(hard){
    tension.forEach((v,i)=>{
      const x=266+56*i
      const a=V(x,193,247),b=top(x,108,250)
      twine(a,b,v<0?-v*18:0)
      for(const p of [a,b])band(p,7,3,hemp,front)
    })
  }else{
    anchors.forEach((p,i)=>{
      const anchor=deck(p).add(new T.Vector3(0,0,25))
      band(anchor,14,4,dark,up);band(anchor.addScaledVector(up,4),12,3,gold,up)
      if(fixed.has(i)){
        const foot=deck(feet[Math.floor(i/2)]).addScaledVector(up,20)
        twine(foot,anchor)
        band(anchor,7,3,hemp,front)
      }
    })
  }
}
