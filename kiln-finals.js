export const kilnLessons={
  iron:{
    4:{title:'铁范严合',goal:'转正上范，再平移对合两副铁范',help:'带铜色边的是上范。按左转或右转，直到两边的三角记号朝向一致，再拖住上范，叠到下范的青色虚线上。微调可用方向键。最后按合范检查。'},
    5:{title:'一范三铸',goal:'控制浇注量，再开范取出三件犁镜',help:'按住浇注让刻度上升，指针到浅绿色区间时松开，也可分次轻点。冷却后把犁镜向上拖出，再合上原来的铁范。三次目标区间逐渐变窄，量不足可以补，过量只重试这一件。'}
  },
  glass:{5:{title:'转杆吹成杯',goal:'让三段热玻璃依次贴近杯模',help:'从圆盘的白点开始，沿环顺时针划动，模拟一边吹一边转。气量达到浅绿色区间时松手。可接着划或用小步转杆微调。吹过头时只重练这一段。'}},
  copper:{5:{title:'锤痕与铜光',goal:'按凹痕深浅落锤，再把铜锅外壁磨亮',help:'先找锅身上的暗凹，一圈敲一下，两圈敲两下。修整完再顺着外壁的弧线来回磨，补齐暗处。也可以按“移锤”选择位置，用“落锤”和“磨一段”操作。'}},
  bayi:{5:{title:'移镜辨釉',goal:'移动放大镜，按釉纹将六只黑盏归入两架',help:'按住盏内移动，查看放大镜里的细节。像细毛一样成束的放入兔毫架，圆斑成片的放入油滴架。把茶盏拖向对应木架，或按下方按钮。金银配色都是观察示意。'}}
}
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const gold='#ffdd94',green='#94ebcd',ivory='#fff9e7'
const near=(p,x,y,r)=>Math.hypot(p.x-x,p.y-y)<r
const wheel=(x,y,r,t)=>[x+r*Math.cos(t),y+r*Math.sin(t)]
function pen(c){
  function paint(fill,stroke,w){
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
  }
  const gradient=(g,colors)=>{colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
  const linear=(x,y,a,b,...colors)=>gradient(c.createLinearGradient(x,y,a,b),colors)
  const radial=(x,y,r,...colors)=>gradient(c.createRadialGradient(x,y,0,x,y,r),colors)
  const box=(x,y,w,h,r,fill,stroke,n=2)=>{c.beginPath();c.roundRect(x,y,w,h,r);paint(fill,stroke,n)}
  const oval=(x,y,w,h,fill,stroke,n=2)=>{c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);paint(fill,stroke,n)}
  const line=(x,y,a,b,color,w=2)=>{c.beginPath();c.moveTo(x,y);c.lineTo(a,b);paint(null,color,w)}
  const arc=(x,y,r,a,b,color,w=2)=>{c.beginPath();c.arc(x,y,r,a,b);paint(null,color,w)}
  const label=(s,x,y,color=ivory,size=24)=>{c.fillStyle=color;c.font='700 '+size+'px "Noto Serif SC",serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)}
  const pose=(x,y,a,render)=>{c.save();c.translate(x,y);c.rotate(a);render();c.restore()}
  const shine=(x,y,k)=>pose(x,y,0,()=>{c.beginPath();c.moveTo(0,-k);for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.quadraticCurveTo(-k*.09,-k*.09,0,-k)}paint(ivory)})
  return {c,linear,radial,box,oval,arc,line,label,pose,paint,shine}
}

