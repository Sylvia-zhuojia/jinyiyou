import * as T from 'three'

const tau=2*Math.PI
const make=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
function studio(width,height,scale=1.65){
  const canvas=document.createElement('canvas')
  const context=canvas.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true})
  if(!context)return null
  const renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:true,preserveDrawingBuffer:true})
  renderer.setSize(width*scale,height*scale,false)
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(0,width,height,0,.1,2200)
  camera.position.set(0,0,1200)
  const sky=new T.HemisphereLight(0xfff8ea,0xf4caca,1.37)
  const sun=new T.DirectionalLight(0xfff5e1,1.79)
  sun.position.set(-.74,.91,.89)
  const rim=new T.DirectionalLight(0xd3f9ff,.55)
  rim.position.set(.95,-.13,.55)
  scene.add(sky,sun,rim)
  const render=()=>renderer.render(scene,camera)
  const group=new T.Group();scene.add(group)
  const shape=(geo,material,parent=group)=>{
    const obj=new T.Mesh(geo,material)
    parent.add(obj)
    return obj
  }
  const ball=(x,y,z,w,h,d,mat,parent=group)=>{
    const mesh=shape(new T.SphereGeometry(1,48,32),mat,parent)
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d)
    return mesh
  }
  const dispose=()=>{
    const mats=new Set(),geos=new Set()
    scene.traverse(o=>{if(o.isMesh){geos.add(o.geometry);mats.add(o.material)}})
    for(const mat of mats){mat.map?.dispose();mat.dispose()}
    for(const geo of geos)geo.dispose()
    renderer.dispose()
  }
  return {scene,camera,canvas,sky,sun,rim,shape,ball,group,render,dispose}
}

export function lotusModel(){
  const kit=studio(132,132,2)
  if(!kit)return
  const {shape,ball,render,canvas,group}=kit
  group.position.set(66,58,0)
  const base=shape(new T.LatheGeometry([[0,-8],[21,-8],[33,-4],[37,2],[34,3],[31,1],[20,-1],[0,-1]].map(([x,y])=>new T.Vector2(x,y)),64),
    new T.MeshStandardMaterial({color:0xad3828,roughness:.4,side:T.DoubleSide}))
  const band=shape(new T.TorusGeometry(34,.9,7,80),new T.MeshStandardMaterial({color:0xfabd67,metalness:.45,roughness:.35}))
  band.rotation.x=Math.PI/2;band.position.y=1.3
  const petals=[]
  for(let tier=0;tier<2;tier++){
    const mat=new T.MeshPhongMaterial({color:tier?0xffb167:0xe65550,side:T.DoubleSide,specular:0x9e5537,shininess:24})
    petals.push(mat)
    const profile=new T.PlaneGeometry(1,1,14,20)
    const p=profile.attributes.position
    for(let i=0;i<p.count;i++){
      const u=profile.attributes.uv.getX(i)*2-1,t=profile.attributes.uv.getY(i)
      const radius=Math.sin(t*Math.PI)**.78
      p.setXYZ(i,u*(tier?8:13)*radius,t*(tier?25:17)-2+radius*3.7*u*u,9+t*(tier?16:36)-radius*u*u*3+Math.sin(t*Math.PI)*2)
    }
    profile.computeVertexNormals()
    const n=tier?8:10
    for(let i=0;i<n;i++){
      const petal=shape(profile,mat)
      petal.rotation.y=tau*i/n+tier*.21
    }
  }
  const wax=shape(new T.CylinderGeometry(7,8,24,42),new T.MeshPhongMaterial({color:0xfff3c6}))
  wax.position.y=11
  const wick=shape(new T.CylinderGeometry(1,1,7,9),new T.MeshStandardMaterial({color:0x452222}))
  wick.position.y=25
  const light=new T.PointLight(0xffc258,0,105,1.5)
  light.position.set(0,26,0);group.add(light)
  const fire=ball(0,35,0,6,14,6,new T.MeshBasicMaterial({color:0xffd054}))
  const core=ball(0,33,4,3,9,3,new T.MeshBasicMaterial({color:0xfffdec}))
  const p=fire.geometry.attributes.position
  for(let i=0;i<p.count;i++){
    const s=1-.58*p.getY(i)
    p.setXYZ(i,p.getX(i)*s,p.getY(i),p.getZ(i)*s)
  }
  // Cache the two flame states for each animation tick, including group scenes.
  let last=-1,glowing=false
  return {paint(c,t,lit){
    const tick=Math.floor(t*19)
    if(tick!==last||glowing!==lit){
      last=tick;glowing=lit
      group.rotation.set(.43+.032*Math.sin(t*2),.18*Math.sin(t*1.1),0)
      fire.visible=core.visible=lit
      light.intensity=lit?380+38*Math.sin(t*7):0
      fire.rotation.z=.13*Math.sin(t*6)
      petals.forEach((mat,i)=>mat.emissive.setHex(lit?(i?0x93512c:0x702015):0))
      render()
    }
    c.drawImage(canvas,-66,-74,132,132)
  },dispose:kit.dispose}
}

