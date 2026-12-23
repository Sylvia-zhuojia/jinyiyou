import {drawPrint} from './print-art.js'
import {block,page,burnish} from './print-materials.js'
import './woodprint.css'

const names=['套色对版','擦印显色','门画成双']
export const printGuide=[
  '来回擦过纸背，跟着金圈找漏印的位置。擦满后，从右下角向上揭纸，或点「揭起印纸」。',
  '依次点金圈刻出留白，从上往下刷墨，再向右铺纸。留心武将手里的兵器在木版和纸上各朝哪边。',
  '墨线已经印好。拖动青色版，让两边的小圆点套进纸边的十字圈。也可以用四个箭头微调。对准后点「套印」，再套朱黄色版。',
  '从墨线起印。把版边的圆点对上纸边十字圈，点「覆纸」，再来回擦过纸背的浅色方格。擦匀后揭纸，接着印下一版。',
  '先转正色版，再平移对准两侧的十字圈。依次印好左、右门画。第二幅会左右反向，注意衣纹的位置。'
]
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
function sheet(width,height){
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=height
  return canvas
}
function makePlate(layer,alternate=false){
  const canvas=sheet(900,1200)
  const g=canvas.getContext('2d')
  g.scale(3,3)
  if(alternate&&layer)g.filter=layer===1?'hue-rotate(60deg)':'hue-rotate(-22deg)'
  drawPrint(g,layer)
  return canvas
}
function paper(g,w,h){
  page(g,0,0,w,h,false)
  g.strokeStyle='#a4562d';g.lineWidth=2
  g.strokeRect(15,15,w-30,h-30)
  g.lineWidth=1;g.strokeRect(20,20,w-40,h-40)
  for(const x of [15,w-15])for(const y of [15,h-15]){
    g.save();g.translate(x,y);g.scale(x===15?1:-1,y===15?1:-1)
    g.fillStyle='#a4562d';g.fillRect(0,0,12,12);g.fillRect(15,0,12,5);g.fillRect(0,15,5,12)
    g.restore()
  }
}

