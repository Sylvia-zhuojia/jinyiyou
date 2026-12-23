import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {PI,sin,cos,clamp,desk,shape,lathe,tube,group,ball,bake,material,grain,texture} from './games/craft.js'
import {inkData} from './festival-ink-data.js'
import {dots,wave,ceramics,inkBody} from './festival-ink-body.js'
import './festival-ink.css'

const tau=PI*2, up=new T.Vector3(0,1,0)
const samples=[['鳝鱼黄','#c78a39'],['绿豆砂','#68734a'],['玫瑰紫','#8b4b66'],['朱砂红','#b3442d']]
const gold=0xfbd177
const smooth=(a,b,v)=>T.MathUtils.smoothstep(v,a,b)
function box(g,m,x,y,z,width,height,depth,r=.03){
  return shape(g,new RoundedBoxGeometry(width,height,depth,2,r),m,x,y,z)
}
function loop(g,m,rx,rz,y,z=0,x=0,r=.018){
  return tube(g,m,Array.from({length:85},(_,j)=>[x+rx*cos(j*tau/84),y,z+rz*sin(j*tau/84)]),r,90,7)
}
function marker(g,r=.156){
  const tag=group(g)
  for(const [color,x] of [[0x533626,r*1.19],[0xffd462,r]]){
    const m=shape(tag,new T.TorusGeometry(x,.025,7,34),new T.MeshBasicMaterial({color}))
    m.rotation.x=-PI/2
    m.castShadow=false
  }
  return tag
}
function deck(scene){
  const g=group(scene),wood=grain(),walnut=material(0x512d20,.49,{map:wood}),lip=material(0xa96239,.4,{map:wood})
  box(g,walnut,0,.071,0,4.18,.142,5.31,.068)
  box(g,lip,0,.122,0,4.21,.058,5.34,.027)
  box(g,walnut,0,.15,0,4.14,.056,5.28,.024)
  bake(g)
  return g
}
function sieve(w,p){
  const base=group(w.scene)
  const glaze=material(0x45615d,.32),lip=material(0xb9986c,.49)
  lathe(base,[[0,.015],[1.72,.015],[1.884,.06],[2.114,.387],[2.157,.609],[2.125,.634],[2.075,.6],[1.911,.29],[0,.142]],glaze,0,0,0,94)
  loop(base,lip,2.117,2.117,.625,0,0,.041)
  bake(base)
  const pool=ball(w.scene,p.clay,0,.246,0,1.915,.061,1.915,54)
  const tray=group(w.scene,0,1.012,0),frame=group(tray)
  const wood=material(0xc78742,.56,{map:grain()}),silk=material(0xe6bc77,.5)
  lathe(frame,[[1.61,0],[1.664,.04],[1.68,.449],[1.657,.476],[1.578,.467],[1.563,.059],[1.61,0]],wood,0,0,0,86)
  for(const y of [.028,.382,.455])loop(frame,silk,1.67,1.67,y,0,0,.018)
  for(let j=0;j<14;j++){
    const tie=group(frame)
    tie.rotation.y=tau*j/14
    for(const x of [-.05,0,.05])tube(tie,silk,[[x,0,1.67],[x,.428,1.688],[x,.482,1.655],[x,.481,1.58],[x,.36,1.57],[x,.05,1.57]],.014,8,5)
  }
  for(let j=-20;j<=20;j++){
    const x=.077*j,l=Math.sqrt(1.59**2-x*x)
    box(frame,silk,0,.05,x,2*l,.014,.022,.004)
    box(frame,silk,x,.071,0,.022,.018,2*l,.004)
  }
  for(const s of [-1,1])tube(frame,wood,[[s*1.597,.31,-.422],[s*1.884,.36,-.329],[s*1.939,.39,.09],[s*1.857,.35,.406],[s*1.586,.28,.431]],.075)
  bake(frame)
  const mud=ball(tray,p.clay,0,.109,0,1.545,.183,1.545,52)
  const stones=group(tray),ironMat=material(0x584c41)
  for(let j=0;j<58;j++){
    const a=j*2.4,r=1.417*Math.sqrt(j/58),b=.059+.042*sin(j*1.7)**2
    const m=shape(stones,new T.IcosahedronGeometry(b,1),j%2?p.dark:ironMat,r*cos(a),.126,r*sin(a))
    m.scale.set(1,.75,1.4);m.rotation.y=a
  }
  bake(stones)
  const drops=Array.from({length:18},()=>ball(tray,p.clay,0,0,0,.035,.073,.035,7))
  function tilt(x,n){
    tray.position.x=x
    tray.rotation.z=.071*x
    mud.scale.y=.19*(1-n/6)
    mud.visible=n<6
    stones.position.y=.137*(1-n/6)
    stones.rotation.y=n*.059
    pool.position.y=.229+n*.042
    drops.forEach((d,j)=>{
      d.position.set(.92*cos(2.4*j),-((j*.073+x*.62+1)%1)*.73,.92*sin(2.4*j))
      d.visible=n<6&&x!==0
    })
  }
  tilt(0,0)
  return {tray,tilt}
}
function tool(scene,p,cut){
  const g=group(scene)
  const grip=material(0x94501e,.51,{map:grain()})
  if(cut){
    const steel=material(0xbecbcf,.29,{metalness:.82})
    lathe(g,[[.012,0],[.059,.109],[.056,.29],[.04,.376]],steel)
    lathe(g,[[.04,.273],[.103,.361],[.099,.886],[.113,1.102],[.08,1.162],[0,1.171]],grip)
    for(const y of [.296,.415,.993])lathe(g,[[.099,y],[.11,y+.005],[.11,y+.048],[.098,y+.053]],p.light)
    g.rotation.z=-.731
    g.rotation.x=.37
  }else{
    box(g,grip,0,.083,0,.904,.138,.421,.062)
    tube(g,p.dark,[[-.296,.138,0],[-.249,.32,0],[0,.352,0],[.249,.32,0],[.296,.138,0]],.062,28)
    g.rotation.y=-.26
  }
  bake(g)
  g.visible=false
  return g
}