export function kilnFinals(root,game,api){
  const lesson=kilnLessons[game.id][api.level]
  root.innerHTML=`<section class="kiln-finals" data-id="${game.id}">
    <header>${api.art(game)}<div><small>${game.city} · ${game.label}</small><h2>${lesson.title}</h2></div><output></output></header>
    <figure><canvas width="1440" height="960" tabindex="0" aria-label="${lesson.goal}"></canvas></figure>
    <div class="kf-info" role="status"></div><div class="kf-tools"></div><p class="kf-note"></p></section>`
  const $=s=>root.querySelector(s),el=$('.kiln-finals'),canvas=$('canvas'),c=canvas.getContext('2d')
  c.scale(2,2);c.lineJoin=c.lineCap='round'
  const ctrl=new AbortController(),{signal}=ctrl
  let done=false,timer,frame,active,view
  const on=(el,name,fn)=>el.addEventListener(name,e=>{if(!done)fn(e)},{signal})
  const note=(msg,bad=false)=>{$('.kf-info').textContent=msg;$('.kf-info').classList.toggle('bad',bad)}
  const fact=msg=>$('.kf-note').innerHTML='<b>作坊小识</b>'+msg
  const score=(label,n,total)=>$('output').textContent=label+' '+n+' / '+total
  const phase=name=>el.dataset.phase=name
  const tone=(hz,d=.2)=>api.tone(hz,d,.055)
  function controls(...items){
    $('.kf-tools').innerHTML=items.map(([key,name,icon,primary])=>`<button type="button" data-act="${key}" title="${name}" class="${primary?'main':''}">${icon?api.icon(icon,18):''}${name}</button>`).join('')
  }
  const win=msg=>{
    if(done)return
    done=true;phase('won');note(msg);tone(784,.38)
    $('.kf-tools').querySelectorAll('button').forEach(b=>b.disabled=true)
    timer=setTimeout(()=>{if(!signal.aborted)api.win(msg,canvas)},850)
  }
  function draw(){c.clearRect(0,0,720,480);view.paint()}
  function update(){
    if(signal.aborted)return
    cancelAnimationFrame(frame)
    const animate=!done&&view.tick?.()
    draw()
    if(animate)frame=requestAnimationFrame(update)
  }
  view=({iron:api.level===4?align:cast,glass:blow,bayi:glaze,copper:hammer})[game.id]({...pen(c),el,fact,note,score,phase,controls,tone,win})
  const point=e=>{
    const b=canvas.getBoundingClientRect()
    return {x:(e.clientX-b.x)*720/b.width,y:(e.clientY-b.y)*480/b.height}
  }
  on(el,'pointerdown',e=>{
    if(active||e.button!==0)return
    const hold=e.target.closest('[data-act="pour"]')
    if(e.target!==canvas&&!hold)return
    const target=hold||canvas
    active={id:e.pointerId,target};target.setPointerCapture(e.pointerId)
    if(hold)view.act('start')
    else view.start?.(point(e))
    update()
  })
  on(el,'pointermove',e=>{
    if(active?.id!==e.pointerId||active.target!==canvas)return
    view.move?.(point(e));update()
  })
  const release=e=>{
    if(e&&active?.id!==e.pointerId||!active)return
    const hold=active.target!==canvas
    active=null
    if(hold)view.act('release')
    else{
      const final=e?.type==='pointerup'?point(e):null
      if(final)view.move?.(final)
      view.end?.(final)
    }
    update()
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])on(el,type,release)
  on(window,'blur',()=>release())
  on($('.kf-tools'),'click',e=>{
    const key=e.target.closest('button')?.dataset.act
    if(!key||active||(key==='pour'&&e.detail))return
    view.act(key);update()
  })
  on(canvas,'keydown',e=>{
    if(e.key.startsWith('Arrow')&&view.key){e.preventDefault();view.key(e.key);update()}
  })
  const dispose=()=>{ctrl.abort();clearTimeout(timer);cancelAnimationFrame(frame)}
  api.signal?.addEventListener('abort',dispose,{once:true})
  update()
  return dispose
}

