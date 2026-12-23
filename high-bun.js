import * as T from 'three'
import {PI, sin, cos, clamp, desk, shape, group, ball, tube, material, grain, texture, bake} from './games/craft.js'
import {bamboo,cakeBase} from './games/bun.js'
import {bunData} from './high-bun-data.js'
import './high-bun.css'

const palette=[['胭脂','#c32736'],['杏黄','#f79d14'],['桃粉','#ee7487'],['青绿','#599044']]
const tau=PI*2
const sizeNames=['短','中','长']
const lengths=[.72,.935,1.15]
function petal(parent,angle,count,mat){
  const geom=new T.SphereGeometry(1,48,36),v=geom.attributes.position
  const colors=new T.BufferAttribute(new Float32Array(v.count*3),3)
  const weights=[]
  for(let i=0;i<v.count;i++){
    const x=v.getX(i),y=v.getY(i),z=v.getZ(i),r=(z+1)/2
    const curl=.125*x*x+.152*r*r+.036*sin(PI*r)
    const lip=.046*r*r*cos(12*x)
    const groove=(.107*Math.exp(-x*x*76)+.053*Math.exp(-((Math.abs(x)-.48)**2)*138))*y*(1-z*z)
    v.setXYZ(i,x*(count===6?.33:.258)*(.71+.52*r),curl+lip+.197*y-groove,.09+.89*r+.5*lip)
    weights.push([.25+.75*r**.75,.96-Math.max(0,groove)*2.4])
  }
  geom.setAttribute('color',colors)
  geom.computeVertexNormals()
  const mesh=shape(parent,geom,mat,0,.154,0)
  mesh.rotation.y=angle
  return {mesh,weights,size:1,dye:-1}
}
function paint(b,index){
  const c=new T.Color(),pale=new T.Color('#fff0ce')
  const tint=new T.Color(index<0?'#f6d395':palette[index][1])
  const attr=b.mesh.geometry.attributes.color
  b.weights.forEach(([w,shade],i)=>{
    c.copy(pale).lerp(tint,w).multiplyScalar(shade)
    attr.setXYZ(i,c.r,c.g,c.b)
  })
  attr.needsUpdate=true
  b.dye=index
}
function stretch(b,length){
  // The dough pulls thinner as the tip is drawn out.
  const inv=Math.sqrt(.935/length)
  b.mesh.scale.set(inv**.6,inv,length)
}
function flower(scene,x,scale,count,p,sign){
  const g=group(scene,x,.72,0),decor=group(g)
  g.scale.setScalar(scale)
  for(let i=0;i<count;i++){
    const leaf=group(decor)
    leaf.rotation.y=(i+.5)*tau/count
    const m=ball(leaf,p.leaf,0,.052,.727,.19,.095,.482,22)
    const v=m.geometry.attributes.position
    for(let j=0;j<v.count;j++){
      const z=v.getZ(j),a=v.getX(j)
      v.setX(j,a*(.93-.31*z+.064*sin(22*z)))
      v.setY(j,v.getY(j)+a*a*.73+z*z*.63)
    }
    m.geometry.computeVertexNormals()
    tube(leaf,p.sage,[[0,.147,.6],[0,.155,.89],[0,.115,1.19]],.014)
    for(const s of [-1,1])for(let j=0;j<3;j++){
      const z=.77+.092*j
      tube(leaf,p.sage,[[0,.15,z],[s*.07,.156,z+.046],[s*.104,.141,z+.091]],.009,6,5)
    }
    tube(leaf,p.cream,[[0,.184,.33],[-.133,.191,.48],[-.112,.19,.677],[0,.179,.761],[.112,.19,.677],[.133,.191,.48],[0,.184,.33]],.053,32,8)
    ball(leaf,p.jujube,0,.206,.542,.095,.112,.153,20).rotation.x=-.17
    for(const side of [-1,1])tube(leaf,p.cream,[[side*.16,.156,.425],[side*.177,.16,.57],[side*.106,.155,.72],[0,.148,.808]],.026,12,7)
  }
  ball(decor,p.gold,0,.39,0,.306,.157,.306)
  ball(decor,p.jujube,0,.523,0,.161,.132,.167)
  for(let i=0;i<14;i++){
    const stem=group(decor)
    stem.rotation.y=tau*i/14
    tube(stem,p.blush,[[0,.342,.16],[0,.47,.312],[0,.506,.317]],.024,9,6)
    ball(stem,p.gold,0,.515,.31,.046,.051,.046,12)
    ball(stem,p.cream,0,.527,.218,.032,.036,.032,10)
  }
  bake(decor)
  const petals=Array.from({length:count},(_,i)=>petal(g,PI-sign*i*tau/count,count,p.flour))
  return {g,petals}
}

