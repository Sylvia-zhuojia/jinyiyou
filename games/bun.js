import * as T from 'three'
import { PI, sin, cos, clamp, shape, lathe, tube, ball, group, material, grain, desk, bake, texture } from './craft.js'

const tau=2*PI
const palette=[
  ['胭脂','#bc262d'],['桃粉','#ed7c7d'],['杏黄','#efa42c'],['叶绿','#60944d'],['米白','#ffedcb']
]
const instructions={
  pinch:'捏一片花瓣，向外拉长，往侧边轻推。',
  stamp:'沿花瓣压出一道纹，轻点也能留下印子。',
  dye:'给花瓣点上喜欢的颜色。',
  move:'给两朵花挪个位置，蒸起来还会再长大。',
}
export function bamboo(scene) {
  const g=group(scene)
  const map=grain()
  const pale=material(0xffcb7a,.63,{map}),dark=material(0xa55c2b,.62,{map})
  const patina=material(0xd6984f,.67,{map}),flax=material(0xffdea0)
  const braid=texture(256,(ctx,size)=>{
    ctx.fillStyle='#926037'
    ctx.fillRect(0,0,size,size)
    for(let i=0;i<16;i++)for(let j=0;j<16;j++){
      ctx.save()
      ctx.translate(i*16+8,j*16+8)
      if((i+j)%2) ctx.rotate(PI/2)
      const grad=ctx.createLinearGradient(0,-8,0,8)
      grad.addColorStop(0,'#b9783b')
      grad.addColorStop(.15,'#e8ae62')
      grad.addColorStop(.75,'#d7994c')
      grad.addColorStop(1,'#915a2e')
      ctx.fillStyle=grad
      ctx.fillRect(-8,-7.5,16,15)
      ctx.restore()
    }
  })
  braid.colorSpace=T.SRGBColorSpace
  braid.repeat.set(3.8,3.8)
  const weave=material(0xffffff,.78,{map:braid,bumpMap:braid,bumpScale:.004})
  lathe(g,[[0,.01],[2.63,.01],[2.67,.044],[2.67,.449],[2.65,.48],[2.57,.483],[2.55,.45],[2.55,.14],[0,.14]],patina,0,0,0,96)
  shape(g,new T.CircleGeometry(2.565,96),weave,0,.148,0).rotation.x=-PI/2
  for(const y of [.08,.414]){
    lathe(g,[[2.66,0],[2.688,.008],[2.692,.044],[2.661,.05]],dark,0,y,0,100)
  }
  for(const y of [.134,.366,.455]){
    lathe(g,[[2.66,0],[2.69,.005],[2.69,.025],[2.664,.029]],pale,0,y,0,100)
  }
  lathe(g,[[2.675,.462],[2.67,.495],[2.553,.495],[2.55,.459]],pale,0,0,0,96)
  for(let i=0;i<12;i++){
    const hitch=group(g)
    hitch.rotation.y=i*tau/12
    for(const x of [-.038,0,.038])tube(hitch,flax,[[x,.05,2.678],[x,.284,2.687],[x,.494,2.676],[x,.504,2.56],[x,.38,2.54]],.014,9,6)
  }
  bake(g)
  const lid=group(scene)
  lathe(lid,[[0,0],[2.64,0],[2.726,.05],[2.726,.41],[2.65,.43],[2.57,.4],[0,.4]],patina,0,0,0,96)
  shape(lid,new T.CircleGeometry(2.57,96),weave,0,.415,0).rotation.x=-PI/2
  for(const h of [.05,.385])lathe(lid,[[2.72,h],[2.736,h+.016],[2.72,h+.044]],dark,0,0,0,96)
  for(const z of [-.045,0,.045])tube(lid,pale,[[-.42,.41,z],[-.27,.69,z],[.27,.69,z],[.42,.41,z]],.055)
  bake(lid)
  lid.visible=false
  return lid
}

