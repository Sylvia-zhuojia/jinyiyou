import * as T from 'three'
import {road, hill, slope, yaw, routeOffset} from './cart-road.js'

const {PI, sin, cos} = Math
const up = new T.Vector3(0, 1, 0)
const brass = 0xf3b94e, gold = 0xffdd86, red = 0xbf2b20, vermilion = 0xea3a25
const teal = 0x167379, ink = 0x22454e, wood = 0x693624, rope = 0xd8a063

export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}

// Bake the small coloured details of each rigid body into a single vertex buffer.
const primitives = new Map()
function primitive(type, n) {
  const key = type + n
  if (!primitives.has(key)) {
    const g = type === 'cube' ? new T.BoxGeometry() :
      type === 'ball' ? new T.SphereGeometry(1, n, Math.max(4, n >> 1)) :
      type === 'gem' ? new T.IcosahedronGeometry(1, n) : new T.CylinderGeometry(type === 'cone' ? .05 : 1, 1, 1, n)
    primitives.set(key, g)
  }
  return primitives.get(key)
}
export class Batch {
  constructor() {
    this.positions = []
    this.colors = []
    this.normals = []
    this.indices = []
    this.m = new T.Matrix4()
    this.n = new T.Matrix3()
    this.c = new T.Color()
    this.v = new T.Vector3()
  }
  add(g, color, x, y, z, sx, sy, sz, q) {
    const base = this.positions.length / 3
    const {position, normal} = g.attributes
    const {m,n,c,v} = this
    m.compose(v.set(x,y,z), q, new T.Vector3(sx,sy,sz))
    n.getNormalMatrix(m)
    c.set(color)
    for (let i=0; i<position.count; i++) {
      v.fromBufferAttribute(position,i).applyMatrix4(m)
      this.positions.push(v.x,v.y,v.z)
      v.fromBufferAttribute(normal,i).applyNormalMatrix(n)
      this.normals.push(v.x,v.y,v.z)
      this.colors.push(c.r,c.g,c.b)
    }
    if (g.index) {
      for (const j of g.index.array) this.indices.push(j + base)
    } else for (let i=0; i<position.count; i++) this.indices.push(i+base)
  }
  box(c,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    this.add(primitive('cube',0), c,x,y,z,w,h,d,new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')))
  }
  ball(c,x,y,z,w,h=w,d=w,n=10,rx=0,ry=0,rz=0) {
    this.add(primitive('ball',n), c,x,y,z,w,h,d,new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)))
  }
  gem(c,x,y,z,w,h,d,n=0) {
    this.add(primitive('gem',n),c,x,y,z,w,h,d,new T.Quaternion())
  }
  rod(c,x,y,z,a,b,h,r,n=8,cone=false) {
    const dir = new T.Vector3(a-x,b-y,h-z)
    const len = dir.length()
    if (!len) return
    this.add(primitive(cone?'cone':'rod',n), c,(a+x)/2,(b+y)/2,(h+z)/2,r,len,r,
      new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
  }
  ring(c,x,y,z,r,t,rx=0,ry=0,n=20) {
    const g = new T.TorusGeometry(r,t,6,n)
    this.add(g,c,x,y,z,1,1,1,new T.Quaternion().setFromEuler(new T.Euler(rx,ry,0)))
    g.dispose()
  }
  path(c,points,r,sides=5,steps=16){
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
    const shape=new T.TubeGeometry(path,steps,r,sides,false)
    this.add(shape,c,0,0,0,1,1,1,new T.Quaternion())
    shape.dispose()
  }
  body(c,sections,n=24) {
    const verts=[],tri=[]
    const splines=[0,1,2,3].map(col=>new T.SplineCurve(sections.map((s,i)=>new T.Vector2(i,s[col]))))
    for(let k=0;k<=32;k++){
      const [z,y,w,h]=splines.map(curve=>curve.getPoint(k/32).y)
      for(let j=0;j<n;j++){
        const a=j*PI*2/n
        verts.push(w*sin(a)*(1-.09*cos(a)),y+h*cos(a),z)
        if(k>0){
          const i=k*n+j, next=k*n+(j+1)%n
          tri.push(i-n,i,next,i-n,next,next-n)
        }
      }
    }
    const shape=new T.BufferGeometry()
    shape.setAttribute('position',new T.Float32BufferAttribute(verts,3))
    shape.setIndex(tri)
    shape.computeVertexNormals()
    this.add(shape,c,0,0,0,1,1,1,new T.Quaternion())
    shape.dispose()
  }
  mesh(parent,mat,cast=true) {
    const g = new T.BufferGeometry()
    if(mat.map){
      const uv=new Float32Array(this.positions.length*2/3)
      for(let i=0,j=0;i<this.positions.length;i+=3,j+=2){
        const a=Math.abs(this.normals[i]), b=Math.abs(this.normals[i+1]), c=Math.abs(this.normals[i+2])
        uv[j]=this.positions[i+(a>c?2:0)]*.826
        uv[j+1]=this.positions[i+(b>Math.max(a,c)?2:1)]*.826
      }
      g.setAttribute('uv',new T.BufferAttribute(uv,2))
    }
    for (const [k,v] of [['position',this.positions],['color',this.colors],['normal',this.normals]]) {
      g.setAttribute(k,new T.Float32BufferAttribute(v,3))
    }
    g.setIndex(this.indices)
    const obj = new T.Mesh(g,mat)
    parent.add(obj)
    obj.castShadow=cast
    obj.receiveShadow=true
    return obj
  }
}

