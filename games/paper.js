import {desk,flowerPaper,mark,sheet,size} from './paper-art.js'
import {pigment,splitPaper} from './paper-pixels.js'
import {windowRelief} from './paper-relief.js'
import './paper.css'

const palette=[['朱砂',[223,31,21]],['藤黄',[255,171,6]],['石绿',[0,154,93]],['花青',[19,92,188]],['胭脂',[186,14,103]]]
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const middle=size/2
export default function mount(root,api){
  const {icon,signal}=api
  const tier=api.level||1
  const button=(id,title,i,caption='')=>`<button data-op="${id}" title="${title}" aria-label="${title}">${icon(i,19)}${caption}</button>`
  root.innerHTML=`<section class="gl-paper">
    <div class="gl-desk">
      <canvas aria-label="双花共枝窗花"></canvas>
      <span role="status" class="gl-msg"></span>
    </div>
    <div class="gl-tools">
      <div class="gl-mode">
        <div class="gl-carve">
          ${button('cut','刻花','Flower2','刻花')}
          ${button('line','自由刻线','Scissors','刻线')}
          ${button('variant','换花稿','Shuffle','换稿')}
        </div>
        <div class="gl-dye">
          ${palette.map(([name,rgb],i)=>`<button style="--pigment:rgb(${rgb.join(',')})" data-op="color${i}" aria-label="${name}" title="${name}"><span></span></button>`).join('')}
          <strong></strong>
        </div>
        <div class="gl-window">
          ${button('back','继续刻染','ArrowLeft','继续刻染')}
          ${button('recap','刻染回看','Play','回看')}
          ${button('face','正视窗花','Focus')}
        </div>
      </div>
      <div class="gl-edit">
        ${button('undo','撤销','Undo2')}
        ${button('redo','重做','Redo2')}
        ${button('zoom','放大','ZoomIn')}
        ${button('pan','移动','Move')}
        ${button('carve','继续刻纸','Scissors')}
        ${button('next','揭纸点染','Paintbrush','揭纸点染')}
      </div>
    </div></section>`
  const $=s=>root.querySelector(s)
  const btn=id=>$(`[data-op="${id}"]`)
  const canvas=$('.gl-desk canvas'),c=canvas.getContext('2d')
  const msg=$('.gl-msg')
  let variant=false, {paper,marks}=flowerPaper(false)
  let brush=paper.getContext('2d',{willReadFrequently:true})
  let stage=0,mode='cut',color=0,zoom=1,pan=false,dx=0,dy=0,w,h,s,dpr,bg
  let current=null,holdTimer,replayTimer,fallFrame,fall=null,loose=null
  let cuts=0,dyes=0,pigments=0,album=[],history=[],redo=[],preview=null
  let detached=0,needsRepair=false
  let dyemap=[0,0],relief=null,yaw=0,pitch=0,tilt=null,flipFrame
  let perFlower=[0,0]
  const colors=index=>palette.filter((_,n)=>dyemap[index]&(1<<n)).length
  const shortCut=()=>tier===1?(cuts<2?0:-1):perFlower.findIndex(count=>count<tier)
  const needsCut=()=>shortCut()!==-1
  const shortDye=()=>dyemap.findIndex((_,i)=>colors(i)<(tier===3?2:1))
  const ready=()=>shortDye()===-1&&colorCount()>=(tier===2?3:2)
  const colorCount=()=>palette.filter((_,i)=>pigments&(1<<i)).length
  const pixels=()=>brush.getImageData(0,0,size,size)
  function thumb() {
    const a=sheet(320)
    a.getContext('2d').drawImage(paper,0,0,320,320)
    album.push(a)
    if(album.length>48)album.splice(1,1)
  }
  thumb()
  function snapshot(){
    return {img:pixels(),cuts,dyes,pigments,dyemap:[...dyemap],perFlower:[...perFlower],stage,loose,detached,needsRepair,album:[...album]}
  }
  function saveState(snap){
    history.push(snap)
    if(history.length>13)history.shift()
    redo=[]
    thumb()
  }
  function stopAnimation(){
    clearTimeout(replayTimer);cancelAnimationFrame(fallFrame);cancelAnimationFrame(flipFrame)
    preview=fall=null
  }
  function restore(source,dest) {
    if(!source.length||current||stage===2)return
    stopAnimation()
    dest.push(snapshot())
    const saved=source.pop()
    brush.putImageData(saved.img,0,0)
    ;({cuts,dyes,pigments,dyemap,perFlower,stage,loose,detached,needsRepair,album}=saved)
    fit()
    ui();paint()
  }
  function guide(){
    const guidePoint=(p,trace=false)=>()=>{
      const b=canvas.getBoundingClientRect(),o=origin()
      const zoomBtn=btn('zoom'),factor=s*zoom/dpr
      const x=b.left+(o.x+s*zoom*p.x)/dpr,y=b.top+(o.y+s*zoom*p.y)/dpr
      if(zoom>1&&(x<b.left+10||y<b.top+36||x>b.right-10||y>b.bottom-10)){
        const rect=zoomBtn.getBoundingClientRect()
        return {x:rect.left+rect.width/2,y:rect.top+rect.height/2}
      }
      if(trace){
        const ax=Math.sin(p.r)*20*factor,ay=Math.cos(p.r)*20*factor
        return {x:x-ax,y:y+ay,toX:x+ax,toY:y-ay}
      }
      return {x,y}
    }
    const next='.gl-tools [data-op=next]'
    if(stage===2)return api.guide?.(6,next)
    if(pan)return api.guide?.(stage?2:0,'.gl-tools [data-op=pan]')
    if(needsRepair)return api.guide?.(1,'.gl-tools [data-op=undo]')
    if(stage===1){
      if(ready())return api.guide?.(5,next)
      const side=Math.max(0,shortDye())
      const used=tier===3?dyemap[side]:pigments
      if(used&(1<<color)&&colors(side)<2&&tier===3||tier<3&&(used&(1<<color))&&colorCount()<(tier===2?3:2)){
        const newColor=[3,0,1,2,4].find(k=>!(used&(1<<k)))
        return api.guide?.(3,`.gl-tools [data-op=color${newColor}]`)
      }
      const center=side?{x:524,y:329}:{x:246,y:270}
      const picks=[...marks.slice(side?8:0,side?16:8),center]
      for(let j=0;j<8;j++)picks.push({x:center.x+25*Math.cos(j*.785),y:center.y+25*Math.sin(j*.785)})
      const available=picks.filter(m=>brush.getImageData(m.x,m.y,1,1).data[3]>140)
      const pick=available[colors(side)%Math.max(1,available.length)]
      api.guide?.(dyemap[0]||dyemap[1]?4:2,guidePoint(pick||center))
    }else if(!needsCut())api.guide?.(1,next)
    else{
      const points=tier>1?marks.slice(shortCut()*8,shortCut()*8+8):cuts?[...marks.slice(8),...marks.slice(0,8)]:marks
      const pick=points.find(m=>brush.getImageData(m.x,m.y,1,1).data[3]>140)
      if(pick)api.guide?.(0,guidePoint(pick,mode==='line'))
    }
  }
  function ui(){
    $('.gl-carve').hidden=stage!==0
    $('.gl-dye').hidden=stage!==1
    $('.gl-window').hidden=stage!==2
    for(const key of ['undo','redo','pan','zoom'])btn(key).hidden=stage===2
    btn('carve').hidden=stage!==1
    btn('variant').hidden=cuts!==0||dyes!==0
    btn('undo').disabled=!history.length
    btn('redo').disabled=!redo.length
    btn('zoom').innerHTML=icon(zoom>1?'ZoomOut':'ZoomIn',19)
    btn('zoom').title=zoom>1?'还原':'放大'
    btn('zoom').setAttribute('aria-label',btn('zoom').title)
    btn('pan').setAttribute('aria-pressed',String(pan))
    for(const key of ['line','cut'])btn(key).setAttribute('aria-pressed',String(key===mode&&!pan))
    palette.forEach((_,i)=>btn('color'+i).setAttribute('aria-pressed',String(color===i)))
    $('.gl-dye strong').textContent=palette[color][0]
    const title=['揭纸点染','上窗透光','收藏窗花'][stage]
    btn('next').innerHTML=icon(['Paintbrush','Sun','Save'][stage],19)+title
    btn('next').title=title;btn('next').setAttribute('aria-label',title)
    canvas.style.cursor=pan?'move':stage===2?'grab':'crosshair'
    msg.textContent=stage===2?(colorCount()===5?'五彩双花 · 广灵窗花':'新居双喜 · 广灵窗花'):stage===1?
      (dyes?`着色 ${dyemap.filter(Boolean).length} / 2 朵 · ${colorCount()} 色`:'双花待染 · 各施一色'):cuts?`已刻 ${cuts} 刀`:'双花共枝 · 两处镂空'
    if(pan)msg.textContent='移动纸样中 · 刻染已暂停'
    else if(needsRepair)msg.textContent='花枝断了 · 撤销可接回'
    else if(detached)msg.textContent=`有 ${detached} 片不再相连 · 揭纸时会脱落`
    else if(tier>1&&stage===0)msg.textContent=`镂空 · 左 ${perFlower[0]}/${tier} · 右 ${perFlower[1]}/${tier}`
    else if(tier===2&&stage===1)msg.textContent=`点染 ${dyemap.filter(Boolean).length}/2 朵 · 共 ${colorCount()}/3 色`
    else if(tier===3&&stage===1)msg.textContent=`点染 · 左 ${colors(0)}/2 色 · 右 ${colors(1)}/2 色`
    guide()
  }
  function resize(){
    dpr=Math.min(2,window.devicePixelRatio||1,2400/(canvas.clientWidth||1))
    w=canvas.width=Math.max(1,Math.round(canvas.clientWidth*dpr))
    h=canvas.height=Math.max(1,Math.round(canvas.clientHeight*dpr))
    s=Math.min(w/(size+40),(h-dpr*44)/(size+36))
    s=Math.max(.06,s)
    bg=desk(w,h,s,stage===2)
    paint()
  }
  const center=()=>({x:w/2,y:h/2+16*dpr})
  function origin(){
    const p=center()
    return {x:p.x+(dx-middle)*s*zoom,y:p.y+(dy-middle)*s*zoom}
  }
  function paint(magnify) {
    const k=s*zoom,o=origin()
    c.resetTransform()
    c.drawImage(bg,0,0)
    c.setTransform(k,0,0,k,o.x,o.y)
    c.save()
    c.shadowColor=stage===2?'#91410286':'#071918b3'
    c.shadowBlur=stage===2?12:4;c.shadowOffsetY=stage===2?4:5
    c.shadowOffsetX=stage===2?4+yaw*22:3
    if(stage===2&&!preview){
      c.globalAlpha=.94
      if(relief)c.drawImage(relief.render(pitch,yaw),-38,-38,844,844)
      else{
        c.translate(middle,middle)
        c.transform(Math.cos(yaw),Math.sin(pitch)*.22,Math.sin(yaw)*.07,Math.cos(pitch),0,0)
        c.drawImage(paper,-middle,-middle)
      }
    }else{
      c.drawImage(preview||paper,1.7,3.2,size,size)
      c.shadowColor='transparent'
      c.drawImage(preview||paper,0,0,size,size)
    }
    c.restore()
    if(fall) {
      c.save();c.globalAlpha=1-fall.t
      c.translate(middle,middle+size*fall.t*fall.t*.63)
      c.rotate(fall.t*.19);c.drawImage(loose,-middle,-middle);c.restore()
    } else if(stage===2&&loose&&!preview){
      c.drawImage(loose,4,8,190,190)
    }
    if(stage===0&&mode==='cut'&&!pan) {
      for(const p of marks)if(brush.getImageData(p.x,p.y,1,1).data[3]>100)mark(c,p,false)
    }
    if(magnify&&!pan&&stage!==2){
      const radius=49*dpr
      const x=clamp(magnify.x*k+o.x,radius,w-radius)
      let y=magnify.y*k+o.y-82*dpr
      if(y<radius)y+=164*dpr
      c.save();c.resetTransform()
      c.beginPath();c.arc(x,y,radius,0,Math.PI*2);c.clip()
      c.fillStyle='#124f4c';c.fillRect(x-radius,y-radius,radius*2,radius*2)
      c.drawImage(paper,magnify.x-35,magnify.y-35,70,70,x-radius,y-radius,radius*2,radius*2)
      c.strokeStyle='#ffe8b8';c.lineWidth=5*dpr;c.stroke()
      c.beginPath();c.arc(x,y,5*dpr,0,6.284);c.lineWidth=2*dpr;c.strokeStyle='#761e18';c.stroke()
      c.restore()
    }
  }
  function point(e){
    const b=canvas.getBoundingClientRect(),o=origin()
    return {x:((e.clientX-b.left)*dpr-o.x)/(s*zoom),y:((e.clientY-b.top)*dpr-o.y)/(s*zoom)}
  }
  function fit(){dx=dy=0;zoom=1;pan=false}
  function zoomAt(z,p) {
    const old=zoom
    zoom=clamp(z,1,3.5)
    if(zoom===1)fit()
    else{
      dx=clamp((p.x-middle+dx)*old/zoom-(p.x-middle),-260,260)
      dy=clamp((p.y-middle+dy)*old/zoom-(p.y-middle),-260,260)
    }
    ui();paint()
  }
  canvas.addEventListener('wheel',e=>{
    if(stage===2||current)return
    e.preventDefault()
    zoomAt(zoom*Math.exp(-e.deltaY*.002),point(e))
  },{passive:false,signal})
  function carve(a,b){
    brush.save()
    brush.globalCompositeOperation='destination-out'
    brush.lineWidth=mode==='line'?9:16;brush.lineCap='round'
    brush.beginPath();brush.moveTo(a.x,a.y);brush.lineTo(b.x+.05,b.y);brush.stroke()
    brush.restore()
  }
  function dab(p,r) {
    const img=pixels()
    if(!pigment(img,p.x,p.y,palette[color][1],r))return
    brush.putImageData(img,0,0)
    current.ink=true
    if(distance(p,{x:246,y:270})<146)current.zones|=1
    if(distance(p,{x:524,y:329})<139)current.zones|=2
    paint(current.touch?p:null)
  }
  canvas.addEventListener('pointerdown',e=>{
    if(current||tilt||e.button!==0)return
    const p=point(e)
    stopAnimation()
    canvas.setPointerCapture(e.pointerId)
    if(stage===2){
      tilt={id:e.pointerId,first:p,pitch,yaw}
      ui();paint()
      return
    }
    current={id:e.pointerId,last:p,first:p,ink:false,zones:0,snapshot:pan?null:snapshot(),touch:e.pointerType==='touch',from:performance.now()}
    if(pan)return
    if(stage===1) {
      dab(p,71)
      holdTimer=setInterval(()=>{
        const time=performance.now()-current.from
        dab(current.last,Math.min(192,71+time*.082))
        if(time>=1550)clearInterval(holdTimer)
      },115)
    }else if(current.touch)paint(p)
  },{signal})
  canvas.addEventListener('pointermove',e=>{
    if(tilt?.id===e.pointerId){
      const p=point(e)
      pitch=clamp(tilt.pitch+(p.y-tilt.first.y)*.003,-.77,.77)
      yaw=clamp(tilt.yaw+(p.x-tilt.first.x)*.004,-1.2,1.2)
      paint()
      return
    }
    if(!current||current.id!==e.pointerId)return
    const p=point(e)
    if(pan){
      dx=clamp(dx+p.x-current.first.x,-260,260)
      dy=clamp(dy+p.y-current.first.y,-260,260)
      paint();return
    }
    if(distance(p,current.last)<(stage===1?11:2))return
    if(stage===1)dab(p,56)
    else{
      if(!current.line&&distance(p,current.first)<10)return
      current.line=true;carve(current.last,p);paint(current.touch?p:null)
    }
    current.last=p
  },{signal})
  function end(e) {
    if(tilt?.id===e.pointerId){tilt=null;return}
    if(!current||current.id!==e.pointerId)return
    clearInterval(holdTimer)
    const stroke=current
    current=null
    if(pan){guide();return}
    if(e.type!=='pointerup'){
      brush.putImageData(stroke.snapshot.img,0,0);paint();return
    }
    let valid=stroke.ink,duplicate=false
    if(!stage) {
      const p=stroke.first
      if(!stroke.line){
        const matched=marks.reduce((nearest,m)=>distance(m,p)<distance(nearest,p)?m:nearest)
        if(mode==='cut'&&distance(matched,p)<Math.max(37,17*dpr/(s*zoom))){
          duplicate=brush.getImageData(matched.x,matched.y,1,1).data[3]<100
          if(!duplicate)mark(brush,matched,true)
        }
      }
      const before=stroke.snapshot.img.data,after=pixels().data
      let area=0,left=0,right=0
      for(let i=3;i<after.length;i+=4) {
        if(before[i]>after[i]+40){
          area++
          const x=(i>>2)%size,y=Math.floor((i>>2)/size)
          if(Math.hypot(x-246,y-270)<146)left++
          if(Math.hypot(x-524,y-329)<139)right++
        }
      }
      valid=area>=68
      if(!valid)brush.putImageData(stroke.snapshot.img,0,0)
      if(valid){
        cuts++
        if(left>=68)perFlower[0]++
        if(right>=68)perFlower[1]++
        if(cuts===1)api.learn?.('cut')
        if(stroke.line){
          const temp=pixels()
          const {count}=splitPaper(temp)
          if(count>detached)api.learn?.('bridge')
          detached=count
          needsRepair=count>0&&(tier===3||!intact(temp))
        }
      }
    } else if(valid){
      dyes++
      for(let i=0;i<2;i++)if(stroke.zones&(1<<i))dyemap[i]|=1<<color
      pigments=dyemap[0]|dyemap[1]
      if(dyes===1)api.learn?.('dye')
    }
    if(valid){saveState(stroke.snapshot);api.tone(stage?392+color*47:650,.05,.038)}
    ui()
    if(!valid)msg.textContent=stage?'此处镂空，留不住颜料':duplicate?'这片花瓣已经透光':mode==='line'?'刀痕太短':'待刻的花瓣有虚线'
    else if(stage===1&&!ready()&&tier===1){
      if(!stroke.zones)msg.textContent='枝叶已着色，花瓣还待染'
      else if(dyemap.every(Boolean))msg.textContent='两朵花同色 · 还缺一种颜色'
      else msg.textContent=`${dyemap[0]?'右':'左'}花待染 · 换一色`
    }
    paint()
  }
  canvas.addEventListener('pointerup',end,{signal})
  canvas.addEventListener('pointercancel',end,{signal})
  canvas.addEventListener('lostpointercapture',end,{signal})
  function intact(image) {
    for(const [x,y] of [[246,270],[524,329]]){
      let left=0
      for(let j=y-90;j<y+90;j+=4)for(let i=x-90;i<x+90;i+=4){
        if(image.data[4*(j*size+i)+3]>=128)left++
      }
      if(left<80)return false
    }
    return true
  }
  function lift() {
    if(tier>1&&needsCut()){msg.textContent=(shortCut()?'右':'左')+'花还差 '+(tier-perFlower[shortCut()])+' 处镂空';return}
    if(cuts<2){msg.textContent=cuts?'还缺一处镂空':'双花还缺两处镂空';return}
    const image=pixels(),{count,scraps}=splitPaper(image)
    const before=snapshot()
    if(count>detached)api.learn?.('bridge')
    if(!intact(image)||(tier===3&&count)){
      needsRepair=true;ui()
      return
    }
    if(count){
      loose=sheet();loose.getContext('2d').putImageData(scraps,0,0)
      brush.putImageData(image,0,0)
    }
    detached=0;needsRepair=false
    stage=1;fit();saveState(before);ui();paint();api.learn?.('lift')
    if(count) {
      msg.textContent=`断开 ${count} 片 · 已留成小窗花`
      const start=performance.now()
      function animate(now){
        const f=clamp((now-start)/840,0,1)
        fall=f<1?{t:f}:null;paint()
        if(fall)fallFrame=requestAnimationFrame(animate)
      }
      fallFrame=requestAnimationFrame(animate)
    }else msg.textContent='整张揭起 · 枝叶相连'
    api.tone(count?262:523,.28)
  }
  function recap(){
    let i=0
    function page(){
      preview=album[i++]
      if(!preview){paint();ui();return}
      msg.textContent=`刻染留影 · ${i} / ${album.length}`
      paint()
      replayTimer=setTimeout(page,clamp(4900/album.length,130,680))
    }
    page()
  }
  $('.gl-tools').addEventListener('click',e=>{
    const op=e.target.closest('button')?.dataset.op
    if(!op||current||tilt)return
    stopAnimation()
    if(op==='undo')return restore(history,redo)
    if(op==='redo')return restore(redo,history)
    if(op==='line'||op==='cut'){mode=op;pan=false}
    if(op.startsWith('color')){color=Number(op.at(-1));pan=false}
    if(op==='pan'){
      pan=!pan
      if(!pan&&zoom===1)fit()
    }
    if(op==='zoom')return zoomAt(zoom>1?1:1.95,{x:middle,y:middle})
    if(op==='variant'){
      variant=!variant
      ;({paper,marks}=flowerPaper(variant))
      brush=paper.getContext('2d',{willReadFrequently:true})
      fit();album=[];history=[];redo=[];thumb()
    }
    if(op==='carve'){stage=0;pan=false}
    if(op==='back'){stage=1;relief?.dispose();relief=null;resize()}
    if(op==='face'){pitch=yaw=0}
    if(op==='recap')return recap()
    if(op==='next'){
      if(!stage)return lift()
      if(stage===1) {
        if(!ready()){
          if(tier>1){msg.textContent=shortDye()===-1?'再添一种新颜色':(shortDye()?'右':'左')+'花还缺颜色';return}
          msg.textContent=colorCount()===0?'两朵花各待一色':!dyemap[0]?'左花还未着色':!dyemap[1]?'右花还未着色':'双花同色，还缺一种颜色'
          return
        }
        try {relief=windowRelief(paper,pixels())} catch {relief=null}
        stage=2;fit();pitch=.07;yaw=-.22;resize();api.tone(587,.28);api.learn?.('window')
        if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
          const start=performance.now()
          function liftFrame(now){
            const p=clamp((now-start)/800,0,1)
            pitch=.07+.31*(1-p)**3;yaw=-.22-.55*(1-p)**3
            paint()
            if(p<1)flipFrame=requestAnimationFrame(liftFrame)
          }
          flipFrame=requestAnimationFrame(liftFrame)
        }
      } else {
        paint()
        const result=desk(1280,1280,1.46,true),ctx=result.getContext('2d')
        ctx.globalAlpha=.93
        if(relief)ctx.drawImage(relief.render(pitch,yaw),23,23,1234,1234)
        else ctx.drawImage(paper,79,79,1122,1122)
        if(loose)ctx.drawImage(loose,58,52,275,275)
        api.win(`亲手刻了 ${cuts} 刀，用 ${colorCount()} 色点染 ${dyes} 笔，双花上窗。`,result)
      }
    }
    ui();paint()
  },{signal})
  window.addEventListener('keydown',e=>{
    if(!(e.metaKey||e.ctrlKey)||e.key.toLowerCase()!=='z'||stage===2)return
    e.preventDefault()
    if(e.shiftKey)restore(redo,history)
    else restore(history,redo)
  },{signal})
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  resize();ui()
  return ()=>{clearInterval(holdTimer);stopAnimation();observer.disconnect();relief?.dispose()}
}