export function woodprint(root,game,api){
  const stage=api.level-3,rub=stage===1,pair=stage===2
  const plan=rub?[0,1,2]:pair?[1,2,1,2]:[1,2]
  const changes={left:[-8,0],right:[8,0],up:[0,-8],down:[0,8],ccw:[0,0,-3],cw:[0,0,3]}
  const control=(key,label,symbol)=>`<button data-press="${key}" aria-label="${label}" title="${label}">${api.icon(symbol,21)}</button>`
  root.innerHTML=`<section class="blockprint" data-lesson="${stage}">
    <div class="bp-desk"><div class="bp-frame">
      <canvas width="1380" height="1560" aria-label="门画套印台"></canvas>
    </div></div>
    <div class="bp-tools">
      <header><small>临汾 · 平阳木版年画</small>${pair?'<button type="button" data-press="style">换样</button>':''}<h2>${names[stage]}</h2></header>
      <div class="bp-trail"></div>
      <div class="bp-guide"><strong></strong><output role="status"></output></div>
      <div class="bp-meter" aria-hidden="true">${rub?'<i></i>'.repeat(20):''}</div>
      <div class="bp-arrows">
        ${control('left','左移','ArrowLeft')}${control('up','上移','ArrowUp')}${control('down','下移','ArrowDown')}${control('right','右移','ArrowRight')}
      </div>
      <div class="bp-actions">${pair?control('ccw','逆时针转版','RotateCcw'):''}<button data-press="print"></button>${pair?control('cw','顺时针转版','RotateCw'):''}</div>
      <aside>${['青色套进衣纹，朱黄点亮盔甲。本画把朱、黄两色合成一次操作。','木版水印靠纸与版接触转印。沿纸背擦匀，图案才能印得清楚。','平阳年画有门画、中堂画、窗画等。这里以一对左右对称的武将作门画练习。'][stage]}</aside>
    </div></section>`
  const $=q=>root.querySelector(q)
  const el=$('.blockprint'),cv=$('canvas'),ctx=cv.getContext('2d')
  const status=$('output'),action=$('[data-press=print]'),arrows=$('.bp-arrows')
  const meter=el.querySelectorAll('.bp-meter i')
  let alternate=false
  let plates=['墨线','青衣','朱黄']
  const prints=[0,1,2].map(i=>makePlate(i))
  const bg=sheet(1020,1320),pg=bg.getContext('2d')
  pg.scale(3,3);paper(pg,340,440)
  const mount=sheet(1170,1470),mg=mount.getContext('2d')
  mg.scale(3,3);block(mg,11,10,368,460)
  const frame=sheet(990,1290),fg=frame.getContext('2d')
  fg.scale(3,3);block(fg,5,4,320,412)
  fg.clearRect(14,13,302,394)
  let at=0,x,y,turn,contact=null,phase='fit',timer,brush=null
  const brushed=new Set()
  const reverse=()=>pair&&((at>=2)!==alternate)
  const layer=()=>plan[at]
  const fit=()=>x===0&&y===0&&turn===0
  const tone=()=>api.tone(659,.13,.04)
  function start(){
    phase='fit'
    x=[-48,56,-40,40][at];y=[32,-32,-24,32][at]
    turn=pair?[6,-9,9,-6][at]:0
    if(alternate){x=-x;y=-y;turn=-turn}
    brushed.clear();brush=null;contact=null
    $('.bp-trail').innerHTML=plan.map((v,i)=>`<span class="${i===at?'on':i<at?'ok':''}">${i<at?api.icon('Check',14):''}${pair?(i<2?'左':'右'):''}${plates[v]}</span>`).join('')
    update();paint()
  }
  function direction(){
    const words=[turn?(turn>0?'逆时针':'顺时针')+Math.abs(turn)+'°':'',x?(x>0?'左':'右')+Math.ceil(Math.abs(x)/8)+'格':'',y?(y>0?'上':'下')+Math.ceil(Math.abs(y)/8)+'格':'']
    return words.filter(Boolean).join(' · ')
  }
  function update(){
    el.dataset.phase=phase
    el.dataset.ready=String(fit())
    el.dataset.index=at
    const full=brushed.size===20
    const inking=phase==='rub'
    const key=inking?'揭纸':rub?'覆纸':'套印'
    if(action.textContent!==key)action.innerHTML=api.icon(inking?'Layers':'Check',19)+key
    arrows.hidden=inking
    if(inking)meter.forEach((cell,i)=>cell.classList.toggle('done',brushed.has(i)))
    $('.bp-guide strong').textContent=inking?'沿纸背来回擦印':fit()?'已对准，'+key+'吧':turn?'转正色版，再对准十字圈':'拖动色版，让圆点与十字圈重合'
    status.textContent=inking?(full?'已擦匀，可以揭纸':'已擦 '+brushed.size+' / 20 处'):fit()?plates[layer()]+'版 · 对位完成':direction()
  }
  function align(px,py,angle,release=false){
    const was=fit()
    x=clamp(Math.round(px),-60,60);y=clamp(Math.round(py),-39,39);turn=clamp(angle,-12,12)
    if(release){
      x=clamp(Math.round(x/8)*8,-56,56);y=clamp(Math.round(y/8)*8,-32,32)
      if(Math.abs(x)<=8&&Math.abs(y)<=8)x=y=0
    }
    if(!was&&fit())tone()
    update();paint()
  }
  function mark(cx,cy,moving){
    const color=fit()?'#0b7d52':moving?'#ab4429':'#174e4a'
    ctx.save();ctx.translate(cx,cy)
    ctx.lineWidth=2;ctx.strokeStyle='#fff8dc';ctx.fillStyle=color
    ctx.beginPath();ctx.arc(0,0,moving?6:11,0,Math.PI*2)
    if(moving)ctx.fill()
    else{
      ctx.fillStyle='#fffdf3';ctx.fill()
      ctx.moveTo(-15,0);ctx.lineTo(15,0);ctx.moveTo(0,-15);ctx.lineTo(0,15)
      ctx.strokeStyle=color
    }
    ctx.stroke();ctx.restore()
  }
  function plate(g,k,flip){
    g.save()
    if(flip)g.scale(-1,1)
    g.drawImage(prints[k],-144,-192,288,384)
    g.restore()
  }
  function paint(){
    ctx.setTransform(3,0,0,3,690,780)
    ctx.clearRect(-230,-260,460,520)
    ctx.drawImage(mount,-195,-240,390,490)
    ctx.save()
    ctx.shadowColor='#21180d8c';ctx.shadowBlur=14;ctx.shadowOffsetY=9
    ctx.fillStyle='#cdad81';ctx.fillRect(-170,-218,340,440)
    ctx.drawImage(bg,-170,-220,340,440);ctx.restore()
    const k=layer()
    for(let i=0;i<k;i++)plate(ctx,i,reverse())
    if(phase==='fit'){
      ctx.save();ctx.translate(x,y);ctx.rotate(turn*Math.PI/180)
      ctx.save()
      ctx.globalAlpha=fit()?.42:.78
      ctx.shadowColor='#39271ba0';ctx.shadowBlur=contact?16:7;ctx.shadowOffsetY=contact?12:4
      ctx.drawImage(frame,-165,-210,330,430)
      ctx.restore()
      ctx.save()
      ctx.globalAlpha=fit()?1:.86
      if(!fit()){ctx.shadowColor='#58271569';ctx.shadowBlur=5;ctx.shadowOffsetY=contact?10:4}
      plate(ctx,k,reverse())
      ctx.restore()
      ctx.strokeStyle=fit()?'#0d785c':'#994627';ctx.lineWidth=1.8
      ctx.setLineDash([7,5]);ctx.strokeRect(-156,-204,312,408);ctx.setLineDash([])
      ctx.restore()
      for(const s of [-1,1])mark(s*165,0,false)
      ctx.save();ctx.translate(x,y);ctx.rotate(turn*Math.PI/180)
      for(const s of [-1,1])mark(s*165,0,true)
      ctx.restore()
    }else if(phase==='rub'){
      plate(ctx,k,reverse())
      for(let i=0;i<20;i++)if(!brushed.has(i)){
        const a=-144+i%4*72,b=-192+Math.floor(i/4)*76.8
        ctx.fillStyle='#f1dfb9e6';ctx.fillRect(a,b,72,76.8)
        ctx.strokeStyle='#b0804835';ctx.lineWidth=1;ctx.strokeRect(a+1,b+1,70,74.8)
        ctx.fillStyle='#975f30';ctx.beginPath();ctx.arc(a+36,b+38,3.4,0,Math.PI*2);ctx.fill()
      }
      if(brush)burnish(ctx,...brush,-.22)
    }else plate(ctx,k,reverse())
  }
  function rubAt(p){
    const from=brush||p
    const travel=Math.max(1,Math.ceil(Math.hypot(p[0]-from[0],p[1]-from[1])/14))
    const old=brushed.size
    for(let j=0;j<=travel;j++){
      const dx=from[0]+(p[0]-from[0])*j/travel,dy=from[1]+(p[1]-from[1])*j/travel
      for(let i=0;i<20;i++)if(Math.abs(dx-(-108+i%4*72))<=51&&Math.abs(dy-(-153.6+Math.floor(i/4)*76.8))<=46)brushed.add(i)
    }
    brush=p
    if(brushed.size!==old)api.tone(270+brushed.size*16,.07,.03)
    update();paint()
  }
  function finish(){
    const art=sheet(pair?2100:1020,1320),g=art.getContext('2d')
    g.scale(3,3)
    g.fillStyle='#77402b';g.fillRect(0,0,700,440)
    for(let i=0;i<=(pair?1:0);i++){
      g.save();g.translate(170+360*i,220)
      g.drawImage(bg,-170,-220,340,440)
      for(let j=0;j<3;j++)plate(g,j,(i===1)!==alternate)
      g.restore()
    }
    if(pair){
      ctx.setTransform(3,0,0,3,690,780);ctx.clearRect(-230,-260,460,520)
      ctx.drawImage(art,-225,-141,450,282)
    }
    timer=setTimeout(()=>{if(!api.signal.aborted)api.win(pair?'两张门画左右对称，收下这副门画。':'墨线托住青衣，朱黄点亮盔甲。',art)},pair?1700:550)
  }
  function confirm(){
    if(phase==='press')return
    if(!fit()||phase==='rub'&&brushed.size!==20){
      status.textContent=phase==='rub'?'还有 '+(20-brushed.size)+' 处浅色没擦到':'还没对准 · '+direction()
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)status.animate([{translate:'-4px'},{translate:'4px'},{translate:'0'}],180)
      api.tone(196,.14);return
    }
    if(rub&&phase==='fit'){phase='rub';contact=null;update();paint();tone();return}
    if(pair)$('[data-press=style]').disabled=true
    phase='press';contact=null;el.dataset.phase=phase
    paint()
    $('.bp-guide strong').textContent=plates[layer()]+'版印好了'
    status.textContent=at+1===plan.length?'门画完成':'准备下一版'
    const completed=$('.bp-trail .on')
    completed.className='ok'
    completed.insertAdjacentHTML('afterbegin',api.icon('Check',14))
    api.tone(145,.2,.08,'triangle')
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)cv.animate([{transform:'scale(1)'},{transform:'scale(.97)'},{transform:'scale(1)'}],300)
    if(at+1===plan.length)finish()
    else timer=setTimeout(()=>{at++;start()},410)
  }
  function point(e){
    const b=cv.getBoundingClientRect()
    return [(e.clientX-b.x)*460/b.width-230,(e.clientY-b.y)*520/b.height-260]
  }
  cv.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||phase==='press')return
    cv.setPointerCapture(e.pointerId)
    const p=point(e)
    contact={id:e.pointerId,start:p,x,y}
    if(phase==='rub')rubAt(p)
    else{status.textContent='已拿起 · '+(direction()||'松手放下');paint()}
  }
  function move(e,end){
    if(!contact||contact.id!==e.pointerId)return
    const p=point(e)
    if(phase==='rub')rubAt(p)
    else if(phase==='fit'){
      const dx=p[0]-contact.start[0],dy=p[1]-contact.start[1]
      if(end&&Math.hypot(dx,dy)<5){
        if(fit())confirm()
        else{
          // A tap steers one step, so a short touch never silently disappears.
          const step=v=>v-Math.sign(v)*Math.min(8,Math.abs(v))
          align(step(contact.x),step(contact.y),turn-Math.sign(turn)*3)
        }
      }else align(contact.x+dx,contact.y+dy,turn,end)
    }
    if(end){brush=null;contact=null;if(phase==='rub'||phase==='fit')paint()}
  }
  cv.onpointermove=e=>move(e,false)
  cv.onpointerup=e=>move(e,true)
  cv.onlostpointercapture=e=>{
    if(contact?.id!==e.pointerId)return
    contact=null;brush=null
    if(phase==='fit')align(x,y,turn,true)
    else if(phase==='rub')paint()
  }
  function command(key){
    if(key==='print')return confirm()
    if(key==='style'&&at===0&&phase==='fit'&&!contact){
      alternate=!alternate
      plates=alternate?['墨线','蓝衣','橙红']:['墨线','青衣','朱黄']
      for(const i of [1,2])prints[i]=makePlate(i,alternate)
      $('[data-press=style]').textContent=alternate?'原样':'换样'
      start()
      return
    }
    if(phase!=='fit'||!changes[key])return
    const [dx,dy,a=0]=changes[key]
    align(clamp(x+dx,-56,56),clamp(y+dy,-32,32),turn+a)
    api.tone(360,.06,.03)
  }
  for(const b of el.querySelectorAll('button'))b.onclick=()=>command(b.dataset.press)
  window.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')||phase==='press'||e.ctrlKey||e.altKey||e.metaKey)return
    if(e.key.startsWith('Arrow')&&phase==='fit'){e.preventDefault();command(e.key.slice(5).toLowerCase())}
    else if(e.key==='Enter'&&!e.repeat&&!e.target.closest('button')){e.preventDefault();confirm()}
  },{signal:api.signal})
  start()
  return ()=>clearTimeout(timer)
}