export function cakeBase(scene,cream,p) {
  const g=group(scene)
  lathe(g,[[0,.15],[1.77,.15],[1.932,.18],[2.033,.26],[2.076,.408],[2.072,.51],[2,.62],[1.85,.69],[1.43,.718],[.82,.74],[0,.75]],cream,0,0,0,96)
  for(let i=0;i<52;i++){
    const a=i*tau/52
    const r=group(g)
    r.rotation.y=a
    ball(r,cream,0,.517,2.005,.107,.18,.111,12).rotation.z=-.45
    ball(r,i%2?p.blush:cream,0,.664,1.99,.094,.069,.071,12).rotation.z=.45
  }
  for(let i=0;i<2;i++){
    const pts=Array.from({length:361},(_,j)=>{
      const a=j*PI/180,d=1.906+.037*cos(36*a+i*PI)
      return [d*sin(a),.696+.039*sin(36*a+i*PI),d*cos(a)]
    })
    tube(g,i?p.peach:cream,pts,.053,490,7)
  }
  for(let k=0;k<10;k++){
    const angle=k*PI/5+.314
    const d=group(g)
    d.rotation.y=angle
    ball(d,p.jujube,0,.753,1.674,.082,.092,.116)
    for(const s of [-1,1]){
      ball(d,p.leaf,s*.157,.745,1.69,.071,.059,.137).rotation.y=-s*.97
      tube(d,p.sage,[[s*.062,.778,1.725],[s*.146,.806,1.688],[s*.255,.76,1.626]],.008,8,5)
      tube(d,p.cream,[[s*.02,.747,1.536],[s*.132,.752,1.549],[s*.277,.747,1.649],[s*.408,.742,1.611],[s*.421,.738,1.54],[s*.336,.743,1.543],[s*.356,.741,1.589]],.031,20,6)
      ball(d,p.gold,s*.438,.756,1.656,.037,.031,.038,10)
    }
    ball(d,p.gold,0,.839,1.658,.024,.013,.035,10)
  }
  // Pinched wheat ears following the curve of the braided rim.
  for(const s of [-1,1]){
    const spray=group(g)
    spray.rotation.y=s>0?.1:PI+.1
    tube(spray,p.leaf,[[-.62,.737,1.19],[0,.752,1.317],[.644,.746,1.167]],.021)
    for(let j=-5;j<=5;j++){
      const grain=group(spray,j*.107,.761,1.316-.42*(j*.107)**2)
      grain.rotation.y=.08*j
      for(const side of [-1,1]){
        const a=ball(grain,j%3?p.gold:p.peach,0,0,.078*side,.05,.051,.104,12)
        a.rotation.y=side*.84
        tube(grain,p.cream,[[-.05,.034,.04*side],[0,.05,.074*side],[.054,.03,.12*side]],.008,5,4)
      }
    }
  }
  bake(g)
}

// Mesh coordinates are retained through every edit and through the rise.
function petal(parent,mat,angle,inner,index) {
  const radius=inner?.375:.657
  const shade=inner?'#ffdd94':(index?'#ffbaa2':'#ffaca1')
  const geo=new T.SphereGeometry(1,48,36)
  const v=geo.attributes.position
  const colors=new T.BufferAttribute(new Float32Array(v.count*3),3)
  const c=new T.Color(),tip=new T.Color(inner?'#e38f3e':(index?'#f28331':'#c83336'))
  for(let i=0;i<v.count;i++){
    const u=v.getX(i),y=v.getY(i),s=v.getZ(i),t=(s+1)*.5
    const width=(inner?.163:.207)*(.77+t*.47)
    const x=u*(1-.2*s*s)
    const rib=.066*Math.exp(-x*x*80)+.028*Math.exp(-((Math.abs(x)-.49)**2)*96)
    const groove=rib*(1-s*s)*Math.max(y,0)
    const frill=.024*cos(x*14+.14)*t*t
    const curl=.044*cos(s*PI)+.175*t*t+.103*u*u+frill
    v.setXYZ(i,width*u,y*(inner?.109:.154)+curl-groove,radius*t+frill*.54)
    c.set(shade).lerp(tip,.74*t*t).multiplyScalar(.85+.15*t-groove*2.9)
    colors.setXYZ(i,c.r,c.g,c.b)
  }
  geo.setAttribute('color',colors)
  geo.computeVertexNormals()
  const m=shape(parent,geo,mat,0,inner?.242:.116,0)
  m.rotation.y=angle
  m.userData={index,inner,original:v.array.slice()}
  return m
}

