import './cut-paper.css'
import {masterData} from './master-data.js'
const tau=Math.PI*2
const leaf=new Path2D('M0 -45 C-18 -57 -51 -94 -51 -131 Q-52 -170 0 -207 Q52 -170 51 -131 C51 -94 18 -57 0 -45Z')
const slits=[
  new Path2D('M0 -72 Q-17 -126 0 -182 Q17 -126 0 -72Z'),
  ...[-1,1].map(s=>new Path2D(`M${s*5} -77 Q${s*62} -135 ${s*5} -180Z`))
]
const colors=['#bd4152','#087b7c']
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
export function cutPaper(root,game,api){
  const dye=api.level===5,n=dye?8:6
  const canvas=(size)=>{const el=document.createElement('canvas');el.width=el.height=size;return el}
  const model=canvas(480),work=canvas(1440)
  const targets=series(n,i=>({type:(dye?[1,0,1,1,0,1,0,0]:[0,1,0,1,1,0])[i],tone:[0,1,1,0,1,0,0,1][i]}))
  const petals=series(n,()=>({mask:0,tone:-1}))
  const {icon}=api
  root.innerHTML=`<section class="cut-paper">
    <header><small>大同 · 广灵染色剪纸</small><h2>${masterData.paper[api.level-4].title}</h2><output></output>
      <button class="cut-mode" aria-pressed="false">${icon('Repeat2',15)}<span>自创对花</span></button></header>
    <figure class="cut-sample"><figcaption>透光小样</figcaption></figure>
    <div class="cut-work"></div>
    <footer><p role="status"></p>
      <div><button data-cut="0">${icon('Pencil',17)}刻中线</button><button data-cut="1">${icon('Scissors',17)}刻两侧</button>
      ${dye?'<button data-cut="2"><i></i>胭脂</button><button data-cut="3"><i></i>青碧</button>':''}
      <button data-cut="4" aria-label="撤销上一笔" title="撤销上一笔">${icon('Undo2',19)}</button></div>
    </footer>
    <aside>阳刻留线，阴刻镂空。${dye?'实纸承色，空处透光。':'从花心往外运刀，看线条怎样显出来。'}</aside>
  </section>`
  const $=s=>root.querySelector(s)
  $('.cut-sample').prepend(model);$('.cut-work').append(work)
  work.setAttribute('aria-label','刻染花窗')
  let tool=0,stroke,done=false,free=false
  const opposite=i=>petals[(i+n/2)%n]
  const stack=[],message=$('p')
  function draw(cv,sample){
    const c=cv.getContext('2d'),s=cv.width/480
    c.setTransform(s,0,0,s,cv.width/2,cv.height/2)
    c.clearRect(-240,-240,480,480)
    function disk(x,y,r,color){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()}
    const sun=c.createRadialGradient(-70,-150,0,0,0,240)
    sun.addColorStop(0,'#fffff9');sun.addColorStop(.9,'#fff2c9');sun.addColorStop(1,'#dda567')
    disk(0,0,237,'#78411f');disk(0,0,232,'#ffc674');disk(0,0,229,'#803f26');disk(0,0,223,sun)
    for(let i=0;i<72;i++){
      c.rotate(tau/72)
      disk(0,-215,i%3?1.6:3.4,'#b05c2f')
    }
    for(let i=0;i<n;i++){
      const goal=targets[i],p=petals[i]
      const mask=sample?(free?opposite(i).mask:goal.type?6:1):p.mask
      const tone=sample&&dye?(free?opposite(i).tone:goal.tone):p.tone
      c.save();c.rotate(i*tau/n)
      c.fillStyle='#c28d43'
      for(const sign of [-1,1]){
        c.save();c.scale(sign,1)
        c.beginPath();c.moveTo(14,-51);c.quadraticCurveTo(71,-146,67,-176);c.quadraticCurveTo(32,-145,14,-51);c.fill()
        disk(59,-145,3,'#fff4c8');disk(51,-128,2.6,'#fff4c8')
        c.restore()
      }
      const wash=c.createRadialGradient(9,-125,8,0,-115,96)
      wash.addColorStop(0,tone===0?'#f86d5b':tone===1?'#2eaaa4':'#b46939')
      wash.addColorStop(1,colors[tone]||'#7f3928')
      c.fillStyle=wash;c.shadowColor='#78302275';c.shadowBlur=s*4;c.shadowOffsetY=s*3;c.fill(leaf);c.shadowColor='transparent'
      c.strokeStyle='#682f2855';c.lineWidth=1.6;c.stroke(leaf)
      c.save();c.clip(leaf)
      for(let j=-40;j<43;j+=3){
        c.strokeStyle='#ffe3961c';c.lineWidth=.85;c.beginPath();c.moveTo(j,-208);c.lineTo(j+7,-56);c.stroke()
      }
      for(const j of [-1,1]){
        for(let k=0;k<5;k++)disk(j*(34+6*Math.sin(k*.77)),-111-11*k,2.5,'#fff0b6')
      }
      c.restore()
      slits.forEach((path,k)=>{
        if(mask&(1<<k)){
          c.fillStyle='#fff8d9';c.fill(path)
          c.lineWidth=1.4;c.strokeStyle='#672e2455';c.stroke(path)
        }else if(!sample&&!done&&tool<2&&(!k===!tool)){
          c.save();c.setLineDash([4,4]);c.strokeStyle='#fce9a8';c.lineWidth=1.3;c.stroke(path);c.restore()
        }
      })
      if(!sample&&stroke?.i===i&&tool<2){
        c.strokeStyle='#fff3ce';c.lineWidth=5;c.lineCap='round'
        c.beginPath();c.moveTo(stroke.x,-stroke.start);c.lineTo(stroke.x,-stroke.r);c.stroke()
      }
      c.restore()
    }
    disk(0,0,55,'#84392a');disk(0,0,51,'#f6c576');disk(0,0,45,'#aa4028')
    for(let i=0;i<16;i++){
      c.rotate(tau/16)
      c.fillStyle='#ffebae';c.beginPath();c.ellipse(0,-30,3,11,0,0,tau);c.fill()
    }
    disk(0,0,14,'#f5b04c');disk(0,0,7,'#9c2e2b')
    if(!sample&&!done){
      if(free)draw(model,true)
      const count=petals.filter((p,i)=>ready(p,i)).length
      $('output').textContent=free?'对花 '+count/2+' / '+n/2:'合样 '+count+' / '+n
      $('.cut-mode').hidden=!!stack.length
      $('[data-cut="4"]').disabled=!stack.length
      if(count===n){
        if(free&&new Set(petals.map(p=>p.mask)).size<2){message.textContent='挑一对花瓣换种刀路，让阴阳刻相映';return}
        if(free&&dye&&new Set(petals.map(p=>p.tone)).size<2){message.textContent='挑一对花瓣换种颜色，做成双色窗花';return}
        done=true;draw(work,false)
        message.textContent='花窗合样 · 迎光看纹'
        api.win((free?'自创对花，刻出相对的':'照透光小样完成')+n+'瓣花窗，留下了细细的叶脉。',work)
      }
    }
  }
  const ready=(p,i)=>free?(p.mask===1||p.mask===6)&&p.mask===opposite(i).mask&&(!dye||p.tone>=0&&p.tone===opposite(i).tone)
    :p.mask===(targets[i].type?6:1)&&(!dye||p.tone===targets[i].tone)
  $('.cut-mode').onclick=()=>{
    if(done||stroke||stack.length)return
    free=!free
    $('.cut-mode').setAttribute('aria-pressed',String(free))
    $('.cut-mode span').textContent=free?'还原小样':'自创对花'
    $('figcaption').textContent=free?'照对面配成双':'透光小样'
    draw(model,true);choose(0)
    if(free)message.textContent='自选刀路，正对的两瓣同纹'+(dye?'同色':'')
  }
  function choose(k){
    if(done)return
    if(k===4){
      const step=stack.pop()
      if(step)Object.assign(petals[step.i],step.before)
      message.textContent='已撤销上一笔'
    }else{
      tool=k
      root.querySelectorAll('[data-cut]').forEach((b,i)=>{if(i<4)b.setAttribute('aria-pressed',String(i===k))})
      message.textContent=['照小样，从花心向外划出亮线','沿花瓣左右两侧各划一刀，保留中脉','点染小样中的胭脂红瓣','点染小样中的青碧色瓣'][k]
      if(free)message.textContent=['从花心往外刻中线，正对的两瓣要相同','左右各一刀，正对的两瓣要相同','给刻好的对花染胭脂红','给刻好的对花染青碧色'][k]
    }
    draw(work,false)
  }
  const locate=(e,i)=>{
    const b=work.getBoundingClientRect(),x=(e.clientX-b.x)*480/b.width-240,y=(e.clientY-b.y)*480/b.height-240
    i??=(Math.round(Math.atan2(x,-y)*n/tau)+n)%n
    const a=i*tau/n
    return {i,r:x*Math.sin(a)-y*Math.cos(a),x:x*Math.cos(a)+y*Math.sin(a)}
  }
  work.onpointerdown=e=>{
    if(!e.isPrimary||done)return
    const {r,x,i}=locate(e)
    if(Math.abs(x)>52||r<33||r>208)return
    if(tool<2&&r>115){message.textContent='从靠近花心的一头起刀，往花尖划';return}
    stroke={i,x,start:r,r,err:0}
    work.setPointerCapture(e.pointerId)
  }
  work.onpointermove=e=>{
    if(!e.isPrimary||!stroke)return
    const p=locate(e,stroke.i)
    stroke.r=p.r;stroke.err=Math.max(stroke.err,Math.abs(p.x-stroke.x))
    draw(work,false)
  }
  work.onpointercancel=()=>{stroke=null;draw(work,false)}
  work.onpointerup=e=>{
    if(!e.isPrimary||!stroke)return
    const {i,start,x,err}=stroke,{r,x:end}=locate(e,i)
    stroke=null
    const p=petals[i],before={...p},right=targets[i].type
    if(tool<2){
      if(r<149||r-start<62||Math.max(err,Math.abs(end-x))>36){
        message.textContent='刀路偏短或偏斜，再贴着虚线划到花尖'
      }else{
        const bit=tool===0?1:(x+end<0?2:4)
        p.mask=tool===0?1:(p.mask&6)|bit
        message.textContent=right!==tool?'透光纹路不同，换一种刀路重刻这瓣':p.mask===1?'中线已透光 · 阴刻':p.mask!==6?'再沿另一侧补一刀':'叶脉留在纸上了 · 阳刻'
        if(dye&&tool===right&&p.mask!==2&&p.mask!==4)message.textContent+='，再点染'
        if(free)message.textContent=p.mask===2||p.mask===4?'再沿另一侧补一刀':ready(p,i)?'纹样对齐了':dye?'给这瓣点染，再配出正对的一瓣':'照小样，给正对的另一瓣刻同样的纹路'
      }
    }else if(free?![1,6].includes(p.mask):p.mask!==(right?6:1))message.textContent='先刻准这一瓣，再给实纸点色'
    else{
      p.tone=tool-2
      message.textContent=ready(p,i)?'色块已合样':free?'让正对的花瓣同纹同色':'和小样的颜色不同，换色重染'
    }
    if(before.mask!==p.mask||before.tone!==p.tone){
      stack.push({i,before});api.tone(ready(p,i)?740:420,.14)
    }
    draw(work,false)
  }
  root.querySelectorAll('[data-cut]').forEach((b,i)=>b.onclick=()=>choose(i))
  draw(model,true);choose(0)
}