function filter(w,p,api,progress,finish){
  const {tray,tilt}=sieve(w,p)
  let x=0,n=0
  progress('过滤',0,6)
  w.note('按住竹筛，先向右推到底，再往左。')
  const play=v=>{
    if(n>=6)return
    x=clamp(v,-.582,.582)
    if((n%2?-x:x)>.481){
      n++
      api.tone(329+n*34,.1,.036)
      progress('过滤',n,6)
      w.note(n===6?'粗粒留在筛上，细泥落入盆底。':n%2?'换向，往左推到底。':'往右再筛一程。')
    }
    tilt(x,n)
    if(n===6){
      w.animate(850,t=>{
        tray.position.x=x*(1-t)
        tray.position.z=-1.12*t
        tray.rotation.x=-.47*t
        tray.position.y=1.01+.49*t
      },()=>finish('汾泥过筛，筛下的细泥可以用来制坯。'))
    }
  }
  w.down=(ray,d)=>{
    if(n===6||!ray.intersectObject(tray,true).length)return
    d.start=x
    return 'sieve'
  }
  w.move=(ray,d,dx)=>play(d.start+dx*(w.camera.right-w.camera.left)/w.stage.clientWidth)
  w.up=(_,d)=>{if(d.mode&&n<6&&Math.abs(d.dx)<4)w.note('抓稳竹筛，左右来回推。')}
}
function press(w,p,api,body,progress,finish){
  const plane=new T.Plane(up,-.79)
  const tags=dots.map(([x,z])=>{
    const m=marker(w.scene,.187)
    m.position.set(x,.991,z)
    return m
  })
  const paddle=tool(w.scene,p,false)
  let count=0
  progress('修平',0,dots.length)
  w.note('按住泥面推过金圈，把六处凸起压平。')
  const point=ray=>ray.ray.intersectPlane(plane,new T.Vector3())
  w.down=(ray,d)=>{
    if(count===dots.length||!ray.intersectObject(body.top).length)return
    paddle.visible=true
    d.last=point(ray)
    paddle.position.copy(d.last)
    w.invalidate()
    return 'press'
  }
  w.move=(ray,d)=>{
    const to=point(ray)
    const dist=d.last.distanceTo(to)
    if(!dist)return
    const steps=Math.ceil(dist/.074)
    let changed=false
    for(let k=1;k<=steps;k++){
      const a=d.last.clone().lerp(to,k/steps)
      dots.forEach(([x,z],i)=>{
        if(!body.hills[i]||Math.hypot(x-a.x,z-a.z)>.356)return
        changed=true
        body.hills[i]=Math.max(0,body.hills[i]-(dist/steps)/.332)
        tags[i].position.y=.694+.305*body.hills[i]
        if(!body.hills[i]){
          tags[i].visible=false
          progress('修平',++count,dots.length)
          api.tone(400+30*count,.103,.046)
        }
      })
    }
    if(changed)body.update()
    d.last.copy(to)
    const x=clamp(to.x,-1.74,1.74),z=clamp(to.z,-2.31,2.31)
    paddle.position.set(x,body.height(x,z)+.016,z)
    if(count===dots.length){
      paddle.visible=false
      w.note('泥坯修平了，接着修出砚堂和砚池。')
      w.animate(970,t=>{
        body.state.carved=t
        body.update()
      },()=>finish('六处高点修平，砚坯上的堂、池分出了深浅。'))
    }
  }
  w.cancel=w.up=()=>{paddle.visible=false}
}
function carve(w,p,api,body,progress,finish){
  const plane=new T.Plane(up,-.68)
  const guides=group(w.scene),chisel=tool(w.scene,p,true)
  const line=new T.MeshBasicMaterial({color:0xffe4a2})
  const marks=[0,1,2].map(j=>Array.from({length:33},(_,i)=>{
    const t=i/32,mark=ball(guides,line,-1.29+t*2.58,.686,wave(j,t),.025,.018,.025,8)
    mark.castShadow=false
    return mark
  }))
  let row=0
  const cursor=marker(w.scene,.129)
  const point=ray=>ray.ray.intersectPlane(plane,new T.Vector3())
  function guide(){
    progress('刻波',row,3)
    if(row===3){
      guides.visible=false
      cursor.visible=chisel.visible=false
      w.note('三道水波藏在边缘，砚堂平整。')
      return finish('三道波纹刻好，研墨处依旧平整。')
    }
    const n=body.cuts[row]
    cursor.position.set(n*2.58-1.29,.694,wave(row,n))
    chisel.position.copy(cursor.position)
    marks.forEach((a,j)=>a.forEach((m,i)=>m.visible=j===row&&i/32>n))
    w.note('从金圈起刀，沿亮点向右刻。偏了可从金圈续刻。')
  }
  guide()
  w.down=(ray,d)=>{
    if(row===3)return
    const pt=point(ray)
    if(pt.distanceTo(cursor.position)>.353){
      if(ray.intersectObject(body.top).length){w.note('请先把刀落在金圈上。',true);return 'miss'}
      return
    }
    d.row=row
    chisel.visible=true
    w.invalidate()
    return 'carve'
  }
  w.move=(ray,d)=>{
    if(d.row!==row||row===3)return
    const pt=point(ray),t=clamp((pt.x+1.29)/2.58,0,1)
    if(Math.abs(pt.z-wave(row,t))>.178||t-body.cuts[row]>.166){
      chisel.visible=false
      w.note('离开刻线了，回到金圈处接着走。',true)
      return
    }
    if(t<=body.cuts[row])return
    chisel.visible=true
    body.cuts[row]=t>.976?1:t
    body.update()
    if(body.cuts[row]===1){
      row++
      chisel.visible=false
      api.tone(399+row*111,.142,.038)
    }
    guide()
  }
  w.up=w.cancel=()=>{chisel.visible=false}
}