function wheel(parent, mat, side) {
  const b = new Batch()
  b.ring(0x301e1c,0,0,0,.677,.071,0,PI/2,48)
  b.ring(0x947043,side*.064,0,0,.682,.009,0,PI/2,48)
  b.ring(0x53291a,0,0,0,.543,.029,0,PI/2,48)
  b.ring(0x894627,0,0,0,.61,.076,0,PI/2,36)
  b.ring(brass,.064*side,0,0,.62,.014,0,PI/2,36)
  for (let i=0; i<16; i++) {
    const a = i*PI/8
    b.rod(0xad5d32,0,0,0,0,.6*cos(a),.6*sin(a),.033)
    b.rod(0x713921,0,.476*cos(a),.476*sin(a),0,.567*cos(a),.567*sin(a),.042)
    b.ball(brass,.075*side,.608*cos(a),.608*sin(a),.023,.023,.023,6)
  }
  b.rod(wood,-.15,0,0,.15,0,0,.154,16)
  b.rod(brass,.14*side,0,0,.167*side,0,0,.12,16)
  b.ring(0xffca75,side*.157,0,0,.127,.017,0,PI/2,24)
  b.ball(red,.16*side,0,0,.055,.087,.087)
  const w=b.mesh(parent,mat)
  w.position.set(1.19*side,.745,0)
  return w
}

