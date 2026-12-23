import './first-craft.css'
import {vessel} from './kiln-studio.js'
import {drawPrint} from './print-art.js'
import {block,page,burnish} from './print-materials.js'

const lessons={
  copper:['锤平铜沿','大同铜匠反复锤打，让铜料逐渐成形，最后再磨光。','#eedfc2'],
  lacquer:['掌心推光','平遥推光漆器的名字就来自掌心推磨。师傅沿同一个方向推，让漆面现出光泽。','#e3ebd8'],
  bayi:['釉里寻星','怀仁窑变釉上，油滴纹有点点光斑，兔毫纹像一根根细毛。','#d8e8e6'],
  glass:['吹杆转起来','祁县师傅用空心吹杆挑起玻璃料，入模后边吹边转，使器壁均匀。','#d5ebe9'],
  blackglaze:['黑釉刻叶','平定匠人在施过釉的坯上刻花。刻掉黑釉，浅色花纹就显出来了。','#efe5c9'],
  iron:['一范两铸','铁范是铁制的模具。阳城铸犁镜的一副铁范能用上千次。','#e1e3de'],
  liuli:['瓦上挂彩','琉璃坯先入窑素烧，再施釉、入窑彩烧。介休的寺庙里就能见到建筑琉璃。','#e6e8cc'],
  print:['揭印门画','平阳木版年画用木版水印法印制。这里用门神图练习局部擦印。','#efdfc1']
}
export const craftTitles=Object.fromEntries(Object.entries(lessons).map(([k,v])=>[k,v[0]]))
const tau=Math.PI*2
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const dist=(p,x,y)=>Math.hypot(p.x-x,p.y-y)
const rand=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const ease=t=>1-(1-clamp(t))**3
function painter(c){
  function paint(fill,edge,width){
    if(fill){c.fillStyle=fill;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=width||1;c.stroke()}
  }
  function ellipse(x,y,r,h,...style){
    c.beginPath();c.ellipse(x,y,r,h,0,0,tau);paint(...style)
  }
  function box(x,y,w,h,r,...style){
    c.beginPath();c.roundRect(x,y,w,h,r);paint(...style)
  }
  function path(coords,fill,edge,width=2){
    const p=typeof coords==='string'?new Path2D(coords):coords
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p)}
  }
  const color=(g,colors)=>{
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  const grad=(x,y,u,v,...colors)=>color(c.createLinearGradient(x,y,u,v),colors)
  const glow=(x,y,r,...colors)=>color(c.createRadialGradient(x,y,0,x,y,r),colors)
  function text(word,x,y,size=20,ink='#264336'){
    c.fillStyle=ink;c.font='bold '+size+'px "Noto Serif SC","Songti SC",serif'
    c.textAlign='center';c.textBaseline='middle';c.fillText(word,x,y)
  }
  function rotate(x,y,a,fn){
    c.save();c.translate(x,y);c.rotate(a);fn();c.restore()
  }
  function pin(x,y,time,r=26){
    const a=r+3*Math.sin(time/220)
    ellipse(x,y,a,a,'#ffe08a22','#71340e80',6)
    ellipse(x,y,a,a,null,'#fff5ae',3)
    ellipse(x,y,5,5,'#ffe8a6','#7a3722')
  }
  function shine(x,y,r){
    rotate(x,y,.12,()=>path('M0 -'+r+'Q1 -2 '+r*.7+' 0 Q2 1 0 '+r+' Q-1 1 -'+r*.7+' 0 Q-1 -1 0 -'+r,'#fff9d5'))
  }
  function shadow(x,y,w,h){
    c.save();c.translate(x,y);c.scale(1,h/w)
    ellipse(0,0,w,w,glow(0,0,w,'#38130ce0','#36140d65','#40140700'))
    c.restore()
  }
  return {c,box,ellipse,path,grad,glow,text,rotate,pin,shine,shadow}
}
function layer(render){
  const canvas=document.createElement('canvas')
  canvas.width=1080;canvas.height=880
  const ctx=canvas.getContext('2d')
  ctx.scale(2,2);ctx.lineJoin=ctx.lineCap='round'
  render?.(painter(ctx))
  return canvas
}
function stamp(c,canvas){c.drawImage(canvas,0,0,540,440)}