function furnace(w,p,api,progress,finish,base){
  const kiln=group(w.scene),bricks=group(kiln)
  base.visible=false
  const ash=material(0x563424,.84,{map:grain('meal')})
  const ember=material(0xc55223,.68,{emissive:0x9e2300})
  box(bricks,ash,0,.064,0,4.84,.116,5.55)
  for(let j=0;j<3;j++){
    for(let i=0;i<7;i++)box(bricks,ash,(i-3)*.744,.204+j*.339,-2.798,.727,.316,.447)
    for(const s of [-1,1])for(let i=0;i<6;i++)box(bricks,ash,s*2.44,.161+j*.211,-2.086+i*.838,.367,.199,.807)
  }
  for(let i=-9;i<10;i++)ball(bricks,ember,i*.245,.167,2.648,.132,.13,.15,9)
  bake(bricks)
  const fire=new T.PointLight(0xff7f29,0,8,1.44)
  kiln.add(fire)
  fire.position.set(0,2,2.51)
  const flames=Array.from({length:24},(_,i)=>{
    const x=i%2?1:-1
    const g=group(kiln,x*(2.093+.045*sin(i*3)),.219,Math.floor(i/2)*.416-2.331)
    for(const [r,h,color] of [[.157,1.24,0xf76008],[.098,.76,0xffd454]]){
      const m=lathe(g,[[.001,0],[r,.136],[.84*r,h*.493],[.002,h]],new T.MeshBasicMaterial({color}),0,0,0,9)
      const v=m.geometry.attributes.position
      for(let j=0;j<v.count;j++)v.setX(j,v.getX(j)+.088*sin(6*v.getY(j)+i))
      m.castShadow=false
      m.position.z=r>.1?-.046:.029
    }
    return g
  })
  const pick=Math.floor(Math.random()*samples.length)
  let stage=0,heat=.085,served=0,holding=false,last=0,frame
  const windows=[[.295,.559],[.675,.88]]
  w.bar.innerHTML='<div class="ink-gauge"><span></span><i></i></div>'+w.button('stoke','添火','Sun','ci-main')
  const button=w.bar.querySelector('button')
  const zone=w.bar.querySelector('span'),pointer=w.bar.querySelector('i')
  const signal=api.signal
  const start=e=>{
    if(e.button!==0)return
    button.setPointerCapture(e.pointerId)
    holding=true
  }
  button.addEventListener('pointerdown',start,{signal})
  for(const type of ['pointerup','pointercancel','lostpointercapture','blur'])button.addEventListener(type,()=>holding=false,{signal})
  button.addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter')holding=true},{signal})
  button.addEventListener('keyup',()=>holding=false,{signal})
  window.addEventListener('blur',()=>holding=false,{signal})
  signal.addEventListener('abort',()=>cancelAnimationFrame(frame),{once:true})
  function reveal(){
    kiln.visible=false
    fire.intensity=0
    base.visible=true
    p.apply(samples[pick][1])
    w.bar.innerHTML=samples.map(([label,color],i)=>'<button class="ink-swatch" style="--sample:'+color+'" data-op="sample'+i+'">'+label+'</button>').join('')
    progress('辨色',0,1)
    w.note('出窑了。哪一枚色样最接近砚身？')
    w.action=op=>{
      if(!op.startsWith('sample'))return
      const i=Number(op.slice(-1))
      if(i===pick){
        progress('辨色',1,1)
        finish('稳住两段窑火，认出了“'+samples[i][0]+'”砚色。')
      }else{
        w.note('这是'+samples[i][0]+'。再对照砚面的底色。',true)
        w.bar.querySelector('[data-op="'+op+'"]').disabled=true
      }
    }
  }
  function band(){
    const [lo,hi]=windows[stage]
    zone.style.left=lo*100+'%'
    zone.style.width=(hi-lo)*100+'%'
    w.note(stage?'再添火，守住第二段绿区。':'按住添火，松开降火。让指针留在绿区。')
  }
  band()
  let previous=-1
  const show=t=>{
    if(signal.aborted)return
    const dt=last?clamp((t-last)*.001,0,.12):0
    last=t
    heat=clamp(heat+dt*(holding?.318:-.188),.04,1)
    pointer.style.left=100*heat+'%'
    w.bar.dataset.heat=heat.toFixed(3)
    w.bar.dataset.step=stage
    const [lo,hi]=windows[stage]
    const ok=heat>lo&&heat<hi
    zone.classList.toggle('steady',ok)
    served=clamp(served+dt*(ok?1:-.24),0,1.41)
    const pct=Math.round(served/1.41*100)
    if(previous!==pct)progress('第'+(stage+1)+'段 · 稳火',pct,100)
    previous=pct
    p.face.emissive.setRGB(.21*heat,.035*heat,0)
    fire.intensity=heat*9
    flames.forEach((m,i)=>m.scale.y=(.23+heat)*(.86+.32*cos(i*2+t*.014)))
    w.invalidate()
    if(served>=1.41){
      api.tone(stage?660:523,.17,.047)
      served=0
      if(++stage===2){
        p.face.emissive.setHex(0)
        reveal()
        return
      }
      band()
    }
    frame=requestAnimationFrame(show)
  }
  frame=requestAnimationFrame(show)
}

