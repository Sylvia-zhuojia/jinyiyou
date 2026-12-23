import * as T from 'three'
import {alloy,bronze,silver,red,jade,ink,wood,group,mesh,oval,cylinder,ring,tube,box,lathe,batch,project,renderAt} from './stage-render.js'

const pi=Math.PI,sides=[-1,1],bamboo='#d08b40',ebony='#421c12',hide='#f0c88a',silk='#f29f34'
const stage={width:480,height:360}
function suona(g){
  // The bore opens toward the bell. Seven front holes and one thumb hole.
  const shaft=group(g)
  cylinder(shaft,0,19,0,10,205,wood,19)
  for(let i=0;i<=8;i++){
    const y=112-i*23,r=10.6+i
    ring(shaft,0,y,0,r,2.9,ebony,true)
    ring(shaft,0,y+3,0,r,1.1,alloy,true)
    cylinder(shaft,0,y-4,0,r+1.2,5,wood,r+.9)
    if(i<7){
      oval(shaft,0,y-12,r,4.9,5,2.1,ink)
      ring(shaft,0,y-12,r,5,.8,bronze)
    }
  }
  oval(shaft,0,90,-11,4.4,5,2,ink)
  cylinder(shaft,0,140,0,3,42,alloy,4)
  cylinder(shaft,0,150,0,18,3,alloy,19)
  ring(shaft,0,150,0,18,1.5,bronze,true)
  cylinder(shaft,0,168,0,7,14,bamboo,3).scale.z*=.5
  for(const y of [120,124,158])ring(shaft,0,y,0,y<140?10:3,2,alloy,true)
  const bell=lathe(shaft,[[14,-73],[15,-96],[21,-115],[29,-130],[45,-148],[62,-155],[61,-159],[42,-151],[25,-131],[17,-117],[11,-95],[10,-73],[14,-73]],alloy)
  bell.material=bell.material.clone()
  bell.material.side=T.DoubleSide
  ring(shaft,0,-157,0,62,3,alloy,true)
  ring(shaft,0,-83,0,17,3,bronze,true)
  cylinder(shaft,0,-98,0,13,4,ebony)
  batch(shaft)
  return {width:382,height:320,update({time=0,held=false}){
    shaft.rotation.set(-.42,Math.sin(time*2.3)*.16,-.94+(held?.016*Math.sin(time*21):.02*Math.sin(time*1.9)),'ZXY')
  }}
}