export function highBun(root,game,api){
  const pair=api.level===5,count=pair?8:6
  const {title}=bunData.bun[api.level-4]
  const w=desk(root,api,{game:'bun banquet',label:title+'，手捏面瓣、点水色',center:.81,yaw:0,pitch:1.33,height:5.49,width:5.61})
  const {scene,button:btn,bar,note}=w
  const meal=grain('meal')
  const flour=(color,vertexColors=false)=>material(color,.76,{map:meal,bumpMap:meal,bumpScale:.014,vertexColors})
  const p={cream:flour(0xffe9bd),blush:flour(0xf6a282),peach:flour(0xffc18a),jujube:flour(0x9f2015),
    gold:flour(0xffb72c),leaf:flour(0x54914c),sage:flour(0x9db854),flour:flour(0xffffff,true)}
  const lid=bamboo(scene)
  cakeBase(scene,p.cream,p)
  const scale=pair?.62:1.06
  const work=flower(scene,pair?.814:0,scale,count,p,1)
  const example=pair?flower(scene,-.814,scale,count,p,-1):null
  const forms=pair?[2,0,2,0,0,2,0,2]:[2,0,2,0,2,0]
  const dyes=pair?[0,1,2,3,1,0,3,2]:[0,1,0,1,0,1]
  work.petals.forEach((b,i)=>{
    stretch(b,lengths[1])
    paint(b,-1)
    if(example){
      const twin=example.petals[i]
      stretch(twin,lengths[forms[i]])
      paint(twin,dyes[i])
    }
  })
  const flowers=example?[work,example]:[work]
  const targets=flowers.flatMap(f=>f.petals.map(b=>b.mesh))
  const cursors=flowers.map(()=>{
    const g=group(scene)
    for(const [color,radius,thickness] of [[0xfff6da,.129,.02],[0x18453a,.099,.018]]){
      const ring=shape(g,new T.TorusGeometry(radius,thickness,8,36),new T.MeshBasicMaterial({color,depthTest:false,depthWrite:false}))
      ring.rotation.x=PI/2
      ring.renderOrder=20
      ring.castShadow=ring.receiveShadow=false
    }
    return g
  })
  const indicator=document.createElement('div')
  indicator.className='hb-count'
  bar.before(indicator)
  const history=[]
  let challenge=false,peek=false,mistakes=0
  let mode='pinch',current=0
  const isShape=()=>mode==='pinch'
  const hit=i=>isShape()?work.petals[i].size===forms[i]:work.petals[i].dye===dyes[i]
  const done=()=>work.petals.every((_,i)=>hit(i))
  const select=i=>{current=(i+count)%count}
  function next(){
    for(let step=1;step<count;step++){
      const i=(current+step)%count
      if(!hit(i)){select(i);break}
    }
  }
  function highlight(){
    flowers.forEach((f,j)=>{
      const {mesh}=f.petals[current]
      const cursor=cursors[j]
      cursor.position.copy(mesh.localToWorld(new T.Vector3(0,.276,.738)))
      cursor.scale.setScalar(pair?.75:1.1)
    })
  }
  function status(){
    const b=work.petals[current],n=work.petals.filter((_,i)=>hit(i)).length
    const goal=isShape()?sizeNames[forms[current]]+'瓣':palette[dyes[current]][0]
    const actual=isShape()?sizeNames[b.size]+'瓣':palette[b.dye]?.[0]||'未点色'
    const step=isShape()?'捏形':'点色'
    w.title('闻喜 · '+(pair?'婚嫁':'寿诞')+'礼',title)
    Object.assign(bar.dataset,{mode,index:String(current),progress:String(n),length:String(b.size)})
    if(challenge)Object.assign(bar.dataset,{forms:forms.join(),dyes:dyes.join()})
    indicator.textContent=challenge&&!peek&&n<count?step+' '+n+' / '+count+'　'+(current+1)+' 号 · '+actual+'　失手 '+mistakes:step+' '+n+' / '+count+'　'+(n===count?'齐了':(current+1)+' 号 · '+actual+' → '+goal)
    if(challenge&&!peek&&!done())note(isShape()?'看左花圈中的长短，右边也捏成一样。':'照左花的颜色点右花。点左花能选对应瓣。')
    else if(done())note(isShape()?'面花成形了，接下来点上水色。':'水色点齐了。上笼后，面花会更饱满。')
    else if(isShape())note(pair?'两朵花左右对称。点左花找对应瓣，拖右花捏形。':'向外拉长，往花心收短。六瓣一长一短轮着捏。')
    else note(pair?'对照左花，给右花的对应瓣点上同色。':'给长瓣点胭脂，短瓣点杏黄。')
    highlight()
  }
  function panel(){
    status()
    const opts=isShape()?btn('shorter','收短','Minus')+btn('longer','拉长','Plus'):
      palette.slice(0,pair?4:2).map(([name,color],i)=>'<button data-op="color'+i+'" style="--tint:'+color+'" class="hb-color">'+name+'</button>').join('')
    bar.innerHTML='<div class="ci-ops">'+btn('prev','上一瓣','ChevronLeft','ci-icon')+opts+btn('next','下一瓣','ChevronRight','ci-icon')+'</div><div class="ci-ops">'+(pair&&!history.length?btn('remix','换花样','Shuffle'):challenge?btn('peek',peek?'藏提示':'看提示','Eye'):'')+btn('undo','撤回','Undo2','ci-icon')+(isShape()?btn('dye','点色','Paintbrush','ci-main'):btn('steam','上笼','CookingPot','ci-main'))+'</div>'
    bar.querySelector('[data-op=undo]').disabled=!history.length
    if(isShape()){
      bar.querySelector('[data-op=shorter]').disabled=work.petals[current].size===0
      bar.querySelector('[data-op=longer]').disabled=work.petals[current].size===2
    }
  }
  function apply(size,dye){
    const b=work.petals[current]
    if(size===b.size&&dye===b.dye){stretch(b,lengths[size]);panel();return}
    history.push({current,mode,size:b.size,dye:b.dye})
    if(history.length>80)history.shift()
    b.size=size
    stretch(b,lengths[size])
    if(b.dye!==dye)paint(b,dye)
    const match=hit(current)
    if(challenge&&!match)mistakes++
    if(match){peek=false;next()}
    panel()
    if(!match)note(isShape()?(forms[current]>size?'这一瓣再往外拉一些。':'这一瓣要往花心收一些。'):'这一瓣还没配上色，可以再点一次。',true)
    api.tone(match?done()?784:587:294,.145,.047)
  }
  function undo(){
    if(!history.length)return
    const entry=history.pop()
    mode=entry.mode
    select(entry.current)
    const b=work.petals[current]
    b.size=entry.size
    stretch(b,lengths[b.size])
    paint(b,entry.dye)
    panel()
  }

  const plane=new T.Plane(new T.Vector3(0,1,0),0)
  const under=ray=>ray.ray.intersectPlane(plane,new T.Vector3())
  w.down=(ray,d)=>{
    if(mode==='cooked'||mode==='steam')return
    const obj=ray.intersectObjects(targets,false)[0]?.object
    if(!obj)return
    const idx=targets.indexOf(obj)
    select(idx%count)
    panel()
    w.invalidate()
    if(!isShape()||idx>=count)return 'select'
    d.b=work.petals[current]
    d.direction=new T.Vector3(sin(obj.rotation.y),0,cos(obj.rotation.y))
    plane.constant=-obj.localToWorld(new T.Vector3(0,.27,.738)).y
    d.from=under(ray)
    return 'pinch'
  }
  function pulled(ray,d){
    const change=under(ray).sub(d.from).dot(d.direction)/scale
    return clamp(lengths[d.b.size]+change,.682,1.198)
  }
  w.move=(ray,d)=>{
    if(d.mode!=='pinch')return
    const z=pulled(ray,d)
    stretch(d.b,z)
    highlight()
    note(z<.827?'收成短瓣':z>1.043?'捏成长瓣':'往外拉长，往花心收短。')
  }
  w.up=(ray,d)=>{
    if(d.mode!=='pinch')return
    const z=pulled(ray,d)
    apply(z<.827?0:z>1.043?2:1,d.b.dye)
  }
  w.cancel=d=>{
    if(d.b){stretch(d.b,lengths[d.b.size]);panel()}
  }
  function steam(){
    const haze=texture(128,(ctx,n)=>{
      const grad=ctx.createRadialGradient(64,64,0,64,64,64)
      grad.addColorStop(0,'#fffaf2e8')
      grad.addColorStop(1,'#fffbf000')
      ctx.fillStyle=grad
      ctx.fillRect(0,0,n,n)
    })
    const steam=Array.from({length:11},()=>{
      const puff=new T.Sprite(new T.SpriteMaterial({map:haze,transparent:true,depthWrite:false}))
      scene.add(puff)
      return puff
    })
    mode='steam'
    bar.replaceChildren()
    indicator.textContent='蒸制中'
    note('面花在笼里慢慢发起来了。')
    cursors.forEach(c=>c.visible=false)
    lid.visible=true
    const before={...w.view}
    function rise(t){
      for(const f of flowers)f.g.scale.set(scale*(1+.105*t),scale*(1+.31*t),scale*(1+.105*t))
      p.flour.roughness=.76-.27*t
      p.flour.color.setRGB(1,1-.072*t,1-.155*t)
    }
    w.animate(2150,(e,t)=>{
      const k=clamp(t*3.5,0,1)
      w.view.pitch=before.pitch+(.97-before.pitch)*k
      w.view.zoom=before.zoom+(1-before.zoom)*k
      w.view.yaw=before.yaw*(1-k)
      const open=clamp(Math.max(1-t*3.24,(t-.61)*2.67),0,1)
      lid.position.set(open*6.9,.998+open*4.6,-open)
      lid.rotation.z=-open*.82
      rise(clamp((t-.32)*2.3,0,1))
      steam.forEach((puff,i)=>{
        const f=clamp((t-.49-.013*i)*2.87,0,1)
        puff.position.set((1.85-.71*f)*cos(i*2.4+f*.45),1+2*f,(1.96-.51*f)*sin(i*2.4))
        puff.scale.set(.57+f*.92,1.32+f,1)
        puff.material.opacity=.59*sin(f*PI)
      })
    },()=>{
      mode='cooked'
      lid.visible=false
      steam.forEach(puff=>puff.visible=false)
      indicator.textContent='花馍出笼'
      note(pair?'一双面花，送上新婚祝福。':'面花开得饱满，献给寿宴上的长辈。')
      let raw=false
      function compare(){
        bar.innerHTML=btn('compare',raw?'看成品':'看生坯','Eye')
        indicator.textContent=raw?'蒸前的花形':'花馍出笼'
      }
      compare()
      w.action=op=>{
        if(op!=='compare')return
        raw=!raw
        w.animate(355,t=>rise(raw?1-t:t),compare)
      }
      w.draw()
      api.tone(659,.37)
      api.win(challenge?'看样捏出一双面花，镜像练习失手 '+mistakes+' 次。':pair?'对照着捏好双花，点上四色水色，蒸出一份婚嫁礼。':'把六瓣捏得长短相间，点上胭脂、杏黄，给寿宴添一份心意。',w.canvas)
    })
  }
  w.action=op=>{
    const b=work.petals[current]
    if(op==='remix'&&pair&&!history.length){
      const old=forms.join()
      for(const block of [forms,dyes]){
        for(let i=block.length-1;i>0;i--){
          const j=Math.floor(Math.random()*(i+1))
          ;[block[i],block[j]]=[block[j],block[i]]
        }
      }
      if(forms.join()===old)forms.push(forms.shift())
      example.petals.forEach((b,i)=>{stretch(b,lengths[forms[i]]);paint(b,dyes[i])})
      challenge=true;peek=false;mistakes=0;select(0);panel()
      return
    }
    if(op==='peek'){peek=!peek;panel();return}
    if(op==='undo')return undo()
    if(op==='shorter'||op==='longer')return apply(clamp(b.size+(op==='shorter'?-1:1),0,2),b.dye)
    if(op.startsWith('color'))return apply(b.size,Number(op.slice(5)))
    if(op==='prev'||op==='next'){select(current+(op==='prev'?-1:1));panel();return}
    if(op==='steam'||op==='dye'){
      if(!done()){
        select(work.petals.findIndex((_,i)=>!hit(i)))
        panel()
        note(isShape()?'再看这瓣，捏好形状才能点水色。':'这瓣的水色还没配好，再点一次。',true)
        return
      }
      if(op==='steam')return steam()
      history.push({current,mode,size:b.size,dye:b.dye})
      mode='dye'
      select(0)
      panel()
    }
  }
  panel()
  return w.dispose
}