// Printed fabric artwork is projected onto shaped shells. All coordinates are
// in the original cutting pattern, so the sewing targets keep their positions.
function upholstery(kit,w,h){
  const {shape}=kit
  const paper=document.createElement('canvas')
  paper.width=w*2;paper.height=h*2
  const c=paper.getContext('2d')
  c.scale(2,2);c.lineCap=c.lineJoin='round'
  const map=new T.CanvasTexture(paper)
  map.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshStandardMaterial({map,roughness:.79,alphaTest:.1,side:T.DoubleSide})
  const grain=document.createElement('canvas')
  grain.width=grain.height=48
  const tc=grain.getContext('2d')
  for(let y=0;y<48;y++)for(let x=0;x<48;x++){
    const value=128+43*Math.cos(y*Math.PI/2)+37*Math.cos(x*Math.PI/2)+8*Math.sin((x+y)*Math.PI/6)
    tc.fillStyle='rgb('+value+','+value+','+value+')'
    tc.fillRect(x,y,1,1)
  }
  const bump=new T.CanvasTexture(grain)
  bump.wrapS=bump.wrapT=T.RepeatWrapping
  bump.repeat.set(w/20,h/20)
  mat.bumpMap=bump;mat.bumpScale=.49
  function form(geo){
    const {position:p,uv}=geo.attributes
    for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w,p.getY(i)/h)
    geo.computeVertexNormals()
    const mesh=shape(geo,mat)
    return mesh
  }
  function pillow(x,y,rx,ry,z,depth,exponent=.9){
    const geo=new T.SphereGeometry(1,56,36)
    const p=geo.attributes.position
    const curve=v=>Math.sign(v)*Math.abs(v)**exponent
    for(let i=0;i<p.count;i++)p.setXYZ(i,x+curve(p.getX(i))*rx,h-y+curve(p.getY(i))*ry,z+p.getZ(i)*depth)
    return form(geo)
  }
  function panel(x,y,width,height,depth,curve,z=0){
    const g=new T.BoxGeometry(width,height,depth,42,36,1)
    const p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const a=p.getX(i),b=p.getY(i)
      p.setXYZ(i,a+x,h-y+b,z+p.getZ(i)+curve(2*a/width,2*b/height))
    }
    return form(g)
  }
  const relief=(points,r=5)=>{
    const line=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,h-y,z)))
    return form(new T.TubeGeometry(line,Math.max(8,5*points.length),r,9))
  }
  const show=()=>{map.needsUpdate=true;kit.render()}
  const dispose=()=>{bump.dispose();kit.dispose()}
  return {c,mat,show,pillow,panel,form,relief,dispose}
}