function ox(parent, mat, side) {
  const animal = group(parent,side*.78,0,.67)
  const coat = side<0 ? 0x723c2b : 0xac6136
  const shade = side<0 ? 0x542d23 : 0x844127
  const b = new Batch()
  b.body(coat,[[-1.33,1.36,.035,.038],[-1.18,1.316,.25,.319],[-.946,1.197,.329,.44],
    [-.683,1.125,.414,.55],[-.446,1.036,.409,.524],[-.21,1.011,.419,.495],
    [.22,1.029,.429,.49],[.59,1.041,.423,.516],[.847,1.083,.393,.43],[1.002,1.126,.264,.301],[1.051,1.123,.035,.09]])
  b.ball(shade,0,1.002,-.919,.151,.338,.319,14,-.363)
  for(const d of [-1,1]){
    b.ball(coat,.275*d,.938,.635,.194,.37,.26,16,-.215)
    b.ball(coat,.293*d,.946,-.538,.168,.39,.206,16,.14)
    b.path(0x52291f,[[.135*d,1.592,-1.123],[.31*d,1.372,-.985],[.31*d,.934,-.89],[.076*d,.777,-.935]],.038)
    b.path(0xf4b450,[[.131*d,1.594,-1.116],[.326*d,1.363,-.98],[.32*d,.945,-.879],[.07*d,.773,-.927]],.014)
  }
  // Embroidered blanket, breast strap and bell.
  for (let a=-1.39; a<1.45; a+=.142) {
    const x=.448*sin(a), y=1.026+.502*cos(a)
    b.box(red,x,y,.17,.076,.038,.724,0,0,-a)
    for(const z of [-.147,.484,.012,.276]) b.box(brass,x,y+.01,z,.081,.053,.022,0,0,-a)
    b.box(teal,x,y+.015,.14,.079,.057,.217,0,0,-a)
    b.ball(gold,x+sin(a)*.04,y+cos(a)*.044,.147,.024,.023,.046,7)
  }
  for (const d of [-1,1]) {
    b.rod(0x4c2d23,d*.372,1.44,-.78,d*.24,.87,-.81,.046)
    b.rod(red,d*.24,.87,-.81,0,.81,-.85,.034)
  }
  b.ball(brass,0,.77,-.85,.094)
  b.mesh(animal,mat)
  const head=group(animal,0,1.49,-1.13)
  const h = new Batch()
  h.ball(coat,0,0,-.18,.318,.367,.392,16,-.2)
  h.ball(coat,0,-.135,-.415,.24,.234,.296,12,-.25)
  h.ball(0xc99573,0,-.217,-.597,.231,.135,.161,14)
  h.ball(0xf8daab,0,.165,-.485,.078,.163,.055,9,.44)
  h.ring(0xf3bf63,0,-.332,-.717,.077,.012,.07,0,20)
  h.ball(0xf9dcb5,0,-.299,-.519,.154,.067,.162,12)
  h.rod(0x753720,-.16,-.261,-.704,.16,-.261,-.704,.014)
  for (const d of [-1,1]) {
    h.ball(0x281d1a,d*.094,-.183,-.728,.04,.022,.025)
    h.ball(shade,d*.364,.063,-.07,.193,.089,.086,10,0,-d*.25,d*.24)
    h.ball(0xd89278,d*.403,.08,-.133,.131,.043,.039,8,0,-d*.25)
    h.ball(0x3d2018,d*.244,.055,-.385,.074,.072,.085,14)
    h.ball(0x18171a,d*.275,.052,-.402,.049,.051,.079,14)
    h.ball(coat,d*.246,.13,-.38,.078,.033,.107,12,0,-d*.45,.12)
    h.ball(0xffedd2,d*.285,.078,-.423,.023)
    h.rod(shade,d*.168,.253,-.135,d*.364,.292,-.076,.1)
    for(let j=0;j<11;j++){
      const horn=a=>[d*(.325+.237*sin(a)),.278+.329*(1-cos(a)),.139*a-.084]
      const [u,v,w]=horn(j*.154),[x,y,z]=horn((j+1)*.154)
      h.rod(j<2?0xaf794d:j<8?0xf3d7a5:0x4f3b2d,u,v,w,x,y,z,.109-j*.009,12,j===10)
    }
    h.rod(red,d*.368,.305,-.086,d*.418,.352,-.051,.101)
    h.rod(red,d*.244,-.134,-.56,d*.315,.057,-.124,.022)
    h.rod(red,d*.237,-.125,-.56,0,-.019,-.621,.024)
  }
  for(let j=0;j<7;j++)h.ball(j%2?red:vermilion,.085*sin(j*.9),.342+.083*cos(j*.9),-.341,.068,.073,.09,9)
  h.ball(brass,0,.339,-.43,.061)
  h.mesh(head,mat)
  const tail=group(animal,0,1.25,.952)
  const t = new Batch()
  t.rod(shade,0,0,0,0,-.59,.127,.033)
  t.ball(0x382522,0,-.655,.145,.056,.141,.059,8,-.25)
  t.mesh(tail,mat)
  const legs=[]
  for (const d of [-1,1]) for(const front of [-1,1]) {
    const p = group(animal,.235*d,.951,front*.565)
    const thigh=new Batch()
    thigh.ball(coat,0,-.187,0,.143,.33,front<0?.141:.192,10,.13*front)
    thigh.ball(shade,0,-.43,.03*front,.105,.106,.103,8)
    thigh.mesh(p,mat)
    const shin = group(p,0,-.407,front*.03)
    const l = new Batch()
    l.rod(shade,0,0,0,0,-.283,front*.049,.085)
    l.rod(0xe4b287,0,-.256,front*.05,0,-.388,.004,.072)
    for(const hoof of [-1,1]) l.ball(0x352624,hoof*.044,-.448,-.031,.048,.083,.137,11)
    l.mesh(shin,mat)
    legs.push({p,shin,front,phase:(d===1?.5:0)+(front===-1?.25:0)})
  }
  return (steps,t,amount,grade) => {
    const walk=steps/1.38+side*.032,a=walk*PI*2
    for(const {p,shin,phase,front} of legs) {
      const cycle=(walk+phase)%1, u=Math.max(0,(cycle-.55)/.45)
      const stride=cycle<.55?cycle-.275:.275*cos(PI*u)
      const lift=sin(PI*u)*.176*amount
      const dz=stride*1.38*amount
      const height=.775+.036*(1-amount)-lift
      const bend=-front*Math.acos(Math.min(1,(height*height+dz*dz-.407**2-.448**2)/(2*.407*.448)))
      p.position.y=.858+.036*(1-amount)
      p.rotation.x=-Math.atan2(dz,height)+Math.atan2(.448*sin(bend),.407+.448*cos(bend))
      shin.position.z=0
      shin.rotation.x=-bend
    }
    animal.rotation.z=.022*sin(a)*amount
    animal.rotation.x=.012*sin(2*a)*amount+grade
    head.rotation.x=.14+sin(a*2)*.052*amount+.02*sin(t*2)
    head.rotation.y=.08*sin(a*.5) + side*.035
    tail.rotation.z=sin(t*3 + side)*.37
  }
}

