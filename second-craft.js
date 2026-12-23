import './second-craft.css'
import {vessel} from './kiln-studio.js'
import {drawPrint} from './print-art.js'
import {block,page,graver,inkBrush} from './print-materials.js'

const profiles={
  copper:['打出锅形','#f1dfbd','铜匠反复加热、锤打使铜锅成形，最后再磨光。这里省略加热环节。',
    ['选铜','把左侧红铜片拖到右边的砧座上。','移铜片',[122,180,379,180]],
    ['锤打','依次落锤，敲出有深度的锅身。','落锤',[[270,231],[176,189],[363,189],[207,247],[333,247]]],
    ['磨光','横向来回磨，让铜面逐渐映出光。','磨一次','rub']],
  lacquer:['漆器成形','#dfe8d6','把漆涂到器胎上叫髹漆。这里把多次髹漆、干燥和推磨简化为三步。',
    ['做胎','把木盖推到盒身上，试合木胎。','合上木胎',[270,88,270,236]],
    ['髹漆','从左到右刷一遍，给木胎髹漆。','刷上漆',[95,190,445,190]],
    ['推光','顺着盒盖的弧线，向右推亮漆面。','推一段',[[115,229],[166,169],[245,153],[319,160],[385,185],[426,222]],'trace']],
  bayi:['茶盏入窑','#e2e8d8','怀仁茶盏的兔毫纹在窑中形成。练习用逐渐显出的细线表现窑变。',
    ['制坯','向外拉宽盏口，做出茶盏的弧度。','拉宽盏口',[322,153,455,153]],
    ['施釉','沿盏口走一圈，让釉色铺开。','转动上釉',[[270,122],[363,127],[430,154],[369,179],[270,188],[171,179],[110,154],[173,128],[270,122]],'trace'],
    ['入窑烧','按住窑火印记，看看细纹怎样出现。','续火','fire']],
  glass:['吹出杯身','#d7eae6','空心金属吹杆把气流送进玻璃料。练习将取料、入模和旋转分开示意。',
    ['取料','把吹杆下端探入发亮的玻璃料。','取一团料',[270,130,270,299]],
    ['入模','把热料向右送到杯模中间。','移入杯模',[125,191,366,191]],
    ['边吹边转','左右捻动吹杆，气流会把杯身吹胀。','捻动吹杆','roll']],
  blackglaze:['坯上刻花','#e6e0cb','平定匠人拉坯、施釉，趁坯胎未干刻花。这里用三道简化弧线表现刻纹。',
    ['拉坯','从泥团顶端往上拉出瓶颈。','拉高一点',[270,252,270,70]],
    ['施釉','从瓶口向下施釉，盖住浅色泥坯。','向下施釉',[270,73,270,324]],
    ['刻花','沿金环划出三道浅色弧纹。','刻一道',[[138,194],[268,222],[402,194],[147,244],[270,267],[394,244],[169,286],[270,304],[371,286]],'trace']],
  iron:['铸出犁镜','#dadfd9','铁范本身也要用泥范和灰口铁铸成。这里用样板对照已有的范腔，冷却过程也已缩短。',
    ['比轮廓','把犁镜样板移到铁范上，看看外形是否相合。','对照范腔',[270,92,270,225]],
    ['浇铸','沿弧线倾斜浇包，让铁水充满范腔。','倾斜浇包',[[96,79],[120,56],[169,48],[200,72],[217,109]],'trace'],
    ['取犁镜','铸件已冷却，往上提，把铁范留下。','提起铸件',[270,236,270,81]]],
  liuli:['釉色出窑','#e7e7d3','建筑琉璃先素烧，施釉后再彩烧。练习用明暗变化代替实际窑温和烧制时长。',
    ['素烧','按住窑火印记，烧出坚实的素胎。','续火','fire'],
    ['施釉','给屋脊的三片琉璃分别施釉。','施一片釉',[[133,191],[270,191],[407,191]]],
    ['彩烧','再按住窑火印记，烧亮釉面。','续火','fire']],
  print:['刻版印画','#efdebd','木版上的凸线蘸墨，印到纸上左右相反。看看武将手里的兵器换到了哪一边。',
    ['刻木版','依次刻开留白处，露出门画的轮廓。','刻一处',[[161,104],[360,110],[211,285],[378,298]]],
    ['刷上墨','把墨刷从上往下带过木版的凸线。','刷一段',[270,57,270,337]],
    ['覆纸印','向右铺纸，看看印好的正面。','铺下印纸',[109,198,419,198]]]
}
export const secondCraftIds=Object.keys(profiles)
const clamp=x=>Math.max(0,Math.min(1,x))
const tau=Math.PI*2
const distance=(p,[x,y])=>Math.hypot(p.x-x,p.y-y)

