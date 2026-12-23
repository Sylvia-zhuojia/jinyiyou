import * as T from 'three'
import './tower.css'
import {pavilionLesson} from './tower-lesson.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { PI, sin, cos, clamp, shape, lathe, tube, ball, group, material, grain, desk, bake } from './craft.js'

function block(g,m,x,y,z,w,h,d,r=0) {
  return shape(g,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z)
}

// The stepped arms are cut from one extruded profile, not a painted outline.
function brackets(g,p,small=false){
  const {red,gold,dark,teal,glaze,edge}=p
  const arm=new T.Shape()
  arm.moveTo(-.43,.15)
  arm.lineTo(-.43,.085)
  arm.bezierCurveTo(-.29,.088,-.32,.045,-.245,.047)
  arm.lineTo(-.196,0)
  arm.lineTo(.196,0)
  arm.lineTo(.245,.047)
  arm.bezierCurveTo(.32,.045,.29,.088,.43,.085)
  arm.lineTo(.43,.15)
  arm.closePath()
  function seat(parent,x,y,z,s){
    block(parent,dark,x,y,z,.175*s,.045,.18*s)
    block(parent,red,x,y+.045,z,.215*s,.063,.21*s,.012)
    block(parent,gold,x,y+.079,z,.225*s,.012,.208*s)
    block(parent,glaze,x,y+.105,z,.228*s,.045,.219*s,.008)
  }
  seat(g,0,0,0,1.46)
  for(let n=0;n<2;n++){
    const h=group(g,0,.124+.26*n,0)
    h.rotation.y=n*PI/2
    const a=shape(h,new T.ExtrudeGeometry(arm,{depth:.147,curveSegments:5,bevelSegments:1,bevelSize:.008,bevelThickness:.006}),n?red:teal,0,0,-.0735)
    a.scale.x=n?1.12:1
    for(const s of [-1,1]){
      const x=s*(n?.38:.334)
      seat(h,x,.155,0,.84)
      block(h,edge,0,.148,x,.123,.092,.138,.009)
      block(h,red,0,.142,x*.44,.118,.083,.389)
      tube(h,gold,[[0,.04,.082],[x*.6,.051,.082],[x,.115,.082],[x*1.2,.112,.082]],.009,8,5)
      block(h,dark,0,.203,x,.136,.019,.136)
    }
    seat(h,0,.148,0,1.1)
  }
  if(!small){
    const corner=group(g,0,.282,0)
    corner.rotation.y=PI/4
    block(corner,red,0,.109,.358,.132,.154,1.07,.011).rotation.x=-.21
    block(corner,gold,0,.19,.768,.143,.102,.026)
    seat(corner,0,.261,.781,.93)
  }
}