export function stuffedTiger(level,draw){
  const kit=studio(680,680,1.65)
  if(!kit)return
  const {c,pillow,panel,show,dispose}=upholstery(kit,680,680)
  const pen=draw(c)
  // A low backing receives the coloured fabric at narrow contour transitions.
  panel(340,303,640,550,6,()=>0,-100)
  const body=pillow(340,412,194,142,-64,76,.78)
  pillow(337,431,101,95,0,32)
  pillow(342,447,55,55,29,15)
  for(const sign of [-1,1]){
    pillow(340+205*sign,434,53,93,-45,57,.7)
    pillow(340+208*sign,507,65,36,3,25)
    pillow(340+264*sign,414,41,62,-42,43)
  }
  pillow(601,393,34,79,-48,42)
  const firstHeadPart=kit.group.children.length
  const face=pillow(340,233,223,158,25,99,.87)
  const patches=[]
  for(const sign of [-1,1]){
    pillow(340+159*sign,114,65,78,44,51)
    patches.push(pillow(340+161*sign,105,42,38,93,18))
    patches.push(pillow(340+106*sign,224,49,48,111,20))
    pillow(340+49*sign,309,63,50,103,34)
  }
  pillow(340,281,33,20,128,22)
  const headParts=kit.group.children.slice(firstHeadPart)
  let key=''
  return {draw(ctx,placed,angle,lower,count){
    const state=[level,...placed,angle.toFixed(2),lower,count].join(':')
    if(key!==state){
      key=state
      c.clearRect(0,0,680,680)
      pen.body()
      c.save();c.translate(0,lower);pen.face(level,placed);c.restore()
      face.scale.z=level===1?.65+.32*count/21:1
      body.scale.z=1+Math.abs(angle)*.7
      patches.forEach((m,j)=>{m.visible=level>2||level===2&&placed.has([2,0,3,1][j])})
      // Lowering the head is a separate movement, leave the body in place.
      if(level===5)for(const m of headParts){
        m.position.y=-lower
        const {position,uv}=m.geometry.attributes
        for(let i=0;i<uv.count;i++)uv.setY(i,(position.getY(i)-lower)/680)
        uv.needsUpdate=true
      }
      kit.sun.position.set(-.6+angle,1+lower*.005,1)
      show()
    }
    ctx.drawImage(kit.canvas,0,0,680,680)
  },dispose}
}

function reliefShapes(kit,loom,id,level){
  const {pillow,panel,relief,form}=loom
  const objects=[]
  panel(300,250,600,500,2,()=>0,-88)
  if(id==='tiger'){
    const shoe=(x,y,s,top,sy)=>{
      const part=(cx,cy,w,h,z,d,exponent)=>pillow(x+s*cx,y+s*(top+cy*sy),w*s,h*s*sy,z*s,d*s,exponent)
      if(level===5){
        pillow(x+300*s,y+303*s,223*s,271*s,-27,46,.7)
        pillow(x+300*s,y+91*s,161*s,73*s,-8,30)
        relief(make(16,i=>[x+s*(93+414*i/15),y+s*(438+108*Math.sin(i*Math.PI/15)),12]),11)
      }
      part(300,270,228,208,1,86,.78)
      for(const sign of [-1,1]){
        part(300+150*sign,99,60,63,40,32)
        part(300+104*sign,297,56,53,86,20)
        part(300+53*sign,379,69,45,71,31)
      }
      part(300,362,39,24,88,22)
    }
    if(level===4)shoe(0,0,1,0,1)
    else{shoe(0,52,.48,90,.79);shoe(313,52,.48,90,.79)}
  }else if(id==='embroidery'){
    const y=level===4?180:250,r=level===4?168:226
    const ring=new T.TorusGeometry(r,8,12,128)
    ring.translate(300,500-y,12);form(ring)
    pillow(300,y,r-7,r-7,-2,8)
    const n=level===4?12:6
    for(let i=0;i<n;i++){
      const angle=(i*60+(level===4&&i<6?30:0))*Math.PI/180
      const radius=level===4?(i<6?103:82):87
      const width=level===4?39:55
      const g=new T.SphereGeometry(1,36,24)
      g.scale(width,level===4?56:81,12)
      g.rotateZ(-angle)
      g.translate(300+Math.sin(angle)*radius,500-y+Math.cos(angle)*radius,i<6?10:19)
      objects.push(form(g))
    }
    objects.push(pillow(300,y,level===4?45:60,level===4?45:60,24,16))
  }else if(id==='lantern'){
    if(level===4){
      pillow(300,250,222,222,-3,119)
      for(let i=0;i<16;i++){
        const a=tau*i/16
        relief(make(15,j=>{
          const r=194*j/14
          return [300+r*Math.sin(a),250+r*Math.cos(a),119*Math.sqrt(1-(r/222)**2)-2.7]
        }),2.4)
      }
      pillow(300,250,36,36,118,10)
    }else{
      const profile=make(45,i=>{
        const u=i/44
        return new T.Vector2(102+348*u*(1-u),120+290*u)
      })
      const fabric=new T.LatheGeometry(profile,96)
      fabric.translate(300,0,-8)
      form(fabric)
      for(const y of [84,386])relief([[194,y,70],[300,y,83],[406,y,70]],16)
      pillow(300,433,13,19,25,17)
      for(let i=0;i<4;i++){
        const top=[198,266,334,402][i],mid=[111,233,367,489][i]
        const rib=relief(make(32,j=>{
          const t=j/31,x=top+4*t*(1-t)*(mid-top),r=102+348*t*(1-t)
          return [x,90+290*t,Math.sqrt(Math.max(0,r*r-(x-300)**2))-6]
        }),5)
        objects.push(rib)
      }
    }
  }else if(id==='luchou'){
    if(level===4){
      relief([[33,60,0],[300,60,0],[567,60,0]],22)
      for(let i=0;i<7;i++){
        const x=66+78*i
        pillow(x,419,27,34,15,17,.66)
        pillow(x,67,25,25,14,13)
        relief([[x-25,390,32],[x,390,32],[x+25,390,32]],6)
        relief([[x-25,450,32],[x,450,32],[x+25,450,32]],6)
      }
    }else{
      for(const y of [101,456])relief([[85,y,20],[300,y,20],[515,y,20]],16)
      for(let i=0;i<5;i++){
        const x=124+88*i
        relief([[x,98,0],[x,171,15],[x,235,5],[x,450,0]],9)
        pillow(x,171,31,31,15,14)
        relief([[105,317+i*28,7],[300,317+i*28,9],[495,317+i*28,7]],14)
      }
      for(const x of [64,536])pillow(x,261,53,25,13,18)
    }
  }
  return objects
}