export function secondCraft(root,game,api){
  const {id}=game
  const [title,paper,fact,...parts]=profiles[id]
  root.innerHTML='<section class="sc2" style="--sc2-paper:'+paper+'"><header>'+api.art(game)+'<h2>'+title+'</h2><small>'+game.city+' · 简化练习</small></header>'+
    '<ol>'+parts.map(([n],i)=>'<li>'+['一','二','三'][i]+' · '+n+'</li>').join('')+'</ol>'+
    '<figure><canvas width="1080" height="800" aria-label="'+game.label+'工序练习"></canvas></figure>'+
    '<aside><p><b></b><span role="status"></span></p><button type="button"></button></aside>'+
    '<footer><strong>非遗小识</strong>'+fact+'</footer></section>'
  const $=s=>root.querySelector(s),canvas=$('.sc2 canvas'),c=canvas.getContext('2d'),img=$('.sc2 img'),work=$('.sc2')
  const action=$('.sc2 button'),label=$('.sc2 b'),status=$('.sc2 aside span'),list=Array.from(root.querySelectorAll('.sc2 li'))
  const ctrl=new AbortController(),on=(el,name,fn)=>el.addEventListener(name,fn,{signal:ctrl.signal})
  c.scale(2,2);c.lineJoin=c.lineCap='round'
  const pen=tools(c)
  let stage=0,f=0,count=0,hold=null,frame=0,stopAt=0,stamp=0,hit,step,mode,dest,free=false
  const hint=s=>status.textContent=s
  const tone=(n,d=.14)=>api.tone(n,d,.04,'triangle')
  function begin(){
    step=parts[stage];dest=step[3]
    mode=typeof dest==='string'?dest:typeof dest[0]==='number'?'drag':step[4]||'tap'
    work.dataset.step=stage
    work.dataset.mode=mode
    label.textContent=step[1];action.textContent=step[2];action.disabled=false
    list.forEach((li,i)=>li.className=i===stage?'current':i<stage?'completed':'')
    list[stage].style.setProperty('--done','0%')
    hint({drag:'按住金环，沿箭头方向拖动。',tap:'轻点金环，逐处完成。',trace:'沿线滑动，也可逐点轻触。',roll:'在杆柄上横向来回捻动。',rub:'在铜锅上左右来回磨。',fire:'点住火苗，中途可以松手。'}[mode])
  }
  function target(){
    if(mode==='drag')return [dest[0]+f*(dest[2]-dest[0]),dest[1]+f*(dest[3]-dest[1])]
    if(mode==='fire')return [455,322]
    if(mode==='rub')return [270,226]
    if(mode==='roll')return [270,81]
    return dest[count]
  }
  function advance(next){
    if(stopAt)return
    f=clamp(next)
    if(f>.994)f=1
    list[stage].style.setProperty('--done',f*100+'%')
    if(f===1){
      stopAt=performance.now()+(stage===2?820:440)
      hit=null;hold=null;action.disabled=true
      tone(466+100*stage,.31)
      list[stage].className='completed'
      hint(step[0]+'完成'+(stage<2?'，接下来'+parts[stage+1][0]+'。':'，三步都做好了。'))
    }else if(mode!=='tap'&&mode!=='trace')hint(step[0]+' · '+Math.floor(f*100)+'%')
  }
  function touch(p){
    if(stopAt||distance(p,target())>46)return false
    hit=target();stamp=performance.now()
    tone((id==='copper'?270:390)+count*31)
    hint(step[0]+' · '+(++count)+' / '+dest.length)
    advance(count/dest.length)
    return true
  }
  function point(e){
    const b=canvas.getBoundingClientRect()
    return {x:(e.clientX-b.left)*540/b.width,y:(e.clientY-b.top)*400/b.height,id:e.pointerId}
  }
  on(canvas,'pointerdown',e=>{
    if(hold||stopAt||e.button!==0)return
    const p=point(e)
    if(mode==='tap'||mode==='trace'){
      if(!touch(p)){hint('先找金色圆环，碰到它再往前走。');return}
      if(mode==='tap'||stopAt)return
    }else if(distance(p,target())>(mode==='rub'?150:mode==='roll'?93:60)){
      hint('先按住闪动的金色圆环。');return
    }
    hold=p
    canvas.setPointerCapture(e.pointerId)
  })
  on(canvas,'pointermove',e=>{
    if(stopAt||hold?.id!==e.pointerId)return
    const p=point(e),dx=p.x-hold.x,dy=p.y-hold.y
    hold=p
    if(mode==='trace')touch(p)
    if(mode==='rub'||mode==='roll')advance(f+Math.abs(dx)/(mode==='roll'?545:655))
    if(mode==='drag'){
      const u=dest[2]-dest[0],v=dest[3]-dest[1]
      advance(f+(dx*u+dy*v)/(u*u+v*v))
    }
  })
  for(const key of ['pointercancel','pointerup','lostpointercapture'])on(canvas,key,e=>{
    if(hold?.id===e.pointerId)hold=null
  })
  on(action,'click',()=>{
    if(stopAt)return
    if(mode==='tap'||mode==='trace'){
      const [x,y]=target();touch({x,y})
    }else advance(f+.34)
  })
  function draw(t){
    if(ctrl.signal.aborted)return
    if(!stopAt&&hold&&mode==='fire')advance(f+clamp((t-free)/1000)*.88)
    free=t
    if(stopAt&&t>=stopAt){
      if(stage===2){api.win(title+'，完成了'+parts.map(s=>s[0]).join('、')+'。',canvas);return}
      stage++;f=0;count=0;stopAt=0
      begin()
    }
    c.clearRect(0,0,540,400);c.save()
    if(!['blackglaze','bayi'].includes(id)&&!(id==='copper'&&!stage))pen.shadow()
    const state={...pen,c,id,stage,f,count,img,t,hold}
    if(id==='copper')copper(state)
    if(id==='lacquer')lacquer(state)
    if(id==='glass')glass(state)
    if(id==='bayi'||id==='blackglaze')ceramics(state)
    if(id==='iron')iron(state)
    if(id==='liuli')tiles(state)
    if(id==='print')woodcut(state)
    if(mode==='fire'&&f>0&&f<1)pen.fire(t)
    if(!stopAt){
      if(mode==='drag')pen.guide(target(),dest.slice(2))
      if(mode==='trace')pen.trail(dest,count)
      if(mode==='fire')pen.flame()
      if(mode==='rub'||mode==='roll'){
        const [x,y]=target()
        pen.guide([x-67,y],[x+70,y])
        pen.guide([x+67,y],[x-70,y])
      }
      pen.mark(...target(),t)
      if(hit&&t-stamp<320)pen.flash(...hit,1-(t-stamp)/320)
    }
    c.restore();frame=requestAnimationFrame(draw)
  }
  function cleanup(){ctrl.abort();cancelAnimationFrame(frame)}
  api.signal.addEventListener('abort',cleanup,{once:true})
  begin();frame=requestAnimationFrame(draw)
  return cleanup
}