// Square pavilion study. Each hip shares the two neighbouring eave profiles.
function pavilionRoof(roof,p) {
  const {teal,gold,red,tile,glaze,shadow,wood}=p
  const surface=(u,v)=>[u*v*2.08,3.24+1.22*(1-v)**1.7+.37*(u*v)**4,v*2.08]
  const profile=(u,offset=0,start=.05)=>Array.from({length:13},(_,i)=>{
    const [x,y,z]=surface(u,start+i*(1-start)/12)
    return [x,y+offset,z]
  })
  const edge=dy=>Array.from({length:25},(_,i)=>{
    const [x,y,z]=surface(i/12-1,1)
    return [x,y+dy,z]
  })
  for(let k=0;k<4;k++){
    const g=group(roof)
    g.rotation.y=k*PI/2
    const pos=[],ind=[]
    for(let row=0;row<=16;row++)for(let col=0;col<=28;col++){
      pos.push(...surface(col/14-1,row/16))
      const a=pos.length/3-1
      if(row&&col)ind.push(a-30,a-1,a,a-30,a,a-29)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setIndex(ind)
    geo.computeVertexNormals()
    shape(g,geo,tile)
    tube(g,red,edge(-.103),.074,36)
    tube(g,gold,edge(-.048),.026,36)
    tube(g,teal,edge(-.012),.042,36)
    for(let i=-13;i<=13;i++){
      const u=i/14
      const [x,y,z]=surface(u,1)
      tube(g,i%2?teal:glaze,profile(u,.018,.11),.046,19,9)

      const cap=shape(g,new T.CylinderGeometry(.055,.055,.09,14),glaze,x,y+.015,z-.008)
      cap.rotation.x=PI/2
      const medallion=group(g,x,y+.015,z+.04)
      shape(medallion,new T.TorusGeometry(.046,.006,4,12),teal)
      for(let j=0;j<5;j++){
        const a=j*2*PI/5
        ball(medallion,i%3?glaze:gold,.024*cos(a),.024*sin(a),.006,.015,.008,.006,5).rotation.z=a
      }
      ball(medallion,gold,0,0,.009,.01,.01,.009,6)
      for(let n=0;n<5;n++){
        const v=.96-.119*n
        const pts=[-1,0,1].map(t=>{
          const [a,b,c]=surface(u+t*.033,v-.012*t*t)
          return [a,b+.015+.037*(1-t*t),c]
        })
        tube(g,shadow,pts,.006,4,4)
      }
    }
    tube(g,shadow,profile(1,.023),.105,22)
    tube(g,teal,profile(1,.082),.093,22)
    tube(g,gold,profile(1,.167),.023,22)
    tube(g,gold,[[1.94,3.7,1.94],[2.095,3.83,2.095],[2.117,3.96,2.117],[2.08,3.946,2.08]],.031)
    for(let i=0;i<4;i++){
      const [x,y,z]=surface(1,.75+i*.06)
      ball(g,glaze,x,y+.178,z,.068,.097,.068,10)
    }
    lathe(g,[[.085,0],[.059,.04],[.05,.12],[.005,.15]],gold,2.035,3.287,2.035,14)
    tube(g,gold,[[2.035,3.25,2.035],[2.035,3.36,2.035],[2.035,3.5,2.035]],.009)
    ball(g,red,2.035,3.235,2.035,.026)
    block(g,red,0,3.084,1.26,2.92,.12,.245,.014)
    block(g,gold,0,3.155,1.267,2.96,.028,.26)
    block(g,teal,0,3.18,1.616,3.54,.139,.161,.008)
    block(g,gold,0,3.157,1.711,3.54,.016,.031)
    block(g,red,0,3.271,1.625,3.55,.095,.201)
    for(let j=-3;j<=3;j++){
      block(g,wood,j*.475,3.22,1.361,.09,.14,.68).rotation.x=.13
    }
    for(const x of [-1.78,1.78]){
      block(g,red,x,3.324,1.783,.212,.178,.186,.012)
      block(g,gold,x,3.386,1.783,.224,.019,.207)
    }
  }
  lathe(roof,[[0,0],[.26,0],[.26,.07],[.17,.095],[.115,.17],[.14,.2],[.07,.23]],glaze,0,4.41,0)
  lathe(roof,[[.08,0],[.135,.03],[.14,.087],[.112,.144],[.045,.196],[.065,.224],[.035,.261],[0,.395]],gold,0,4.63,0)
  bake(roof)
}

function pavilionBase(g,p) {
  const feet=[],posts=[],ties=[]
  const {wood,dark,red,teal,gold,stone,shadow,glaze}=p
  block(g,dark,0,.105,0,3.96,.202,3.96,.056)
  block(g,gold,0,.19,0,3.92,.026,3.92)
  block(g,wood,0,.269,0,3.9,.137,3.9,.028)
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)block(g,stone,i*.725,.35,j*.725,.719,.026,.719,.008)
  for(let k=0;k<4;k++){
    const side=group(g.parent)
    ties.push(side)
    side.rotation.y=k*PI/2
    const a=(k+.5)*PI/2,x=1.28*Math.sign(sin(a)),z=1.28*Math.sign(cos(a))
    const foot=group(g.parent,x,.36,z),post=group(g.parent,x,.36,z)
    feet.push(foot);posts.push(post);post.rotation.y=k*PI/2
    lathe(foot,[[.189,0],[.19,.06],[.16,.09],[.175,.135],[.148,.184],[.12,.19]],stone)
    lathe(post,[[.125,.17],[.123,.3],[.109,1.93],[.136,1.968],[.127,2.008]],red)
    for(const h of [.215,.285,1.82,1.88])lathe(post,[[.13,h],[.13,h+.024]],gold)
    block(side,teal,0,2.25,1.28,2.63,.171,.17,.015)
    for(const y of [2.177,2.326])block(side,gold,0,y,1.376,2.42,.018,.019)
    for(let i=-4;i<=4;i++){
      const knot=block(side,gold,i*.24,2.25,1.373,.075,.075,.02)
      knot.rotation.z=PI/4
      block(side,glaze,i*.24,2.25,1.386,.036,.036,.008).rotation.z=PI/4
    }
    for(const s of [-1,1]){
      block(side,red,s*.984,1.986,1.28,.658,.086,.11,.012).rotation.z=-s*PI/4
      tube(side,gold,[[s*1.17,1.76,1.345],[s*1.024,2.026,1.345],[s*.715,2.168,1.345]],.016)
      tube(side,red,[[s*1.18,1.841,1.33],[s*1.085,2.11,1.33],[s*.942,2.143,1.33],[s*.95,2.065,1.33],[s*1.008,2.097,1.33]],.023,16)
    }
    brackets(group(post,0,1.985,0),p)
    const middle=group(side,0,2.345,1.28)
    middle.scale.set(.74,1,.85)
    brackets(middle,p,true)
    bake(post)
    if(k!==0){
      for(const y of [.47,.891])block(side,red,0,y,1.28,2.59,.073,.086,.01)
      for(let i=-5;i<=5;i++){
        block(side,red,i*.205,.675,1.28,.046,.41,.045)
        block(side,wood,i*.205,.694,1.28,.073,.073,.067,.007).rotation.z=.785
        if(i<5){
          for(const s of [-1,1])block(side,red,i*.205+.1025,.688,1.28,.027,.268,.028).rotation.z=s*.772
        }
      }
    } else {
      for(let n=0;n<3;n++)block(g,stone,0,.05+n*.083,2.237-n*.119,1.26,.111,.184,.012)
    }
    bake(side)
  }
  block(g,shadow,0,.148,1.979,1.384,.153,.018)
  bake(g)
  return {feet,posts,ties}
}