// Project the original vector thread pattern onto the physical pieces.
// Keep the SVG guide and live drag overlay in front for exact hit testing.
export function textileStage(svg,body,id,level,signal){
  if(!['tiger','embroidery','lantern','luchou'].includes(id))return
  const kit=studio(600,500,1.8)
  if(!kit)return
  const cloth=upholstery(kit,600,500),objects=reliefShapes(kit,cloth,id,level)
  const plate=kit.canvas
  plate.className='folk-relief'
  plate.setAttribute('aria-hidden','true')
  const wrapper=document.createElement('div')
  wrapper.className='folk-board'
  svg.replaceWith(wrapper)
  wrapper.append(plate,svg)
  const defs=svg.querySelector('defs').outerHTML
  let revision=0,loaded=false
  function refresh(state){
    const expected=++revision
    if(id==='tiger'||id==='embroidery'){
      body.style.opacity=1
      plate.style.visibility='hidden'
    }
    const img=new Image()
    const source='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1000" viewBox="0 0 600 500" stroke-linecap="round" stroke-linejoin="round">'+defs+body.innerHTML+'</svg>'
    const url=URL.createObjectURL(new Blob([source],{type:'image/svg+xml'}))
    img.onload=()=>{
      URL.revokeObjectURL(url)
      if(signal.aborted||revision!==expected)return
      const {c}=cloth
      c.clearRect(0,0,600,500)
      c.drawImage(img,0,0,600,500)
      if(id==='embroidery'&&level===4)objects.forEach((mesh,i)=>{mesh.visible=state?.pieces?.has(i)??false})
      if(id==='lantern'&&level===5){
        objects.forEach((mesh,i)=>{mesh.visible=state?.frame?.has(i)??false})
        kit.sky.intensity=state?.on?2.45:1.37
      }
      cloth.show();loaded=true
      body.style.opacity=0
      plate.style.visibility='visible'
      svg.dataset.model=id
      svg.dataset.paint=String(expected)
    }
    img.onerror=()=>{URL.revokeObjectURL(url);body.style.opacity=1;plate.style.visibility='hidden'}
    img.src=url
  }
  function tilt(e){
    if(!loaded||signal.aborted)return
    const b=svg.getBoundingClientRect()
    kit.sun.position.x=-.72+((e.clientX-b.left)/b.width-.5)*.9
    kit.sun.position.y=.98-((e.clientY-b.top)/b.height-.5)*.65
    kit.render()
  }
  svg.addEventListener('pointerdown',tilt,{signal})
  signal.addEventListener('abort',()=>cloth.dispose(),{once:true})
  return refresh
}