function tools(c){
  const gradient=(g,colors)=>{
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  const grad=(x,y,u,v,...colors)=>gradient(c.createLinearGradient(x,y,u,v),colors)
  const glow=(x,y,r,...colors)=>gradient(c.createRadialGradient(x,y,0,x,y,r),colors)
  function style(p,fill,line,w=2){
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
  }
  const path=(s,...colors)=>style(new Path2D(s),...colors)
  function oval(x,y,w,h,...colors){
    const p=new Path2D();p.ellipse(x,y,w,h,0,0,tau);style(p,...colors)
  }
  function box(x,y,w,h,r,...colors){
    const p=new Path2D();p.roundRect(x,y,w,h,r);style(p,...colors)
  }
  function mark(x,y,t){
    const r=26+Math.sin(t/221)*3
    oval(x,y,r,r,'#ffe89c2b','#51351699',8)
    oval(x,y,r,r,null,'#fff29d',4)
    oval(x,y,6,6,'#fff9c5','#853c1b')
  }
  function flash(x,y,f){
    c.save();c.globalAlpha=f
    oval(x,y,53-50*f,53-50*f,null,'#fff6b5',5);c.restore()
  }
  function guide([x,y],[u,v]){
    const a=Math.atan2(v-y,u-x)
    c.save();c.translate(x,y);c.rotate(a)
    const d=Math.hypot(u-x,v-y)
    if(d>25){
      const s='M0 0H'+d+'l-14 -10m14 10l-14 10'
      path(s,null,'#3e321eb0',9);path(s,null,'#fff4aa',4)
    }
    c.restore()
  }
  function trail(pts,n){
    const p=pts.slice(Math.max(0,n-1))
    if(!p.length)return
    c.save();c.setLineDash([7,8]);path('M'+p.map(x=>x.join(' ')).join('L'),null,'#fbecc1',4);c.restore()
  }
  function shadow(){
    c.save();c.translate(270,343);c.scale(1,.21)
    oval(0,0,261,261,glow(0,0,261,'#39271a93','#411f0b58','#36180000'));c.restore()
  }
  function flame(){
    oval(455,322,42,42,'#8b2d1e','#552c13',3)
    path('M455 352Q420 342 443 311L448 322Q460 298 448 291Q500 333 455 352','#f5c456')
  }
  function fire(t){
    for(let i=0;i<15;i++){
      const x=95+i*22,y=300+Math.sin(i*.78+t/108)*29
      path('M'+x+' 358q-30 -19 0 '+(y-358)+'q33 '+(335-y)+' 0 '+(358-y),grad(0,280,0,366,'#ff421900','#fd7a17a8','#ffe798'))
    }
  }
  function region(x,y,w,h,draw){
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();draw();c.restore()
  }
  function shine(x,y){
    c.save();c.translate(x,y)
    path('M0 -25Q1 -2 17 0Q1 2 0 25Q-1 2 -17 0Q-1 -2 0 -25','#fffadf')
    c.restore()
  }
  return {grad,glow,path,oval,box,mark,flash,guide,trail,shadow,flame,fire,region,shine}
}

function copper({c,box,oval,path,grad,glow,stage,f,shine}){
  const copper=grad(82,60,447,217,'#773718','#f4b074','#ffe3ab','#984c26','#e8a05a','#833817')
  if(!stage){
    for(const [x,y] of [[122,288],[378,306]]){
      c.save()
      c.translate(x,y);c.scale(1,.39)
      oval(0,0,157,157,glow(0,0,155,'#361605bb','#48251252','#57290d00'))
      c.restore()
    }
    const dx=122+257*f,dy=207-36*f-66*Math.sin(Math.PI*f)
    if(vessel(c,'anvil',378,225,238,217)){
      for(let k=0;k<5;k++)vessel(c,'blank',122,277-14*k,190,96)
      vessel(c,'blank',dx,dy,190,96)
      return
    }
    box(300,159,156,134,12,grad(300,0,464,0,'#272d31','#54686c','#262320'),'#222c2b',4)
    oval(378,165,96,50,'#667372','#232d2a',5)
    const x=122+257*f
    for(let k=0;k<4;k++)oval(122,267-k*7,89,38,copper,'#733616',3)
    oval(x,180,94,50,grad(x-90,0,x+90,0,'#97421c','#ffcd84','#ab5027'),'#592913',3)
    oval(x,180,85,41,null,'#f9d99b')
    return
  }
  const deep=stage===1?f:1,y=203-83*deep
  const base=284+deep*40
  if(vessel(c,'cauldron',270,(y-67+base)/2,458,base-y+67,deep)){
    if(stage===2){
      c.save();c.globalAlpha=f;shine(327,257);shine(216,235);c.restore()
    }
    return
  }
  for(const sign of [-1,1]){
    c.save();c.translate(270,y+15);c.scale(sign,1)
    path('M141 0Q242 -66 218 18Q211 48 151 52',null,'#6e2d1c',20)
    path('M141 0Q242 -66 218 18Q211 48 151 52',null,'#e09357',12)
    c.restore()
  }
  const s='M79 '+y+'Q94 '+base+' 244 '+base+'H296Q446 '+base+' 461 '+y+'Z'
  path(s,copper,'#612e16',4)
  if(stage===2){
    c.save();c.globalAlpha=f;path(s,grad(65,87,357,342,'#ffeca9','#9a4925','#ffedb5','#efaf69','#a75227'));c.restore()
    if(f>.8)shine(327,257)
  }
  oval(270,y,191,78,copper,'#773111',4)
  oval(270,y,175,63,grad(270,y-60,270,y+62,'#693013','#984111','#ffa764'),'#fff0bb',3)
  for(let i=0;i<4;i++)oval(270,y+2*i,163-i*4,59-i*4,null,'#ffdbac55')
}

function lacquer({c,stage,f,box,grad,oval,path,region,shine}){
  const wood=grad(78,40,452,317,'#73441e','#be8247','#deb279','#946032')
  const y=stage?126:26+100*f
  function body(color,edge){
    if(vessel(c,'case',270,245,372,166,color===wood?0:1)){
      vessel(c,'cover',270,y+80,392,164,color===wood?0:1)
      return
    }
    box(87,164,366,159,20,color,edge,4)
    box(77,y,386,160,24,color,edge,4)
    box(88,y+11,364,138,15,null,edge,2)
    if(!stage)for(let i=0;i<9;i++)path('M93 '+(y+21+i*14)+'q79 -7 139 2 t208 -2',null,'#794b2131')
  }
  body(wood,'#704122')
  if(stage){
    const red=grad(130,79,377,310,'#6a0d13','#c14425','#83110f','#40130c')
    region(0,0,76+393*(stage===1?f:1),400,()=>body(red,'#e2b266'))
    if(stage===1&&f!==1){
      const x=95+350*f
      box(x-8,24,20,111,9,wood,'#60321d')
      box(x-28,110,60,89,6,'#e5b688','#723521')
      box(x-28,154,60,47,2,'#b6321c')
    }else{
      for(let i=0;i<10;i++){
        c.save();c.translate(270,205);c.rotate(i*tau/10)
        path('M0 0Q-17 -24 0 -54Q17 -24 0 0','#982722','#eaba74',3);c.restore()
      }
      oval(270,205,9,9,'#fae5a2')
    }
    if(stage===2){
      c.save();c.globalAlpha=f
      box(90,139,360,133,15,grad(90,45,389,275,'#fff6de00','#fff6de40','#fff6de00','#fff6de88','#fff6de00'))
      c.restore()
      if(f>.77)shine(374,160)
    }
  }
}

function glass({c,stage,f,grad,oval,box,path,glow,t,shine}){
  const a=stage===2?270:!stage?270:125+241*f
  const b=stage===2?172:!stage?130+169*f:191
  const metal=grad(a-11,0,a+11,0,'#293838','#bdd4c9','#466163')
  if(stage===0){
    if(vessel(c,'crucible',270,281,349,201)){
      const hot=glow(274,246,161,'#fffac7','#ffab17','#a92e0b')
      oval(270,241,136,42,hot)
      c.save();c.clip()
      for(let i=0;i<28;i++){
        const y=240+34*Math.cos(i*43+t/900)
        oval(270+133*Math.sin(i*23+t/2200),y,7+i%8,1.7,'#fffbd562')
      }
      c.restore()
      for(let i=0;i<5;i++){
        const u=(t/1732+i*.2)%1
        c.save();c.globalAlpha=.67*(1-u)
        oval(270+83*Math.cos(i*4+u*.38),228-u*76,1+2*u,3+2*u,'#e47426')
        c.restore()
      }
    }else{
    box(104,264,332,98,16,'#703622','#461e0c',4)
    oval(270,266,165,61,glow(280,277,150,'#ffea80','#ff9e22','#952416'),'#773319',7)
    for(let i=0;i<19;i++)oval(139+i*14,276+26*Math.sin(i+t/310),4,3,'#fff2a4c2')
    }
  }else{
    const x=stage===1?366:270
    for(const s of [-1,1]){
      const u=x+116*s-18
      box(u,121,36,215,7,grad(u,104,u+36,88,'#386666','#91b5b0','#2d5257'),'#234342',3)
      for(const y of [141,302])oval(u+18,y,7,7,'#143536','#adc3bc')
    }
    box(x-134,324,268,20,5,'#274846')
  }
  const depth=stage===0?Math.min(260,b):b
  box(a-12,24,24,depth-20,10,metal,'#203b3b',3)
  for(const y of [42,50,58])box(a-13,y,26,4,1,'#be8d49','#6b542f',1)
  oval(a,30,10,5,'#253636','#f8eac6')
  if(stage===0&&(f<.65||f>.9))return
  const k=stage===2?f:0
  const r=40+57*k,h=60+82*k
  if(vessel(c,'glass',a,b+h/2-8,r*2,h+16,k)){
    if(k===1)shine(a-46,b+41)
    return
  }
  const glassPath='M'+(a-12)+' '+(b-16)+'Q'+(a-r)+' '+(b-13)+' '+(a-r)+' '+(b+23)+'V'+(b+h-24)+'Q'+(a-r)+' '+(b+h)+' '+a+' '+(b+h)+'T'+(a+r)+' '+(b+h-24)+'V'+(b+23)+'Q'+(a+r)+' '+(b-10)+' '+(a+12)+' '+(b-16)+'Z'
  path(glassPath,grad(a-r,0,a+r,0,...(k<1?['#bb462a','#ffb335','#ffe578','#de571f']:['#296b72','#cff8f6','#8ad4d3','#338398'])),'#355256',3)
  c.save();c.clip(new Path2D(glassPath))
  for(let i=0;i<7;i++){
    const x=a+Math.cos(k*tau+i*tau/7)*r
    oval(x,b+h*.49,4,h*.45,'#fffcdb55')
  }
  c.restore()
  if(k===1)shine(a-46,b+41)
}

function ceramics({id,c,stage,f,count,grad,glow,oval,box,path,region,shine}){
  const dark=grad(101,98,407,251,'#22191a','#625146','#171719','#242630','#090812')
  const clay=grad(94,30,410,123,'#8d5231','#e1b18a','#c38153','#8a4428')
  const k=stage?1:f
  c.save()
  c.translate(270,365);c.scale(1,.14)
  oval(0,0,247,247,glow(0,0,247,'#2c140dcc','#2e211959','#3b291200'))
  c.restore()
  vessel(c,'footwheel',270,id==='bayi'?343:356,380,83)
  if(id==='bayi'){
    const a=65+116*k
    if(vessel(c,'cup',270,224,a*2,214,k)){
      if(stage)region(70,108,400,stage===1?f*223:230,()=>{
        vessel(c,'cup',270,224,a*2,214,k,1)
        if(stage===2){
          for(let i=0;i<186;i++){
            const u=115+i*1.66,v=159+Math.sqrt(Math.max(0,1-((270-u)/a)**2))*52
            const h=f*(25+54*(.5+.5*Math.sin(i*73)))
            path('M'+u+' '+v+'q'+(270-u)*.13*f+' '+h*.75+' '+(270-u)*.31*f+' '+h,null,i%4?'#bc8c50ae':'#f6ce80aa',i%3?1.1:2.1)
          }
        }
      })
      return
    }
    const rim='M'+(270-a)+' 154Q'+(298-a)+' 313 270 320Q'+(242+a)+' 313 '+(270+a)+' 154Z'
    box(214,295,112,35,11,clay,'#793623')
    path(rim,clay,'#78361f',3)
    oval(270,154,a,37,clay,'#ffcea2',5)
    if(!stage)return
    region(70,108,400,stage===1?f*216:222,()=>{
      path(rim,dark,'#60372c',3)
      oval(270,154,a,37,glow(273,165,172,'#1a1713','#080912','#725440'),'#ce9351',5)
      if(stage===2){
        c.save();c.clip(new Path2D(rim))
        for(let i=0;i<227;i++){
          const u=94+i*1.57,v=154+Math.sqrt(Math.max(0,1-((270-u)/a)**2))*38
          const h=f*(32+67*(.5+.5*Math.sin(i*73)))
          path('M'+u+' '+v+'q'+(270-u)*.13*f+' '+h*.75+' '+(270-u)*.31*f+' '+h,null,i%4?'#bc8c509a':'#f6ce8077',i%3?1.4:2.7)
        }
        c.restore()
      }
    })
    if(stage===2&&f>.85)shine(193,211)
  }else{
    const y=251-181*k
    const bottle='M210 '+y+'q16 '+70*k+' -42 '+87*k+'C69 '+(y+90*k)+' 122 281 183 340Q270 362 357 340C418 281 471 '+(y+90*k)+' 372 '+(y+87*k)+'Q314 '+(y+70*k)+' 330 '+y+'Z'
    const solid=vessel(c,'jar',270,(y+333)/2,333,367-y,k)
    if(!solid){
    path(bottle,clay,'#774226',4)
    oval(270,y,62,15,'#7c482d','#cf935f',6)
    }
    if(stage){
      region(96,48,347,stage===1?320*f:320,()=>{
        if(solid){vessel(c,'jar',270,(y+333)/2,333,367-y,k,1);return}
        path(bottle,dark,'#402a20',3)
        oval(270,y,62,15,'#2f2421','#d2aa7f',6)
        oval(270,104,57,9,null,'#a58b68',4)
      })
      if(stage===2){
        for(let i=0;i<3;i++){
          const n=clamp((count-i*3)/3)
          if(!n)continue
          const [x,y,w]=[[138,194,264],[147,244,247],[169,286,202]][i]
          region(x-3,0,w*n+6,400,()=>path('M'+x+' '+y+'q'+w/2+' 44 '+w+' 0',null,'#f5deae',6))
        }
      }
    }
  }
}

function iron({c,stage,f,box,grad,path,oval,region,glow}){
  const steel=grad(0,-81,48,80,'#7d8377','#afb9ab','#6c736a','#343735')
  const p='M-92 -73Q9 -130 93 -55L82 38Q-12 89 -94 49Q-49 0 -92 -73Z'
  if(!vessel(c,'mould',270,234,318,237)){
  box(115,122,310,225,16,grad(110,114,423,257,'#34403d','#919688','#363e35'),'#313930',6)
  box(127,134,286,200,12,'#666c63','#b3ad99',3)
  for(const x of [145,391])for(const y of [154,310])oval(x,y,7,7,'#34352e','#ada995')
  }
  function cast(x,y,mat){
    c.save();c.translate(x,y);path(p,mat,'#232925',4)
    path('M-64 -63Q6 -104 83 -47 M-71 37Q-12 64 76 26',null,'#d3dcd278',4)
    oval(35,-19,9,11,'#272d27','#ccc1ab');c.restore()
  }
  cast(270,235,'#252c26')
  if(!stage){
    c.save();c.globalAlpha=1-.44*f
    cast(270,102+133*f,'#ba8358');c.restore()
    return
  }
  if(stage===1){
    c.save();c.translate(146,76);c.rotate(-.35+1.5*f)
    box(-81,-8,86,15,3,'#633d2c')
    path('M-14 -34H53L27 35Q1 43 -15 30Z','#35433c','#15221e')
    oval(16,-32,37,10,'#ffa421','#713617')
    c.restore()
    if(f>.2&&f<1)path('M200 87Q257 104 266 217',null,'#ffa627',11)
    region(120,333-228*f,315,230,()=>cast(270,235,f===1?steel:glow(201,120,220,'#ffe27a','#ff982e','#b83016')))
  }else cast(270,235-124*f,steel)
}

function tiles({c,stage,f,count,box,grad,oval,path,shine}){
  box(40,272,460,46,8,grad(0,271,0,318,'#8e5231','#603323','#8d5131'),'#593422',3)
  for(let i=0;i<3;i++){
    const x=133+137*i
    const glaze=stage===2||stage===1&&count>i
    const shade=glaze?[['#006554','#81d894','#17816a'],['#a65312','#ffce4e','#b87012'],['#10555b','#7abdb3','#116972']][i]:['#875736','#e9c588','#a97e55']
    c.save();c.translate(x,195)
    box(-63,-89,126,186,5,grad(-58,-84,56,77,...shade),'#774227',3)
    for(const y of [74,-77])box(-61,y,122,11,3,shade[2],shade[0])
    if(!vessel(c,'tile',0,0,117,119,glaze?shade[2]:0)){
    oval(0,0,52,56,shade[0],shade[1],3)
    for(let k=0;k<8;k++){
      c.rotate(tau/8)
      path('M0 -6Q-23 -27 0 -48Q23 -27 0 -6',grad(-10,-15,10,-23,shade[1],shade[2]),shade[0])
    }
    oval(0,0,11,11,shade[1])
    }
    if(!stage){c.globalAlpha=1-f;box(-64,-90,128,188,5,'#70523699')}
    if(stage===2){
      c.globalAlpha=f
      box(-57,-61,114,131,4,grad(-53,9,40,-25,'#ffffff00','#ffffff56','#ffffff00'))
      shine(-22,-31)
    }
    c.restore()
  }
}

function woodcut({c,stage,f,count,box,region}){
  block(c,83,16,374,369)
  function ink(face=false,relief=false){
    c.save();c.translate(face?150:390,42);c.scale(face?.8:-.8,.8)
    if(relief)c.filter='brightness(0) invert(87%) sepia(45%) saturate(652%)'
    drawPrint(c,0)
    c.restore()
  }
  if(!stage){
    const marks=profiles.print[3][3]
    for(let i=0;i<count;i++){
      region(i%2?270:125,i<2?36:205,145,169,()=>ink(false,true))
    }
    const [x,y]=marks[Math.min(count,marks.length-1)]
    graver(c,x+11,y)
  }else{
    ink(false,true)
    region(129,36,280,stage===1?336*f:334,()=>ink())
    if(stage===1){
      inkBrush(c,270,57+280*f)
    }else{
      region(107,29,328*f,348,()=>{
        page(c,106,28,328,350)
        box(119,34,302,337,0,null,'#aa5d34',1.6)
        ink(true)
      })
      if(f<1)box(106+328*f,31,12,341,6,'#ead69d','#997549')
    }
  }
}