function deckBeam(b) {
  b.rod(wood,-1.38,.745,0,1.38,.745,0,.122)
  for(let i=-5;i<=5;i++) b.box(i%2?0xa6572e:0xb96934,.185*i,1.004,0,.181,.14,2.72)
  for(const d of [-1,1]) {
    b.box(wood,d*.84,.895,0,.17,.19,3.08)
    b.box(0x82241a,0,.95,d*1.346,2.1,.25,.109)
    b.box(brass,0,1.058,d*1.406,2.16,.033,.025)
    for(let i=-4;i<=4;i++) b.ball(brass,.215*i,.946,d*1.407,.027)
  }
}

function binding(b,x,y,z,side) {
  const cord=[],ridge=[]
  for(let k=0;k<=64;k++) {
    const a=PI*k/8
    const u=x+.127*cos(a), v=y-.088+.176*k/64,w=z+.127*sin(a)
    cord.push([u,v,w])
    ridge.push([u+.018*cos(a),v+.013,w+.018*sin(a)])
  }
  b.path(0xc98b40,cord,.025,5,64)
  b.path(0xffcf7e,ridge,.007,4,64)
  for(const d of [-1,1]){
    b.path(d<0?0xd89a55:0xf2be72,[
      [x+.13*side,y+.125,z+d*.072],[x+.179*side,y+.01,z-d*.036],
      [x+.158*side,y-.064,z-d*.077],[x+.135*side,y-.126,z+d*.046]
    ],.019,5,10)
  }
}

