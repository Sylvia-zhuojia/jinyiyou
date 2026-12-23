import { puppetPainter, scenery, lantern } from './games/shadow-art.js'
import { workshopData } from './workshop-data.js'
import { timberStudio, cartFrame } from './timber-models.js'
import './workshop.css'

const red='#b33926',wood='#994225',ink='#44251f',cream='#fff1ba',gold='#ffc963',jade='#13574d'
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i))
function tools(c){
  function fill(color,edge,w=2){
    if(color){c.fillStyle=color;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
  }
  function oval([x,y],r,b,color,edge,w){
    c.beginPath();c.ellipse(x,y,r,b,0,0,Math.PI*2);fill(color,edge,w)
  }
  function path(pts,color,edge,w){
    c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(color)c.closePath();fill(color,edge,w)
  }
  function line(a,b,w,color){path([a,b],null,color,w)}
  function timber(a,b,w=20){
    const d=dist(a,b)||1,u=(a[1]-b[1])*w*.21/d,v=(b[0]-a[0])*w*.21/d
    line(a,b,w+4,ink);line(a,b,w,wood);line([a[0]+u,a[1]+v],[b[0]+u,b[1]+v],w*.32,'#f0a853')
  }
  function rope(a,b){
    line(a,b,11,ink);line(a,b,8,'#cc812e')
    c.setLineDash([4,5]);line(a,b,7,cream);c.setLineDash([])
  }
  function halo(p,t){
    const r=22+2*Math.sin(t*5)
    oval(p,r,r,'#ffcc473b',ink,6);oval(p,r,r,null,gold,4)
  }
  function sky(){
    const g=c.createLinearGradient(0,0,0,500)
    g.addColorStop(0,'#bbdfdb');g.addColorStop(.55,'#fff1c9');g.addColorStop(1,'#be8845')
    c.fillStyle=g;c.fillRect(0,0,700,500)
    oval([574,88],42,42,'#fff6d1')
    for(let j=0;j<3;j++){
      path([[0,510],...range(71,i=>[i*10,168+88*j+41*Math.sin(i*.21+2*j)+20*Math.cos(i*.42+j)]),[700,510]],['#98b9a4','#659987','#46685c'][j])
    }
    path([[0,430],[700,430],[700,500],[0,500]],'#a66d42')
    for(let i=0;i<5;i++)line([0,431+i*17],[700,431+i*17],1,'#f2cb8388')
  }
  return {c,oval,path,line,timber,rope,halo,sky}
}

export function workshop(root,game,api){
  const hard=api.level===5,data=workshopData[game.id][hard?1:0]
  root.innerHTML='<section class="ws-stage"><header><h2>'+data.title+'</h2><output></output></header>'+
    '<canvas width="1400" height="1000" aria-label="'+data.goal+'"></canvas>'+
    '<div class="ws-footer"><strong>'+data.goal+'</strong><div class="ws-tools"></div><p role="status"></p><small>互动模拟 · '+(game.id==='shadow'?'本场为原创动作练习':'尺寸和受力仅作游戏示意')+'</small></div></section>'
  const find=s=>root.querySelector(s),canvas=find('canvas'),c=canvas.getContext('2d')
  c.scale(2,2);c.lineCap=c.lineJoin='round'
  const ctrl=new AbortController()
  let frame,finish=0,active=null
  const note=msg=>{find('p').textContent=msg}
  const on=(el,ev,fn)=>el.addEventListener(ev,e=>{if(!finish)fn(e)},{signal:ctrl.signal})
  const controls=(labels,fn)=>{
    const panel=find('.ws-tools')
    panel.innerHTML=labels.map((s,i)=>'<button data-tool="'+i+'">'+s+'</button>').join('')
    for(const b of panel.children)on(b,'click',()=>fn(+b.dataset.tool))
    return i=>[...panel.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
  }
  function progress(n,total){
    find('output').textContent=n+' / '+total
    canvas.dataset.count=n
    if(n)api.tone(340+n*37,.16)
    if(n===total){finish=performance.now()+700;note('完成了！')}
  }
  const run=({cart:cart,shadow:shadow})[game.id]({...tools(c),canvas,hard,controls,progress,note})
  const pt=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.x)/r.width*700,(e.clientY-r.y)/r.height*500]}
  on(canvas,'pointerdown',e=>{
    if(active!==null)return
    canvas.setPointerCapture(e.pointerId);active=e.pointerId;run.down?.(pt(e))
  })
  on(canvas,'pointermove',e=>{if(active===e.pointerId)run.move?.(pt(e))})
  on(canvas,'pointerup',e=>{if(active===e.pointerId){active=null;run.up?.(pt(e))}})
  on(canvas,'lostpointercapture',()=>{active=null;run.cancel?.()})
  function draw(t){
    c.save();run.draw(t/1000);c.restore()
    if(finish&&t>=finish){api.win(data.quiz[3],canvas);return}
    frame=requestAnimationFrame(draw)
  }
  const dispose=()=>{cancelAnimationFrame(frame);ctrl.abort()}
  api.signal.addEventListener('abort',dispose,{once:true})
  frame=requestAnimationFrame(draw)
  return dispose
}

