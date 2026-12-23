import * as T from 'three'
import { PI, sin, cos, clamp, shape, lathe, tube, ball, group, material, grain, desk, bake, texture } from './craft.js'

const tau=2*PI

function lacquer(){
  const t=texture(1024,(ctx,w)=>{
    ctx.scale(w/1024,w/1024)
    ctx.fillStyle='#bc261b'
    ctx.fillRect(0,0,w,w)
    for(let i=0;i<32;i++){
      ctx.fillStyle=i%2?'#85100814':'#ff432017'
      ctx.fillRect(32*i,0,32,1024)
      ctx.fillStyle='#570c0927'
      ctx.fillRect(32*i,0,1.5,1024)
    }
    ctx.fillStyle='#8f1714'
    ctx.fillRect(0,213,1024,592)
    ctx.fillStyle='#eaa74c'
    for(const y of [206,224,788,806])ctx.fillRect(0,y,8*128,7)
    ctx.strokeStyle='#eaaf50'
    ctx.lineWidth=3
    for(let i=0;i<8;i++){
      ctx.save()
      ctx.translate(64+128*i,510)
      ctx.scale(1,4.1)
      for(let j=0;j<8;j++){
        ctx.rotate(PI/4)
        ctx.beginPath()
        ctx.moveTo(0,-9)
        ctx.bezierCurveTo(-13,-31,-17,-33,0,-57)
        ctx.bezierCurveTo(17,-33,13,-31,0,-9)
        ctx.fillStyle=j%2?'#a0291a':'#c63b20'
        ctx.fill()
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(0,-16)
        ctx.lineTo(0,-40)
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(0,-46,2,0,tau)
        ctx.fillStyle='#ffd483'
        ctx.fill()
      }
      ctx.beginPath()
      ctx.arc(0,0,12,0,tau)
      ctx.fillStyle='#0a594c'
      ctx.fill()
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(0,0,4,0,tau)
      ctx.fillStyle='#da9936'
      ctx.fill()
      ctx.restore()
    }
  })
  t.colorSpace=T.SRGBColorSpace
  return t
}

function drumSkin(){
  const t=texture(768,(c,w)=>{
    const r=w/2
    const g=c.createRadialGradient(r,r,20,r,r,r)
    g.addColorStop(0,'#ebc18d')
    g.addColorStop(.42,'#f5d9a9')
    g.addColorStop(.83,'#ebbe7c')
    g.addColorStop(.84,'#b2703d')
    g.addColorStop(1,'#9e562a')
    c.fillStyle=g
    c.fillRect(0,0,w,w)
    const d=c.getImageData(0,0,w,w)
    for(let i=0;i<d.data.length;i+=4){
      const x=(i/4)%w,y=Math.floor(i/(w*4))
      const n=Math.random()*20-10+2.4*cos(x*.09+sin(y*.042)*.8)*cos(y*.072)+1.74*cos(y*.11+x*.12)+(Math.random()<.014?-31:0)
      for(let j=i;j<=i+2;j++)d.data[j]+=n
    }
    c.putImageData(d,0,0)
    c.translate(r,r)
    for(const radius of [58,63,100,108,263,271,292,310,330,360]){
      c.beginPath()
      c.arc(0,0,radius,0,tau)
      c.strokeStyle='#7c22178f'
      c.lineWidth=radius===310?5:2
      c.stroke()
    }
    c.save()
    c.fillStyle='#84271a9c'
    for(let j=0;j<12;j++){
      c.rotate(tau/12)
      c.beginPath()
      c.moveTo(0,-99)
      c.bezierCurveTo(-18,-86,-18,-80,0,-67)
      c.bezierCurveTo(18,-80,18,-86,0,-99)
      c.fill()
      c.beginPath()
      c.arc(21,-78,4,0,tau);c.fill()
    }
    c.restore()
    c.save()
    for(let j=0;j<8;j++){
      c.rotate(tau/8)
      c.strokeStyle='#b655322f'
      c.lineWidth=3
      for(const side of [-1,1]){
        c.save()
        c.scale(side,1)
        c.beginPath()
        c.moveTo(0,-245)
        c.bezierCurveTo(65,-177,14,-167,0,-125)
        c.bezierCurveTo(5,-210,71,-158,83,-212)
        c.bezierCurveTo(99,-271,21,-242,42,-219)
        c.bezierCurveTo(52,-207,78,-232,59,-226)
        c.stroke()
        c.restore()
      }
    }
    c.restore()
    for(let i=0;i<56;i++){
      c.rotate(tau/56)
      c.fillStyle='#f3be78'
      c.beginPath()
      c.moveTo(-12,344)
      c.lineTo(0,351)
      c.lineTo(12,344)
      c.lineTo(0,337)
      c.fill()
    }
    c.fillStyle='#9c321cce'
    c.font='bold 63px serif'
    c.textAlign='center'
    c.textBaseline='middle'
    c.fillText('绛',0,2)
  })
  t.colorSpace=T.SRGBColorSpace
  return t
}