function brocade(b,face,y,w,h,z) {
  const a=face*PI*.5, u=sin(a), v=cos(a)
  const at=(x,dy,d)=>[u*(z+d)+x*v,y+dy,v*(z+d)-x*u]
  for (const side of [-1,1]){
    const motif=[]
    for(let k=0;k<=20;k++){
      const f=k*.05
      motif.push(at((f*1.536-.768)*w,(.384+.033*cos(f*PI*10))*side*h,.054))
    }
    b.path(brass,motif,.012,4,24)
    for (const end of [-1,1]) {
      const x=.647*end*w
      b.box(0xefd69c,...at(x,.268*side*h,.064),.119*w,.119*w,.025,0,a,PI*.25)
      b.box(0xca4831,...at(x,.268*side*h,.084),.061*w,.061*w,.021,0,a,PI*.25)
    }
    for (let i=-2;i<=2;i++)b.box(0xeba847,...at(.725*side*w,i*.077*h,.067),.044,.046,.022,0,a,PI*.25)
  }
}
function trim(b,y,w,d,tier) {
  b.box(wood,0,y,0,2*w,.11,2*d)
  b.box(teal,0,y+.08,0,2*w+.12,.072,2*d+.12)
  b.box(brass,0,y+.141,0,2*w+.18,.054,2*d+.18)
  for(let face=0;face<4;face++) {
    const a=face*PI*.5, x=sin(a),z=cos(a)
    const breadth=face%2?d:w, offset=(face%2?w:d)+.055
    const count=11, dx=breadth*2/count
    for(let i=0;i<count;i++) {
      const u=(i-count*.5+.5)*dx
      const h=.26+.12*cos(i*PI*.39)
      const xx=x*offset+z*u, zz=z*offset-x*u
      const cx=xx+x*.009,cz=zz+z*.009
      for(const d of [-1,1]){
        b.box(d<0?0xe93e26:0xb51d17,cx+z*d*dx*.247,y-.09,cz-x*d*dx*.247,dx*.559,h,.036,0,a+d*.32)
      }
      b.box(gold,xx+x*.009,y-.09-h/2,zz+z*.009,dx,.034,.056,0,a)
      b.box(tier%2?gold:brass,cx+x*.054,y-.096,cz+z*.054,.063,.068,.028,0,a,PI/4)
      b.box(0x08736f,cx+x*.049,y-.13-h/2,cz+z*.049,.057,.052,.025,0,a,PI/4)
    }
    b.rod(gold,x*offset-z*breadth,y+.175,z*offset+x*breadth,x*offset+z*breadth,y+.175,z*offset-x*breadth,.024)
  }
}

