import * as T from 'three'
import './festival-salt.css'

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const point=(x,y)=>({x,y})
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const inside=(p,b)=>Math.abs(p.x-b.x)<b.w/2&&Math.abs(p.y-b.y)<b.h/2
const sample=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const area=(x,y,w,h)=>({x,y,w,h})
const layouts=[
  sample(3,i=>area(342,109+i*144,411,112)),
  [area(320,81,160,87),area(133,182,153,101),area(496,182,153,101),area(133,332,153,101),area(496,332,153,101),area(320,418,160,83)],
  [area(320,134,431,164),area(190,352,230,177),area(462,352,142,177)],
  sample(3,i=>area(140+i*180,270,143,262)),
  [area(320,190,494,265),area(173,404,201,105),area(467,404,201,105)]
]
const piles=[[145,115],[274,117],[411,102],[508,159],[199,195],[323,189],[120,255],[243,282],[399,271],[493,245]].map(([x,y])=>point(x,y))
const facts=[
  '运城盐湖的老滩水分段蒸发，白钠镁矾结晶形成硝板。',
  '过箩靠水位差。卤水在硝板上数次过滤，杂质逐渐减少。',
  '河东盐工把储卤池叫作海子，用来存放提纯的卤水。',
  '日晒风吹，水分蒸发。卤水浓缩至饱和，逐渐析出盐粒。',
  '铲出是最后一步。盐工从硝板上铲起盐粒，聚成盐堆。'
]
const hints=[
  '按住亮闸，水线进入金带就松手。',
  '从顶池往低处引，四块硝板都要流过。',
  '拖动倒卤，倒空或倒满。大池、中池各留四份。',
  '从左往右用风日点。点一畦扣除，三畦恰好归零。',
  '划过白色盐粒，拖到下方。每铲最多三簇，每堆五簇。'
]