function cart({c,canvas,oval,path,line,timber,rope,halo,sky,hard,controls,progress,note}){
  const feet=[[226,262],[474,262],[187,379],[513,379]]
  const anchors=[[112,250],[274,216],[426,216],[588,250],[70,365],[223,435],[630,365],[477,435]]
  const fixed=new Set(),tension=[-2,2,1,-1]
  const model=timberStudio(c,parts=>cartFrame(parts,feet,anchors,fixed,tension,hard))
  let held=null,point=null,side=0,drag=null
  let linked=false,steps=0,plan=[]
  const limit=x=>Math.min(3,Math.max(-3,x))
  function moveRope(values,i,delta){
    const next=values.slice()
    next[i]=limit(values[i]+delta)
    if(linked)next[i^1]=limit(values[i^1]-(next[i]-values[i]))
    return next
  }
  function setRopes(values){
    tension.splice(0,4,...values)
    canvas.dataset.tension=tension.join(',')
  }
  // Plan a reversible pair of opposing tensions. Match each pair in a single drag.
  const gauge=i=>[167+i*122,324-tension[i]*13]
  function pull([,y]){
    if(!drag)return
    const next=Math.min(3,Math.max(-3,drag.value+Math.round((drag.y-y)/13)))
    if(tension[side]===next)return
    setRopes(moveRope(drag.start,side,next-drag.value))
    note(next===0?'对上横线了，松手固定。':next>0?'继续向下放松。':'继续向上收紧。')
  }
  function check(){
    canvas.dataset.tension=tension.join(',')
    if(linked){
      const n=tension.filter(v=>!v).length
      note('对绳反向动 · '+steps+' 手 · '+(n===0?'试试两手调平四绳':n===2?'调另一对绳':'联动调平'))
      progress(n,4)
      return
    }
    note(['左','右','前','后'][side]+'绳'+(tension[side]===0?'合适了，换一面。':tension[side]>0?'太紧，下拖放松至横线。':'松了，上拖收紧至横线。'))
    progress(tension.filter(v=>!v).length,4)
  }
  if(hard){
    const selected=controls(['换面','放松','收紧','联动'],i=>{
      if(drag)return
      if(!i)side=(side+1)%4
      else if(i===3){
        if(linked){
          setRopes(plan);linked=false;selected(-1)
        }else{
          const random=()=>Math.ceil(1+Math.random()*2)*(Math.random()<.5?1:-1)
          const a=random(),b=random()
          plan=tension.slice()
          setRopes([a,-a,b,-b]);linked=true;selected(i)
        }
        canvas.dataset.linked=linked
        steps=side=0
      }else{
        const after=moveRope(tension,side,i===1?-1:1)
        if(after[side]!==tension[side])steps++
        setRopes(after)
      }
      check()
    })
    check()
  }else{
    note('从柱脚金圈拖向小环，每脚系两根绳。');progress(0,8)
  }
  function flat(shift,tilt){
    for(const x of [153,547]){
      oval([x,408],58,72,wood,ink,7)
      for(let i=0;i<12;i++)line([x,408],[x+50*Math.sin(i*Math.PI/6),408+62*Math.cos(i*Math.PI/6)],6,gold)
      oval([x,408],14,17,jade,ink,4)
    }
    path([[38,406],[662,406],[659,433],[42,433]],wood,ink,4)
    path([[28,410],[85,205],[615,205],[672,410],[528,456],[172,456]],'#db9855',ink,5)
    for(let j=0;j<4;j++)line([80,250+j*47],[615,250+j*47],3,'#79452080')
    for(const [x,y] of feet)timber([x,y],[350+(x-350)*.64,177],23)
    timber([236,183],[463,183],26)
    c.save();c.translate(shift,0);c.translate(350,164);c.rotate(tilt/210);c.translate(-350,-164)
    for(const x of [252,449])timber([x,166],[x,69],23)
    timber([240,167],[460,167],23)
    path([[169,69],[236,57],[350,9],[461,57],[531,69],[456,89],[232,89]],jade,ink,4)
    for(let j=0;j<9;j++)line([350,19],[217+j*33,76],3,'#a8bea0')
    line([177,70],[516,70],6,gold)
    for(const x of [214,483]){
      oval([x,105],17,24,red,gold,3);line([x,128],[x,150],4,gold)
    }
    c.restore()
  }
  return {down(p){
    if(hard){
      const i=tension.findIndex((_,i)=>dist(p,gauge(i))<51)
      if(i<0)return note('拖动绳上的圆点，对齐浅色横线。')
      side=i
      drag={value:tension[i],y:p[1],start:tension.slice()}
      check()
      return
    }
    held=feet.find(v=>dist(v,p)<44)
    point=p
  },move(p){if(hard)pull(p);else point=p},cancel(){
    if(drag){setRopes(drag.start);drag=null;check()}
    held=null
  },up(p){
    if(hard){
      if(drag){pull(p);if(tension[side]!==drag.value)steps++;drag=null;check()}
      return
    }
    if(!held)return note('先碰柱脚的金圈，再拖向旁边的小环。')
    const i=anchors.findIndex(v=>dist(p,v)<41)
    if(i>=0&&feet[Math.floor(i/2)]===held&&!fixed.has(i)){
      fixed.add(i);canvas.dataset.next=''
      note(fixed.has(i^1)?'这只脚的两根绳都齐了，换下一脚。':'还差一根，再从这只脚牵出。')
      progress(fixed.size,8)
    }else note('从木脚牵向同侧金环。')
    held=null
  },draw(t){
    sky()
    const shift=hard?(tension[1]-tension[0])*9:0,tilt=hard?(tension[2]-tension[3])*6:0
    const built=model(hard?tension.join(','):fixed.size)
    if(!built)flat(shift,tilt)
    if(hard){
      if(linked){
        for(const x of [167,411]){
          line([x,277],[x+122,277],7,'#fff0c3')
          line([x,277],[x+122,277],3,jade)
        }
      }
      tension.forEach((v,i)=>{
        const x=266+i*56
        if(!built)rope([x,217],[x+shift,122+tilt*(x-350)/100])
        const x2=167+i*122
        line([x2,282],[x2,366],12,ink);line([x2-21,324],[x2+21,324],6,cream)
        oval(gauge(i),13,13,v?red:jade,gold,3)
        if(side===i)halo(gauge(i),t)
        c.textAlign='center';c.font='bold 24px serif';c.fillStyle=ink;c.fillText('左右前后'[i]+'绳',x2,399)
        if(linked)c.fillText(v>0?'+'+v:String(v),x2,428)
      })
    }else{
      const want=anchors.findIndex((v,i)=>!fixed.has(i))
      if(!built)anchors.forEach((p,i)=>{
        oval(p,15,11,ink,gold,4)
        if(fixed.has(i))rope(feet[Math.floor(i/2)],p)
      })
      if(want>=0){
        const from=feet[Math.floor(want/2)]
        halo(from,t);halo(anchors[want],t)
        canvas.dataset.next=[...from,...anchors[want]].join(',')
      }
      if(held)rope(held,point)
    }
  }}
}

