import './festival-shell.css'
const TAU=Math.PI*2
const colors=['#72c8cc','#e3bbdd','#fff0c5','#b2ebc7','#7faacc','#a59cdc']
const segments=[
  'M0 0C-28 -14 -45 -49 -25 -62Q-8 -72 0 -53Q14 -74 28 -61C47 -43 21 -13 0 0Z',
  'M0 0Q-36 -32 0 -75Q33 -44 0 0Z',
  'M0 0C-8 -30 -53 -57 -16 -78Q7 -81 12 -54Q16 -24 0 0Z'
].map(d=>new Path2D(d))
const targets=[[0,-38,0,0],[61,16,3,1],[-45,68,5,2]]
const branches=[
 [[173,328],[88,215],[137,133],[185,158]],
 [[178,326],[213,288],[310,291],[346,209]],
 [[174,326],[201,273],[181,204],[240,174]]
]
const lightLines=Array.from({length:4},(_,i)=>{
  const y=127+i*76,x=[149,91,92,142][i]
  const p=[[x,y],[162,y-22],[327,y+24],[480-x,y]]
  return i%2?p.reverse():p
})
const curve=(points,t)=>[0,1].map(i=>points[0][i]*(1-t)**3+3*points[1][i]*t*(1-t)**2+3*points[2][i]*t*t*(1-t)+points[3][i]*t**3)
const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export function inlay(root,game,api){
  const n=api.level,lesson=game.levels[n-1]
  const rotate=(dir,label,icon)=>`<button data-spin="${dir}" aria-label="${label}" title="${label}">${api.icon(icon)}</button>`
  root.innerHTML=`<section class="shell-game">
  <header><div><small>稷山 · 螺钿漆器</small><h2>${lesson.title}</h2></div><output></output></header>
  <div class="shell-plate"><canvas width="1200" height="1200" aria-label="螺钿花盘"></canvas></div>
  <div class="shell-tip" role="status"></div>
  ${n===2?`<div class="shell-tools">${rotate(-1,'逆时针转贝片','RotateCcw')}<canvas width="224" height="224" aria-label="待嵌入的贝片"></canvas>${rotate(1,'顺时针转贝片','RotateCw')}</div>`:''}
  <p>${lesson.quiz[3]}</p></section>`
  const get=s=>root.querySelector(s),cv=get('canvas'),c=cv.getContext('2d'),tip=get('.shell-tip'),meter=get('output')
  const tray=get('.shell-tools canvas'),guide=n===1?branches:lightLines
  const newAngle=i=>(targets[i][2]+1+Math.floor(Math.random()*7))%8
  let part=0,t=0,spin=newAngle(0),shine=0,contact=null,drag=null,timer,won=false,drying=false,prevAt=0
  const guidance=()=>{
    const offset=(targets[part][2]-spin+8)%8
    return offset?(offset<=4?'顺':'逆')+'时针转 '+Math.min(offset,8-offset)+' 格':'方向合了，拖进同形凹槽。'
  }
  const paths=guide.map(ps=>Array.from({length:61},(_,i)=>curve(ps,i/60)))
  const patches=[]
  for(let y=66;y<431;y+=24)for(let x=66;x<431;x+=24){
    const radius=d([x,y],[240,240])
    if(radius<175&&(n===3||radius>70))patches.push({x,y,count:0})
  }
  const count=()=>patches.filter(v=>v.count>=(n===3?1:2)).length
  const hint=()=>tip.textContent=n===1?'沿金点起笔，循虚线勾出枝条':n===2?'转动贝片，拖入相同形状的凹槽':n===3?'在盘内往复刷漆，补齐浅色处':n===4?'绕盘水磨两遍，让珠光从雾中显露':'沿金线缓推，等光泽跟上手掌'
  function ring(g,x,y,r,fill,edge,w=1){
    g.beginPath();g.arc(x,y,r,0,TAU)
    if(fill){g.fillStyle=fill;g.fill()}
    if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke()}
  }
  function nacre(g,kind,delta){
    const grad=g.createLinearGradient(-36,-25,38,-54)
    for(let j=0;j<8;j++)grad.addColorStop(j/7,colors[(j+delta)%6])
    const p=segments[kind]
    g.fillStyle=grad;g.fill(p)
    g.strokeStyle='#ebd597';g.lineWidth=1;g.stroke(p)
    g.save();g.clip(p)
    for(let j=0;j<42;j++){
      const y=-j*2.4
      g.beginPath();g.moveTo(-49,y);g.bezierCurveTo(-18,y+14,11,y-20,47,y+9)
      g.lineWidth=j%4?.55:1.65;g.strokeStyle=j%3?'#fff8ec72':'#3e446f42';g.stroke()
    }
    g.strokeStyle='#69645298';g.lineWidth=1.2;g.beginPath();g.moveTo(0,1);g.quadraticCurveTo(kind===2?-5:6,-28,kind===2?-10:0,-55);g.stroke()
    g.restore()
  }
  function jewel(x,y,a,k,size,slot,seed){
    c.save();c.translate(x,y);c.rotate(a*Math.PI/4);c.scale(size,size)
    if(n===1){
      c.lineWidth=1.5
      c.strokeStyle='#f3dcb797'
      c.stroke(segments[k])
    }else if(slot){
      c.fillStyle='#0a1116';c.fill(segments[k]);c.strokeStyle='#ecc178';c.lineWidth=2;c.setLineDash([5,3]);c.stroke(segments[k])
    }else nacre(c,k,seed)
    c.restore()
  }
  function trace(points,limit,color,w){
    c.beginPath()
    for(let i=0;i<=limit;i++)c[i?'lineTo':'moveTo'](...points[i])
    c.strokeStyle=color;c.lineWidth=w;c.stroke()
  }
  function draw(){
    c.setTransform(2.5,0,0,2.5,0,0);c.clearRect(0,0,480,480);c.lineCap='round'
    const gold=c.createLinearGradient(50,70,395,411)
    ;['#955733','#ffe5a7','#b98045','#ffe1a8','#9d6530'].forEach((s,i)=>gold.addColorStop(i/4,s))
    const lacquer=c.createRadialGradient(183,133,8,229,238,220)
    lacquer.addColorStop(0,'#364f56');lacquer.addColorStop(.52,'#142532');lacquer.addColorStop(.92,'#08101b');lacquer.addColorStop(1,'#41555d')
    ring(c,240,246,226,'#0b151c',gold,3)
    ring(c,240,239,225,lacquer,gold,5)
    for(const r of [220,214,195,191,183])ring(c,240,240,r,null,gold,r===195?2:.8)
    c.save();c.translate(240,240)
    for(let i=0;i<84;i++){
      c.rotate(TAU/84);c.beginPath();c.moveTo(-6,-204);c.lineTo(0,-211);c.lineTo(6,-204);c.lineTo(0,-198);c.closePath()
      c.fillStyle=n===1?'#937f60':i%3?'#c69248':colors[i%5];c.fill()
      ring(c,0,-204,2,'#142530')
    }
    c.restore()
    c.save();c.translate(240,240)
    for(let j=0;j<12;j++){
      const a=j*TAU/12
      for(let k=0;k<5;k++)ring(c,157*Math.cos(a+k*.033),157*Math.sin(a+k*.033),2+k*.22,n===1?'#baa584':colors[k])
    }
    c.restore()
    for(const [i,ps] of branches.entries()){
      const line=n===1?paths[i]:Array.from({length:61},(_,j)=>curve(ps,j/60))
      if(n===1&&i>=part&&!won){
        c.setLineDash([4,5]);trace(line,60,'#e8dcbb90',3);c.setLineDash([])
        if(i===part)trace(line,t,gold,4)
      }else trace(line,60,gold,3.2)
    }
    for(let j=1;j<8;j++){
      const a=j*TAU/8
      jewel(240+38*Math.sin(a),202-38*Math.cos(a),j,0,.93,false,j)
    }
    for(let i=0;i<10;i++){
      const a=i*TAU/10
      jewel(240+19*Math.sin(a),202-19*Math.cos(a),i*.8,1,.55,false,3+i%2)
    }
    for(const [x,y,a] of [[143,246,-1],[174,305,-1.6],[211,299,3.4],[316,267,1.1],[174,310,3.9]]){
      jewel(x,y,a,1,.83,false,3)
    }
    ring(c,240,202,21,'#674020',gold,2)
    for(let i=0;i<46;i++)ring(c,240+2.5*Math.sqrt(i)*Math.cos(i*2.4),202+2.5*Math.sqrt(i)*Math.sin(i*2.4),2.25,i%3?'#ffcf74':'#fcf8c5')
    targets.forEach(([x,y,a,k],i)=>jewel(240+x,202+y,a,k,1,n<=2&&i>=part&&!(n===1&&won)&&!(n===2&&won),i+2))
    if(n===3||n===4){
      const marked=count()
      c.save();c.beginPath();c.arc(240,240,181,0,TAU);c.clip()
      if(n===4&&!won){
        const glaze=c.createLinearGradient(0,65,35,416)
        glaze.addColorStop(0,'#b4eef82e');glaze.addColorStop(.75,'#7cbacf2b');glaze.addColorStop(1,'#36b9dd61')
        ring(c,240,240,184,glaze)
        for(let j=0;j<8;j++){
          const y=82+j*41
          c.beginPath();c.moveTo(48,y+5)
          c.bezierCurveTo(180,y-15,218,y+17,432,y-5)
          c.lineWidth=1.7;c.strokeStyle='#c5f6ff5b';c.stroke()
        }
      }
      if(!won)for(const v of patches){
        if(v.count>=(n===3?1:2))continue
        const veil=c.createRadialGradient(v.x,v.y,0,v.x,v.y,29)
        const rgb=n===3?'223,180,131':'170,214,216'
        veil.addColorStop(0,'rgba('+rgb+','+(v.count?.32:.73)+')')
        veil.addColorStop(1,'rgba('+rgb+',0)')
        ring(c,v.x,v.y,29,veil)
        if(marked/patches.length>.8)ring(c,v.x,v.y,3,'#ffdd82')
      }
      c.restore()
    }
    const sheen=c.createLinearGradient(60+shine,72,356+shine,345)
    ;['#ffffff00','#d0eef821','#ffffff05','#ffffff00','#94d5d425','#ffffff00'].forEach((color,i)=>sheen.addColorStop(i/5,color))
    ring(c,240,240,217,sheen)
    if(n===5&&!won){
      for(let i=part;i<4;i++)trace(paths[i],60,'#56788065',16)
      c.setLineDash([4,7]);trace(paths[part],60,'#efc875',2);c.setLineDash([])
      trace(paths[part],t,'#d0faff68',12)
    }
    if((n===5||n===1)&&!won){
      const active=paths[part][t]
      ring(c,...active,12,'#ffcc6688','#ffdf91',2);ring(c,...active,4,'#fff8c5')
    }
    if(tray&&!won){
      tray.dataset.spin=spin
      tray.dataset.goal=targets[part][2]
      const g=tray.getContext('2d')
      g.setTransform(2.45,0,0,2.45,112,112);g.clearRect(-50,-50,100,100)
      g.save();g.rotate(spin*Math.PI/4);g.translate(0,35);nacre(g,part,part+2);g.restore()
      if(drag){
        const a=spin*Math.PI/4
        jewel(drag[0]-35*Math.sin(a),drag[1]+35*Math.cos(a),spin,part,1,false,part+2)
      }
    }
    if(drag&&(n===3||n===4)){
      ring(c,...drag,33,'#e5ffff1f','#f4e6b794',1.7)
      if(n===4)ring(c,...drag,24,null,'#aeebf780',1.5)
    }
    meter.textContent=won?'成器':n===2?part+' / 3 片':n===3?'第 '+(part+1)+' 层 · '+Math.floor(count()*100/patches.length)+'%':n===4?Math.floor(count()*100/patches.length)+'%':part+' / '+paths.length+' 道'
  }
  function finish(){
    won=true;drag=null;draw();api.tone(784,.44)
    tip.textContent='花盘留影 · '+lesson.title
    timer=setTimeout(()=>{if(!api.signal.aborted)api.win('稷山花盘 · '+lesson.title+'完成。',cv)},520)
  }
  function coords(e){
    const b=cv.getBoundingClientRect()
    return [(e.clientX-b.x)*480/b.width,(e.clientY-b.y)*480/b.height]
  }
  function process(e){
    if(won||drying||contact!==e.pointerId)return
    const p=coords(e)
    shine=p[0]*.36-84
    if(n===1||n===5){
      const path=paths[part]
      if(d(p,path[t])>56){tip.textContent='偏离了，回到金点继续';return}
      let next=t
      for(let i=t+1;i<=Math.min(t+10,60);i++)if(d(p,path[i])<d(p,path[next]))next=i
      if(n===5&&next-t>Math.max(7,(e.timeStamp-prevAt)*.45)){tip.textContent='放慢些，回到金点接着推';prevAt=e.timeStamp;return}
      prevAt=e.timeStamp;t=next;hint()
      if(t===60){
        t=0;part++;contact=null
        if(part===paths.length)return finish()
        api.tone(392+part*75,.22)
        tip.textContent='换到下一个金点'
      }
    }else{
      drag=p
      if(n!==2){
        for(const v of patches)if(d([v.x,v.y],p)<36&&(!v.last||d(v.last,p)>32)){
          v.last=p;v.count++
        }
        if(count()>=patches.length*.975){
          if(n===4||part===1)return finish()
          drying=true;drag=null;contact=null
          tip.textContent='薄漆阴干中 · 工坊要控制温度和湿度'
          timer=setTimeout(()=>{
            part++;drying=false;patches.forEach(v=>{v.count=0;v.last=null})
            tip.textContent='漆层已干，补上第二层';draw()
          },1500)
        }
      }
    }
    draw()
  }
  const surface=tray||cv
  surface.onpointerdown=e=>{
    if(won||drying||!e.isPrimary)return
    surface.setPointerCapture(e.pointerId);contact=e.pointerId;prevAt=e.timeStamp;process(e)
  }
  surface.onpointermove=process
  surface.onpointerup=e=>{
    if(won||contact!==e.pointerId)return
    process(e)
    contact=null;drag=null
    if(n===2){
      const [x,y,a]=targets[part],px=240+x+35*Math.sin(a*Math.PI/4),py=202+y-35*Math.cos(a*Math.PI/4)
      if(d(coords(e),[px,py])>38)tip.textContent='对照贝片轮廓，把它拖到盘内对应凹槽'
      else if(spin!==a)tip.textContent='位置对了，'+guidance()
      else{
        if(++part===3)return finish()
        api.tone(440+part*115,.19);spin=newAngle(part);hint()
      }
    }
    draw()
  }
  surface.onpointercancel=()=>{drag=null;contact=null;draw()}
  for(const b of root.querySelectorAll('[data-spin]'))b.onclick=()=>{
    if(!won){spin=(spin+8+Number(b.dataset.spin))%8;api.tone(spin===targets[part][2]?577:373,.09);tip.textContent=guidance();draw()}
  }
  hint();draw()
  return ()=>clearTimeout(timer)
}