// A fixed orthographic work surface keeps the pond centres aligned with the touch layer.
function saltLake(canvas,level,beds){
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!context)return null
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-320,320,260,-260,1,2200)
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  const cube=new T.BoxGeometry(),nugget=new T.DodecahedronGeometry(.5),rod=new T.CylinderGeometry(.5,.5,1,9)
  const materials=new Map()
  const c=.84,s=Math.sqrt(1-c*c)
  let seed=672439
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  camera.position.set(0,c*1080,s*1080);camera.lookAt(0,0,0)
  const sun=new T.DirectionalLight('#ffe6bb',2.4)
  sun.position.set(-300,700,-415)
  scene.add(sun,new T.HemisphereLight('#fffcf0','#a6c0db',1.85))
  function material(color){
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.8}))
    return materials.get(color)
  }
  function block(x,y,z,w,h,d,color,mesh=cube){
    const m=new T.Mesh(mesh,material(color))
    m.position.set(x-320,z,(y-260)/c)
    m.scale.set(w,d,h/c)
    scene.add(m)
    return m
  }
  block(320,250,-32,578,450,41,'#995433')
  block(320,250,-16,582,451,20,'#be7a49')
  block(320,250,-6,584,454,12,'#d9aa70')
  for(let i=0;i<4;i++){
    const y=477.6
    block(320,y,-15-i*9,576-i*2,2,3,['#885237','#d79756','#ede1bf','#6b9380'][i])
  }
  // Salt pebbles, crystalline outcrops and reeds share one draw call.
  const stones=[]
  const stone=(x,y,z,w,h,d,color,tilt=0)=>stones.push({x,y,z,w,h,d,color,tilt})
  for(let i=0;i<420;i++){
    const x=39+random()*560,y=32+random()*431,w=2+random()*10
    if(beds.some(b=>inside(point(x,y),b)))continue
    stone(x,y,.7,w,w*.45,w*.25,['#cb9257','#e9c487','#f8e7bd'][i%3])
  }
  for(const [x,y] of [[57,64],[562,55],[53,423],[568,447],[307,460],[418,48]]){
    for(let i=0;i<13;i++){
      stone(x+random()*37-18,y+random()*23-12,5,10+random()*17,16,9+random()*18,['#fff8df','#91ac9f','#d2dbc8'][i%3])
      stone(x-10+random()*16,y-7,9,3,4,30+random()*30,i%2?'#5a8253':'#93933e',random()-.5)
    }
  }
  const scatter=new T.InstancedMesh(nugget,material('#ffffff'),stones.length)
  const tmp=new T.Object3D()
  stones.forEach(({x,y,z,w,h,d,color,tilt},i)=>{
    tmp.position.set(x-320,z,(y-260)/c);tmp.scale.set(w,d,h);tmp.rotation.set(.1,random(),tilt)
    tmp.updateMatrix();scatter.setMatrixAt(i,tmp.matrix);scatter.setColorAt(i,new T.Color(color))
  })
  scene.add(scatter)
  const palette=['#158688','#43a5a3','#16718d','#419a9d','#317d93','#216f78']
  const ponds=beds.map(({x,y,w,h},i)=>{
    block(x,y,1,w+22,h+21,6,'#8b542b')
    block(x,y,5,w+17,h+16,4,'#e6b978')
    block(x,y,8,w,h,3,level===5&&i===0?'#adab90':'#ecddbb')
    for(const a of [-1,1]){
      block(x,y+a*(h/2+4),10,w+12,7,8,'#ad7040')
      block(x+a*(w/2+4),y,10,7,h+12,8,'#ab6a34')
      for(const b of [-1,1]){
        const px=x+a*(w/2+4),py=y+b*(h/2+4)
        block(px,py,11,12,10,24,'#704523',rod)
        block(px,py,23,12,10,3,'#ecbf75',rod)
      }
    }
    const pool=block(x,y,10,w,h,2,palette[i])
    const gate=[]
    if(level===1){
      for(const q of [-1,1])block(91,y+q*38,15,15,14,33,'#844a22',rod)
      gate.push(block(91,y,24,54,70,20,'#a5632b'),block(91,y,35,11,85,5,'#efe1aa'))
    }
    return {pool,gate}
  })
  const groups=[]
  function crystals(x,y,n,size){
    const cluster=new T.InstancedMesh(cube,material('#ffffff'),n)
    for(let i=0;i<n;i++){
      const r=random()*size,ang=random()*Math.PI*2,w=size*(.15+random()*.31)
      tmp.position.set(Math.sin(ang)*r,1+(size-r)*.62,Math.cos(ang)*r)
      tmp.rotation.set(random(),random(),random());tmp.scale.set(w,w*.84,w);tmp.updateMatrix()
      cluster.setMatrixAt(i,tmp.matrix);cluster.setColorAt(i,new T.Color(['#fffdf0','#f8f8ed','#d1f6f3'][i%3]))
    }
    cluster.position.set(x-320,13,(y-244)/c);scene.add(cluster)
    groups.push(cluster)
  }
  if(level===5){
    piles.forEach(p=>crystals(p.x,p.y,45,27))
    beds.slice(1).forEach(p=>crystals(p.x,p.y,122,53))
  }else if(level===4)beds.forEach(p=>crystals(p.x,p.y+68,120,54))
  function resize(){
    const width=Math.max(320,Math.min(1260,canvas.clientWidth*(devicePixelRatio||1)))
    renderer.setSize(width,Math.round(width*520/640),false)
  }
  resize()
  return {
    resize,
    paint(fill,crystal,gate){
      ponds.forEach(({pool,gate:parts},i)=>{
        const f=fill[i]||0,b=beds[i]
        pool.visible=f>.005
        pool.scale.z=b.h*f/c
        pool.position.z=(b.y+(1-f)*b.h/2-260)/c
        parts.forEach((part,j)=>part.position.y=(j?35:24)+(gate===i?27:0))
      })
      groups.forEach((m,i)=>{const v=crystal[i]||0;m.visible=v>0;m.scale.setScalar(v)})
      renderer.render(scene,camera)
    },
    dispose(){
      for(const m of materials.values())m.dispose()
      groups.forEach(g=>g.dispose());scatter.dispose()
      for(const g of [cube,rod,nugget])g.dispose()
      renderer.dispose()
    }
  }
}