function mold({c,pose,box,linear,oval,paint,line},x,y,angle,top=false){
  pose(x,y,angle,()=>{
    const rim=top?gold:green
    box(-131,-124,262,273,24,'#0b171caa')
    box(-128,-123,256,260,18,linear(-128,0,128,0,'#29373f','#678088','#1c3038','#536971','#18282d'),'#14252a',3)
    box(-129,-132,258,258,18,linear(-91,-108,70,120,'#a8b7af','#667983','#304047','#697980'),rim,3)
    box(-118,-119,236,233,13,null,'#1e2e38',3)
    box(-115,-116,230,227,12,null,'#dae3d04f')
    for(let j=0;j<160;j++){
      const x=(j*37)%210-105,y=(j*53)%207-103
      line(x,y,x+4,y-2,j%2?'#181c2121':'#ffffff1a')
    }
    for(const a of [-1,1])for(const b of [-1,1]){
      oval(99*a,99*b,8,8,'#223138','#e0ebd5',1.4)
      oval(99*a-1,99*b-1,4,4,'#b5b8a4')
    }
    c.beginPath();c.moveTo(-18,-108);c.lineTo(0,-125);c.lineTo(18,-108);c.closePath();paint(rim)
    if(!top){c.setLineDash([10,9]);box(-138,-140,276,276,22,null,green,4);c.setLineDash([])}
  })
}
function blade({c,pose,paint,linear},x,y,angle,scale,hot=0){
  pose(x,y,angle,()=>{
    c.scale(scale,scale)
    c.beginPath();c.moveTo(-92,-73);c.quadraticCurveTo(12,-96,99,-66)
    c.bezierCurveTo(64,-44,50,2,39,30);c.quadraticCurveTo(-11,25,-74,90)
    c.quadraticCurveTo(-50,13,-92,-73);c.closePath()
    const cool=linear(-55,-65,48,56,'#35474d','#acb9b3','#516064','#203138','#9db0b3')
    paint(hot<0?'#102028':hot?linear(0,-65,0,95,'#e07638','#fff6a6','#fd9426','#e55910'):cool,hot>0?'#ffe798':'#a7b2aa',4)
    if(hot<0)return
    c.beginPath();c.moveTo(-83,-66);c.quadraticCurveTo(-44,-5,-67,78);c.lineTo(-45,26);c.quadraticCurveTo(-14,-26,84,-62);paint('#e1f3ff4a')
    c.beginPath();c.moveTo(-68,75);c.quadraticCurveTo(-5,-4,84,-63);paint(null,'#fff9dbba',3)
  })
}
function align(p){
  const {c,note,fact,score,phase,controls,tone,win,el,label}=p
  const offset=Math.floor(Math.random()*4)
  let n=0,x=524,y=241,spin=(offset+1)%4,drag
  const goal=()=>n?514:202,turn=()=>(offset+(n?3:0))%4
  const dist=()=>Math.hypot(x-goal(),y-240)
  const ready=()=>dist()<(n?17:32)
  controls(['left','左转','RotateCcw'],['right','右转','RotateCw'],['fit','合范','Layers',true])
  fact('犁镜是步犁的配件。阳城人用泥范铸成铁范，再用铁范铸犁镜。三角记号只作练习提示。')
  function hint(){
    const ok=spin===turn()
    el.dataset.turn=spin
    el.dataset.target=turn()
    note(!ok?'看三角记号，把上范转到朝'+'上右下左'[turn()]+'。':ready()?'两片已对齐，按「合范」检验。':'拖住铜色边的上范，叠到青色虚线里。')
    phase(!ok?'orient':ready()?'ready':'align')
  }
  function shift(a,b){x=clamp(a,145,575);y=clamp(b,143,326);hint()}
  hint();score('合范',0,2)
  return {
    act(k){
      if(k!=='fit'){spin=(spin+(k==='left'?3:1))%4;tone(310);hint();return}
      if(spin!==turn())return note('记号朝向不同，再转一转上范。',true)
      if(!ready())return note('边沿还没对齐。上范需要再往'+(Math.abs(x-goal())>Math.abs(y-240)?x>goal()?'左':'右':y>240?'上':'下')+'移。',true)
      x=goal();y=240;score('合范',++n,2);tone(167,.34)
      if(n===2)return win('两副铁范都合严了，下一关试试同一副范能铸几件。')
      x=202;spin=(turn()+1+Math.floor(Math.random()*3))%4;hint()
    },
    key(k){shift(x+(k==='ArrowLeft'?-9:k==='ArrowRight'?9:0),y+(k==='ArrowUp'?-9:k==='ArrowDown'?9:0))},
    start(q){
      if(near(q,x,y,169))drag={x:x-q.x,y:y-q.y}
      else if(near(q,goal(),240,115)){x=goal();y=240;hint();tone(416)}
      else note('点下范可对齐两片中心，也可以拖动上范。')
    },
    move(q){if(drag)shift(q.x+drag.x,q.y+drag.y)},
    end(){if(drag&&ready()){x=goal();y=240;tone(416)}drag=null;hint()},
    paint(){
      const a=turn()*TAU/4,b=spin*TAU/4
      el.dataset.turn=spin
      label('下范',goal(),46,green,29)
      mold(p,goal(),240,a);blade(p,goal(),240,a,1,-1)
      c.save();c.globalAlpha=dist()<200?.62:1
      mold(p,x,y,b,true);blade(p,x,y,b,1);c.restore()
      if(dist()>245)label('上范',x,46,gold,29)
      label(['朝上','朝右','朝下','朝左'][spin]+' · '+(spin===turn()?'方向相合':'还需转动'),360,446,spin===turn()?green:gold,28)
    }
  }
}
function gauge({box,line,label},f,low,high,title){
  const x=95,w=530
  box(x,411,w,26,9,'#0b2229','#c6d0c475')
  box(x+low*w,411,w*(high-low),26,5,green)
  if(f>0)box(x,419,w*f,10,5,f>high?'#ff9469':gold)
  for(let j=0;j<=20;j++)line(x+j*w/20,439,x+j*w/20,442+(j%5===0?6:0),'#ebf2e789')
  line(x+f*w,404,x+f*w,442,ivory,5)
  label(title,360,380,ivory,25)
}
function cast(p){
  const {c,note,fact,score,phase,controls,tone,win,pose,box,linear,line,oval,label,el}=p
  let n=0,f=0,held=false,last=0,state,drag,dy=0,until=0
  const aim=[[.55,.82],[.65,.84],[.64,.78]]
  const set=s=>{state=s;phase(s)}
  function begin(){
    set('pour');f=0;dy=0
    score('犁镜',n,3);controls(['pour','按住浇注','ArrowDown',true],['step','补少量','Plus'])
    note('按住浇注，白线进入浅绿色区间就松手。')
  }
  begin()
  fact('同一副铁范能反复铸出形状相同的犁镜。刻度只用于游戏，冷却过程已缩短。')
  function stop(){
    held=false
    if(f>aim[n][1]){f=0;tone(155);note('越过了右边界，这一件重新浇。',true)}
    else if(f<aim[n][0])note('还没到浅绿色区间，继续浇或补少量。')
    else{set('cool');tone(540);note('铁水在范腔里冷却，稍等片刻。');until=performance.now()+780;controls()}
  }
  function remove(){
    dy=-128;score('犁镜',++n,3);tone(370)
    if(n===3){set('done');win('三件犁镜出范，原来的铁范还能继续用。');return}
    set('empty');controls(['close','再合范','Layers',true]);note('犁镜已取出，合上原来的范再铸一件。')
  }
  return {
    act(k){
      if(state==='empty'&&k==='close'){tone(257);begin()}
      else if(state==='lift'&&k==='lift')remove()
      else if(state==='pour'){
        if(k==='start'){last=performance.now();held=true;f+=.022}
        else if(k==='release'){if(held)stop()}
        else if(!held){f+=.05;stop()}
      }
    },
    start(q){if(state==='lift'&&near(q,302,210,139))drag=q.y},
    move(q){if(drag!=null)dy=clamp(q.y-drag,-111,0)},
    end(){if(drag!=null){if(dy<=-65)remove();else{dy=0;note('再向上拖一段，直到犁镜离开范腔。')}drag=null}},
    tick(){
      if(held){
        const t=performance.now()
        f=clamp(f+(t-last)/[2300,1970,1750][n]);last=t
        if(f>=1)stop()
      }
      if(state==='cool'&&performance.now()>=until){
        set('lift');controls(['lift','向上取件','ArrowUp',true]);note('已冷却，向上拖出犁镜，铁范留下。')
      }
      return held||state==='cool'
    },
    paint(){
      el.dataset.fill=f.toFixed(3)
      mold(p,304,203,0)
      blade(p,304,203,0,1,-1)
      if(state==='pour'||state==='cool'){
        c.save();c.beginPath();c.rect(192,302-208*clamp(f/aim[n][0]),218,211);c.clip()
        blade(p,304,203,0,1,1);c.restore()
        if(held){line(229,97,294,191,'#f59a36',15);line(229,97,294,191,'#fff3a4',7)}
        pose(151,72,held?.32:-.12,()=>{
          box(-114,-9,102,18,8,'#997451','#d1b584')
          box(-49,-30,124,77,21,linear(-44,0,76,0,'#705444','#b08357','#6c4835'),'#f3c595',4)
          oval(13,-23,62,17,'#f67a28',gold,4);oval(12,-24,42,9,'#ffeab0')
        })
      }else if(state==='lift'){
        blade(p,304,203+dy,0,1)
        line(304,90,304,20,green,6);line(304,20,286,40,green,5);line(304,20,322,40,green,5)
      }
      for(let i=0;i<3;i++){
        box(526,18+i*111,130,102,13,'#16272bcc',i<n?gold:'#66857f')
        blade(p,592,68+i*111,0,.51,i<n?0:-1)
      }
      if(state==='pour')gauge(p,f,...aim[n],'浇注量')
      else label(({cool:'冷却中',lift:'开范取件',empty:'原范保留',done:'一范三铸'})[state],360,412,green,32)
    }
  }
}