function bloom(scene,index,mat,p,petals){
  const g=group(scene,index?.68:-.68,.735,index?-.203:.203)
  const decor=group(g)
  for(let i=0;i<3;i++){
    const a=(index?1:-1)*1.59+(i-1)*.92
    const stem=group(decor)
    stem.rotation.y=a
    const leaf=ball(stem,p.leaf,0,.062,.503,.142,.082,.389,24)
    const v=leaf.geometry.attributes.position
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),z=v.getZ(i)
      v.setX(i,x*(1-.41*z+.071*cos(z*18)))
      v.setY(i,v.getY(i)+x*x*.57+z*z*.44-.2*Math.abs(x))
    }
    leaf.geometry.computeVertexNormals()
    tube(stem,p.sage,[[0,.135,.32],[0,.145,.52],[0,.142,.81]],.014,8,5)
    for(const d of [-1,1])for(let j=0;j<3;j++){
      const z=.44+j*.088
      tube(stem,p.sage,[[0,.145,z],[d*.046,.142,z+.052],[d*.081,.134,z+.086]],.008,6,4)
    }
  }
  ball(decor,p.gold,0,.351,0,.151,.119,.151)
  for(let i=0;i<14;i++){
    const a=i*tau/14
    ball(decor,p.jujube,.127*sin(a),.398,.127*cos(a),.023,.028,.023,10)
  }
  for(let i=0;i<7;i++)ball(decor,p.cream,.077*sin(i*tau/7),.453,.077*cos(i*tau/7),.017,.018,.017,9)
  for(let i=0;i<15;i++){
    const a=tau*(i+.5)/15
    const stalk=group(decor)
    stalk.rotation.y=a
    tube(stalk,p.gold,[[0,.318,.126],[.023,.351,.157],[.025,.394,.196]],.012,6,5)
    ball(stalk,p.gold,.025,.395,.196,.028,.033,.03,9)
  }
  bake(decor)
  for(let j=0;j<8;j++)petals.push(petal(g,mat,j*tau/8+index*.23,false,index))
  for(let j=0;j<5;j++)petals.push(petal(g,mat,j*tau/5+.34,true,index))
  return g
}

function record(m) {
  return {m,pos:m.geometry.attributes.position.array.slice(),colors:m.geometry.attributes.color.array.slice()}
}
function update(m){
  const {geometry:g}=m
  g.attributes.position.needsUpdate=true
  g.attributes.color.needsUpdate=true
  g.computeVertexNormals()
  g.computeBoundingSphere()
}

// Compare the edited outlines on the line that joins the flower centres.
function clearance(flowers,petals,detail=false) {
  const [a,b]=flowers.map(g=>g.position)
  const axis=b.clone().sub(a)
  const distance=axis.length()
  axis.normalize()
  const extents=[0,0],radius=[0,0]
  const pt=new T.Vector3()
  for(const pet of petals){
    const i=pet.userData.index
    const v=pet.geometry.attributes.position
    pet.updateMatrix()
    for(let j=0;j<v.count;j++){
      pt.fromBufferAttribute(v,j).applyMatrix4(pet.matrix)
      radius[i]=Math.max(radius[i],Math.hypot(pt.x,pt.z))
      extents[i]=Math.max(extents[i],(i?-1:1)*pt.dot(axis))
    }
  }
  const between=distance-(extents[0]+extents[1])*1.21
  const rim=Math.min(...flowers.map((g,i)=>1.92-Math.hypot(g.position.x,g.position.z)-radius[i]*1.21))
  return detail?{between,rim,radius}:Math.min(between,rim)
}