function upper(parent,mat,work) {
  const tower=group(parent,0,1.06,0)
  const base=new Batch(),b=work?new Batch():base,fringe=[]
  const pivot=group(tower,0,3.47,0)
  const top=group(pivot,0,-3.47,0)
  for (const x of [-1,1]) for (const z of [-1,1]) {
    // The lower four feet sit on the flat bed. Eight rope runs secure them.
    base.box(0x934324,x*.715,1.735,z*.816,.155,3.47,.155)
    b.box(0x9e4727,x*.715,4.5,z*.816,.149,2.06,.149)
    for(const height of [.217,3.479,5.43])binding(height<3.5?base:b,x*.715,height,z*.816,x)
    for(const side of [-1,1]){
      base.box(0xebae63,x*.791,.978,z*.816+.053*side,.014,1.622,.01)
      b.box(0x9c221f,x*.799,3.523,z*.816+.045*side,.018,.408,.031)
    }
    if(work!=='feet'){
    base.rod(rope,x*.71,1.66,z*.81,x*.96,.021,z*1.28,.042)
    base.rod(rope,x*.71,1.65,z*.81,-x*.87,.036,z*1.25,.039)
    }
    // One binding per face, crossing the splice at the joint between the two frames.
    if(work!=='joint'){
    if(x===z)b.rod(rope,x*.74,3.868,z*.841,-x*.74,3.179,z*.841,.035)
    else b.rod(rope,x*.773,3.868,z*.841,x*.773,3.179,-z*.841,.035)
    }
    b.ball(brass,x*.715,5.6,z*.816,.104)
    b.rod(red,x*.713,5.47,z*.814,x*.49,6.78,z*.569,.072)
    b.rod(wood,x*.49,6.74,z*.57,x*.49,7.41,z*.57,.059)
  }
  for(const [i,[height,w,d]] of [[1.96,1.24,1.35],[4.34,1.101,1.24],[6.03,.984,1.09],[7.49,.81,.916]].entries()) {
    trim(i?b:base,height,w,d,i)
    for(const x of [-1,1]) for(const z of [-1,1]) {
      const anchor=group(work&&i?top:tower,x*w,height,z*d)
      const t=new Batch()
      t.rod(brass,0,0,0,0,-.43,0,.016)
      t.rod(0xfacd69,0,-.36,0,0,-.46,0,.078)
      t.ball(vermilion,0,-.572,0,.128,.166,.128,12)
      t.rod(brass,0,-.68,0,0,-.771,0,.072)
      t.rod(i%2?teal:brass,0,-1.048,0,0,-.763,0,.062,8,true)
      for(let i=0;i<6;i++){
        const a=i*PI/3
        t.rod(gold,.03*cos(a),-.774,.03*sin(a),.082*cos(a),-1.093+.017*sin(i),.082*sin(a),.009,4)
        t.rod(0xd4872d,.122*cos(a),-.569,.122*sin(a),.07*cos(a),-.709,.07*sin(a),.009,4)
      }
      t.mesh(anchor,mat)
      fringe.push(anchor)
    }
  }
  for(let i=0;i<3;i++) {
    const y=[2.91,5.175,6.884][i], w=[.662,.662,.46][i], d=[.765,.765,.534][i]
    const h=[1.315,1.106,.807][i]
    const panel=i?b:base
    for(let face=0;face<4;face++) {
      const a=face*PI*.5,x=sin(a),z=cos(a)
      const offset=(face%2?w:d)-.074, width=face%2?d:w
      panel.box(i%2?ink:0x9f1f19,x*offset,y,z*offset,width*1.855,h,.053,0,a)
      brocade(panel,face,y,width,h,offset)
      for(const side of [-1,1]) {
        panel.box(brass,x*(offset+.035),y+side*(h*.5-.063),z*(offset+.035),width*1.77,.047,.036,0,a)
        panel.box(gold,x*(offset+.038)+z*side*width*.854,y,z*(offset+.038)-x*side*width*.854,.036,h-.08,.036,0,a)
      }
      const r=h*.267
      panel.box(i%2?red:teal,x*(offset+.038),y,z*(offset+.038),r*1.778,r*1.778,.038,0,a,PI*.25)
      for(let p=0;p<8;p++){
        const v=PI*p*.25
        panel.box(brass,x*(offset+.078)+z*cos(v)*r*.543,y+r*.543*sin(v),
          z*(offset+.078)-x*cos(v)*r*.543,.71*r,.275*r,.042,0,a,v)
      }
      panel.ball(gold,x*(offset+.106),y,z*(offset+.106),r*.259)
    }
  }
  b.rod(red,0,7.6,0,0,8.28,0,1.038,8,true)
  b.rod(brass,0,7.58,0,0,8.475,0,.045)
  b.ball(brass,0,8.292,0,.14,.17,.14)
  for(let i=0;i<8;i++) {
    const a=(i+.5)*PI*.25
    b.rod(brass,cos(a)*.964,7.616,sin(a)*.964,0,8.277,0,.019)
  }
  base.mesh(tower,mat)
  if(work)b.mesh(top,mat)
  const flag = group(work?top:tower,0,8.409,0)
  const f = new Batch()
  // Northern She village procession, Shanxi News photo series No. 1170.
  f.rod(brass,0,-.15,0,0,1.24,0,.03)
  for(const sign of [-1,1]){
    const z=sign*.062
    f.rod(wood,-sign*.668,-.527,z,sign*.732,.771,z,.049)
    f.rod(gold,-sign*.668,-.527,z+.046,sign*.732,.771,z+.046,.014)
    f.rod(teal,sign*.38,.447,z,sign*.634,1.079,z,.021)
    for(const [j,[x,y]] of [[.73,.77],[.63,1.07],[.42,.81]].entries()){
      f.rod(0x326946,sign*.54,.62,z,sign*x,y,z,.017)
      for(let t=0;t<5;t++){
        const a=2*t*PI/5
        f.ball([0xed5372,0xffb544,0x53c5ae][j],sign*x+.09*cos(a),y+.09*sin(a),z,.073,.073,.059,6)
      }
      f.ball(gold,sign*x,y,z,.066,.066,.08,7)
    }
    f.path(red,[[.66*sign,.67,z],[.78*sign,.46,z+.08],[.71*sign,.27,z-.05],[.81*sign,.04,z]],.035)
  }
  for(const [j,color] of [red,gold,0x25916b,vermilion].entries()){
    const y=.272+j*.318
    f.ball(color,0,y,0,.143,.14,.143)
    for(let k=0;k<8;k++)f.ball(color,.12*cos(k*PI/4),y,.12*sin(k*PI/4),.074,.105,.074,6)
  }
  f.mesh(flag,mat)
  return {tower,fringe,flag,top,pivot}
}