export function earlyTextiles(canvas,id,level,signal){
  if(!['tiger','luchou','embroidery','lantern'].includes(id))return
  const w=level===2?500:480,h=level===3?360:420
  const kit=studio(w,h,1.7)
  if(!kit)return
  const cloth=upholstery(kit,w,h)
  const {pillow,panel,relief,form}=cloth
  const wooden=(x,y,r,thickness,z)=>{
    const torus=new T.TorusGeometry(r,thickness,12,120)
    torus.translate(x,h-y,z);return form(torus)
  }
  const moving=[]
  const backing=panel(w/2,h/2,w,h,1,()=>0,-95)
  backing.material=cloth.mat.clone()
  backing.material.transparent=true
  backing.material.side=T.FrontSide
  backing.material.alphaTest=.015
  cloth.mat.alphaTest=.78
  if(id==='tiger'){
    if(level===1){
      for(const x of [115,365]){
        pillow(x,174,84,148,-23,46,.75)
        pillow(x,127,67,88,5,21)
        pillow(x,234,103,119,17,60)
        for(const side of [-1,1]){
          pillow(x+34*side,209,37,35,74,15)
          pillow(x+26*side,262,33,28,77,14)
          pillow(x+61*side,121,32,26,33,17)
        }
        pillow(x,242,15,12,83,18)
      }
    }else if(level===2){
      wooden(250,202,175,10,8)
      pillow(250,202,167,166,0,12)
      for(const s of [-1,1])pillow(250+65*s,148,33,34,14,13)
    }else{
      pillow(240,170,156,136,5,75)
      for(const s of [-1,1]){
        pillow(240+56*s,134,47,51,72,21)
        pillow(240+66*s,213,87,51,63,20)
        pillow(240+108*s,70,48,48,24,20)
      }
    }
  }else if(id==='luchou'){
    if(level===1){
      wooden(282,177,125,13,30)
      pillow(282,177,40,40,45,17)
      pillow(85,321,73,35,6,23)
      for(let j=0;j<5;j++)pillow(29+j*27,295,17,12,31,10)
      for(let j=0;j<10;j++){
        const angle=j*tau/10
        const mesh=relief([[282,177,24],[282+121*Math.sin(angle),177-121*Math.cos(angle),26]],7)
        moving.push({mesh,initial:mesh.geometry.attributes.position.array.slice()})
      }
      for(const d of [-1,1])relief([[282,170,-13],[282+95*d,349,-10]],10)
      relief([[164,350,1],[401,350,1]],10)
    }else{
      for(const x of [50,450])relief([[x,27,1],[x,351,1]],14)
      for(const y of [60,322])relief([[21,y,18],[479,y,18]],18)
      for(const x of [100,175,250,325,400]){
        pillow(x,61,14,14,35,10)
        pillow(x,327,26,29,43,18,.57)
        for(const y of [300,358])relief([[x-33,y,49],[x+33,y,49]],5)
      }
    }
  }else if(id==='embroidery'){
    if(level===1){
      panel(240,146,360,249,8,(u,v)=>4*(1-u*u)*(1-v*v))
      for(const x of [69,411])relief([[x,31,8],[x,262,8]],3)
      for(const y of [31,262])relief([[69,y,8],[410,y,8]],3)
      for(const [x,y] of [[83,353],[240,353],[392,353],[310,191],[240,112],[170,191]])pillow(x,y,58,48,10,11)
    }else{
      wooden(240,175,156,9,15)
      pillow(240,175,148,148,1,9)
      pillow(240,175,104,107,11,22)
    }
  }else if(id==='lantern'){
    if(level===1){
      panel(240,200,290,209,16,(u,v)=>58*(1-u*u)*(1-v*v*.12))
      for(let i=0;i<5;i++){
        const x=96+i*72,z=58*(1-(i/2-1)**2)+8
        relief([[x,95,z],[x,304,z]],5)
        relief([[x,95,z],[192+i*24,34,18]],2)
      }
      for(const y of [93,306])relief(make(11,j=>[85+31*j,y,65-51*(j/5-1)**2]),7)
      for(const y of [34,346])relief([[184,y,25],[296,y,25]],6)
      for(const d of [-1,1])pillow(240+d*116,333,9,12,18,8)
    }else{
      pillow(240,146,166,115,5,103)
      for(const y of [33,44,249,261])relief([[176,y,43],[304,y,43]],4)
    }
  }
  canvas.dataset.model=id+'-'+level
  cloth.c.canvas.dataset.textile=id
  signal.addEventListener('abort',cloth.dispose,{once:true})
  let state=null,when=-100
  function blit(c,t,angle=0){
    if(signal.aborted)return
    if(t-when>1/32||state!==angle){
      when=t;state=angle
      const s=Math.sin(angle),co=Math.cos(angle)
      for(const {mesh,initial} of moving){
        const {position:p,uv}=mesh.geometry.attributes
        for(let j=0;j<p.count;j++){
          const x=initial[j*3]-282,y=initial[j*3+1]-(h-177)
          const a=282+co*x+s*y,b=h-177+co*y-s*x
          p.setXY(j,a,b);uv.setXY(j,a/w,b/h)
        }
        p.needsUpdate=true;uv.needsUpdate=true;mesh.geometry.computeVertexNormals()
      }
      cloth.show()
    }
    c.drawImage(kit.canvas,0,0,w,h)
  }
  return {c:cloth.c,blit,clear:()=>cloth.c.clearRect(0,0,w,h)}
}