function shadow({c,canvas,hard,progress,note,halo,line,oval}){
  const paint=puppetPainter(),paper=document.createElement('canvas')
  paper.width=1400;paper.height=1000
  const bg=paper.getContext('2d')
  bg.scale(2,2);bg.translate(350,405);scenery(bg,350,-405,95)
  const bodies=hard?[226,474]:[350]
  const hands=bodies.flatMap((x,i)=>[[x+(i?-75:75),287],[x+(i?82:-82),302]])
  const poses=hard?[[0,322,170],[0,349,242],[2,349,242],[2,412,157],[3,553,178],[3,593,247]]:
    [[1,250,188],[0,456,183],[1,268,274]]
  let step=0,picked=false,origin,obstacle,waypoint,missed=0
  const shoulder=i=>[bodies[Math.floor(i/2)]+[17,-17,-17,17][i],241]
  function crossing(a,b){
    const dx=b[0]-a[0],dy=b[1]-a[1],r=dx*dx+dy*dy
    const k=Math.max(0,Math.min(1,((obstacle[0]-a[0])*dx+(obstacle[1]-a[1])*dy)/(r||1)))
    return dist(obstacle,[a[0]+k*dx,a[1]+k*dy])<15
  }
  const prompt=()=>{
    const [i,x,y]=poses[step]
    origin=hands[i]
    const d=dist(origin,[x,y])
    obstacle=[(origin[0]+x)/2,(origin[1]+y)/2]
    const signs=Math.random()<.5?[-1,1]:[1,-1]
    const options=signs.map(s=>[obstacle[0]+s*57*(y-origin[1])/d,obstacle[1]-s*57*(x-origin[0])/d])
    waypoint=options.find(p=>dist(p,shoulder(i))<134)||options[0]
    canvas.dataset.next=[...hands[i],x,y].join(',')
    canvas.dataset.via=waypoint.join(',')
    note((hard?(i<2?'左影人':'右影人'):'')+'沿金点绕开黑结，'+(hard&&step===2?'接过左边的灯。':'拖到红灯。'))
  }
  prompt();progress(0,poses.length)
  return {down(p){
    picked=dist(p,hands[poses[step][0]])<48
    if(!picked)note('从金圈里的手签起手。')
  },move(p){
    if(!picked)return
    const i=poses[step][0],[x,y]=shoulder(i)
    const k=Math.min(1,135/(dist(p,[x,y])||1))
    const to=[x+(p[0]-x)*k,y+(p[1]-y)*k]
    if(crossing(hands[i],to)){
      picked=false;hands[i]=origin;missed++
      note('碰到黑结了，绕开一点再挑灯。')
    }else hands[i]=to
  },up(p){
    const [i,x,y]=poses[step]
    if(picked&&dist(p,[x,y])<34&&!crossing(hands[i],[x,y])){
      hands[i]=[x,y]
      if(hard&&step===2)hands[0]=[282,298]
      step++;if(step<poses.length)prompt()
      progress(step,poses.length)
      if(step===poses.length)note(missed?'灯已挂好，避开黑结再试能更稳。':'一气呵成，灯已挂好！')
    }else if(picked){hands[i]=origin;note('还没够到灯，再拉近一点。')}
    picked=false
  },cancel(){if(picked&&step<poses.length){hands[poses[step][0]]=origin;picked=false;prompt()}},draw(t){
    c.drawImage(paper,0,0,700,500)
    for(const [x,y] of hands)line([x,y],[x-21,500],3,'#683a24bb')
    bodies.forEach((x,i)=>{
      const arm=([u,v])=>({x:(u-x)*(i?-1:1),y:v-405})
      paint(c,x,405,arm(hands[i*2]),arm(hands[i*2+1]),0,Math.sin(t*2)*.035,!!i)
    })
    if(step<poses.length){
      const [i,x,y]=poses[step]
      line([x,0],[x,y-22],2,'#80361c')
      if(hard&&[1,3,5].includes(step)){
        lantern(c,hands[i][0],hands[i][1]-54,.05*Math.sin(t*3))
        oval([x,y],25,27,'#ac251767',red,3)
      }else lantern(c,x,y-54,.04*Math.sin(t*2))
      for(const [a,b] of [[origin,waypoint],[waypoint,[x,y]]]){
        for(let k=1;k<5;k++){
          const f=k/5
          oval([a[0]*(1-f)+b[0]*f,a[1]*(1-f)+b[1]*f],3.8,3.8,gold,wood,1.2)
        }
      }
      oval(waypoint,8,8,gold,ink,2)
      oval(obstacle,14,14,'#26161b',cream,2)
      for(const d of [-1,1])line([obstacle[0]-6,obstacle[1]-d*6],[obstacle[0]+6,obstacle[1]+d*6],2.8,cream)
      halo(hands[i],t)
    }else{
      for(const [,x,y] of poses.slice(-2))lantern(c,x,y-54,.02*Math.sin(t*2))
    }
  }}
}