function relief(hardware,mat){
  const {gold,brass,jade,teal,red}=mat
  for(let i=0;i<8;i++){
    const g=group(hardware)
    g.rotation.y=i*tau/8+PI/8
    // A line of lacquer flowers follows the barrel's curvature.
    const med=group(g,0,1.227,1.99)
    for(let j=0;j<8;j++){
      const petal=group(med)
      petal.rotation.z=j*PI/4
      ball(petal,j%2?red:brass,0,.205,.008,.085,.137,.027,10)
      tube(petal,gold,[[0,.096,.025],[-.044,.172,.035],[-.056,.233,.037],[0,.315,.023],[.056,.233,.037],[.044,.172,.035],[0,.096,.025]],.011,10,5)
      ball(petal,jade,0,.214,.037,.018,.055,.018,8)
      ball(petal,gold,.127,.317,-.006,.03,.03,.023,8)
    }
    ball(med,teal,0,0,.032,.124,.124,.066)
    shape(med,new T.TorusGeometry(.109,.017,6,24),gold,0,0,.069)
    ball(med,gold,0,0,.099,.055,.055,.027,12)
    for(const s of [-1,1]){
      const side=group(med)
      side.scale.x=s
      tube(side,gold,[[.251,.029,-.005],[.387,.077,-.022],[.507,.22,-.062],[.651,.161,-.097],[.605,.045,-.078],[.514,.115,-.059],[.563,.137,-.054]],.015,23,5)
      tube(side,brass,[[.275,-.012,-.01],[.399,-.092,-.031],[.566,-.19,-.081],[.657,-.119,-.092],[.596,-.073,-.069]],.023,18,6)
    }
  }
}

