import * as T from 'three'
import {alloy,bronze,silver,red,jade,ink,group,mesh,oval,cylinder,ring,tube,batch,renderAt} from './stage-render.js'

const sides=[-1,1],pi=Math.PI,skin='#ffe2c9',rose='#df4d59',teal='#086f7a',dark='#122c46'
function floret(parent,x,y,z,r,col){
  for(let k=0;k<7;k++){
    const a=k*2*pi/7
    oval(parent,x+Math.sin(a)*r*.57,y+Math.cos(a)*r*.57,z,r*.29,r*.48,r*.25,col).rotation.z=-a
  }
  ring(parent,x,y,z+r*.2,r*.34,r*.09,alloy)
  oval(parent,x,y,z+r*.21,r*.29,r*.29,r*.28,silver)
}

// A feather is a curved strip with a raised shaft. The end of the shaft is
// constrained to the *same* projected point that collides with the blossom.
function feather(root){
  const n=128
  const geo=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(15*(n+1)),3)
  const colors=[],indices=[]
  for(let i=0;i<=n;i++){
    const stripe=i%8<3
    for(let j=0;j<5;j++){
      const color=j===2?'#f8dfa1':j===0||j===4?'#301c21':stripe?'#622047':'#ce6b75'
      colors.push(...new T.Color(color).toArray())
      if(i===n||j===4)continue
      const a=i*5+j
      indices.push(a,a+1,a+5,a+5,a+1,a+6)
    }
  }
  geo.setAttribute('position',positions)
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices)
  const obj=mesh(root,geo,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:13}))
  obj.frustumCulled=false
  return (start,side,end)=>{
    const middle=new T.Vector3((start.x+end.x)*.5+side*40,Math.max(335,end.y+69),-21)
    const curve=new T.QuadraticBezierCurve3(start,middle,end)
    for(let i=0;i<=n;i++){
      const u=i/n,h=Math.sin(pi*u)**.5
      const p=curve.getPoint(u),t=curve.getTangent(u)
      for(let j=0;j<5;j++){
        const a=(j-2)/2,w=a*(.32+h*5.3),d=Math.abs(a)*h*4
        positions.setXYZ(i*5+j,p.x-t.y*w+t.x*d,p.y+t.x*w+t.y*d,p.z+h*(1-Math.abs(a))*3)
      }
    }
    positions.needsUpdate=true
    geo.computeVertexNormals()
  }
}
function sleeve(chest,s){
  const arm=group(chest,s*28,119,0)
  const cloth=group(arm)
  cloth.rotation.z=s*1.03
  cylinder(cloth,0,-25,0,15,60,teal,26)
  for(const [y,r] of [[-6,17],[-9,18],[-47,25],[-52,26]])ring(cloth,0,y,0,r,1.6,alloy,true)
  cylinder(cloth,0,-59,0,22,12,silver,23)
  floret(cloth,0,-28,21,13,rose)
  const hand=group(cloth,0,-65,1)
  hand.rotation.z=s*1.12
  oval(hand,0,-4,0,7,10,6,skin)
  for(let k=0;k<4;k++)oval(hand,(-4+3*k)*s,-14,1,1.8,k<2?9:5,2,skin).rotation.z=s*(k-.8)*.19
  oval(hand,6*s,-6,3,3,8,3,skin).rotation.z=s*.8
  batch(arm)
  return arm
}
function opera(root){
  const robe=group(root),chest=group(root),hat=group(chest,0,178,4)
  const face=group(hat),fringe=[],eyes=[]
  for(const s of sides){
    const x=s*30
    cylinder(robe,x,29,0,14,44,ink,12)
    oval(robe,x+s*6,9,4,24,10,17,ink)
    oval(robe,x+s*6,4,5,24,3.7,17,silver)
    ring(robe,x,20,0,12,1.5,alloy,true)
  }
  cylinder(robe,0,56,0,31,50,teal,58).scale.z*=.6
  for(const [y,r] of [[31,58],[36,56],[75,37]])ring(robe,0,y,0,r,1.7,alloy,true).scale.y*=.6
  for(let k=-2;k<=2;k++){
    const v=group(robe,0,54,0)
    v.rotation.y=k*.4
    const z=28+Math.abs(k)*3
    oval(v,0,0,z,13,23,6,k===0?red:dark).rotation.x=-.35
    floret(v,0,-3,z+6,10,k===0?alloy:rose)
  }
  batch(robe)
  const torso=group(chest)
  cylinder(torso,0,105,0,39,54,teal,30).scale.z*=.72
  oval(torso,0,128,0,39,13,29,teal)
  for(const s of sides){
    tube(torso,[[s*22,134,20],[s*10,116,26],[-s*18,91,20]],4,s===1?silver:red)
    tube(torso,[[s*25,134,21],[s*13,116,26],[-s*15,91,24]],1,alloy)
    oval(torso,s*36,125,0,24,11,27,dark)
    floret(torso,s*38,124,25,10,alloy)
  }
  cylinder(torso,0,78,0,35,14,'#802331',35).scale.z*=.8
  for(const y of [71,85])ring(torso,0,y,0,35,1.5,alloy,true).scale.y*=.8
  for(let k=-3;k<=3;k++)oval(torso,k*10,78,30-k*k*1.4,3,4,3,alloy)
  floret(torso,0,78,31,11,red)
  batch(torso)
  const arms=sides.map(s=>sleeve(chest,s))
  oval(face,0,3,-8,44,48,39,ink)
  oval(face,0,0,4,37,43,36,skin)
  for(const s of sides){
    oval(face,s*32,-8,-3,9,28,22,ink)
    const eye=group(hat,s*15,-5,35)
    eyes.push(eye)
    eye.rotation.y=s*.38
    eye.rotation.z=s*.28
    oval(eye,1*s,3,-1,16,8,4,'#df5862')
    oval(eye,0,0,1,13,5.6,3.7,ink)
    oval(eye,0,-1,2,11.7,4.3,3.4,'#fff8ed')
    oval(eye,-s*1.5,0,5,4.9,4.8,1.8,ink)
    oval(eye,-s*1.5-1,1,6.6,1.3,1.3,.7,'#ffffff')
    tube(eye,[[-10*s,3,4],[5*s,4,4],[19*s,8,2]],1.6,ink)
    tube(face,[[4*s,3,40],[14*s,10,37],[23*s,12,31],[31*s,11,24]],1.9,ink)
    oval(face,s*3,-25.5,34,5,1.7,1.8,red).rotation.z=-s*.2
    oval(face,s*39,31,6,12,21,14,jade).rotation.z=-s*.38
    floret(face,s*30,32,25,17,'#2791a1')
    floret(face,s*44,13,17,11,red)
    const tassel=group(hat,s*42,4,21)
    fringe.push(tassel)
    for(let i=0;i<5;i++)oval(tassel,0,-6*i,0,3.4,3.4,3.4,i%2?alloy:silver)
    cylinder(tassel,0,-38,0,2,20,red,7)
    oval(tassel,0,-27,0,5,5,5,jade)
    for(let i=0;i<3;i++){
      const x=s*(19+i*15),y=54-i*i*5
      tube(face,[[s*20,28,9],[x,y,10]],1.4,alloy)
      oval(face,x,y,12,8,8,8,'#ef9b9b')
      floret(face,x,y,19,6,'#ffe9cf')
    }
  }
  oval(face,0,-14,39,2.8,4.2,2.6,skin)
  oval(face,0,-27,33,6,2,2,red)
  oval(face,0,32,-2,43,27,38,teal)
  for(let k=-4;k<=4;k++){
    oval(face,8*k,15-k*k*.46,40-k*k*.93,4.2,4.2,4.2,silver)
    oval(face,8*k,20-k*k*.46,39-k*k*.93,2,2,2,alloy)
  }
  floret(face,0,42,35,17,red)
  ring(face,0,24,38,7,2,alloy)
  oval(face,0,24,38,6,6,6,jade)
  batch(face)
  const feathers=sides.map(()=>feather(root))
  return {width:472,height:360,centerY:171,update({turn,tips,time,pose}){
    chest.position.y=Math.sin(time*3)*1.4
    chest.rotation.z=-turn*.045
    chest.rotation.y=turn*.1
    hat.rotation.z=-turn*.12
    hat.rotation.y=turn*.21
    root.updateMatrixWorld()
    sides.forEach((s,i)=>{
      arms[i].rotation.z=s*(.8+pose*.13)+turn*.38+.12+.06*Math.sin(time*2)
      fringe[i].rotation.z=turn*.25+.1*Math.sin(4*time)
      eyes[i].scale.y=Math.sin(time*2.15)>.994?.16:1
      const start=new T.Vector3(s*31,34,12).applyMatrix4(hat.matrixWorld)
      feathers[i](start,s,new T.Vector3(...tips[i],8))
    })
  }}
}
export function operaModel(c,x,y,scale,turn,time,points,pose){
  const tips=points.map(([a,b])=>[(a-x)/scale,(y-b)/scale])
  return renderAt(c,'opera',opera,x,y,{turn,time,pose,scale,tips,density:scale<.5?1:2})
}