function blow(p){
  const {c,linear,radial,arc,line,oval,box,paint,label,shine,note,fact,controls,score,phase,tone,win,el}=p
  const target=[[.48,.77],[.57,.79],[.69,.84]]
  let f=0,n=0,prev=null
  const xy={x:520,y:182}
  const at=q=>Math.atan2(q.y-xy.y,q.x-xy.x)
  const hint=()=>note('从白点起，顺时针沿环转动。白线到浅绿色区间时松手。')
  hint();score('贴模',0,3);phase('turn')
  controls(['step','小步转杆','RotateCw'],['reset','本段重来','RotateCcw'])
  fact('空心金属吹杆既能挑料，也能送气。师傅边吹边转，模具帮助定形。分段和刻度为游戏示意。')
  function check(){
    if(f>target[n][1]){f=0;tone(152);note('这一段气量偏大。再试一次，临近浅绿色时转慢些。',true)}
    else if(f<target[n][0])note('还差一点，接着顺时针转，也可小步转杆。')
    else{
      f=0;n++;score('贴模',n,3);tone(522+n*84,.22)
      if(n===3)win('三段都贴住杯模了，边吹边转让玻璃均匀鼓起。')
      else note('这一段已贴模。下一段的气量区间变窄了。')
    }
  }
  return {
    act(k){if(k==='reset'){f=0;hint()}else{f+=.06;check()}},
    start(q){
      if(!near(q,520,182,70)&&near(q,520,182,178))prev=at(q)
      else note('手指落在右侧的圆环上。')
    },
    move(q){
      if(prev==null||near(q,520,182,57))return
      const a=at(q),delta=Math.atan2(Math.sin(a-prev),Math.cos(a-prev));prev=a
      if(delta<-.07){note('反了，沿箭头顺时针划。');return}
      if(delta<=0||delta>1.35)return
      const old=f;f=clamp(f+delta/TAU)
      if(old<target[n][0]&&f>=target[n][0]){tone(480,.2);note('现在就松手！')}
      if(f>target[n][1])note('已超过目标，松手重练这一段。',true)
    },
    end(){if(prev!=null){prev=null;check()}},
    paint(){
      el.dataset.fill=f.toFixed(3)
      const heat=linear(92,75,296,345,'#f5c076','#f78642','#ffffb8','#dc7642')
      const cold=linear(92,70,293,338,'#5fc5c588','#b9fcf6bb','#418587bb','#6cd9d4af')
      const widths=[86,104,84]
      const outline=([a,b,d],fill,stroke)=>{
        c.beginPath();c.moveTo(170,60)
        c.bezierCurveTo(170-a,61,193-a,109,185-b,180)
        c.bezierCurveTo(185-b,231,185-d,243,185-d,292)
        c.quadraticCurveTo(185-d,331,185,331)
        c.quadraticCurveTo(185+d,331,185+d,292)
        c.bezierCurveTo(185+d,243,185+b,231,185+b,180)
        c.bezierCurveTo(177+a,109,200+a,61,200,60)
        c.closePath();paint(fill,stroke,4)
      }
      box(169,5,32,96,6,linear(169,0,201,0,'#355871','#ebf4dc','#769294','#193541'),'#fff7dc')
      outline(widths,'#87dbd51c','#92d9ce9a')
      const actual=widths.map((w,i)=>22+(w-22)*(i<n?1:i===n?clamp(f/target[n][0],0,1.14):0))
      outline(actual,n===3?cold:heat,n===3?green:gold)
      c.save();c.clip()
      oval(188,193,actual[1]*.76,116,radial(169,153,137,'#fff8d990','#ffffff07'),'#ffffff48')
      const x=185+Math.sin(f*TAU)*actual[1]*.6
      oval(x,178,8,82,'#fffede9f');shine(x,154,14);c.restore()
      if(n<3){
        const y=111+n*87
        for(const a of [-1,1])line(185+a*(widths[n]+17),y,185+a*(widths[n]+40),y,green,6)
      }
      const a=-TAU/4
      oval(520,182,137,137,'#143239','#f4efcf57',3)
      arc(520,182,130,a,a+TAU,'#43727a',19)
      if(n<3)arc(520,182,130,a+TAU*target[n][0],a+TAU*target[n][1],green,17)
      if(f)arc(520,182,130,a,a+f*TAU,gold,8)
      for(let i=0;i<36;i++)line(...wheel(520,182,103,i*TAU/36),...wheel(520,182,113,i*TAU/36),'#d1dfd7ab',i%3?1:3)
      const dot=wheel(520,182,130,a+f*TAU)
      oval(...dot,15,15,ivory,'#245065',4)
      arc(520,182,76,-1.45,-.25,ivory,4)
      line(593,165,580,153,ivory,4);line(593,165,600,148,ivory,4)
      label(n<3?'顺时针':'已贴模',520,194,green,29)
      if(n<3)gauge(p,f,...target[n],'第'+(n+1)+'段 · 气量')
      else label('杯壁贴合',360,414,green,32)
    }
  }
}
function hammer(p){
  const {c,pose,el,box,oval,linear,radial,arc,line,label,shine,score,phase,controls,note,fact,tone,win}=p
  const pits=[[258,144,1],[433,135,2],[503,268,1],[351,368,2],[228,292,1]]
  let selected=0,buff=false,drag=false,flash=0,struck=0,n=0
  const done=new Set()
  controls(['next','移锤','ArrowRight'],['hit','落锤','ArrowDown',true]);phase('hammer')
  score('修整',0,5);note('点锅身上的暗凹。单圈敲一下，双圈敲两下。')
  fact('大同铜火锅的紫铜锅身要反复加热、锤打成形，修整后磨亮。内壁挂锡可防腐并保持汤味。这里省略了加热。')
  function next(){
    do selected=(selected+1)%pits.length
    while(!pits[selected][2])
  }
  function hit(i){
    if(i<0||!pits[i][2])return note('找还有金圈的暗凹，平整处不需要再敲。',true)
    selected=i;pits[i][2]--;tone(311+i*38,.29)
    struck=i;flash=performance.now()+300
    if(!pits[i][2]){
      score('修整',++n,5)
      if(n===5){
        phase('buff');buff=true;selected=i
        score('磨亮',0,16);controls(['buff','磨一段','RotateCw',true])
        note('顺着铜锅外沿滑一圈，把每一段暗色都磨亮。')
      }else{next();note('这一处平了，再找下一处暗凹。')}
    }else note('还差一下，再落一次锤。')
  }
  function polish(i){
    if(done.has(i))return
    done.add(i);tone(666,.31);score('磨亮',done.size,16)
    if(done.size===16)win('铜锅已经修圆磨亮。锤打管成形，磨光管表面。')
    else if(done.size>11)note('还剩 '+(16-done.size)+' 段，擦过暗处补亮。')
  }
  function rub(q){
    if(!near(q,360,232,98)&&near(q,360,232,237)){
      const t=Math.atan2(q.y-232,q.x-360)
      polish(Math.floor((t+TAU)%TAU/TAU*16))
    }
  }
  return {
    act(k){
      if(buff){for(let i=0;i<16;i++)if(!done.has(i)){polish(i);break}}
      else if(k==='next')next()
      else hit(selected)
    },
    start(q){if(buff){drag=true;rub(q)}else hit(pits.findIndex(([x,y])=>near(q,x,y,53)))},
    move(q){if(drag)rub(q)},end(){drag=false},
    tick:()=>performance.now()<flash,
    paint(){
      el.dataset.pits=pits.map(v=>v[2]).join('')
      const copper=linear(157,77,527,308,'#633522','#f9ac75','#ab563a','#ffe4ae','#9c4b2e','#e38d5b')
      oval(360,251,206,209,'#251b1977')
      for(const s of [-1,1])box(360+s*202-49,170,98,122,37,null,copper,24)
      oval(360,232,207,207,copper,'#ffdfa2',5)
      oval(360,232,193,193,radial(330,180,242,'#522817','#e68a55','#79321d','#f9bc81','#833720'),copper,8)
      // The exposed copper band is the work zone. The inside of the pot carries tin.
      const tin=linear(264,167,457,286,'#465460','#c3d2d9','#fffdf4','#778486','#d4e0e0','#495963')
      oval(360,232,106,106,tin,'#753d20',4)
      for(let i=0;i<12;i++)arc(360,232,74+i*2.6,.12,TAU-.12,i%2?'#20344430':'#ffffff67',1)
      for(let i=0;i<31;i++)arc(360,232,108+i*2.7,0,TAU,i%2?'#42190827':'#fff1b315',1)
      oval(360,232,71,71,copper,'#582918',4)
      oval(360,227,51,51,'#522616',gold,5);oval(360,228,42,42,'#180f0c','#88442a',6)
      if(buff){
        for(let i=0;i<16;i++){
          const a=i*TAU/16,b=(i+1)*TAU/16
          arc(360,232,147,a+.008,b-.008,done.has(i)?'#fbb66365':'#361509ad',87)
          arc(360,232,182,a+.024,b-.024,done.has(i)?ivory:gold,4)
          if(done.has(i)&&i%3===0)shine(...wheel(360,232,153,a+.19),13)
        }
      }else pits.forEach(([x,y,k],i)=>{
        if(!k){shine(x,y,11);return}
        oval(x,y,31,31,radial(x-10,y-12,44,'#391a12','#7c3721','#e9a369'),gold,3)
        if(k===2)arc(x,y,21,0,TAU,gold,3)
        if(i===selected){arc(x,y,42,0,TAU,green,5);line(x-7,y,x+7,y,ivory,4);line(x,y-7,x,y+7,ivory,4)}
      })
      const t=clamp((flash-performance.now())/300)
      if(t>0&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const [x,y]=pits[struck]
        pose(x,y,0,()=>{
          c.globalAlpha=clamp(t*2)
          arc(0,0,18+41*(1-t),0,TAU,'#fff2bc',3*t)
          const sign=x>360?-1:1
          pose(0,-18-36*(1-t)**2,sign*(t*.55-.94),()=>{
            c.scale(sign,1)
            box(0,-6,113,16,6,linear(0,-6,0,11,'#cc8b43','#8e4d20','#41261c'),'#55250f')
            box(-15,-35,32,59,6,linear(-15,0,19,0,'#5e6c70','#f2e7d7','#576269','#2b383b'),'#2a3739')
            line(-10,17,11,17,ivory)
          })
        })
      }
      label(done.size===16?'铜面磨亮了':buff?'顺着锅沿磨亮':'敲击有金圈的暗凹',360,462,gold,23)
    }
  }
}