export default function mount(root,api) {
  const tier=api.level||1,quota=tier-1
  const w=desk(root,api,{game:'bun',label:'闻喜花馍蒸笼与两朵面花',center:.46,yaw:0,pitch:1.12,height:5.72,width:5.93})
  const {scene,button:btn,note,bar,animate}=w
  const meal=grain('meal')
  const dough=(color,colors=false)=>material(color,.74,{map:meal,bumpMap:meal,bumpScale:.019,roughnessMap:meal,vertexColors:colors})
  const p={cream:dough(0xffe9bd),blush:dough(0xf6a282),peach:dough(0xffc18a),jujube:dough(0x9f2015),
    gold:dough(0xffb72c),leaf:dough(0x54914c),sage:dough(0x9db854)}
  const lid=bamboo(scene)
  cakeBase(scene,p.cream,p)
  const petals=[],flour=dough(0xffffff,true)
  const flowers=[0,1].map(i=>bloom(scene,i,flour,p,petals))
  // The two diagonal seats are a placement exercise, not a prescribed pattern.
  const seats=[-1,1].map(s=>new T.Vector3(s*.79,.735,s*.436))
  const offSeat=i=>tier===2&&flowers[i].position.distanceTo(seats[i])>.129
  const spaceOk=()=>!flowers.some((_,i)=>offSeat(i))&&clearance(flowers,petals)>=0
  const outline=group(scene)
  const rings=flowers.map((g,i)=>{
    function circle(r,color){
      const mesh=shape(outline,new T.TorusGeometry(r,.014,8,96),new T.MeshBasicMaterial({color,depthTest:false,depthWrite:false,transparent:true,opacity:.86}))
      mesh.castShadow=mesh.receiveShadow=false
      mesh.rotation.x=PI/2
      mesh.renderOrder=12
      return mesh
    }
    const goal=circle(.13,0xfff9cd),ghost=circle(1,0x247762)
    goal.position.copy(seats[i]);goal.position.y=1.168
    goal.visible=tier===2
    return {ghost,goal}
  })
  function previewGap(live=false){
    outline.visible=tool==='move'&&phase==='raw'&&tier>1
    if(!outline.visible)return
    const {between,rim,radius}=clearance(flowers,petals,true)
    rings.forEach(({ghost,goal},i)=>{
      ghost.position.copy(flowers[i].position);ghost.position.y=1.035
      ghost.scale.setScalar(radius[i]*1.21)
      ghost.material.color.set(between<0||rim<0?0xba4125:0x116854)
      goal.material.color.set(offSeat(i)?0x553118:0xffffdd)
    })
    if(live)note(spaceText(between,rim))
  }
  function spaceText(between,rim){
    if(offSeat(0)||offSeat(1))return offSeat(0)?'拖左花心进左上小圈，外圈预示蒸后大小。':'拖右花心进右下小圈，外圈预示蒸后大小。'
    return between<0?'两花蒸后会相挤，再分开些。':rim<0?'快压住绞边了，往中间挪。':'留隙合适，可以上笼。'
  }
  const steamWisp=texture(128,(ctx,n)=>{
    const haze=ctx.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2)
    haze.addColorStop(0,'#fff9f3ea');haze.addColorStop(1,'#fff9f300')
    ctx.fillStyle=haze;ctx.fillRect(0,0,n,n)
  })
  const steamPuffs=Array.from({length:11},()=>{
    const m=new T.Sprite(new T.SpriteMaterial({map:steamWisp,depthWrite:false,transparent:true}))
    scene.add(m);m.visible=false
    return m
  })
  const history=[]
  let tool='pinch',color=0,phase='raw',won=false,unsteamed=false
  const used=new Set()
  const seen=new Set()
  const lessons={pinch:'form',stamp:'detail',dye:'dye',move:'space'}
  const tools=[['pinch','捏瓣','Hand'],['stamp','压纹','Pencil'],['dye','点色','Paintbrush'],['move','移花','Move']]
  function colorsAt(i){
    return new Set(petals.filter(m=>m.userData.index===i&&m.userData.dye!==undefined).map(m=>m.userData.dye))
  }
  function needed(i){
    const local=colorsAt(i),other=colorsAt(1-i)
    return [...other,...palette.keys()].find(c=>!local.has(c))
  }
  function nextBloom(k){
    if(tier===1||k==='move')return -1
    if(k==='dye'&&tier===3){
      const left=colorsAt(0),right=colorsAt(1)
      if(left.size<2)return 0
      return [...left].filter(c=>right.has(c)).length>=2?-1:1
    }
    return flowers.findIndex((g,i)=>{
      const list=petals.filter(m=>m.userData.index===i&&m.userData[k]!==undefined)
      return (k==='dye'?new Set(list.map(m=>m.userData.dye)).size:list.length)<quota
    })
  }
  function waiting(k){return !used.has(k)||nextBloom(k)!==-1||(k==='move'&&!spaceOk())}
  const nextTool=()=>tools.findIndex(([k])=>waiting(k))
  function request(){
    const i=nextTool()
    if(tier===1||i===-1)return ''
    const [k,label]=tools[i],idx=nextBloom(k)
    if(k==='move'&&tier>1){
      const {between,rim}=clearance(flowers,petals,true)
      return spaceText(between,rim)
    }
    if(idx===-1)return clearance(flowers,petals)<0?'移花留隙，别让两花相挤。':'挪妥面花，再上笼。'
    const completed=petals.filter(m=>m.userData.index===idx&&m.userData[k]!==undefined)
    const usedColors=new Set(completed.map(m=>m.userData.dye))
    const side=flowers[idx].position.x<flowers[1-idx].position.x?'左':'右'
    if(tier===3&&k==='dye'){
      const match=[...colorsAt(0)].filter(c=>colorsAt(1).has(c)).length
      return side+'花 · '+(idx===0?'任选两色 '+usedColors.size:'配齐同色 '+match)+' / 2 · 试试'+palette[needed(idx)][0]+'点另一瓣'
    }
    if(k==='dye'&&usedColors.has(color))return side+'花 · 换一种颜色，点在另一瓣上'
    return side+'花 · '+label+' '+(k==='dye'?usedColors.size:completed.length)+' / '+quota+
      (k==='dye'?' 色':' 瓣')+(completed.length?' · 换一瓣':'')
  }
  function tutorial(){
    if(phase==='finished')return api.guide?.(5)
    if(phase==='crowded')return api.guide?.(3,'[data-op=back]')
    const i=nextTool()
    if(i<0)return api.guide?.(4,'[data-op=steam]')
    const active=tools[i][0]
    if(tool!==active)return api.guide?.(i,'[data-op="'+active+'"]')
    const desired=nextBloom(active)
    if(desired!==-1&&active==='dye'&&quota===2&&(colorsAt(desired).has(color)||desired===1&&!colorsAt(0).has(color)))
      return api.guide?.(i,'[data-op=color'+needed(desired)+']')
    api.guide?.(i,()=>{
      const distance=flower=>Math.hypot(flower.position.x,flower.position.z)
      const rimIssue=i===3&&clearance(flowers,petals,true).rim<0
      const idx=desired!==-1?desired:offSeat(0)?0:offSeat(1)?1:i===3&&(rimIssue?distance(flowers[1])>distance(flowers[0]):distance(flowers[0])>distance(flowers[1]))?1:0
      const bloom=flowers[idx]
      let pet=desired!==-1&&petals.find(m=>m.userData.index===desired&&!m.userData.inner&&m.userData[active]===undefined)
      if(!pet&&desired!==-1&&active==='dye'){
        const own=petals.filter(m=>m.userData.index===desired)
        pet=own.find(m=>!m.userData.inner&&(!colorsAt(1-desired).has(m.userData.dye)||own.some(n=>n!==m&&n.userData.dye===m.userData.dye)))
      }
      const spot=pet?pet.localToWorld(new T.Vector3(0,.218,.513)):bloom.localToWorld(new T.Vector3(i===3?0:-.365,i===3?.465:.278,i===3?0:.365))
      const pt=w.project(spot)
      if(i===3||i===0){
        const target=spot.clone()
        if(i===3){
          const other=flowers[1-idx].position
          const away=bloom.position.clone().sub(other)
          if(away.lengthSq()<.001)away.set(idx?1:-1,0,0)
          target.copy(away.normalize().multiplyScalar(.905))
          if(offSeat(idx))target.copy(seats[idx])
          target.y=spot.y
        }else target.add(new T.Vector3(-.065,0,.08))
        const to=w.project(target)
        return {...pt,toX:to.x,toY:to.y}
      }
      return pt
    })
  }
  function panel(){
    previewGap()
    w.title('闻喜 · 乔迁礼',phase==='raw'?'双花迎新居':phase==='crowded'?'花瓣挤住了':'双花出笼')
    if(phase!=='raw'){
      const {between,rim}=clearance(flowers,petals,true)
      note(phase==='crowded'?(between<rim?'两朵花挨得太近，挪开一点再试。':'花瓣压住了绞边，往中心收一点。'):'双花舒展，压出的褶还在。',phase==='crowded')
      bar.innerHTML=btn('compare',unsteamed?'看成品':'看生坯','Eye')+btn('back','回到蒸前','Undo2','ci-main')
      tutorial()
      return
    }
    const buttons=tools.map(([op,label,icon])=>btn(op,label,icon,op===tool?'ci-on':'')).join('')
    const shades=palette.map(([name,c],i)=>'<button type="button" style="--pigment:'+c+'" class="ci-swatch '+(i===color?'ci-active':'')+'" aria-label="'+name+'" title="'+name+'" data-op="color'+i+'">'+(i===color?api.icon('Check',16):'')+'</button>').join('')
    bar.innerHTML='<div class="ci-ops">'+buttons+'</div><div class="ci-break"></div><div class="ci-ops">'+shades+'</div><div class="ci-ops">'+btn('undo','撤回一步','Undo2','ci-icon')+btn('steam','上笼','CookingPot','ci-main')+'</div>'
    bar.querySelector('[data-op=undo]').disabled=!history.length
    note(request()||instructions[tool])
    tutorial()
  }
  function remember(entry){
    if(entry.m&&tier>1){
      entry.op=tool
      entry.old=entry.m.userData[tool]
      entry.m.userData[tool]=tool==='dye'?color:true
    }
    entry.before=[...used]
    history.push(entry)
    if(history.length>45)history.shift()
    used.add(tool)
    bar.querySelector('[data-op=undo]').disabled=false
  }
  function undo(){
    const entry=history.pop()
    if(!entry)return
    used.clear()
    entry.before.forEach(k=>used.add(k))
    if(entry.flower)entry.flower.position.copy(entry.pos)
    else {
      if(entry.op)entry.m.userData[entry.op]=entry.old
      entry.m.geometry.attributes.position.array.set(entry.pos)
      entry.m.geometry.attributes.color.array.set(entry.colors)
      update(entry.m)
    }
    panel()
  }
  function dye(m) {
    const colors=m.geometry.attributes.color,v=m.geometry.attributes.position
    const tint=new T.Color(palette[color][1]),pale=new T.Color('#ffebbe')
    const c=new T.Color()
    for(let i=0;i<v.count;i++){
      const depth=clamp(v.getZ(i)/(m.userData.inner?.38:.65),0,1)
      c.copy(pale).lerp(tint,.63+.37*depth)
      colors.setXYZ(i,c.r,c.g,c.b)
    }
    colors.needsUpdate=true
  }
  function stamp(m,local) {
    const v=m.geometry.attributes.position
    const base=m.userData.original
    for(let i=0;i<v.count;i++){
      const dx=v.getX(i)-local.x,dy=v.getY(i)-local.y,dz=v.getZ(i)-local.z
      const d=dx*dx+dy*dy*.39+dz*dz
      const ridge=.017*Math.exp(-((Math.sqrt(d)-.093)**2)/.00057)
      if(d<.022)v.setY(i,clamp(v.getY(i)-.075*Math.exp(-d/.0022)+ridge,base[i*3+1]-.096,base[i*3+1]+.079))
    }
    update(m)
  }
  function pinch(d,delta) {
    const v=d.m.geometry.attributes.position,base=d.m.userData.original
    for(let i=0;i<v.count;i++){
      const j=i*3,a=d.saved.pos
      const dx=a[j]-d.start.x,dz=a[j+2]-d.start.z
      const f=Math.exp(-(dx*dx+dz*dz)/.057)*clamp(base[j+2]*5,0,1)
      const x=a[j]+f*(delta.x-.24*dx)
      const z=a[j+2]+f*delta.z
      v.setXYZ(i,clamp(x,base[j]-.14,base[j]+.14),
        Math.min(base[j+1]+.113,a[j+1]+.054*f),
        clamp(z,base[j+2]-.095,base[j+2]+.142))
    }
    update(d.m)
  }
  const plane=new T.Plane(new T.Vector3(0,1,0),0)
  const contact=ray=>ray.ray.intersectPlane(plane,new T.Vector3())
  w.down=(ray,d)=>{
    if(phase!=='raw')return
    const on=ray.intersectObjects(petals,false)[0]
    if(tool==='move'){
      const hit=ray.intersectObjects(flowers,true)[0]
      if(!hit)return
      const point=hit.point
      d.flower=hit.object
      while(!flowers.includes(d.flower))d.flower=d.flower.parent
      d.pos=d.flower.position.clone()
      plane.constant=-point.y
      d.start=contact(ray)
      return tool
    }
    if(!on)return
    d.m=on.object
    d.saved=record(d.m)
    d.start=d.m.worldToLocal(on.point.clone())
    plane.constant=-on.point.y
    if(tool==='dye')dye(d.m)
    else if(tool==='stamp')stamp(d.m,d.start)
    else pinch(d,{x:0,z:.068})
    w.invalidate()
    return tool
  }
  w.move=(ray,d)=>{
    if(d.mode==='move'){
      const delta=contact(ray).sub(d.start)
      const v=d.flower.position.copy(d.pos).add(delta)
      const r=Math.hypot(v.x,v.z)
      if(r>1.045){v.x*=1.045/r;v.z*=1.045/r}
      v.y=.735
      previewGap(true)
    } else if(d.mode==='pinch'){
      const delta=d.m.worldToLocal(contact(ray)).sub(d.start)
      delta.clampLength(0,.13)
      pinch(d,delta)
    } else if(d.mode==='stamp'){
      const on=ray.intersectObject(d.m)[0]
      if(on){
        const pt=d.m.worldToLocal(on.point)
        if(pt.distanceTo(d.start)>.023){stamp(d.m,pt);d.start=pt}
      }
    }
  }
  w.up=(ray,d)=>{
    if(!d.mode){
      if(phase==='raw'&&Math.hypot(d.dx,d.dy)<6)note(tool==='move'?'花心和花瓣都能带着整朵花移位。':'压花和点色要落在花瓣上，花心留作花蕊。',true)
      return
    }
    if(d.mode==='move'){
      if(d.pos.distanceTo(d.flower.position)<.005){d.flower.position.copy(d.pos);note('两朵花之间还要给发面留些空隙。');return}
      remember({flower:d.flower,pos:d.pos})
    }else{
      const a=d.m.geometry.attributes
      const changed=d.mode==='dye'?a.color.array.some((x,i)=>Math.abs(x-d.saved.colors[i])>.005):a.position.array.some((x,i)=>Math.abs(x-d.saved.pos[i])>.003)
      if(!changed){w.cancel(d);note(d.mode==='dye'?'这片花瓣已经染过这个颜色。':'这里的褶已到头，换一处试试。');return}
      remember(d.saved)
    }
    api.tone(d.mode==='dye'?587:392,.09,.035)
    if(!seen.has(d.mode)){
      seen.add(d.mode)
      api.learn?.(lessons[d.mode])
    }
    const next=tools.slice(0,3).find(([k])=>waiting(k))
    const gap=clearance(flowers,petals)
    const {between,rim}=clearance(flowers,petals,true)
    note(next?request()||'下一道 · '+next[1]+'。'+instructions[next[0]]:tier>1?spaceText(between,rim):gap<0?(between<rim?'蒸后可能挤在一起，试试把两花向外挪。':'花瓣快碰到绞边了，往里收一点。'):'花瓣留足了空隙，可以上笼了。')
    tutorial()
  }
  w.cancel=d=>{
    if(d.mode==='move'){d.flower.position.copy(d.pos);previewGap()}
    else if(d.saved){
      d.m.geometry.attributes.position.array.set(d.saved.pos)
      d.m.geometry.attributes.color.array.set(d.saved.colors)
      update(d.m)
    }
  }
  function rise(t){
    flowers.forEach(g=>g.scale.set(1+.21*t,1+.35*t,1+.21*t))
    flour.color.setRGB(1,1-.085*t,1-.19*t)
    flour.roughness=.74-.23*t
  }
  function steam(){
    const missing=tools.filter(([k])=>k==='move'?!used.has(k)&&clearance(flowers,petals)>=0:waiting(k))
    if(missing.length){
      tool=missing[0][0]
      panel()
      note(request()||'还差'+missing.map(([k,name])=>name).join('、')+'。'+instructions[tool],true)
      return
    }
    if(offSeat(0)||offSeat(1)){tool='move';panel();return}
    const gap=clearance(flowers,petals)
    outline.visible=false
    lid.visible=true
    note('等一等，让面花慢慢发起来。')
    const profile={...w.view}
    animate(2130,(e,t)=>{
      const k=clamp(t*3.4,0,1)
      w.view.pitch=profile.pitch+(.98-profile.pitch)*k
      w.view.zoom=profile.zoom+(1-profile.zoom)*k
      const open=clamp(Math.max(1-t*3.2,(t-.63)*2.72),0,1)
      lid.position.set(open*6,.92+open*4.6,-open)
      lid.rotation.z=-open*.84
      rise(clamp((t-.27)*1.6,0,1))
      steamPuffs.forEach((m,i)=>{
        const k=clamp((t-.49-.015*i)*3,0,1)
        m.visible=k>0&&k<1
        m.position.set((1.9-.71*k)*cos(i*2.4+k*.44),1+k*2.03,(1.97-.52*k)*sin(i*2.4))
        m.scale.set(.52+k*.87,1.27+k,1)
        m.material.opacity=.53*sin(k*PI)
      })
    },()=>{
      lid.visible=false
      phase=gap<0?'crowded':'finished'
      api.learn?.('steam')
      panel()
      w.draw()
      if(phase==='finished'&&!won){
        won=true
        api.tone(659,.36)
        api.win('捏瓣、压纹、点色，蒸出一份双花乔迁礼。',w.canvas)
      }else if(phase==='crowded')api.tone(262,.18,.055)
    })
  }
  w.action=op=>{
    if(op==='compare'){
      unsteamed=!unsteamed
      animate(430,t=>rise(unsteamed?1-t:t),panel)
    }else if(op==='back'){
      unsteamed=false
      phase='raw'
      tool='move'
      rise(0)
      panel()
    }else if(op==='steam')steam()
    else if(op==='undo')undo()
    else if(op.startsWith('color')){
      color=Number(op.slice(5))
      tool='dye'
      panel()
    }else if(Object.hasOwn(instructions,op)){
      tool=op
      panel()
    }
  }
  panel()
  return w.dispose
}