export function instrument(root,api) {
  const w=desk(root,api,{game:'drum',label:'绛州花敲鼓',width:5.87,height:5.24,yaw:0,pitch:.68,center:1.38})
  const {scene}=w
  const map=grain(),red=material(0xca2517,.38),dark=material(0x411912,.59,{map})
  const gold=material(0xffc25e,.234,{metalness:.71}),brass=material(0xce7529,.32,{metalness:.55})
  const wood=material(0xf4b66a,.55,{map}),teal=material(0x16433d,.5),jade=material(0x3a8666,.47)
  const body=group(scene),ringMounts=group(scene),hardware=group(scene),strings=[],stand=group(scene)
  const pattern=lacquer()
  lathe(body,[[0,.34],[1.755,.34],[1.818,.5],[1.93,.71],[1.992,1.23],[1.97,1.52],[1.89,1.81],[1.8,2.01],[1.8,2.096]],material(0xeda68c,.34,{map:pattern,roughnessMap:pattern,bumpMap:pattern,bumpScale:.011}),0,0,0,100)
  relief(hardware,{gold,brass,jade,teal,red})
  const braid=material(0xc98f56,.86)
  // A closed annular cradle carries the flat lower head on six shaped feet.
  lathe(stand,[[1.45,.18],[1.74,.18],[1.79,.207],[1.79,.303],[1.757,.34],[1.45,.34],[1.45,.18]],dark,0,0,0,100)
  for(const y of [.21,.298])lathe(stand,[[1.79,y],[1.797,y+.004],[1.797,y+.019],[1.79,y+.022]],brass,0,0,0,100)
  for(let i=0;i<28;i++){
    const motif=group(stand)
    motif.rotation.y=i*tau/28
    const rail=(a,b,h)=>shape(motif,new T.BoxGeometry(b-a,.009,.013),gold,(a+b)/2,h,1.791)
    rail(-.125,.125,.241);rail(-.125,.078,.279);rail(-.045,.074,.259)
    for(const x of [-.122,.076])shape(motif,new T.BoxGeometry(.009,.04,.013),gold,x,x>0?.268:.26,1.791)
  }
  for(let j=0;j<6;j++){
    const block=group(stand)
    block.rotation.y=(j+.5)*tau/6
    lathe(block,[[0,0],[.158,0],[.155,.048],[.123,.078],[.116,.126],[.146,.16],[.146,.18],[0,.18]],dark,0,0,1.62,32)
    lathe(block,[[.155,.015],[.16,.019],[.159,.038],[.155,.042]],brass,0,0,1.62,32)
  }
  for(const h of [.38,1.865]){
    lathe(body,[[1.79,h],[1.89,h+.032],[1.9,h+.119],[1.82,h+.185]],red,0,0,0,96)
    lathe(body,[[1.88,h+.012],[1.909,h+.028],[1.911,h+.051],[1.896,h+.057]],gold,0,0,0,96)
    lathe(body,[[1.9,h+.109],[1.91,h+.115],[1.914,h+.148],[1.85,h+.166]],teal,0,0,0,96)
    for(let j=0;j<68;j++){
      const a=j*tau/68
      ball(body,gold,1.905*sin(a),h+.084,1.905*cos(a),.038,.038,.038,9)
    }
  }
  lathe(body,[[1.812,2.003],[1.878,2.059],[1.871,2.153],[1.835,2.17],[1.758,2.17],[1.73,2.122]],brass,0,0,0,96)
  for(let i=0;i<60;i++){
    const a=i*tau/60
    const peg=group(body)
    peg.rotation.y=a
    ball(peg,dark,0,2.165,1.806,.052,.017,.052,10)
    ball(peg,gold,0,2.181,1.806,.043,.034,.043,12)
    tube(peg,braid,[[.046,2.15,1.741],[.059,2.177,1.764],[.115,2.185,1.811],[.129,2.146,1.855]],.012,6,5)
  }
  for(const s of [-1,1]) {
    const mount=group(ringMounts)
    mount.rotation.y=s*.81
    const tab=group(hardware)
    tab.rotation.y=s*.81
    ball(tab,teal,0,1.3,1.971,.307,.304,.134)
    ball(tab,gold,0,1.3,2.045,.242,.24,.123)
    for(let n=0;n<10;n++){
      const a=n*tau/10
      ball(tab,brass,.194*sin(a),1.3+.193*cos(a),2.122,.051,.054,.036,9)
    }
    ball(tab,jade,0,1.305,2.152,.118,.12,.064)
    ball(tab,gold,0,1.202,2.17,.09,.09,.112)
    const hinge=group(mount,0,1.216,2.204)
    strings.push(hinge)
    shape(hinge,new T.TorusGeometry(.267,.049,10,44),gold,0,-.262,0)
    for(let j=-4;j<=4;j++)tube(hinge,j%3?red:brass,[[.014*j,-.481,0],[.012*j,-.599,.028],[j*.028,-.82-.046*cos(j*.62),.058+.029*cos(2*j)]],.013,10,6)
    ball(hinge,gold,0,-.61,.018,.075,.032,.067)
    bake(hinge)
  }
  bake(body);bake(hardware);bake(stand)
  const geometry=new T.RingGeometry(0,1.735,112,25)
  geometry.rotateX(-PI/2)
  const top=shape(scene,geometry,material(0xfffaf3,.66,{map:drumSkin(),bumpMap:grain('meal'),bumpScale:.024}),0,2.124,0)
  const mallets=[-1,1].map(s=>{
    const g=group(scene)
    lathe(g,[[.043,-1.86],[.072,-1.808],[.064,-1.66],[.045,-.304],[.068,-.18],[.055,-.122]],wood)
    lathe(g,[[.071,-1.824],[.073,-1.792],[.069,-1.478],[.062,-1.4]],red)
    lathe(g,[[.064,-.227],[.077,-.216],[.073,-.169],[.055,-.16]],gold)
    ball(g,wood,0,-.047,0,.076,.114,.076)
    lathe(g,[[.067,-.122],[.069,-.11],[.068,-.105],[.064,-.102]],dark)
    lathe(g,[[.062,-1.438],[.076,-1.425],[.075,-1.404],[.063,-1.388]],gold)
    const twist=Array.from({length:124},(_,j)=>[.071*cos(j*.47),-1.785+.0028*j,.071*sin(j*.47)])
    tube(g,brass,twist,.009,123,5)
    for(const d of [-1,1])tube(g,red,[[0,-1.802,0],[d*.055,-1.89,.07],[d*.059,-2.029,.043],[d*.113,-2.11,.015]],.022,12,5)
    bake(g)
    // Keep the rounded wooden tip centred on the strike transform.
    g.children.forEach(mesh=>mesh.geometry.translate(0,.047,0))
    return g
  })
  const vec=(x,y,z)=>new T.Vector3(x,y,z)
  const down=vec(0,-1,0)
  const rest=[-1,1].map(s=>vec(s*.61,2.59,.1))
  const handles=[-1,1].map(s=>vec(s*.72,.664,.236).normalize())
  const v=geometry.attributes.position
  const circle=shape(scene,new T.RingGeometry(.94,1,64),new T.MeshBasicMaterial({transparent:true,color:0xfff6ce,side:T.DoubleSide,depthWrite:false}))
  circle.castShadow=false
  const front=vec(0,0,1)
  let frame=0,alternate=0
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  function pose(index,center,dir){
    const m=mallets[index]
    m.position.copy(center)
    m.quaternion.setFromUnitVectors(down,dir)
  }
  function settle(){
    for(let i=0;i<2;i++)pose(i,rest[i],handles[i])
    strings.forEach(s=>s.rotation.x=0)
    circle.visible=false
    for(let i=0;i<v.count;i++)v.setY(i,0)
    v.needsUpdate=true
    geometry.computeVertexNormals()
    w.invalidate()
  }
  settle()
  w.strike=(id,point,lead=0)=>{
    cancelAnimationFrame(frame)
    settle()
    const s=point&&Math.abs(point.x)>.015?Math.sign(point.x):(++alternate%2?1:-1)
    const index=s>0?1:0,side=id===3||id===4,scrape=id===2
    const a=id===4?s*.81:point?Math.atan2(point.x,point.z):id===3?s*.12:1.31*s
    const normal=side?vec(sin(a),0,cos(a)):vec(0,1,0)
    const target=point?.clone()||vec(s*.28,2.124,0)
    if(id===4){
      target.copy(normal).multiplyScalar(2.253)
      target.y=1.216-.529
    }else if(id===3){
      // Strike the exposed wood, below the relief and out of the ring sweep.
      const h=clamp(point?.y??1.31,.69,1.797)
      const dir=point?a:s*.12
      const tab=Math.abs(Math.abs(dir)-.81)<.227
      const angle=tab?s*(Math.abs(dir)<.81?.54:1.08):dir
      normal.set(sin(angle),0,cos(angle))
      // Sample the decorated drum from outside. Ignore the hanging hardware.
      const start=normal.clone().multiplyScalar(3)
      start.y=h
      const ray=new T.Raycaster(start,normal.clone().negate())
      const contact=ray.intersectObjects([body,hardware],true)[0]
      target.copy(contact?.point||start.setLength(2))
      target.y=h
    }else{
      const radius=id===1?1.555:scrape?(point?clamp(Math.hypot(point.x,point.z),.19,.91):.47):Math.min(Math.hypot(target.x,target.z),1.36)
      target.set(radius*sin(a),2.124,radius*cos(a))
    }
    const sideAxis=normal.clone().multiplyScalar(.48).add(vec(0,.85,0)).normalize()
    const attack=side?sideAxis:vec(s*.58,.32,.76).normalize()
    const headRadius=Math.hypot(.076*Math.sqrt(1-attack.dot(normal)**2),.114*attack.dot(normal))+.004
    const contact=target.clone().addScaledVector(normal,headRadius)
    const lift=normal.clone().multiplyScalar(2.57)
    lift.y=2.69
    const start=performance.now()+lead
    function update(now){
      if(now<start){
        const u=clamp((start-now)/lead,0,1)
        const pre=contact.clone()
        if(side){
          pre.lerp(lift,clamp(u*2,0,1))
          if(u>.5)pre.lerp(rest[index],(u-.5)*2)
        }else{
          pre.lerp(rest[index],u)
          pre.y+=.29*sin(PI*u)
        }
        pose(index,pre,attack.clone().lerp(handles[index],u).normalize())
        w.invalidate()
        frame=requestAnimationFrame(update)
        return
      }
      const t=clamp((now-start)/(reduced?165:scrape?463:side?418:342),0,1)
      if(t>=1||api.signal.aborted){settle();return}
      const pos=contact.clone()
      const u=clamp((t-(scrape?.56:side?.48:.072))/(scrape?.44:side?.52:.928),0,1)
      const blend=u*u*(3-2*u)
      if(side){
        // Travel outwards before crossing the hoop at full clearance.
        const q=clamp(t/.48,0,1)
        pos.lerp(lift,q*q*(3-2*q)).addScaledVector(normal,.13*sin(PI*q))
        pos.lerp(rest[index],blend)
        pos.y+=.21*sin(PI*blend)
      }else{
        if(scrape){
          const slide=clamp(t/.56,0,1)
          pos.x+=s*.38*slide
          pos.z+=.13*slide
        }
        pos.lerp(rest[index],blend)
        pos.y+=.39*sin(PI*u)
      }
      const axis=attack.clone().lerp(handles[index],blend).normalize()
      pose(index,pos,axis)
      if(id===4)strings[index].rotation.x=-.26*Math.abs(sin(t*10))*(1-t)
      const radius=.08+(side?.24:.78)*t
      circle.quaternion.setFromUnitVectors(front,normal)
      circle.position.copy(target).addScaledVector(normal,side?.018:.012)
      circle.scale.setScalar(radius)
      circle.material.opacity=.92*(1-t)
      circle.visible=side||radius+Math.hypot(target.x,target.z)<1.724
      if(!side){
        for(let i=0;i<v.count;i++){
          const x=v.getX(i),z=v.getZ(i)
          const d=Math.hypot(target.x-x,target.z-z)
          v.setY(i,-.032*Math.exp(-d*1.65-t*4)*sin(t*33-d*5)*(1-(x*x+z*z)/3.01))
        }
        v.needsUpdate=true
        geometry.computeVertexNormals()
      }
      w.invalidate()
      frame=requestAnimationFrame(update)
    }
    update(performance.now())
  }
  w.silence=()=>{cancelAnimationFrame(frame);settle()}
  w.pick=ray=>{
    const hit=ray.intersectObjects([top,ringMounts,body,hardware],true)[0]
    if(!hit)return null
    const p=hit.point
    let ring=false
    for(let part=hit.object;part;part=part.parent)if(part===ringMounts){ring=true;break}
    const id=hit.object===top?(Math.hypot(p.x,p.z)<1.36?0:1):ring?4:p.y>1.84?1:3
    return {id,point:p}
  }
  const dispose=w.dispose
  w.dispose=()=>{cancelAnimationFrame(frame);dispose()}
  return w
}