export function makeCart(scene,mat,work) {
  const cart=group(scene), deck=new Batch()
  deckBeam(deck)
  deck.mesh(cart,mat)
  const wheels=[wheel(cart,mat,-1),wheel(cart,mat,1)]
  const {tower,fringe,flag,top,pivot}=upper(cart,mat,work)
  const shaft=group(cart,0,.913,-.31)
  const s=new Batch()
  s.rod(wood,0,0,0,0,.436,-4.57,.104,11)
  for(let i=0;i<6;i++) s.rod(rope,0,.397-i*.005,-4.2+i*.054,0,.392-i*.005,-4.149+i*.054,.135)
  s.mesh(shaft,mat)
  const yoke=group(shaft,0,.398,-4.15), bar=new Batch()
  for(const d of [-1,1]) {
    bar.rod(0xa96932,d*.39,.154,0,d*1.267,.107,0,.045)
    for(let j=0;j<6;j++)bar.ring(j%2?0xdcaa64:rope,d*(.752+.03*j),.16,0,.082,.017,0,PI/2,12)
    bar.path(rope,[[d*1.213,.104,0],[d*1.153,-.198,.268],[d*.762,-.373,.21],[d*.481,-.277,.079],[d*.388,.112,0]],.025,6)
    bar.ring(rope,d*.571,.151,0,.135, .031,0,PI/2)
    bar.ring(rope,d*.627,.15,0,.132, .023,0,PI/2)
    bar.rod(red,d*1.25,.11,0,d*1.25,-.214,0,.026)
    bar.ball(brass,d*1.25,-.24,0,.077)
  }
  bar.rod(wood,-.45,.125,.082,.45,.125,.082,.046)
  for(const d of [-1,1])for(let j=0;j<3;j++)bar.ring(rope,d*(.393+j*.023),.136,.042,.099,.017,0,PI/2,14)
  for(let i=-1;i<=1;i++) bar.ring(rope,i*.142,.022,0,.174,.039,0,i===0?0:PI/2)
  bar.mesh(yoke,mat)
  const animals=[ox(yoke,mat,-1),ox(yoke,mat,1)]
  // Anchor ground level of the oxen below the hinge.
  for(const obj of yoke.children) if (obj.isGroup) obj.position.y=-1.311
  return {
    cart, shaft, yoke, tower, top, pivot,
    update(f,time) {
      const a=yaw(f.s), step = f.distance
      const paving=Math.max(0,Math.min(1,13.5-f.s),Math.min(1,f.s-105.5))
      cart.position.set(road(f.s)+f.x,hill(f.s)+paving*.032,-f.s)
      cart.rotation.set(Math.atan(slope(f.s)*cos(a)),-a-f.steer*.18,0,'YXZ')
      for (const w of wheels) w.rotation.x=-(step-Math.sign(w.position.x)*f.wheelGap)/.745
      shaft.rotation.y=-f.steer*.68
      shaft.rotation.x=Math.atan((hill(f.s+4.4*cos(a))-hill(f.s))/4.4)-cart.rotation.x
      yoke.rotation.y=-f.steer*.28 + sin(step*4.05)*.025
      for(const [i,animate] of animals.entries()){
        const side=i?1:-1
        const heading=a+f.steer*1.14
        const grade=Math.atan(slope(f.s+4.15*cos(a))*cos(heading))-cart.rotation.x-shaft.rotation.x
        animate(step-side*f.stepGap,time,Math.min(1,f.v*1.24),grade)
      }
      tower.rotation.z=f.tilt+.0028*sin(time*1.8)
      tower.rotation.x=-cart.rotation.x*.59 + .004*sin(step*6)
      for(const [i,anchor] of fringe.entries()) {
        anchor.rotation.z=-f.swing*1.58 + .079*sin(time*2.52+i*.7)
        anchor.rotation.x=sin(time*2.2+i*.36)*.104 - f.v*.074
      }
      flag.rotation.y=-.7 + sin(time*2.28)*.32
      flag.rotation.z=.07*sin(time*3.85)
    }
  }
}