function sheng(g){
  const base=group(g)
  lathe(base,[[0,-131],[100,-131],[123,-123],[140,-98],[141,-63],[138,-55],[0,-55]],jade)
  for(const [y,r] of [[-130,105],[-121,124],[-110,135],[-64,141],[-56,139]])ring(base,0,y,0,r,3,alloy,true)
  tube(base,[[-121,-77,0],[-169,-76,0],[-190,-53,0],[-197,-27,0]],12,bamboo)
  tube(base,[[-193,-42,0],[-197,-28,0],[-198,-17,0]],12.7,alloy)
  oval(base,-198,-17,0,10,5,11,ebony)
  // Foreground pipes are enlarged for the three playable positions.
  for(let i=0;i<14;i++){
    const y=[68,93,119,62,135,112,157,115,74,141,112,65,94,78][i]
    const x=(i-6.5)*18,z=-60+Math.abs(x)*.6
    cylinder(base,x,(y-60)/2,z,9,y+60,i%3?bamboo:wood)
    ring(base,x,y-1,z,8.5,1.2,alloy,true)
    cylinder(base,x,y+.1,z,7,1,ink)
    for(const dy of [7,12])ring(base,x,y-dy,z,9,.8,ebony,true)
  }
  for(const y of [31,37,-34])tube(base,[[-127,y,15],[0,y,52],[127,y,15]],3,bronze)
  const plugs=[]
  for(let i=0;i<3;i++){
    const y=[103,143,82][i],x=(i-1)*90,z=92
    cylinder(base,x,(y-60)/2,z,21,y+60,'#dd9940')
    cylinder(base,x,y+.4,z,19,1,ink)
    for(const dy of [0,15,20])ring(base,x,y-dy,z,21,2,alloy,true)
    for(const dy of [10,26])ring(base,x,y-dy,z,21,.86,ebony,true)
    ring(base,x,13,z+21,13,2,bronze)
    oval(base,x,13,z+21,12.5,13,2,ink)
    plugs.push(oval(g,x,13,z+23,12,12,3,jade))
  }
  batch(base)
  return {width:448,height:330,update({sound=[]}){
    g.rotation.x=.066
    plugs.forEach((p,i)=>{p.visible=Boolean(sound[i])})
  }}
}
function fiddle(g){
  const fiddle=group(g,-22,0,0)
  cylinder(fiddle,0,38,0,8,244,wood,11)
  for(const y of [104,141]){
    const peg=group(fiddle,-12,y,0)
    peg.rotation.z=pi/2
    cylinder(peg,0,0,0,5,73,ebony,4)
    oval(peg,0,32,0,10,19,9,wood)
    ring(peg,0,16,0,6,1.6,alloy,true)
    ring(peg,0,-20,0,5,1.3,alloy,true)
  }
  for(const y of [66,71,151,157])ring(fiddle,0,y,0,9,1.8,alloy,true)
  const bowl=group(fiddle,0,-91,14)
  bowl.rotation.y=-.28
  const shell=group(bowl)
  shell.rotation.x=pi/2
  lathe(shell,[[0,-65],[21,-61],[43,-43],[53,-21],[55,1],[0,1]],ebony)
  cylinder(shell,0,2,0,51,2,hide)
  for(const r of [46,52])ring(shell,0,3,0,r,1.4,wood,true)
  for(let i=-6;i<=6;i++){
    const h=Math.sqrt(45*45-(i*7)**2)
    tube(bowl,[[i*7,-h,3.15],[i*7+.5,0,3.2],[i*7,h,3.15]],.45,'#ca924f')
  }
  box(bowl,0,1,7,29,7,8,ebony)
  for(const s of sides){
    tube(fiddle,[[16,122-s*18,5],[s*4,68,11],[s*5,-90,26],[s*4,-146,16]],1.1,ink)
  }
  batch(fiddle)
  const bow=group(g,0,-35,30)
  tube(bow,[[-159,0,0],[-76,13,0],[44,13,0],[155,0,0]],3.7,wood)
  tube(bow,[[-159,0,0],[0,0,0],[155,0,0]],1.7,silver)
  const grip=group(g,0,-29,35)
  grip.rotation.z=pi/2
  cylinder(grip,0,0,0,10,60,wood)
  cylinder(grip,0,0,0,11,39,red)
  for(let k=-3;k<=3;k++)ring(grip,0,k*6,0,11,1,alloy,true)
  batch(grip)
  return {width:480,height:340,update({handle=245}){
    bow.position.x=(handle-240)*.62
    grip.position.x=handle-240
  }}
}
function cymbal(g,wide=false,col=jade){
  const body=group(g)
  body.rotation.x=pi/2
  const size=wide?1.45:1
  lathe(body,[[0,-3],[93,-3],[100,-1],[100,1],[91,1],[59,4],[36*size,10],[32*size,14],[29*size,22],[21*size,29],[11*size,33],[0,33]],alloy)
  for(const r of [99,93,87,78,68,63])ring(body,0,1+(98-r)*.096,0,r,.65,r===99?alloy:bronze,true)
  ring(body,0,28,0,22*size,1.2,bronze,true)
  ring(body,0,34,0,9,2,alloy,true)
  tube(g,[[0,0,30],[-9,2,49],[-3,24,58],[14,12,48],[0,1,36]],6,col)
  for(let i=-1;i<=1;i++){
    tube(g,[[0,0,37],[5+i*4,-28,48],[4+i*4,-53,53],[14+i*4,-80,69],[4+i*6,-104+i*5,75]],4,col)
  }
  tube(g,[[0,0,40],[1,-28,53],[0,-53,59],[10,-80,74],[-2,-109,80]],1.5,silk)
  oval(g,0,0,40,14,13,10,col)
  batch(g)
}
function pair(g){
  const plates=sides.map(s=>{
    const p=group(g)
    cymbal(p)
    return p
  })
  return {...stage,update({distance=365,rock=0}){
    plates.forEach((p,i)=>{
      p.position.set((i?distance:117)-240,17,i*4)
      p.rotation.set(0,sides[i]*1.08,sides[i]*rock,'ZYX')
    })
  }}
}
function drum(g){
  const shell=group(g)
  shell.rotation.x=.49
  lathe(shell,[[0,-37],[62,-37],[66,-27],[68,0],[66,27],[62,37],[0,37]],red)
  for(const s of sides){
    cylinder(shell,0,s*38,0,61,3,hide)
    ring(shell,0,s*39,0,62,3,ebony,true)
    ring(shell,0,s*37,0,63,1.7,alloy,true)
    ring(shell,0,s*22,0,67,1.7,alloy,true)
    for(let i=0;i<40;i++){
      const a=i*pi/20
      oval(shell,65*Math.sin(a),s*29,65*Math.cos(a),2.3,2.3,2.3,alloy)
    }
  }
  for(let i=0;i<8;i++){
    const a=i*pi/4
    const fitting=group(shell,67*Math.sin(a),0,67*Math.cos(a))
    fitting.rotation.y=a
    oval(fitting,0,5,0,5,5,5,alloy)
    ring(fitting,0,-3,4,8,1.7,alloy)
  }
  ring(shell,0,39.6,0,56,.8,wood,true)
  batch(g)
}
function gong(g){
  for(const s of sides){
    box(g,74*s,0,-7,10,126,12,wood)
    box(g,74*s,-61,-7,24,7,21,ebony)
    box(g,74*s,46,-7,11,6,13,alloy)
    tube(g,[[50*s,58,-7],[27*s,42,-2],[24*s,35,3]],1.8,red)
  }
  box(g,0,60,-7,165,9,13,wood)
  const face=group(g,0,-5,2)
  face.rotation.x=pi/2+.09
  lathe(face,[[0,-7],[54,-7],[54,5],[52,7],[46,6],[40,2],[18,4],[12,7],[0,9]],alloy)
  for(const r of [53,47,43,31,17])ring(face,0,r<18?5:r<40?3.3:r<46?4.3:6.9,0,r,.8,bronze,true)
  batch(g)
}
function band(g){
  const parts=[group(g,-124,98),group(g,124,98),group(g,-124,-72),group(g,124,-72)]
  drum(parts[0])
  gong(parts[1])
  for(const i of [2,3])for(const s of sides){
    const c=group(parts[i],s*(i===2?36:29),0,0)
    cymbal(c,i===2,i===2?red:jade)
    c.scale.setScalar(i===2?.59:.49)
    c.rotation.set(0,s*1.06,s*(i===2?-.25:.32),'ZYX')
  }
  return {...stage,update({t,beats}){
    parts.forEach((p,i)=>{
      p.position.y=(i<2?98:-72)-Math.sin(t*56)*beats[i]*6
      p.rotation.z=Math.cos(t*56)*beats[i]*.07
    })
  }}
}