export function wovenRows(board,signal){
  const kit=studio(600,200,1.3)
  if(!kit)return
  const {shape,canvas}=kit
  const fibers=[]
  const thread=(path,r,color)=>{
    const line=new T.CatmullRomCurve3(path.map(v=>new T.Vector3(...v)))
    return shape(new T.TubeGeometry(line,36,r,10),new T.MeshStandardMaterial({color,roughness:.43}))
  }
  for(let col=0;col<6;col++)for(let k=-2;k<=2;k++){
    const x=50+col*100+k*13
    thread([[x,0,0],[x,50,0],[x,150,0],[x,200,0]],7,k%2?0x3b987e:0x236255)
  }
  for(let j=0;j<12;j++){
    const row=Math.floor(j/6),x=j%6*100,z=(j+row)%2? -24:24
    fibers.push(make(5,i=>{
      const y=150-row*100+(i-2)*13
      const mesh=thread([[x,y,0],[x+17,y,z*.93],[x+50,y,z],[x+83,y,z*.93],[x+100,y,0]],6.9,i%2?0xe36435:0xc74725)
      mesh.visible=false
      return mesh
    }))
  }
  board.style.position='relative'
  canvas.setAttribute('aria-hidden','true')
  canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  board.append(canvas)
  board.dataset.model='weave'
  signal.addEventListener('abort',kit.dispose,{once:true})
  kit.render()
  return n=>{fibers[n]?.forEach(m=>{m.visible=true});kit.render()}
}

export function reliefPieces(signal,lamp=false){
  const kit=studio(320,320,1.45)
  if(!kit)return
  const {pillow,panel,c,show,dispose}=upholstery(kit,320,320)
  if(lamp){
    pillow(160,150,143,126,0,95)
    pillow(160,278,21,35,0,12)
  }else pillow(160,160,141,142,0,39)
  panel(160,160,320,320,2,()=>0,-105)
  signal.addEventListener('abort',dispose,{once:true})
  const cache=new Map()
  return async el=>{
    if(!el||signal.aborted)return
    const key=el.outerHTML
    let result=cache.get(key)
    if(!result){
      const image=new Image()
      const isVector=el.tagName.toLowerCase()==='svg'
      image.src=isVector?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(el.outerHTML.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="448" height="448" ')):el.src
      try{await image.decode()}catch{return}
      if(signal.aborted)return
      c.clearRect(0,0,320,320)
      const scale=320/Math.max(image.naturalWidth,image.naturalHeight)
      const w=image.naturalWidth*scale,h=image.naturalHeight*scale
      c.drawImage(image,(320-w)*.5,(320-h)*.5,w,h)
      show()
      result=kit.canvas.toDataURL()
      cache.set(key,result)
    }
    if(!el.isConnected||signal.aborted)return
    if(lamp){
      el.src=result
      el.dataset.model='lantern'
    }else{
      const img=document.createElementNS('http://www.w3.org/2000/svg','image')
      img.setAttribute('width','100');img.setAttribute('height','100')
      img.setAttribute('href',result);el.replaceChildren(img);el.dataset.model='patch'
    }
  }
}