export function firstCraft(root,game,api){
  const [title,fact,paper]=lessons[game.id]
  root.innerHTML='<section class="fc-workshop" style="--fc-paper:'+paper+'"><header>'+api.art(game)+
    '<div class="fc-head"><small>'+game.city+' · 工艺练习</small><h2>'+title+'</h2></div>'+
    '<div class="fc-meter"><span></span><progress max="1" value="0" aria-label="完成进度"></progress></div></header>'+
    '<div class="fc-view"><canvas width="1080" height="880" aria-label="'+game.label+' · '+title+'"></canvas></div>'+
    '<section class="fc-tools"><div class="fc-caption"><b></b><span role="status"></span></div><button type="button" class="fc-move"></button></section>'+
    '<footer><strong>非遗小识</strong><span>'+fact+'</span></footer></section>'
  const $=s=>root.querySelector(s), canvas=$('canvas'),c=canvas.getContext('2d')
  const action=$('.fc-move'),meter=$('.fc-meter span'),bar=$('progress'),hint=$('.fc-caption b'),tip=$('.fc-caption span')
  const controller=new AbortController(),{signal}=controller
  let frame,hold=null,disposed=false,finished=false,stampAt=0,message
  function cleanup(){disposed=true;controller.abort();cancelAnimationFrame(frame)}
  api.signal.addEventListener('abort',cleanup,{once:true})
  const event=(el,k,fn)=>el.addEventListener(k,fn,{signal})
  const progress=(v,total,label)=>{
    meter.textContent=label??v+' / '+total
    bar.value=clamp(v/total)
  }
  function explain(s,n,a){
    if(s)hint.textContent=s
    if(n)tip.textContent=n
    if(a)action.textContent=a
  }
  const note=n=>explain(null,n)
  const tone=(hz,d=.16,v=.05,type='sine')=>api.tone(hz,d,v,type)
  function win(msg){
    if(finished||disposed)return
    finished=true;message=msg;stampAt=performance.now()+780
    bar.value=1;action.disabled=true;explain('练习完成',msg,'完成')
    tone(660,.3)
  }
  const games={copper,glass,blackglaze,iron,liuli,print:woodcut,bayi,lacquer}
  c.scale(2,2);c.lineCap=c.lineJoin='round'
  const task=games[game.id]({...painter(c),progress,explain,note,tone,win,image:$('header img'),action})
  function pos(e){
    const r=canvas.getBoundingClientRect()
    return {x:(e.clientX-r.x)*540/r.width,y:(e.clientY-r.y)*440/r.height}
  }
  event(canvas,'pointerdown',e=>{
    if(finished||hold||e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    const p=pos(e)
    hold={id:e.pointerId,p}
    task.down?.(p)
  })
  event(canvas,'pointermove',e=>{
    if(finished||hold?.id!==e.pointerId)return
    const p=pos(e)
    task.move?.(p,hold.p);hold.p=p
  })
  function release(e){
    if(hold?.id!==e.pointerId)return
    const p=hold.p;hold=null
    if(!finished)task.up?.(p)
  }
  for(const k of ['pointerup','pointercancel','lostpointercapture'])event(canvas,k,release)
  event(action,'click',()=>{if(!finished)task.click()})
  function render(t){
    if(disposed)return
    c.clearRect(0,0,540,440);c.save()
    task.draw(t);c.restore()
    if(finished&&t>=stampAt){
      api.win(message,canvas)
      return
    }
    frame=requestAnimationFrame(render)
  }
  frame=requestAnimationFrame(render)
  return cleanup
}

function copper({c,ellipse,box,grad,glow,rotate,pin,shine,explain,note,tone,progress,win}){
  const bowl=layer(({c,ellipse,grad,glow,shadow,rotate,path})=>{
    shadow(278,270,257,159)
    if(vessel(c,'copper',270,212,431,351))return
    const metal=grad(67,100,452,292,'#8d3916','#ffeeaa','#b04916','#faac62','#89300b','#ffcc7e','#933719')
    ellipse(270,234,210,161,metal,'#722909',3)
    ellipse(270,212,214,165,metal,'#853309',4)
    ellipse(270,212,204,158,null,'#ffedb3',2)
    ellipse(270,212,156,114,glow(290,282,186,'#ffc677','#a4481e','#592418','#b86029'),'#84320d',4)
    const rng=rand(14)
    for(let i=0;i<780;i++){
      const a=i*.61,r=145*Math.sqrt(rng())
      ellipse(270+r*Math.cos(a),212+.71*r*Math.sin(a),2+rng()*6,1+rng()*4,i%2?'#ffe6ad22':'#46150521')
    }
    for(let i=0;i<48;i++){
      const a=i*tau/48
      rotate(270+198*Math.cos(a),212+151*Math.sin(a),a,()=>ellipse(0,0,2,3,'#692c14'))
    }
    for(let i=0;i<10;i++)rotate(270,215,i*tau/10,()=>path('M0 0Q-31 -41 0 -77 Q31 -40 0 0','#de7f3650','#ffcd796f',3))
    ellipse(270,215,21,17,metal,'#70351d',3)
  })
  const pits=Array.from({length:6},(_,i)=>{
    const a=i*tau/6+.02
    return {x:270+178*Math.cos(a),y:212+135*Math.sin(a),n:1+i%2}
  })
  let hit,at=0,count=0
  const next=()=>pits.find(p=>p.n)
  function strike(p){
    const dent=pits.find(o=>o.n&&dist(p,o.x,o.y)<43)
    if(!dent){note('沿着外圈找凹痕，敲在金环里。');return}
    hit=dent;at=performance.now()
    tone(386+count*29,.32,.047);tone(1138+count*72,.12,.022,'triangle')
    dent.n--;progress(++count,9,count+' / 9 锤')
    note(dent.n?'这里还凹着，再补一锤。':'这一处平了，接着找下一处。')
    if(!next())win('九锤落稳，铜沿的六处凹痕都平了。')
  }
  explain('轻敲外沿的金环，把凹痕锤平。','凹得深的地方，需要再补一锤。','敲下一锤')
  progress(0,9,'0 / 9 锤')
  return {down:strike,click:()=>strike(next()),draw(t){
    stamp(c,bowl)
    for(const {x,y,n} of pits){
      if(n){
        ellipse(x,y,23+n*3,19+n*2,glow(x,y-5,25,'#522515','#a34919','#fee7a6','#d38a47'))
        pin(x,y,t)
        if(n===2)ellipse(x,y,14,14,null,'#ffe499',2)
      }else shine(x,y,12)
    }
    const p=hit||next(),f=clamp((t-at)/360)
    if(next()||f<1)rotate(p.x,p.y-12-36*f, p.x>270?-.95:.95,()=>{
      box(-7,-114,14,112,6,grad(-7,0,9,0,'#452714','#c88843','#693719'),'#3a2113',2)
      box(-29,-16,58,29,5,grad(0,-16,0,14,'#684930','#fff3bf','#948068','#23201d'),'#382114',2)
    })
    if(hit&&f<1)ellipse(hit.x,hit.y,7+f*43,7+f*40,null,'rgba(255,255,234,'+(1-f)+')',4)
  }}
}

function lacquer({c,rotate,path,box,grad,ellipse,pin,shine,progress,explain,note,tone,win}){
  const lid=layer(({box,grad,ellipse,path,rotate,shadow,c})=>{
    shadow(276,291,275,144)
    if(!vessel(c,'teabox',270,216,430,343,1)){
    box(60,74,420,305,29,grad(70,0,480,0,'#501713','#b0391d','#75160e','#321014'),'#461413',3)
    box(60,59,420,292,29,grad(122,40,376,331,'#5a0b11','#e3492a','#8e0d15','#460812'),'#791e12',4)
    for(const d of [9,15,23])box(60+d,59+d,420-d*2,292-d*2,23-d*.5,null,'#edbb6d',d===15?4:1)
    }
    const gold=grad(120,110,432,314,'#f3c97d','#ffc77e','#fff2ba','#b97928')
    for(let i=0;i<9;i++)rotate(270,205,tau*i/9,()=>{
      path('M0 -9 Q-28 -33 -14 -73 L0 -96 L14 -73 Q28 -33 0 -9','#5706096b',gold,3)
      path('M0 -71L0 -29M0 -54L-11 -66M0 -43L12 -58',null,gold,2)
    })
    for(const sign of [-1,1]){
      c.save();c.translate(270,206);c.scale(sign,1)
      for(const flip of [1,-1])rotate(121,flip*56,flip*.52,()=>{
        path('M-24 0Q34 -53 51 -2Q31 28 13 0Q19 -16 30 -6M-8 0Q6 31 17 31',null,gold,3)
        ellipse(1,-27,6,4,gold)
      })
      c.restore()
    }
    ellipse(270,205,19,19,gold)
    box(80,77,379,254,9,grad(144,80,343,326,'#fff8dd00','#fff8dd24','#fff8dd02','#fff8dd50','#fff8dd00'))
  })
  const rows=[107,171,235,299].map(y=>({x:86,y}))
  let current=null
  const next=()=>rows.find(r=>r.x<453)
  function push(p){
    const r=current
    if(!r||r.x>=453)return
    if(Math.abs(p.y-r.y)>48||p.x<r.x-28){note('抬手，回到亮面右边的金环再推。');current=null;return}
    r.x=clamp(p.x,r.x,453)
    const n=rows.filter(r=>r.x>=453).length
    progress(rows.reduce((a,row)=>a+row.x-86,0),367*4,n+' / 4 行')
    if(r.x>=453){
      current=null;tone(370+n*64)
      if(n===4)win('四行都推亮了，金纹映着漆面的光。')
      else note('这一行亮了，抬手回到左边。')
    }
  }
  explain('从金环往右推，逐行推亮漆面。','始终顺着一个方向，用掌心把光推出去。','往右推')
  progress(0,4,'0 / 4 行')
  return {down(p){
    current=rows.find(r=>r.x<453&&dist(p,r.x,r.y)<48)
    if(!current)note('先按住金环，再向右推。')
  },move:push,up(){current=null},click(){current=next();push({x:current.x+127,y:current.y})},draw(t){
    stamp(c,lid)
    for(const r of rows)if(r.x<453){
      box(r.x-8,r.y-32,461-r.x,64,0,grad(r.x-8,0,r.x+18,0,'#6d382700','#6e4133c2'))
      path('M'+r.x+' '+r.y+'H451',null,'#ffe9a690',2)
      if(r.x<392)path('M408 '+(r.y-8)+'l12 8 -12 8',null,'#ffe5ac',4)
      pin(r.x,r.y,t,21)
    }
    if(!next()){shine(117,97,17);shine(387,292,14)}
    if(current)rotate(current.x,current.y,.24,()=>{
      box(-23,-30,46,60,17,'#ffe1aeeb','#935539',2)
      for(let i=0;i<4;i++)ellipse(20,-19+i*12,18-i,6,'#ffdfad','#935539')
    })
  }}
}

function bayi({c,ellipse,grad,box,rotate,text,pin,shine,tone,note,explain,progress,win}){
  const tiles=Array.from({length:6},(_,i)=>({x:106+i%3*164,y:137+Math.floor(i/3)*167,oil:[0,2,4].includes(i)}))
  const surface=layer(({c,ellipse,rotate,glow,shadow,path})=>{
    const rng=rand(156)
    for(const {x,y,oil} of tiles){
      shadow(x+3,y+20,89,70)
      const turned=vessel(c,'testCup',x,y,157,158)
      if(!turned)ellipse(x,y,75,75,'#573825','#996338',3)
      ellipse(x,y,69,68,turned?null:glow(x+18,y+39,91,'#393446','#13212c','#070e1a'),turned?null:'#c89757',2)
      c.save();c.clip()
      if(oil){
        for(let i=0;i<260;i++){
          const a=tau*rng(),r=70*Math.sqrt(rng()),w=1+4*rng()
          ellipse(x+r*Math.cos(a),y+r*Math.sin(a),w,w*.85,['#81afc1','#b38d6e','#96b9cd','#99705e'][i%4],'#202323',.7)
        }
      }else{
        for(let i=0;i<240;i++)rotate(x,y,tau*rng(),()=>{
          const h=17+44*rng()
          path('M0 77Q0 64 3 '+h+'L2 78Z',i%2?'#a6805277':'#e4b57594')
        })
      }
      ellipse(x-23,y-35,37,13,'#fffbe818')
      c.restore()
    }
  })
  let lens={x:270,y:219},n=0
  const locate=p=>tiles.find(q=>dist(p,q.x,q.y)<70)
  function aim(p){
    lens={x:clamp(p.x,83,463),y:clamp(p.y,83,355)}
    const t=locate(lens)
    note(!t?'移到釉片中心，观察放大的纹理。':t.found?'这片已经收好了。':'看清了吗？圆点像油滴，细纹像兔毛。')
  }
  function take(){
    const t=locate(lens)
    if(!t){note('先把放大镜移到一块釉片上。');return}
    if(!t.oil){tone(165);note('细细长长的是兔毫，找圆润的光斑。');return}
    if(t.found){note('这片收过了，再看看别处。');return}
    t.found=true;tone(422+n*96);progress(++n,3,n+' / 3 片')
    if(n===3)win('收齐了三片油滴纹，认出了点状光斑。')
    else note('找对了！再收 '+(3-n)+' 片油滴纹。')
  }
  explain('拖动放大镜，收集三片油滴纹。','寻找圆点状的光斑，找到后收下它。','收下这片')
  progress(0,3,'0 / 3 片')
  return {down:aim,move:aim,click:take,draw(t){
    stamp(c,surface)
    for(const q of tiles)if(q.found){
      ellipse(q.x,q.y,73,73,'#005a3e44','#1e876c',7)
      shine(q.x+35,q.y-33,18)
      text('✓',q.x,q.y,42,'#fff3ad')
    }
    if(n===3)return
    const {x,y}=lens
    rotate(x,y,x>365?1.05:-.68,()=>box(-12,62,24,107,10,grad(-12,0,12,0,'#422313','#b2643b','#422313'),'#553621',3))
    c.save();ellipse(x,y,75,75,'#c7e4e3');c.clip()
    c.drawImage(surface,x*2-85,y*2-85,170,170,x-75,y-75,150,150)
    c.restore()
    ellipse(x,y,76,76,null,'#5d4829',11)
    ellipse(x,y,76,76,null,'#e5bf79',6)
    if(!n&&!locate(lens))pin(x,y,t,39)
  }}
}

function glass({c,path,ellipse,grad,glow,shadow,rotate,box,pin,shine,explain,progress,win,tone,note}){
  let turn=0,phase=0
  const radius=124,center={x:189,y:225}
  function push(a){
    if(Math.abs(a)>.62)return
    phase+=a
    turn=clamp(turn+a/tau,0,2)
    if(turn>1.9999)turn=2
    progress(turn,2,turn.toFixed(1)+' / 2 圈')
    if(turn===2)win('吹杆转了两圈，玻璃杯身吹胀成形。')
    else if(a<0)note('沿着箭头顺时针转。')
    else if(Math.floor(4*turn)>Math.floor(4*(turn-a/tau))){
      tone(212+90*turn,.2,.036)
      note(turn<1?'照这个方向转，玻璃料正在鼓起。':'再转半圈试试，杯身快贴模了。')
    }
  }
  const angle=p=>Math.atan2(p.y-center.y,p.x-center.x)
  explain('顺时针绕刻度两圈，边吹边转。','从金色把手开始，练习时自动送气。','转四分之一圈')
  progress(0,2,'0 / 2 圈')
  let turning=false
  return {down(p){
    const r=dist(p,189,225)
    turning=r>=42&&r<=171
    if(!turning)note('按住左边的刻度环，再顺时针转。')
  },up(){turning=false},move(p,old){
    if(!turning)return
    if(dist(p,189,225)<43)return
    const a=angle(p)-angle(old)
    push(Math.atan2(Math.sin(a),Math.cos(a)))
  },click(){for(let i=0;i<4&&turn<2;i++)push(Math.PI/8)},draw(t){
    const f=turn/2
    shadow(330,368,218,31)
    const metal=grad(0,212,0,238,'#203646','#d7eded','#507d83','#172c2b')
    box(36,212,313,26,8,metal,'#1e4345',2)
    ellipse(38,225,7,12,'#082931','#b7ccb0',3)
    box(46,210,8,30,2,'#cb995c','#755121',2)
    for(const x of [93,290]){
      path('M'+x+' 227l-22 122h44l-12-122Z',grad(x-18,0,x+20,0,'#293f45','#b59f79','#594130'),'#56412b',2)
      box(x-25,344,49,10,3,'#53341d','#3c281c',1.2)
      ellipse(x,225,18,18,'#64564d','#d8b16b',4)
      ellipse(x,225,11,11,metal,'#403125',2)
    }
    box(55,352,456,16,4,grad(0,352,0,369,'#bfa268','#8b552d','#492c20'),'#553621',2)
    box(486,120,14,231,3,grad(486,0,500,0,'#6a7f77','#bcc1ab','#304440'),'#2f4740',2)
    for(const y of [129,293]){
      box(354,y,135,28,6,grad(354,y,354,y+28,'#889d9b','#385959','#143437'),'#193b35',2)
      for(const x of [368,476])ellipse(x,y+14,5,5,'#94afa6','#20423d',2)
    }
    const bulb='M328 210 Q343 210 348 '+(198-35*f)+' Q353 '+(181-24*f)+' '+(376+93*f)+' '+(186-26*f)+'Q'+(399+84*f)+' 225 '+(376+93*f)+' '+(264+26*f)+' Q353 '+(269+24*f)+' 348 '+(252+35*f)+'Q343 240 328 240Z'
    if(!vessel(c,'glass',365+38*f,225,78+76*f,79+50*f,f,1)){
    c.save()
    path(bulb,grad(0,156,0,295,'#6d2417','#f79c3e','#ffd891','#ff7d24','#982c11'),'#9c4717',2)
    c.clip(new Path2D(bulb))
    for(let i=0;i<6;i++){
      const a=phase+i*tau/6
      if(Math.cos(a)>0)ellipse(409,225+(29+31*f)*Math.sin(a),61,5*Math.cos(a),'#ffefba80')
    }
    if(turn===2){
      path(bulb,grad(0,156,0,294,'#418a8d','#daffff','#9addd9','#2f7477'),'#225658',4)
      ellipse(467,225,7,62,null,'#367b7d99',4)
      ellipse(415,190,47,5,'#f8ffffd9')
    }
    c.restore()
    }
    ellipse(189,225,radius,radius,'#1c494512','#3c756d',6)
    for(let i=0;i<48;i++){
      const h=i%6?8:17
      rotate(189,225,i*tau/48,()=>box(-1,-radius-h-4,i%6?2:4,h,1,'#2c5b55'))
    }
    c.beginPath();c.arc(189,225,radius,-Math.PI/2,tau*Math.min(1,turn)-Math.PI/2)
    c.strokeStyle='#ffd974';c.lineWidth=8;c.stroke()
    if(turn>1){
      c.beginPath();c.arc(189,225,radius-9,-Math.PI/2,tau*(turn-1)-Math.PI/2)
      c.strokeStyle='#1b765f';c.lineWidth=5;c.stroke()
    }
    for(let i=0;i<13;i++){
      const dx=(i/13+phase/tau*.3)%1
      ellipse(127+dx*135,225+3*Math.sin(phase+dx*4),3,2,'#f7fbe6')
    }
    if(turn<2){
      const a=phase-Math.PI/2
      const x=189+radius*Math.cos(a),y=225+radius*Math.sin(a)
      ellipse(x,y,21,21,glow(x-6,y-8,26,'#fff3c8','#df9d42','#7b4521'),'#784417',2)
      pin(189+radius*Math.cos(a),225+radius*Math.sin(a),t,28)
      path('M123 73Q189 40 254 74 M230 77L254 74L244 51',null,'#1d6555',6)
    }else shine(383,187,23)
  }}
}

function blackglaze({c,path,ellipse,grad,glow,shadow,box,rotate,pin,explain,note,progress,tone,win}){
  const points=[[270,351],[232,325],[201,301],[169,261],[146,221],[131,178],[175,182],[220,207],[251,237],[267,280],[270,324],[277,281],[296,236],[331,193],[366,160],[409,151],[398,199],[372,245],[341,276],[302,305],[270,324]]
  function line(n){
    const p=new Path2D()
    for(const [x,y] of points.slice(0,n))p.lineTo(x,y)
    return p
  }
  let n=0
  function cut(p){
    const target=points[n]
    if(!target||dist(p,...target)>31)return
    progress(++n,points.length,n+' / '+points.length)
    if(n%3===0)tone(217+n*14,.068,.018,'triangle')
    if(n===points.length)win('刻去黑釉，两片浅色叶纹显出来了。')
    else if(n===11)note('左叶成形，向右上方刻出另一片。')
    else if(n===1)note('沿着金环走，让线条露出坯色。')
  }
  explain('按住金环，沿叶片虚线慢慢刻。','从叶柄开始，浅色线条就是露出的坯。','刻一小段')
  progress(0,points.length)
  return {down:cut,move:cut,click(){for(let j=0;j<3&&points[n];j++)cut({x:points[n][0],y:points[n][1]})},draw(t){
    shadow(270,377,204,45)
    if(!vessel(c,'bottle',270,218,392,370)){
    box(178,359,184,42,14,grad(179,0,368,0,'#482c16','#c49b6c','#67432b'))
    path('M188 52Q216 97 136 119C8 161 124 336 179 379Q270 395 361 379C416 336 532 161 404 119Q324 97 352 52Z',glow(191,176,306,'#596065','#271f1b','#0e0c11','#442914'),'#452d1d',4)
    ellipse(270,53,86,20,'#674222','#b69055',5)
    ellipse(270,53,75,14,'#151414','#94612e',3)
    }
    for(const y of [103,111,369])path('M178 '+y+'q90 20 184 0',null,'#d9b780',3)
    for(const sign of [1,-1])rotate(270,153,0,()=>{
      c.scale(sign,1)
      path('M0 14C26 -4 29 -12 38 -25Q4 -24 0 14M38 -8Q66 -26 103 -16Q66 10 38 -8','#dfc795')
    })
    c.save();c.setLineDash([6,9]);path(line(points.length),null,'#fff4d899',3);c.restore()
    path(line(n),null,'#271406',13);path(line(n),null,'#f0d6a6',8)
    if(points[n])pin(...points[n],t,24)
    else path('M155 210L255 307M385 183L290 300',null,'#f0d6a6',5)
  }}
}

function iron({c,ellipse,path,box,pin,grad,glow,shadow,rotate,text,explain,note,progress,tone,win,action}){
  const blade='M-101 -21Q-21 -32 7 -82L92 -78Q115 38 47 91Q31 108 -97 52Q-111 26 -101 -21Z'
  let pull=0,casts=0,start=null,at=0,phase='pull'
  function shift(value){
    if(phase!=='pull')return
    pull=clamp(value)
    if(pull===1){
      phase='pour';at=performance.now()
      action.disabled=true
      tone(157,.44,.04,'triangle')
      note('铁水充满铁范，等犁镜冷却。')
    }
  }
  function remove(){
    if(phase!=='cool')return
    progress(++casts,2,casts+' / 2 片')
    tone(434,.28)
    phase='pull';pull=0
    if(casts===2)win('一副铁范用了两回，铸出两片犁镜。')
    else explain('铁范还在，再拉一次手柄。','同一副铁范可以反复使用。','拉下手柄')
  }
  function mirror(x,y,s,mat){
    c.save();c.translate(x,y);c.scale(s,s)
    path(blade,mat,'#17262b',5)
    path('M-99 37Q24 91 43 76Q103 23 86 -75',null,'#fff8ce80',6)
    path('M-72 17Q42 6 58 -64',null,'#161e2555',4)
    ellipse(27,-32,7,10,'#222834','#a6b8ad',2)
    c.restore()
  }
  explain('把金色手柄拉到底，向铁范浇铸。','用同一副模具，铸出两片犁镜。','拉下手柄')
  progress(0,2,'0 / 2 片')
  return {down(p){
    if(phase==='cool'&&dist(p,212,217)<136)return remove()
    if(dist(p,443,111+pull*213)<60&&phase==='pull')start=p.y-213*pull
    else if(phase==='pull')note('手柄在右边，往下拉到刻线。')
  },move(p){if(start!==null)shift((p.y-start)/213)},up(){start=null},click(){phase==='pull'?shift(1):remove()},draw(t){
    const elapsed=t-at
    const steel=grad(61,100,323,312,'#292d32','#878d87','#3b4040','#a9b1ad','#2c3335')
    shadow(224,307,229,130)
    if(!vessel(c,'mould',212,201,330,317)){
    box(53,48,318,302,32,steel,'#34322c',4)
    box(64,58,296,280,24,'#555a55','#a4a394',3)
    for(const x of [88,333])for(const y of [82,314])ellipse(x,y,9,9,steel,'#252c2d',2)
    }
    mirror(212,196,1.18,'#252b2a')
    box(412,65,62,301,29,steel,'#292526',3)
    box(433,99,20,238,10,'#1b1f20')
    for(let i=0;i<7;i++)box(460,111+i*35,8,2,1,'#dedabb')
    const y=111+pull*213
    box(395,y-13,96,26,13,grad(0,y-14,0,y+14,'#8c4b21','#ffda70','#a65012'),'#5f341a',4)
    if(phase==='pull'&&casts<2){
      pin(443,y,t)
      if(pull<.7)path('M443 246v52m-12 -12l12 12 12 -12',null,'#f3d990',4)
    }
    if(phase==='pour'){
      const fill=clamp(elapsed/530),temp=clamp((elapsed-530)/610)
      c.save();c.beginPath();c.rect(60,334-255*fill,310,255);c.clip()
      mirror(212,196,1.16,glow(170,135,170,'#fff69b','#ffa224','#df4514'))
      c.globalAlpha=temp;mirror(212,196,1.16,steel);c.restore()
      if(elapsed>=1140){
        phase='cool';action.disabled=false
        explain('轻点冷却后的犁镜，把它取出来。','这次只取铸件，留好铁范。','取出犁镜')
      }
    }
    if(phase==='cool'){
      mirror(212,196,1.16,steel);pin(212,209,t)
    }
    for(let i=0;i<casts;i++)mirror(167+92*i,389,.4,steel)
    if(!casts)text('铁范',212,386,22)
  }}
}

function liuli({c,box,grad,path,glow,rotate,ellipse,shadow,text,shine,pin,progress,explain,tone,win,note,action}){
  const glazes=[['孔雀绿','#0c856c','#76f3c8','#004843'],['琥珀黄','#dfa126','#fff8a9','#9b3d0d'],['宝石蓝','#296da1','#a0ddff','#102e60']]
  let choice=0,phase='dry',depth=0,y=100,at=0
  function select(p){
    if(phase!=='dry')return
    choice=clamp(Math.floor((p.x-21)/166),0,2)
    tone(310+choice*60)
    note('选了'+glazes[choice][0]+'，把瓦当拖入这碗釉。')
  }
  let drag=false
  function coat(){
    phase='coated';action.disabled=false
    explain('瓦当已施釉，送入窑中彩烧。','窑火让釉色变得明亮。','入窑彩烧')
    progress(2,3,'已施釉')
    tone(412)
  }
  function fire(){
    at=performance.now();phase='fire';action.disabled=true
    tone(230,.4,.03,'triangle')
    note('窑火正旺，等一等看釉面变化。')
  }
  explain('选一碗釉，把素烧瓦当拖进去。','瓦当已素烧，三种颜色任选。','浸入釉中')
  progress(1,3,'已素烧')
  return {down(p){
    if(phase==='coated')return fire()
    if(phase!=='dry')return
    if(p.y>272)select(p)
    else drag=dist(p,270,129)<125
  },move(p){
    if(!drag)return
    y=clamp(p.y,125,349)
    choice=clamp(Math.floor((p.x-21)/166),0,2)
    depth=Math.max(depth,clamp((y-217)/92))
    progress(1+depth,3,'浸釉 '+Math.round(depth*100)+'%')
  },up(){
    if(!drag)return
    drag=false;y=125
    if(depth>=.94)coat()
    else note('再往下浸，釉面要盖过花纹。')
  },click(){if(phase==='dry'){depth=1;coat()}else if(phase==='coated')fire()},draw(t){
    const fireTime=t-at,hot=phase==='fire'
    if(hot&&fireTime>1260){
      phase='done';progress(3,3,'彩烧完成')
      win('素烧、施釉、彩烧，烧出一枚'+glazes[choice][0]+'瓦当。')
    }
    const f=phase==='done'?1:hot?ease((fireTime-390)/870):0
    const x=drag?270+(choice-1)*(y-125)*.7:270
    const h=drag?y:phase==='dry'?132:211
    const r=phase==='dry'?104:145
    const [name,mid,light,deep]=glazes[choice]
    if(phase==='dry')for(const [i,[name,mid,light,deep]] of glazes.entries()){
      const u=104+i*166
      shadow(u,368,93,35)
      path('M'+(u-76)+' 315q12 70 76 70t76 -70',grad(u-76,0,u+72,0,'#774c30','#fff2c5','#7f5329'),'#764829')
      ellipse(u,315,76,31,'#f0d9a6',i===choice?'#b6351f':'#774426',i===choice?5:2)
      ellipse(u,315,68,25,grad(u-48,314,u+68,340,deep,mid,light))
      ellipse(u-21,306,23,4,'#ffffff74')
      text(name,u,408,21,i===choice?'#922d1e':'#244d40')
    }
    if(hot&&!f)shadow(x,h+50,233,165)
    if(hot)ellipse(x,h,209,209,glow(x,h,209,'#ffd24e','#ff630495','#de3f0000'))
    c.save();c.translate(x,h);c.scale(r/104,r/104)
    const tile=(base,lit,shade)=>{
      if(vessel(c,'tile',0,0,218,218,base==='#cf9169'?0:base))return
      ellipse(0,0,105,105,grad(-100,-60,100,80,lit,base,shade),shade,4)
      ellipse(0,0,92,92,glow(-36,-47,151,lit,base,shade),shade,4)
      ellipse(0,0,97,97,null,lit,2)
      for(let i=0;i<12;i++)rotate(0,0,i*tau/12,()=>{
        path('M0 -20Q-31 -49 0 -84Q30 -47 0 -20',grad(-17,-64,16,-58,lit,base,shade),shade,2)
        path('M0 -34L0 -67',null,lit,2)
      })
      ellipse(0,0,25,25,glow(-10,-10,34,lit,base,shade),shade,3)
      for(let i=0;i<8;i++)rotate(0,0,i*tau/8,()=>ellipse(0,16,3,3,shade,lit))
    }
    tile('#cf9169','#ffe3b7','#77472c')
    c.save();c.beginPath();c.rect(-114,111-222*depth,228,236);c.clip()
    c.globalAlpha=.52+f*.48;tile(mid,light,deep);c.restore()
    if(f>.85){shine(-48,-63,15);shine(46,7,10)}
    c.restore()
    if(!drag&&phase==='dry')pin(x,h,t)
    if(phase!=='dry')text(name,270,398,23)
  }}
}

function woodcut({c,box,grad,path,ellipse,shadow,pin,progress,explain,note,tone,win,action}){
  const cells=Array.from({length:30},(_,i)=>({x:179+(i%5)*45,y:67+Math.floor(i/5)*60}))
  let ready=false,roller=null,start=null,peel=0,n=0,at=null,printed=false
  const next=()=>cells.find(q=>!q.ink)
  function rub(p){
    const prev=roller||p
    const dx=p.x-prev.x,dy=p.y-prev.y
    roller=p
    const old=n
    for(const q of cells)if(!q.ink){
      const t=clamp(((q.x-prev.x)*dx+(q.y-prev.y)*dy)/(dx*dx+dy*dy||1))
      if(dist(q,prev.x+t*dx,prev.y+t*dy)<44){q.ink=true;n++}
    }
    progress(n,30,Math.round(n/30*100)+'%')
    if(n!==old)tone(240+7*n,.07,.02,'triangle')
    if(n===30){
      ready=true;roller=null
      explain('从右下角向上揭起印纸。','整张纸都擦过了，揭开看看门画。','揭起印纸')
    }
  }
  function lift(){
    if(at!==null)return
    action.disabled=true;at=performance.now()-peel*720;tone(526,.35)
  }
  explain('来回擦过纸背，让每处都印实。','浅色的空白还要擦，最后从纸角揭起。','擦一处')
  progress(0,30,'0%')
  return {down(p){
    if(ready){if(dist(p,380,385)<79)start=p.y;else note('金环指着右下角，抓住往上揭。');return}
    rub(p)
  },move(p){
    if(!ready)return rub(p)
    if(start!==null&&at===null){
      peel=clamp((start-p.y)/337)
      if(peel>.76)lift()
    }
  },up(){roller=null;start=null;if(at===null)peel=0},click(){
    if(ready)return lift()
    const {x,y}=next();rub({x:x+17,y});roller=null
  },draw(t){
    if(at!==null&&!printed){
      peel=clamp((t-at)/720)
      if(peel===1){
        printed=true
        win('纸背处处擦匀，印出一幅平阳门画。')
      }
    }
    shadow(280,322,251,120)
    block(c,114,17,312,411)
    page(c,145,28,250,380)
    const art=()=>{c.save();c.translate(156,66);c.scale(.76,.76);drawPrint(c);c.restore()}
    box(151,35,238,365,0,null,'#924825',1.6)
    box(155,39,230,357,0,null,'#bb7a3e',1)
    c.save();c.beginPath()
    for(const q of cells)if(q.ink)c.rect(q.x-23,q.y-31,47,63)
    c.clip();c.globalAlpha=.55;art();c.restore()
    if(ready){
      const y=406-380*peel
      c.save();c.beginPath();c.rect(145,y,250,380);c.clip();art();c.restore()
      if(peel<1)box(145,y-12,250,19,4,grad(0,y-12,0,y+7,'#825525','#fffceb','#d5ad65'))
      if(at===null)pin(383,383,t,26)
    }else{
      const mark=next();pin(mark.x,mark.y,t,20)
      if(roller){
        const {x,y}=roller
        burnish(c,x,y,-.16)
      }
    }
  }}
}