function grind(w,p,api,progress,finish){
  const stick=group(w.scene),black=material(0x161c20,.45),gilt=material(gold,.31,{metalness:.5})
  box(stick,black,0,.68,0,.299,1.36,.194,.02)
  for(const y of [.262,1.19,1.241])box(stick,gilt,0,y,0,.302,.017,.205,.007)
  for(let i=0;i<5;i++)ball(stick,gilt,0,.773,.105,.028,.094,.013,12).rotation.z=i*tau/5
  bake(stick)
  stick.rotation.x=.26
  stick.rotation.z=-.28
  stick.visible=false
  const reflections=texture(256,(ctx,n)=>{
    const d=ctx.createImageData(n,n)
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const u=x/128-1,v=y/128-1,r=Math.hypot(u,v)
      const ripple=r+.024*sin(13*v+4*u)+.016*cos(17*v)
      const bright=Math.exp(-(((ripple-.78)/.041)**2))+.32*Math.exp(-(((r-.65)/.051)**2))
      const grad=Math.exp(-(((u+.51)/.327)**2+((v+.546)/.315)**2))
      const a=clamp((bright*.86+.32)*grad+.23*Math.exp(-(((r-.85)/.047)**2+((u-.61)/.34)**2)),0,1)
      d.data.set([214*a,235*a,255*a,255],4*(y*n+x))
    }
    ctx.putImageData(d,0,0)
  })
  const water=material(0x5f9fae,.186,{transparent:true,opacity:.59,metalness:.12,
    emissive:0xc5ddd5,emissiveIntensity:.42,emissiveMap:reflections,bumpMap:reflections,bumpScale:.025})
  function pool(y,z,rx,h,rz){
    const m=ball(w.scene,water,0,y,z,rx,h,rz,56)
    const {position,uv}=m.geometry.attributes
    for(let j=0;j<position.count;j++)uv.setXY(j,(1+position.getX(j))*.5,(1-position.getZ(j))*.5)
    return m
  }
  const liquid=pool(.567,.412,.01,.023,.01)
  const basin=pool(.341,-1.404,.82,.026,.226)
  liquid.visible=basin.visible=false
  const ring=loop(w.scene,new T.MeshBasicMaterial({color:gold}),.761,.761,.624,.412,0,.013)
  ring.visible=false
  const point=marker(w.scene,.104)
  point.visible=false
  let drops=0,turn=0,phase='water',direction=0,gathered=-.294
  progress('添水',0,3)
  w.note('先给砚堂加三滴水。')
  w.bar.innerHTML=w.button('water','滴水','Plus','ci-main')
  const droplet=ball(w.scene,water,0,0,0,.069,.109,.069)
  droplet.visible=false
  w.action=op=>{
    if(op!=='water'||drops>=3)return
    api.tone(668+54*drops,.11,.048)
    droplet.visible=true
    w.animate(317,t=>{
      droplet.position.set(.26*cos(drops*2.23),1.65-1.07*t,.42+.26*sin(drops*2.23))
      if(t>.68)liquid.visible=true
      const r=.27*(drops+smooth(.67,1,t))+.01
      liquid.scale.set(r,.031,r)
    },()=>{
      droplet.visible=false
      progress('添水',++drops,3)
      if(drops===3){
        phase='circle'
        ring.visible=true
        stick.visible=true
        stick.position.set(.761,.583,.412)
        w.bar.replaceChildren()
        progress('研墨',0,3)
        w.note('沿金圈向同一方向研三圈，让墨色变浓。')
      }
      w.invalidate()
    })
  }
  const plane=new T.Plane(up,-.616)
  const here=ray=>ray.ray.intersectPlane(plane,new T.Vector3())
  const onRing=a=>Math.abs(Math.hypot(a.x,a.z-.412)-.761)<.312
  w.down=(ray,d)=>{
    const a=here(ray)
    if(phase==='circle'){
      if(!onRing(a)){
        if(ray.intersectObject(stick,true).length){d.angle=Math.atan2(stick.position.z-.412,stick.position.x);return 'round'}
        if(ray.intersectObject(liquid).length){w.note('把墨锭落在金圈上。',true);return 'miss'}
        return
      }
      d.angle=Math.atan2(a.z-.412,a.x)
      return 'round'
    }
    if(phase==='gather'){
      if(Math.hypot(a.x,a.z-gathered)>.435&&Math.hypot(a.x,a.z+.294)>.435){
        w.note('从金点接着向砚池推墨。',true)
        return
      }
      d.best=gathered
      return 'gather'
    }
  }
  w.move=(ray,d)=>{
    const a=here(ray)
    if(d.mode==='round'&&phase==='circle'){
      if(!onRing(a)){
        d.angle=null
        w.note('偏出金圈了，回到圈上继续。',true)
        return
      }
      const theta=Math.atan2(a.z-.412,a.x)
      const delta=d.angle===null?0:Math.atan2(sin(theta-d.angle),cos(theta-d.angle))
      d.angle=theta
      if(Math.abs(delta)>1.22)return
      if(!direction&&Math.abs(delta)>.015)direction=Math.sign(delta)
      const before=Math.floor(turn/tau)
      turn=clamp(turn+direction*delta,before*tau,3*tau)
      if(turn===0)direction=0
      const f=turn/(3*tau)
      const r=.82+.265*f
      liquid.scale.set(r,.027,r)
      water.color.setHex(0x639ba4).lerp(new T.Color(0x060e15),1-(1-f)**3)
      water.opacity=.59+.405*f
      stick.position.set(.761*cos(theta),.583,.412+.761*sin(theta))
      if(Math.floor(turn/tau)>before)api.tone(587,.118,.038)
      progress('研墨',(Math.floor(turn/tau*10)/10).toFixed(1),3)
      const dir=direction===1?'顺时针':'逆时针'
      if(direction*delta<-.03)w.note('保持'+dir+'，研完的整圈已保留。',true)
      else w.note(dir+'，沿金圈匀匀地研。')
      if(f>=.999){
        phase='gather'
        ring.visible=stick.visible=false
        point.visible=true
        point.position.set(0,.634,-.294)
        progress('收墨',0,1)
        w.note('从金圈沿浅槽往上推，把墨送进砚池。')
      }
    }else if(d.mode==='gather'&&phase==='gather'){
      if(Math.abs(a.x)>.358||a.z<d.best-.55)return
      gathered=d.best=Math.min(d.best,a.z)
      point.position.z=clamp(d.best,-1.41,-.294)
      if(d.best<=-1.145){
        phase='done'
        point.visible=false
        basin.visible=true
        const flow=ball(w.scene,water,0,.514,-.792,.089,.034,.525)
        flow.rotation.x=-.159
        progress('收墨',1,1)
        w.animate(810,t=>{
          basin.scale.set(.163+1.039*t,.021,.031+.408*t)
          basin.position.y=.341+.176*t
          liquid.scale.set(1.085-.526*t,.025,1.085-.526*t)
          flow.scale.x=.091*sin(t*PI)
        },()=>{
          flow.visible=false
          finish('砚堂研墨，砚池蓄墨，一方陶砚用起来了。')
        })
      }
    }
  }
  w.up=w.cancel=d=>{
    if(d.mode==='gather'&&phase==='gather'){
      point.position.z=gathered
      w.note('收墨还差一点，从金点接着向上推。')
    }
  }
}
export function inkstone(root,game,api){
  const n=api.level
  const w=desk(root,api,{game:'ink-atelier',label:'绛州澄泥砚 · '+inkData.levels[n-1].title,center:n===1?.64:.483,yaw:0,pitch:n===1?.91:n===4?1.032:1.224,height:n===1?4.77:5.677,width:n===4?5.98:n===1?5.284:4.986})
  const p=ceramics(n)
  const meter=document.createElement('div')
  meter.className='ink-progress'
  w.bar.before(meter)
  w.title('新绛 · 绛州澄泥砚',inkData.levels[n-1].title)
  const progress=(label,done,size)=>{
    meter.innerHTML='<b>'+label+'</b><span>'+done+' / '+size+'</span><i><em style="width:'+(+done/size*100)+'%"></em></i>'
    w.bar.dataset.progress=done
    w.bar.dataset.task=label
  }
  const finish=text=>{
    w.down=w.move=w.up=w.cancel=w.action=undefined
    w.bar.replaceChildren()
    w.note(text)
    api.tone(698,.216,.044)
    const view={...w.view}
    w.animate(570,t=>{
      w.view.yaw=view.yaw+(-.248-view.yaw)*t
      w.view.pitch=view.pitch+(.922-view.pitch)*t
      w.view.zoom=view.zoom+(.921-view.zoom)*t
    },()=>api.win(text,w.canvas))
  }
  if(n===1)filter(w,p,api,progress,finish)
  else{
    const base=deck(w.scene)
    const body=inkBody(w.scene,p,n)
    if(n===2)press(w,p,api,body,progress,finish)
    if(n===3)carve(w,p,api,body,progress,finish)
    if(n===4)furnace(w,p,api,progress,finish,base)
    if(n===5){p.apply(samples[0][1]);grind(w,p,api,progress,finish)}
  }
  return w.dispose
}