const fur='#ed8315',wool='#ffbb35',buff='#fbd579',rust='#af4713'
function lion(root){
  const legs=[],eyes=[]
  const body=group(root),head=group(root),shell=group(head),tail=group(root,-74,89,-10)
  const chin=group(head),tongue=group(head)
  for(const a of sides)for(const s of sides){
    const l=group(root,0,0,s*22)
    legs.push({l,a,s})
    oval(l,6,10,0,21,11,16,s===1?wool:fur)
    oval(l,6,3,0,21,3.1,16,red)
    for(let i=0;i<3;i++)oval(l,12+i*5,9,13-i*1.5,2.5,4,3,silver)
    cylinder(l,0,40,0,17,55,s===1?fur:rust,13)
    for(let i=0;i<3;i++){
      const y=25+i*13
      for(let k=-3;k<=3;k++){
        const a=k*.53
        oval(l,13*Math.sin(a),y+k%2*3,15*Math.cos(a),4.8,11,5,s===1?wool:fur).rotation.z=a*.34
      }
    }
    batch(l)
  }
  tube(tail,[[5,-8,0],[-23,0,0],[-39,22,0],[-33,47,0]],11,fur)
  for(let i=-2;i<=2;i++)oval(tail,-32+i*6,41,0,6,21,13,wool).rotation.z=-i*.22
  floret(tail,-32,42,13,13,red)
  batch(tail)

  oval(body,-12,82,-8,88,47,46,fur)
  // Vary the length and lean of the fringes without random jumps between frames.
  for(let i=0;i<6;i++)for(let j=0;j<25;j++){
    const x=-90+j*6+(i%2)*3,y=50+i*13+5*Math.sin(j*.3)+Math.sin(j*31+i)*4
    const f=1-((x+12)/88)**2-((y-82)/49)**2
    if(f<-.1)continue
    const z=47*Math.sqrt(Math.max(0,f))-6
    const col=[fur,wool,'#f29b1e',buff][(j*17+i*7)%4]
    oval(body,x,y,z,5,16+Math.sin(j)*3,7,col).rotation.z=-.25+Math.sin(j*4+i)*.36
    oval(body,x-3,y-3,z+5,1.9,12,3,wool).rotation.z=-.32
  }
  tube(body,[[17,126,3],[12,110,38],[10,82,44],[23,42,35]],10,red)
  floret(body,14,72,54,11,jade)
  batch(body)

  oval(shell,0,0,0,57,54,44,fur)
  for(let i=0;i<42;i++){
    const a=i*pi/21
    const x=Math.sin(a),y=Math.cos(a)
    oval(shell,x*53,y*49,12,7,15+i%3*2,12,i%2?fur:wool).rotation.z=-a+.49
    oval(shell,x*52,y*48,22,5,12,7,i%3?buff:wool).rotation.z=-a+.7
  }
  oval(shell,5,-31,44,39,22,11,ink)
  oval(tongue,7,0,56,20,8,5,rose)
  oval(chin,4,0,51,40,10,9,red)
  oval(chin,4,-2,54,37,7,8,wool)
  for(let i=-3;i<=3;i++)oval(chin,5+i*7,6+i*i*.22,58,4,3,4,silver)
  batch(chin)
  for(const s of sides){
    oval(shell,s*44,44,0,21,24,14,wool).rotation.z=-s*.67
    oval(shell,s*45,45,11,13,17,8,red)
    floret(shell,s*44,46,18,10,jade)
    const eye=group(head,24*s,10,43)
    eyes.push(eye)
    oval(eye,0,0,0,23,23,16,bronze)
    oval(eye,0,0,5,21,21,17,silver)
    oval(eye,1,0,15,17,17,9,jade)
    oval(eye,2,0,20,13,13,7,ink)
    oval(eye,0,5,27,4,4,2,'#ffffff')
    oval(eye,7,-5,26,2.5,2.5,1,silver)
    tube(shell,[[7*s,25,49],[22*s,37,43],[37*s,36,38],[52*s,19,25]],6,red)
    tube(shell,[[7*s,28,52],[22*s,39,47],[37*s,38,43],[52*s,23,29]],4,wool)
    oval(shell,s*20,-18,55,25,12,11,wool).rotation.z=-s*.11
    for(let i=0;i<6;i++)oval(shell,s*(15+i*6),-18,62-i,5,10,5,buff).rotation.z=s*.6
    oval(shell,s*16,-27,61,4,7,4,silver)
    oval(shell,s*41,-8,48,6,6,5,jade)
  }
  oval(shell,0,-9,66,18,10,9,red)
  for(const s of sides)oval(shell,s*7,-8,74,4,3,3,ink)
  ring(shell,0,35,47,10,2,alloy)
  oval(shell,0,35,47,9,9,9,jade)
  floret(shell,0,54,35,16,red)
  batch(shell)
  return {width:322,height:218,centerY:88,update({time,step,jump,bob,look,open,face,tilt}){
    body.position.y=bob
    tail.position.y=89+bob
    tail.rotation.z=.23*Math.sin(time*4)-jump*.31
    for(const {l,a,s} of legs){
      const phase=step+(s<0?pi:0)+(a<0?.35:0)
      const motion=Math.max(0,Math.sin(step/2),jump)
      l.position.x=a*53+s*13+10*Math.sin(phase)*motion
      l.position.y=(s<0?6:0)+Math.max(0,Math.cos(phase))*12*motion+jump*(a<0?12:21)
      l.scale.y=1+.012*bob-.13*jump
    }
    head.position.set(face[0],-face[1],38)
    head.rotation.set(0,look*.085+.035,-tilt,'ZYX')
    for(const eye of eyes)eye.scale.y=Math.sin(time*2.8)>.978?.19:1
    chin.position.y=-36-open*15
    tongue.position.y=-29-open*6
    tongue.position.x=open*Math.sin(time*6)*3
  }}
}
export function lionModel(c,x,y,scale,settings){
  return renderAt(c,'lion',lion,x,y,{scale,...settings,density:scale<.5?1.5:2})
}