const levels=[6,4,5,3,2,1],capacity=[8,5,3],forecast=[2,1,3,1,3,2,1,3],target=[.55,.72,.49]
// A shortest path from the player's current volumes, including detours.
function nextPour(volume){
  const queue=[{v:volume}],seen=new Set([volume.join()])
  for(const {v,first} of queue){
    if(v[0]===4&&v[1]===4)return first
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      if(i===j)continue
      const q=Math.min(v[i],capacity[j]-v[j]),next=v.slice()
      next[i]-=q;next[j]+=q
      if(q&&!seen.has(next.join())){
        queue.push({v:next,first:first||[i,j]})
        seen.add(next.join())
      }
    }
  }
}
const initial=()=>({row:0,f:0,route:[0],volume:[8,0,0],remaining:[4,5,7],day:0,salt:[0,0],collected:[],load:0})
export function salt(root,game,api){
  const weather=forecast.slice()
  const {level}=api,lesson=game.levels[level-1],beds=layouts[level-1]
  root.innerHTML=`<section class="salt-field" data-level="${level}">
    <header><span>运城 · 盐池</span><h2>${lesson.title}</h2><output></output></header>
    <div class="salt-basin"><figure><canvas aria-hidden="true"></canvas><canvas aria-label="${lesson.goal}" class="salt-layer"></canvas></figure></div>
    <section class="salt-read">
      <div><strong role="status"></strong>${level===4?'<button type="button" aria-label="换一组风日" title="换一组风日">'+api.icon('Shuffle',20)+'</button>':''}${level===3||level===4?'<button type="button" title="提示一步" aria-label="提示一步">'+api.icon('Lightbulb',20)+'</button>':''}${level>=2&&level<=4?'<button type="button" title="撤销一步" aria-label="撤销一步">'+api.icon('Undo2',20)+'</button>':''}</div>
      <p>${facts[level-1]}</p>
    </section>
  </section>`
  const find=q=>root.querySelector(q)
  const surface=find('canvas'),layer=find('.salt-layer'),ctx=layer.getContext('2d')
  const help=find('[role=status]'),undo=find('[aria-label="撤销一步"]'),hint=find('[aria-label="提示一步"]'),meter=find('output')
  const world=saltLake(surface,level,beds)
  const ctrl=new AbortController(),history=[]
  const tone=(hz,d=.17)=>api.tone(hz,d,.06)
  let state=initial(),selected=-1,drag=null,shovel=null,done=false,timer,raf,flow=null
  const mark=(text=hints[level-1],error=false)=>{
    help.textContent=text
    help.classList.toggle('salt-error',error)
    if(error)tone(175,.11)
  }
  const finish=()=>{
    done=true
    mark(lesson.title+' · 完成')
    tone(800,.3)
    if(undo)undo.disabled=true
    if(hint)hint.disabled=true
    if(shuffle)shuffle.disabled=true
    timer=setTimeout(()=>{if(!ctrl.signal.aborted)api.win(facts[level-1])},950)
  }
  const {y:gateY}=beds[0]
  const stroke=(a,b,color,width=4)=>{
    ctx.lineWidth=width;ctx.strokeStyle=color
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()
  }
  const label=(p,text,color='#0d4e53',size=28)=>{
    ctx.font='bold '+size+'px "Noto Serif SC",serif'
    ctx.textAlign='center';ctx.textBaseline='middle'
    const width=Math.max(53,ctx.measureText(text).width+22),h=size+17
    ctx.beginPath();ctx.roundRect(p.x-width/2,p.y-h/2,width,h,7)
    ctx.fillStyle=color;ctx.fill()
    ctx.fillStyle='#fffbe1';ctx.fillText(text,p.x,p.y+1)
  }
  const ring=(p,r,color)=>{
    ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=5
    ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.stroke()
  }
  const drawSalt=(p,size)=>{
    for(let i=0;i<12;i++){
      ctx.save();ctx.translate(p.x+Math.sin(i*15)*size*.52,p.y+Math.cos(i*13)*size*.39)
      ctx.rotate(i*.4)
      ctx.fillStyle=i%2?'#fffef6':'#d0edf2';ctx.strokeStyle='#84b0af'
      ctx.lineWidth=1.2
      ctx.fillRect(-size*.28,-size*.28,size*.56,size*.56)
      ctx.strokeRect(-size*.28,-size*.28,size*.56,size*.56)
      ctx.restore()
    }
  }
  function animate(t=performance.now()){
    const {row:n,f,route,volume,remaining,day,salt,collected,load}=state
    let crystal=[]
    const fill=level===1?beds.map((_,i)=>i<n?.14:i===n?f:0):
      level===2?beds.map((_,i)=>route.includes(i)?.85:0):
      level===3?volume.map((v,i)=>v/capacity[i]):
      level===4?remaining.map((v,i)=>v/[4,5,7][i]):[0,0,0]
    if(level===4)crystal=remaining.map(v=>v?0:1)
    if(level===5)crystal=[...piles.map((_,i)=>collected.includes(i)?0:1),...salt.map(v=>Math.sqrt(v/5))]
    const gate=level===1&&drag?n:-1
    const key=fill.map(v=>Math.round(v*100)).join('-')+'|'+crystal.join('-')+'|'+gate
    if(world&&layer.dataset.scene!==key){
      world.paint(fill,crystal,gate)
      layer.dataset.scene=key
    }
    ctx.clearRect(0,0,640,520)
    ctx.lineCap='round'
    if(!world){
      ctx.fillStyle='#d7ad78';ctx.fillRect(27,21,586,456)
    }
    beds.forEach(({x,y,w,h},i)=>{
      const left=x-w/2,top=y-h/2-7
      if(!world){
        ctx.fillStyle='#8e613a';ctx.fillRect(left-8,top-8,w+16,h+16)
        ctx.fillStyle='#f0debf';ctx.fillRect(left,top,w,h)
        ctx.fillStyle='#138b92';ctx.fillRect(left,top+(1-fill[i])*h,w,h*fill[i])
      }
      ctx.save()
      const depth=h*fill[i]
      ctx.beginPath();ctx.rect(left,top,w,h);ctx.clip()
      const harvest=level===5&&i===0
      if(harvest){
        const crust=ctx.createLinearGradient(left,top,left+w,top+h)
        crust.addColorStop(0,'#d9d5b4');crust.addColorStop(.46,'#a7b6a5');crust.addColorStop(1,'#ddd5b6')
        if(!world){ctx.fillStyle=crust;ctx.fillRect(left,top,w,h)}
        for(let j=0;j<540;j++){
          const u=left+Math.sin(67*j)*w*.5+w/2,v=top+(j*.618%1)*h
          ctx.fillStyle=j%3?'#fffef871':'#887b5b47'
          ctx.fillRect(u,v,2+j%6,1+j%3)
        }
        piles.forEach((p,k)=>{
          if(collected.includes(k)){
            for(let n=-3;n<=3;n++)stroke(point(p.x-15+n*6,p.y-14),point(p.x+8+n*6,p.y+16),'#78664b45',4)
          }else if(!world){
            ctx.beginPath();ctx.ellipse(p.x,p.y+9,33,23,-.26,0,Math.PI*2)
            ctx.fillStyle='#67503149';ctx.fill()
          }
        })
      }
      for(let j=0;j<(harvest?0:80);j++){
        const u=(j*.618%1)*w,v=j*89%h
        const light=v>h-depth,bright=light?Math.sin(j+t*.0013)*.24+.42:.73
        stroke(point(left+u,top+v),point(left+u+(light?21:8),top+v+(light?0:5)),`rgba(255,255,245,${bright})`,light?1.8:3)
      }
      const shadow=ctx.createLinearGradient(0,top,0,top+24)
      shadow.addColorStop(0,'#361f075a');shadow.addColorStop(1,'#361f0700')
      ctx.fillStyle=shadow;ctx.fillRect(left,top,w,24)
      ctx.restore()
      if(level===1){
        if(i===n){
          const yline=top+(1-target[i])*h
          ctx.fillStyle='#f1ad25cb';ctx.fillRect(left,yline-12,w,24)
          for(const dy of [-12,12])stroke(point(left,yline+dy),point(left+w,yline+dy),'#875113',2)
          stroke(point(left,top+h-depth),point(left+w,top+h-depth),'white',5)
          label(point(87,y-14),'闸',Math.abs(f-target[n])<.11?'#1f7257':'#9f411c',31)
          ring(point(87,y-14),39,'#fff7bc')
        }else label(point(x,y-6),i<n?'硝板':'待引卤',i<n?'#226b67':'#786046',24)
      }
    })
    if(level===2){
      for(let j=1;j<route.length;j++){
        const a=beds[route[j-1]],b=beds[route[j]]
        stroke(a,b,'#774a2b',18);stroke(a,b,'#239fbb',12)
        const k=(t*.001+j*.3)%1
        stroke(point(a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k),point(a.x+(b.x-a.x)*(k+.035),a.y+(b.y-a.y)*(k+.035)),'#fcfdfa',6)
      }
      beds.forEach((b,i)=>{
        label(b,(i===0?'起 ':i===5?'终 ':'水位 ')+levels[i],route.at(-1)===i?'#a3491f':route.includes(i)?'#12565a':'#605139',26)
      })
    }
    if(level===3){
      beds.forEach((b,i)=>{
        label(point(b.x,b.y-23),['大池','中池','小池'][i],i===selected?'#ad4117':'#205258',25)
        label(point(b.x,b.y+26),volume[i]+' / '+capacity[i],i===selected?'#ad4117':'#205258',28)
        for(let j=0;j<=capacity[i];j++){
          const y=b.y+b.h/2-8-b.h*j/capacity[i]
          stroke(point(b.x-b.w/2+4,y),point(b.x-b.w/2+17,y),'#7e4c13',3)
        }
      })
    }
    if(level===4){
      weather.forEach((v,i)=>{
        const p=point(100+63*i,72)
        if(i===day)ring(p,34,'#fff8b3')
        label(p,i<day?'✓':v,i===day?'#a23c1f':i<day?'#856a45':'#12565c',29)
      })
      beds.forEach((b,i)=>{
        label(b,remaining[i]?'余 '+remaining[i]:'成盐',remaining[i]?'#13545a':'#a54a17')
        if(!world&&!remaining[i])drawSalt(point(b.x,b.y+75),48)
      })
    }
    if(level===5){
      if(!world)piles.forEach((p,i)=>{if(!collected.includes(i))drawSalt(p,26)})
      beds.slice(1).forEach((b,i)=>{
        if(!world&&salt[i])drawSalt(b,8*salt[i])
        label(point(b.x,b.y+31),salt[i]+' / 5',salt[i]===5?'#a5421d':'#184a49',26)
      })
      if(shovel&&load){
        ctx.save();ctx.translate(shovel.x,shovel.y)
        stroke(point(0,0),point(62,69),'#5d3821',15)
        stroke(point(0,0),point(62,69),'#e9ae61',8)
        ctx.rotate(-.62);ctx.fillStyle='#6c4a32';ctx.fillRect(-39,-37,78,56)
        drawSalt(point(0,-12),28);ctx.restore()
        label(point(clamp(shovel.x+48,40,600),clamp(shovel.y-41,25,490)),load+' / 3','#794723',22)
      }
    }
    if(drag&&level===3&&drag.index>=0)stroke(beds[drag.index],drag.pos,'#fced98',8)
    if(flow&&t<flow.end){
      const k=clamp(1-(flow.end-t)/520,0,1)
      stroke(flow.a,flow.b,'#fff7cf',14)
      stroke(flow.a,point(flow.a.x+(flow.b.x-flow.a.x)*k,flow.a.y+(flow.b.y-flow.a.y)*k),'#0e91b1',10)
    }
  }

  const remember=()=>{
    history.push(JSON.stringify(state))
    undo.disabled=false
  }
  const shuffle=find('[aria-label="换一组风日"]')
  if(shuffle){
    layer.dataset.weather=weather
    shuffle.onclick=()=>{
      if(done)return
      const last=weather.join()
      do{
        for(let i=weather.length-1;i>0;i--){
          const j=Math.floor(Math.random()*(i+1))
          ;[weather[i],weather[j]]=[weather[j],weather[i]]
        }
      }while(weather.join()===last)
      layer.dataset.weather=weather
      history.length=0;undo.disabled=true;state=initial()
      mark('风日已变，先给大点数留位置。');update()
    }
  }
  function allocate(left,d){
    if(d===weather.length)return left.every(x=>x===0)?[]:null
    for(let i=0;i<3;i++){
      if(left[i]<weather[d])continue
      const trial=left.slice();trial[i]-=weather[d]
      const path=allocate(trial,d+1)
      if(path)return [i,...path]
    }
    return null
  }
  if(hint)hint.onclick=()=>{
    if(done)return
    if(level===4){
      const path=allocate(state.remaining,state.day)
      if(!path)return mark('余量无法刚好分完，撤销一步再试。',true)
      return mark('这一轮可以分给'+['左','中','右'][path[0]]+'畦，给后面的点数留空间。')
    }
    const [i,j]=nextPour(state.volume),names=['大池','中池','小池']
    selected=i
    mark('试试从'+names[i]+'倒进'+names[j]+'。')
    update()
  }
  if(undo){
    undo.disabled=true
    undo.onclick=()=>{
      if(done||!history.length)return
      state=JSON.parse(history.pop())
      undo.disabled=!history.length
      selected=-1;flow=null;drag=null
      mark();update()
    }
  }
  function update(){
    const count=[state.row,state.route.length-1,state.volume.slice(0,2).filter(x=>x===4).length,state.remaining.filter(x=>x===0).length,state.salt[0]+state.salt[1]][level-1]
    const total=[3,5,2,3,10][level-1]
    meter.textContent=count+' / '+total
    if(count===total&&!done)finish()
    animate()
  }
  function pour(i,j){
    if(i<0||j<0||i===j){selected=-1;mark();return}
    const v=state.volume,q=Math.min(v[i],capacity[j]-v[j])
    selected=-1
    if(!q){mark(v[i]?'装不下了，先腾出地方。':'这池没有卤水，换一处起手。',true);return}
    remember()
    v[i]-=q;v[j]+=q
    flow={a:beds[i],b:beds[j],end:performance.now()+520}
    tone(366+q*35)
    mark('转入 '+q+' 份。大池和中池都要留下四份。')
  }
  function route(j){
    const last=state.route.at(-1)
    if(j<0||last===j){mark();return}
    if(levels[last]<=levels[j]){mark('水位得比前一处低，跨过的点可以撤回重走。',true);return}
    if(levels[last]-levels[j]>1){mark('中间还有一块硝板，先让卤水过那一处。',true);return}
    remember();state.route.push(j);tone(300+state.route.length*54)
    mark(state.route.length===5?'四处已滤，送往终点。':'往更低的水位引，别漏过一块硝板。')
  }
  function sun(i){
    if(i<0){mark();return}
    const v=weather[state.day],left=state.remaining
    if(v>left[i]){mark(left.every(x=>x<v)?'这一步放不下了，退回去给大点数留位置。':'本轮 '+v+' 点太多，换一畦或撤回。',true);return}
    remember()
    left[i]-=v;state.day++
    tone(380+state.day*40)
    if(!allocate(left,state.day))return mark('余量已无法分完，撤回一步想想。',true)
    mark(left[i]===0?'一畦析出盐粒，把余下的点数分到别处。':hints[3])
  }
  function collect(p){
    shovel=p
    if(state.load===3)return
    const i=piles.findIndex((q,j)=>!state.collected.includes(j)&&distance(p,q)<45)
    if(i<0)return
    state.collected.push(i)
    state.load++
    tone(500+state.load*63)
    mark(state.load===3?'这一铲装满了，拖到下方盐堆。':'继续划过盐粒，或把这一铲送到下方。')
  }
  function release(i){
    if(!state.load){mark('从白色盐粒上起铲，划过才能带走。',true);return}
    if(i<=0){mark('这一铲还在手上，继续拖到下方。');return}
    const added=Math.min(state.load,5-state.salt[i-1])
    state.salt[i-1]+=added
    state.load-=added
    if(added)tone(755)
    mark(state.load?'还有余盐，拖到另一边。':hints[4])
  }
  function closeGate(){
    const delta=state.f-target[state.row]
    if(Math.abs(delta)<=.11){
      state.row++;state.f=0;tone(430+state.row*80)
      mark('蒸发后露出硝板。按住下一闸继续。')
    }else if(delta>0){
      state.f=0;mark('水线越过金带了。这一畦再来一次。',true)
    }else mark('还差一点，再按住闸门补水。',true)
  }
  const local=e=>{
    const r=layer.getBoundingClientRect()
    return point((e.clientX-r.left)*640/r.width,(e.clientY-r.top)*520/r.height)
  }
  const listen=(name,fn)=>layer.addEventListener(name,e=>{if(!done)fn(e)},{signal:ctrl.signal})
  const poolAt=p=>beds.findIndex(b=>inside(p,b))
  listen('pointerdown',e=>{
    if(drag||e.button!==0)return
    const pos=local(e),index=poolAt(pos)
    if(level===1){
      if(distance(pos,point(87,gateY+144*state.row-14))>63){
        mark('按左边有白圈的闸，水线到金带时松手。',true);return
      }
      mark('等白线进入金带再松手。')
    }
    drag={id:e.pointerId,pos,index,time:performance.now()}
    layer.setPointerCapture(e.pointerId)
    if(level===5)collect(pos)
  })
  function advanceTo(pos){
    if(level===5){
      const a=drag.pos,steps=Math.ceil(distance(a,pos)/17)
      for(let i=1;i<steps;i++)collect(point(a.x+(pos.x-a.x)*i/steps,a.y+(pos.y-a.y)*i/steps))
      collect(pos)
    }
    drag.pos=pos
  }
  listen('pointermove',e=>{if(e.pointerId===drag?.id)advanceTo(local(e))})
  listen('pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    const p=local(e),i=drag.index,j=poolAt(p)
    advanceTo(p)
    drag=null
    if(level===1)closeGate()
    if(level===2)route(j)
    if(level===3){
      if(i!==j)pour(i,j)
      else if(selected>=0)pour(selected,j)
      else if(i>=0){
        if(state.volume[i]){selected=i;mark('哪一池来接卤水？点它就能倒入。')}
        else mark('这池还空着。先点有卤水的池。',true)
      }
    }
    if(level===4)sun(j)
    if(level===5)release(j)
    update()
  })
  const cancel=e=>{if(e.pointerId===drag?.id){drag=null;mark()}}
  listen('pointercancel',cancel);listen('lostpointercapture',cancel)
  let previous=0
  function frame(t){
    if(ctrl.signal.aborted||done)return
    if(t-previous>40||drag){
      if(level===1&&drag){
        state.f=clamp(state.f+clamp(t-drag.time,0,100)/[2350,2050,1700][state.row],0,1)
        drag.time=t
        if(Math.abs(state.f-target[state.row])<=.11){
          if(!drag.ready){tone(550);mark('到了，松手！');drag.ready=true}
        }else if(drag.ready)mark('水线已经超过金带，松手再试。')
      }
      animate(t)
      previous=t
    }
    raf=requestAnimationFrame(frame)
  }
  function resize(){
    const w=clamp(layer.clientWidth*(devicePixelRatio||1),640,1280)
    layer.width=w;layer.height=w*520/640;ctx.scale(w/640,w/640)
    world?.resize();delete layer.dataset.scene
    animate()
  }
  const observer=new ResizeObserver(resize)
  observer.observe(layer)
  resize();mark();update()
  raf=requestAnimationFrame(frame)
  function dispose(){
    if(ctrl.signal.aborted)return
    ctrl.abort()
    observer.disconnect();cancelAnimationFrame(raf);clearTimeout(timer)
    world?.dispose()
    if(undo)undo.onclick=null
    if(hint)hint.onclick=null
  }
  api.signal.addEventListener('abort',dispose,{once:true})
  return dispose
}