function glaze(p){
  const {c,pose,linear,radial,box,oval,arc,line,label,paint,fact,score,controls,note,phase,tone,win,el}=p
  let n=0,x=322,y=137,drag
  const deck=[0,1,1,0,1,0],placed=[0,0]
  const kilnSeed=1+Math.floor(Math.random()*1000000)
  let observed=false
  for(let i=deck.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[deck[i],deck[j]]=[deck[j],deck[i]]
  }
  controls(['hair','兔毫架','ArrowLeft'],['oil','油滴架','ArrowRight'])
  score('入架',0,6);phase('inspect')
  note('移镜看盏，把细丝纹的盏拖上左架，圆斑纹的拖上右架。')
  fact('怀仁黑釉陶瓷的兔毫、油滴纹在窑内烧成。辨别时看细丝和斑点，金银色仅作示意。')
  const zoom=document.createElement('canvas');zoom.width=zoom.height=800
  function pattern(){
    const ctx=zoom.getContext('2d'),{oval,radial,arc}=pen(ctx)
    ctx.setTransform(2,0,0,2,400,400)
    ctx.clearRect(-200,-200,400,400)
    let seed=kilnSeed+n*7723
    const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647}
    const color=rand()>.48?'#e3f2f4':'#ffd787'
    const density=Math.floor(65*rand())
    oval(0,0,197,197,radial(-18,-8,219,'#0c0e17','#20222a','#0d1115','#414148','#080b0f'),color,5)
    ctx.save();ctx.clip()
    if(!deck[n]){
      for(let i=0;i<340+density;i++){
        const a=TAU*rand(),d=31+rand()*121
        ctx.beginPath();ctx.moveTo(...wheel(0,0,d,a));ctx.quadraticCurveTo(...wheel(0,0,d+21,a+.023),...wheel(0,0,175+rand()*15,a+.025))
        ctx.lineWidth=.5+rand()*1.6;ctx.globalAlpha=.22+rand()*.67;ctx.strokeStyle=color;ctx.stroke()
      }
    }else{
      for(let i=0;i<251+density;i++){
        const [x,y]=wheel(0,0,184*Math.sqrt(rand()),TAU*rand()),d=1.1+rand()*6
        ctx.globalAlpha=.42+rand()*.56
        oval(x,y,d,d*.87,radial(x,y,d,color,'#464349',color),color,.7)
      }
    }
    ctx.restore();arc(0,0,187,3.75,4.92,ivory,3)
    el.dataset.glaze=deck[n]?'oil':'hair'
  }
  pattern()
  function sort(i){
    if(n>=3&&!observed){note('先移镜看盏壁，再送到架上。点盏壁也能观察。',true);return}
    if(i!==deck[n]){tone(156);note(i?'看盏壁上成束的长丝，试试兔毫架。':'留意一颗颗圆斑，试试油滴架。',true);return}
    placed[i]++;score('入架',++n,6);tone(450+n*41,.2)
    if(n===6)return win('六盏入架。细丝如兔毫，圆斑似油滴。')
    x=322;y=137;observed=false;pattern()
    note(n>=3?'先移镜看盏壁上的细节，再入架。':'换一只盏，看看釉纹有没有变化。')
  }
  function move(q){
    if(!drag)return
    if(!observed&&!near(q,253,182,158)){
      const dx=q.x-253,dy=q.y-182,scale=111/Math.hypot(dx,dy)
      move({x:253+dx*scale,y:182+dy*scale})
    }
    drag=q
    if(near(q,253,182,158)){
      x=q.x;y=q.y
      if(!observed&&!near(q,253,182,42)){
        observed=true
        note(deck[n]?'放大后能看到散落的斑点。':'放大后能看到向盏口伸展的细丝。')
      }else if(!observed)note('盏底纹理少，往盏壁移一移。')
    }
  }
  return {
    act(k){sort(k==='oil'?1:0)},
    start(q){if(near(q,253,182,168)){drag=q;move(q)}},
    move,
    end(q){
      if(drag&&q&&q.y>330)sort(q.x>=360?1:0)
      drag=null
    },
    paint(){
      for(let i=0;i<2;i++){
        const left=17+i*354
        box(left,353,333,114,9,linear(0,353,0,467,'#654634','#3b281e','#63432e'),drag?.y>330&&(drag.x>=360?1:0)===i?green:'#be965f',3)
        label(i?'油滴':'兔毫',left+56,411,gold,25)
        for(let j=0;j<3;j++){
          const tx=left+133+j*74
          oval(tx,425,28,10,'#2e201c','#ad8247')
          if(j<placed[i]){
            oval(tx,409,30,23,'#0b0d17',gold)
            oval(tx,400,33,12,'#292128','#fdd6a7')
            for(let m=-2;m<=2;m++)if(i)oval(tx+m*8,420-m*m,2.3,2.3,ivory)
            else line(tx+m*8,413,tx+m*6,425-m*m,gold)
          }
        }
      }
      if(n===6){label('釉纹归架',360,165,gold,46);return}
      c.drawImage(zoom,91,20,324,324)
      line(x+21,y+22,x+54,y+55,gold,9)
      oval(x,y,38,38,'#ffffff14',green,5)
      pose(565,171,0,()=>{
        oval(0,0,111,111,'#0d1217',gold,5);c.clip()
        c.drawImage(zoom,-(x-91)*3,-(y-20)*3,972,972)
      })
      label('局部放大',565,319,ivory,24)
      if(drag?.y>317)c.drawImage(zoom,drag.x-48,drag.y-71,96,96)
    }
  }
}