function lamp(root){
  const foot=group(root)
  lathe(foot,[[0,-33],[31,-33],[30,-29],[13,-26],[9,-21],[8,-5],[26,1],[39,12],[42,20],[40,22],[36,16],[24,9],[0,4]],alloy)
  ring(foot,0,20,0,41,2,bronze,true)
  cylinder(foot,0,15,0,34,1,ebony)
  cylinder(foot,0,24,0,3,18,wood)
  ring(foot,0,-9,0,9,3,jade,true)
  foot.rotation.x=.27
  const flame=group(root,0,27,7)
  oval(flame,0,15,0,10,18,10,new T.MeshBasicMaterial({color:'#ff9110'}))
  oval(flame,0,9,9,6,11,4,new T.MeshBasicMaterial({color:'#fff6b5'}))
  return {width:108,height:132,centerY:13,update({time=0}){
    flame.rotation.z=.12*Math.sin(time*8)
    flame.scale.y=.98+.08*Math.sin(time*6)
  }}
}
function pane(root){
  for(const s of sides){
    box(root,44*s,0,0,7,92,9,wood)
    box(root,0,44*s,0,92,8,9,wood)
    box(root,40*s,0,2,2,81,5,alloy)
    box(root,0,40*s,2,81,2,5,alloy)
    for(const a of sides){
      const m=group(root,21*s,21*a,0)
      box(m,0,0,0,37,37,2,'#70c5c4')
      box(m,0,0,1,31,2,1,silver).rotation.z=pi/4
      box(m,7,1,1,18,1,1,silver).rotation.z=pi/4
      box(m,12*s,12*a,2,4,4,3,alloy).rotation.z=pi/4
    }
  }
  box(root,0,0,0,6,81,7,wood)
  box(root,0,0,0,81,6,7,wood)
  box(root,0,-46,0,104,8,14,ebony)
  batch(root)
  return {width:108,height:132,centerY:13,update({time=0}){root.rotation.y=.27+.08*Math.sin(time*3)}}
}
function fan(root){
  const ribs=[]
  for(let i=0;i<19;i++){
    const rib=group(root)
    ribs.push(rib)
    cylinder(rib,0,106,0,i%18?1.4:3.8,212,i%18?bamboo:ebony,2.6)
    if(!i||i===18)box(rib,0,105,3,1.7,210,2,alloy)
  }
  const panels=[]
  for(let i=0;i<18;i++){
    const geo=new T.BufferGeometry(),uv=[0,0,.5,0,1,0,0,1,.5,1,1,1]
    geo.setAttribute('position',new T.BufferAttribute(new Float32Array(18),3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex([0,1,4,0,4,3,1,2,5,1,5,4])
    const m=mesh(root,geo,new T.MeshPhongMaterial({color:i%2?'#148072':'#176f68',side:T.DoubleSide}))
    m.frustumCulled=false
    panels.push(m)
  }
  const pivot=group(root,0,0,12)
  oval(pivot,0,0,0,12,12,5,alloy)
  oval(pivot,0,0,5,6,6,3,red)
  const pendant=group(root,0,-9,0)
  tube(pendant,[[0,0,0],[0,-18,0]],2,alloy)
  oval(pendant,0,-19,0,6,6,6,red)
  cylinder(pendant,0,-42,0,4,38,jade,11)
  for(let k=-3;k<=3;k++)tube(pendant,[[k,-25,4],[k*3,-60,8]],1,k%2?alloy:jade)
  return {width:464,height:312,centerY:73,update({angle,time}){
    const step=(angle+1.26)/18
    ribs.forEach((r,i)=>r.rotation.z=1.26-step*i)
    panels.forEach((p,i)=>{
      const geo=p.geometry,attr=geo.attributes.position
      for(let j=0;j<6;j++){
        const a=-1.26+step*(i+(j%3)*.5),r=j<3?76:212
        attr.setXYZ(j,Math.sin(a)*r,Math.cos(a)*r,j%3===1?7:0)
      }
      attr.needsUpdate=true
      geo.computeVertexNormals()
    })
    pendant.rotation.z=.11*Math.sin(time*4)
  }}
}

const props={suona,sheng,fiddle,pair,band,lamp,pane,fan}
export function prop(c,id,x,y,pose){
  return renderAt(c,id,props[id],x,y,pose)
}

function flute(g){
  cylinder(g,0,0,0,7,145,bamboo)
  for(const k of [-70,-64,-61,-53,51,59,64,72])ring(g,0,k,0,7.2,1.2,ebony,true)
  for(const k of [-48,-41,-33,-25,-17,-9,17,37])oval(g,0,k,7,2.7,2.7,1,ink)
  const tassel=group(g,0,-55,5)
  tube(tassel,[[0,0,0],[-2,-9,0],[-2,-18,0]],1,red)
  oval(tassel,-2,-19,0,4,4,4,alloy)
  cylinder(tassel,-2,-35,0,2,23,red,6)
  tassel.rotation.z=.95
  g.rotation.z=-.95
}
function sanxian(g){
  cylinder(g,0,22,0,5,102,ebony,7)
  for(let i=0;i<3;i++){
    const s=i%2?1:-1
    oval(g,12*s,62-8*i,0,14,3,3,wood)
    oval(g,20*s,62-8*i,0,6,4,4,ebony)
  }
  box(g,0,-39,0,54,43,14,wood)
  box(g,0,-39,8,45,36,3,'#968158')
  for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
    box(g,i*6,-39+j*6,10,4,4,.5,'#4e4837').rotation.z=pi/4
  }
  for(let k=-1;k<=1;k++)tube(g,[[k*4,45,7],[k*4,-42,14],[k*4,-61,12]],.8,silver)
  box(g,0,-42,12,22,4,4,ebony)
  g.rotation.z=-.31
}
function clappers(g){
  for(const s of sides){
    const c=group(g,20*s,0,0)
    c.rotation.z=.37*s
    const r=s===1?7:13
    cylinder(c,0,0,0,r,94,wood)
    for(const k of sides){
      oval(c,0,k*46,0,r,6,r,wood)
      ring(c,0,k*39,0,r,.9,alloy,true)
    }
  }
}
function bangu(g){
  const shell=group(g,-15,-15,0)
  shell.rotation.x=.62
  cylinder(shell,0,0,0,44,17,wood)
  cylinder(shell,0,9,0,44,3,hide)
  ring(shell,0,10,0,42,1,ebony,true)
  cylinder(shell,0,11,0,12,1.5,bamboo)
  for(const s of sides)tube(g,[[-15+s*5,-6,20],[-15+s*32,52,27]],2.8,bamboo)
  for(let i=0;i<2;i++)box(g,43+i*4,0,i*6,18,84,6,wood).rotation.z=-.13
  for(const y of [19,27])box(g,47+y*.13,y,10,19,3,7,red)
}
function cymbalCard(g,wide=false){
  for(const s of sides){
    const obj=group(g,s*43,0,0)
    cymbal(obj,wide,wide?red:jade)
    obj.scale.setScalar(.81)
    obj.rotation.set(0,s*1.09,s*(wide?-.28:.2),'ZYX')
  }
}
function player(g,role){
  const leader=role===3,clown=role===2,woman=role===1
  const coat=woman?jade:clown?'#f2a22e':red,skin='#ffd09a',pants='#1a3441'
  const p=group(g,0,leader?-8:0,0)
  if(leader)p.scale.setScalar(.85)
  for(const s of sides){
    const leg=group(p,16*s,-38,0)
    cylinder(leg,0,0,0,8,29,pants,6).rotation.z=s*.43
    oval(p,24*s,-52,0,12,5,9,ink)
    oval(p,24*s,-55,0,12,2,9,silver)
    const arm=group(p,s*19,-6,2)
    tube(arm,[[0,0,0],[s*7,-2,0],[s*17,9,8]],8,coat)
    oval(arm,s*17,9,8,7,7,7,silver)
    oval(arm,s*20,13,11,5,6,5,skin)
  }
  cylinder(p,0,-14,0,18,38,coat,28)
  for(const y of [-30,-21,-18])ring(p,0,y,0,y<-25?28:25,1.3,alloy,true)
  for(const s of sides)tube(p,[[s*12,9,16],[0,-7,23],[-s*18,-22,19]],2.2,alloy)
  oval(p,0,26,-2,22,22,20,ink)
  oval(p,0,21,6,18,18,17,skin)
  if(clown){
    oval(p,0,21,22,13,6,2.6,'#fffbec')
    oval(p,0,18,23,6,8,3,'#fffbec')
  }
  for(const s of sides){
    oval(p,s*7,22,clown?24:21,2.3,3.4,1.8,ink)
    oval(p,s*7-1,23,clown?25.6:22.7,.8,.8,.7,silver)
    oval(p,11*s,16,18.5,3.2,2.2,1.8,'#ed7050')
    tube(p,[[s*3,28,21],[s*8,30,20],[s*13,28,18]],1.2,ink)
  }
  tube(p,[[-5,13,21],[0,11,20],[5,13,21]],1.3,red)
  if(woman){
    oval(p,0,45,0,10,10,9,ink)
    for(let k=0;k<6;k++)oval(p,-16+Math.cos(k)*5,37+Math.sin(k)*5,13,4,4,3,'#ec3953')
    oval(p,-16,37,16,3,3,3,alloy)
    for(let i=0;i<=8;i++){
      const a=-.48+i*.14
      const paper=group(p,39,7,15)
      paper.rotation.z=a
      cylinder(paper,0,19,0,2.2,18,red,.9)
      box(paper,0,14,2,.8,28,.9,silk)
    }
  }else{
    cylinder(p,0,40,0,19,10,clown?jade:red,22)
    ring(p,0,35,0,22,1.4,alloy,true)
    oval(p,0,40,20,3,3,3,alloy)
    if(clown)tube(p,[[-39,9,12],[-45,29,9],[-43,39,8]],5,red)
    else if(leader){
      tube(p,[[39,1,9],[26,67,-12]],2.1,bamboo)
      const shade=group(p,14,64,-9)
      shade.rotation.x=.24
      cylinder(shade,0,0,0,1,18,red,49)
      ring(shade,0,-9,0,49,1,alloy,true)
      for(let k=-3;k<=3;k++)tube(shade,[[0,9,0],[49*Math.sin(k*.5),-9,49*Math.cos(k*.5)]],1,alloy)
    }else{
      const waist=group(p,0,-22,29)
      waist.scale.setScalar(.39)
      drum(waist)
      for(const s of sides){
        tube(p,[[s*40,10,14],[s*18,-11,40]],1.6,bamboo)
        oval(p,s*18,-11,40,2.3,2.3,2.3,bamboo)
      }
    }
  }
  batch(p)
}
function peach(g){
  for(let k=0;k<5;k++){
    const petal=group(g)
    petal.rotation.z=k*2*pi/5
    for(const s of sides){
      oval(petal,s*8,33,0,17,24,8,'#e37988').rotation.x=.34
      oval(petal,s*7,32,4,14,22,6,'#ffa7a2').rotation.x=.34
    }
    tube(petal,[[0,0,6],[0,12,9],[0,23,17]],1.2,silver)
    oval(petal,0,23,17,3,3,3,alloy)
  }
  oval(g,0,0,9,15,15,11,silk)
}
const cards={
  板胡:[fiddle,370],笛:[flute,155],三弦:[sanxian,154],枣梆:[clappers,123],鼓板:[bangu,132],
  笙:[sheng,411],唢呐:[suona,335],鼓:[drum,158],锣:[gong,177],马锣:[gong,177],
  铙:[g=>cymbalCard(g,true),220],镲:[cymbalCard,220],钹:[cymbal,225],灯:[lamp,135],窗:[pane,120],
  打鼓:[g=>player(g,0),128],拉花:[g=>player(g,1),128],扇风:[g=>player(g,2),128],伞头:[g=>player(g,3),128],桃花:[peach,136]
}
export function renderMiniature(canvas,name,time=0,bend=0){
  if(!cards[name])return false
  const [build,size]=cards[name]
  return project('mini'+name,root=>{
    const part=group(root)
    const model=build(part)
    if(!model?.update)batch(part)
    return {width:size,height:size,centerY:model?.centerY,update(pose){
      model?.update?.({...pose,handle:240+pose.bend*65})
      root.rotation.y=pose.bend*.43-.11
      root.rotation.x=.08
      root.rotation.z=pose.bend*.12
    }}
  },{time,bend,density:canvas.width/size},source=>{
    const c=canvas.getContext('2d')
    c.clearRect(0,0,canvas.width,canvas.height)
    c.drawImage(source,0,0,canvas.width,canvas.height)
  })
}

const orchestra={
  puju:['板胡','笛','三弦'],sheng:['笙','笙','笙'],suona:['唢呐','唢呐','唢呐'],
  cymbals:['鼓','镲','笙'],power:['锣','鼓','铙'],bloom:['灯','窗','桃花'],parasol:['打鼓','拉花','扇风']
}
export function stageCue(art,id,signal){
  const parts=orchestra[id]
  if(!parts)return
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=640
  canvas.style.cssText='display:block;width:100%;height:auto;pointer-events:none'
  if(!renderMiniature(canvas,parts[0]))return
  art.replaceChildren(canvas)
  let frame
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  signal.addEventListener('abort',()=>cancelAnimationFrame(frame),{once:true})
  return index=>{
    cancelAnimationFrame(frame)
    const start=performance.now(),name=parts[index]
    function pose(now){
      if(signal.aborted)return
      const u=reduce?1:Math.min(1,Math.max(0,(now-start)/360))
      const offset=(index-1)*.45+Math.sin(u*pi)*.48
      renderMiniature(canvas,name,now/1000,offset)
      if(u<1)frame=requestAnimationFrame(pose)
    }
    pose(start)
  }
}

// The viewBox is kept for CSS timing and hit geometry. Only the instrument
// drawing changes, so moving targets and keyboard-operated buttons still work.
export function instrumentViews(board,signal){
  const attr='data-instrument'
  const mounted=new WeakSet()
  const pulse=new Map()
  let frame
  function animate(now){
    for(const [canvas,{start,sign}] of pulse){
      if(!canvas.isConnected){pulse.delete(canvas);continue}
      const t=Math.min(1,(now-start)/430)
      renderMiniature(canvas,canvas.dataset.part,now/1000,Math.sin(pi*t)*sign)
      if(t===1)pulse.delete(canvas)
    }
    frame=pulse.size?requestAnimationFrame(animate):null
  }
  function mount(){
    for(const el of board.querySelectorAll('svg>g[data-role]'))el.parentElement.setAttribute(attr,el.dataset.role)
    for(const svg of board.querySelectorAll('svg['+attr+']')){
      if(mounted.has(svg))continue
      mounted.add(svg)
      const name=svg.getAttribute(attr)
      const canvas=document.createElement('canvas')
      canvas.width=canvas.height=288
      canvas.dataset.part=name
      canvas.style.cssText='display:block;width:120px;height:120px;pointer-events:none'
      if(!renderMiniature(canvas,name))continue
      const holder=document.createElementNS(svg.namespaceURI,'foreignObject')
      holder.setAttribute('width','120')
      holder.setAttribute('height','120')
      holder.append(canvas)
      const fallback=document.createElementNS(svg.namespaceURI,'g')
      fallback.setAttribute('display','none')
      fallback.append(...svg.childNodes)
      svg.append(fallback,holder)
    }
  }
  function move(e){
    if(e.type==='pointermove'&&!e.buttons)return
    const button=e.target.closest('button')
    const canvas=(button||e.target.closest('svg'))?.querySelector('canvas[data-part]')
    if(!canvas)return
    if(e.type==='pointermove'){
      const b=canvas.getBoundingClientRect()
      pulse.delete(canvas)
      renderMiniature(canvas,canvas.dataset.part,performance.now()/1000,Math.max(-1,Math.min(1,(e.clientX-b.left)/b.width*2-1)))
    }else{
      pulse.set(canvas,{start:performance.now(),sign:e.key==='ArrowLeft'?-1:1})
      if(!frame)frame=requestAnimationFrame(animate)
    }
  }
  mount()
  const observer=new MutationObserver(mount)
  observer.observe(board,{childList:true,subtree:true})
  for(const type of ['pointerdown','pointermove','pointerup','pointercancel','keydown']){
    board.addEventListener(type,move,{signal})
  }
  signal.addEventListener('abort',()=>{
    observer.disconnect()
    cancelAnimationFrame(frame)
    pulse.clear()
  },{once:true})
}