export function procession(scene,mat) {
  const people=[]
  for (let i=0;i<6;i++) {
    const p=group(scene), b=new Batch(), shirt=[red,0x278476,0x295675,red,0xf1ae47,0x307c8a][i]
    b.box(shirt,0,1.027,0,.467,.696,.33)
    b.box(0x572723,0,.865,0,.481,.083,.35)
    b.ball(0xe0ab80,0,1.58,0,.164,.206,.184)
    b.ball(0x382424,0,1.684,0,.179,.157,.19)
    b.rod(red,0,1.65,0,0,1.73,0,.189)
    b.rod(red,0,1.324,0,0,1.406,0,.211)
    for(const d of [-1,1]) {
      b.rod(shirt,d*.212,1.297,0,d*.338,1.086,-.11,.093)
      b.rod(0xe0ab80,d*.338,1.086,-.11,d*.337,1.24,-.25,.069)
      const limb=new Batch()
      limb.rod(ink,0,0,0,0,-.634,0,.092)
      limb.box(0x352720,0,-.678,-.038,.176,.132,.271)
      const leg=limb.mesh(p,mat)
      leg.position.set(d*.128,.75,0)
      leg.userData.leg=d
    }
    if(i===0||i===1||i===4) {
      b.rod(wood,.327,.63,-.248,.327,3.867,-.248,.036)
      b.ball(brass,.327,3.862,-.248,.089)
      if (i===4) {
        b.rod(brass,.327,3.061,-.248,.327,3.531,-.248,.909,12,true)
        b.rod(red,.327,3.006,-.248,.327,3.134,-.248,.902,12)
      } else {
        const x=i===0?-.126:.775
        b.box(i===0?vermilion:brass,x,3.06,-.25,.858,1.308,.04)
        for(const side of [-1,1]) b.box(gold,x,3.06+.59*side,-.25,.869,.069,.067)
        b.box(i===0?gold:red,x,3.06,-.25,.385,.385,.066,0,0,PI*.25)
        b.rod(wood,x-.49,3.742,-.25,x+.49,3.742,-.25,.027)
      }
    } else if (i===2) {
      b.rod(red,0,.77,-.376,0,1.153,-.376,.33,12)
      b.rod(gold,0,1.104,-.376,0,1.194,-.376,.344,12)
    } else b.rod(brass,-.335,.903,-.248,-.335,.903,-.31,.281,15)
    b.mesh(p,mat)
    people.push(p)
  }
  return f => {
    people.forEach((p,i)=>{
      const s=f.lead+2.01*(i>>1)
      const phase=s*4.59+i*.88
      p.position.set(road(s)+routeOffset(s,f.lap)+(i%2?1:-1)*.784,hill(s)+.027*Math.abs(sin(phase)),-s)
      p.rotation.y=-yaw(s)
      for(const child of p.children) if(child.userData.leg) child.rotation.x=child.userData.leg*sin(phase)*.499
    })
  }
}