const pitch=.34, yaw=.55, bottom=2.88, hover=3.64
const widths=[.12,.27]
function makeJoints(row,p) {
  const {wood,gold,edge,shadow,dark}=p
  const beam=group(row.g,0,hover,row.z)
  block(beam,wood,0,.073,0,3.19,.143,.253,.012)
  for(const s of [-1,1]){
    block(beam,edge,1.596*s,.073,0,.008,.132,.233)
    block(beam,dark,1.475*s,.073,0,.039,.15,.261)
    block(beam,gold,1.44*s,.073,0,.012,.152,.262)
  }
  row.beam=beam
  row.pins=widths.map((w,i)=>block(beam,i?p.copper:p.gold,0,-.094,0,w,.192,.167,.009))
  row.targets=widths.map((width,i)=>{
    const w=width*row.gauge
    const x=(i?1:-1)*row.dir*row.span
    const hole=group(row.g,x,bottom,row.z)
    // Four solid cheeks surround each real, recessed mortise.
    for(const s of [-1,1]){
      block(hole,wood,0,-.109,.13*s,.555,.218,.073,.006)
      const cheek=(.555-w-.018)/2
      block(hole,wood,s*(.555-cheek)/2,-.109,0,cheek,.218,.188,.006)
      block(hole,gold,0,.002,.102*s,w+.053,.005,.016)
      block(hole,gold,(w/2+.017)*s,.002,0,.016,.005,.193)
    }
    block(hole,shadow,0,-.209,0,w+.018,.012,.19)
    bake(hole)
    return {x,w}
  })
}

// Test dimensions in the model, independent of where the camera projects them.
function fit(row) {
  const errors=[]
  for(const pin of row.pins){
    const pos=pin.getWorldPosition(new T.Vector3())
    const target=row.targets.find(t=>Math.sign(t.x)===Math.sign(pos.x))
    if(Math.abs(pos.z-row.z)>.009||Math.abs(target.x-pos.x)>.009)errors.push('span')
    else if(Math.abs(pin.geometry.parameters.width*pin.scale.x-target.w)>.009)errors.push('turn')
  }
  return errors[0]
}

export default function mount(root,api) {
  const tier=api.level||1
  const w=desk(root,api,{game:'tower',label:'攒尖亭小样',center:[0,.35,1.55,1.55,1.94,2.15][tier],width:tier===5?6.35:5.78,height:tier===5?6.37:5.7,pitch:[0,1.17,.47,.83,.68,1.06][tier],yaw:tier===1?0:.36})
  const {scene}=w
  const grainMap=grain(),cut=grain('end')
  const timber=(c,map=grainMap)=>material(c,.52,{map,bumpMap:map,bumpScale:.009,roughnessMap:map})
  const p={wood:timber(0xeaa154),dark:timber(0x69301a),edge:timber(0xdb8c49,cut),stone:material(0xd8c7ae),
    red:timber(0xbd3f28),teal:material(0x14584e,.52),glaze:material(0x318075,.31),
    tile:material(0x173a38,.4,{side:T.DoubleSide}),shadow:material(0x391e16),gold:material(0xf9b848,.27,{metalness:.58}),
    copper:material(0xd57325,.46)}
  const roof=group(scene),base=group(scene),mounts=group(scene)
  const parts=pavilionBase(base,p)
  if(tier===5)pavilionRoof(roof,p)
  roof.visible=false
  mounts.visible=tier>=4
  for(const s of [-1,1]){
    block(mounts,p.dark,1.28*s,2.667,0,.477,.069,3.15,.011)
    block(mounts,p.teal,0,2.937,1.605*s,3.47,.154,.158,.012)
    block(mounts,p.gold,0,3.011,1.605*s,3.51,.016,.164)
    for(const z of [-.65,.65]){
      block(mounts,p.wood,1.28*s,2.77,z,.343,.22,.96,.009)
    }
  }
  bake(mounts)
  const rows=(tier>=4?[-1.28,0,1.28]:[]).map((z,i)=>{
    const row={z,g:group(scene),span:[1.14,1.4,1.28][i],dir:i===1?1:-1,gauge:[.8,1.1,.9][i]}
    makeJoints(row,p)
    row.beam.visible=false
    return row
  })
  return pavilionLesson(w,api,{...parts,roof,mounts,rows,fit,bottom,hover,p,pitch,yaw})
}
