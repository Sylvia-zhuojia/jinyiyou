import './festival-tiger.css'
import {tigerData} from './festival-tiger-data.js'
import {stuffedTiger} from './folk-models.js'

const tau=Math.PI*2
const ink='#3f2320',red='#b52b26',cream='#fff3c4',gold='#ffc34a',jade='#08625b',blue='#14415e'
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const head='M340 390 C205 390 111 346 117 248 Q118 203 152 166 C78 81 167 -6 237 91 Q339 51 443 91 C513 -6 602 81 528 166 Q562 203 563 248 C569 346 475 390 340 390Z'
const seam=[[340,379],[253,371],[171,337],[130,272],[147,206],[169,167],[138,109],[165,62],[213,88],[244,104],[340,84],[436,104],[467,88],[515,62],[542,109],[511,167],[533,206],[550,272],[509,337],[427,371],[340,379]]
const targets=[[234,224],[446,224],[179,104],[501,104]]
const tray=[[105,614],[262,614],[418,614],[575,614]]
const rings=[[125,202],[555,202]]
const brushColors=[blue,red,jade]
const swatches=[[172,615],[340,615],[508,615]]
const strokes=[
  [[300,113],[340,113],[380,113]],[[340,100],[340,132],[340,165]],
  [[302,137],[340,137],[378,137]],[[292,162],[340,162],[388,162]],
  [[152,269],[180,276],[206,293]],[[528,269],[500,276],[474,293]]
]
const ornaments=[[188,614],[492,614]]

function drawing(c){
  const sample=document.createElement('canvas')
  sample.width=sample.height=72
  const g=sample.getContext('2d')
  for(let i=0;i<18;i++)for(let j=0;j<18;j++){
    const dark=(i+j)%2
    g.fillStyle=dark?'#28150d20':'#fff9c62b'
    g.fillRect(i*4,j*4,dark?3:4,dark?4:3)
    g.fillStyle=dark?'#f9efd52e':'#472b1b18'
    g.fillRect(i*4+1,j*4+1,dark?1:3,dark?3:1)
  }
  const cloth=c.createPattern(sample,'repeat')
  function at(x,y,r,fn,s=1,sy=s){
    c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy);fn();c.restore()
  }
  function grad(x,y,u,v,...colors){
    const z=c.createLinearGradient(x,y,u,v)
    colors.forEach((col,i)=>z.addColorStop(i/(colors.length-1),col))
    return z
  }
  function silk(x,y,r,...colors){
    const z=c.createRadialGradient(x-14,y-19,6,x,y,r)
    colors.forEach((col,i)=>z.addColorStop(i/(colors.length-1),col))
    return z
  }
  function draw(s,color,edge,w=2){
    const p=typeof s==='string'?new Path2D(s):s
    if(color){c.fillStyle=color;c.fill(p)}
    if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke(p)}
    return p
  }
  function fabric(s,color,edge=ink,w=4){
    const p=draw(s,color)
    draw(p,cloth,edge,w)
    return p
  }
  function dash(p,color=cream,w=2,d=[6,6]){
    c.save();c.setLineDash(d);draw(p,null,color,w);c.restore()
  }
  function circle(x,y,r,b=r){
    const p=new Path2D();p.ellipse(x,y,r,b,0,0,tau);return p
  }
  const oval=(x,y,r,b,color,edge,w)=>draw(circle(x,y,r,b),color,edge,w)
  function line(a,b,w,color){
    c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineWidth=w;c.strokeStyle=color;c.stroke()
  }
  function label(text,x,y,color,size=24){
    c.fillStyle=color;c.font='bold '+size+'px "Songti SC",serif';c.textAlign='center';c.fillText(text,x,y)
  }
  function flower(x,y,r,n=6,tone=red){
    at(x,y,.15,()=>{
      for(let i=0;i<n;i++)at(0,0,i*tau/n,()=>{
        oval(0,-.55*r,.29*r,.47*r,tone,cream,1.5)
        line([0,-.23*r],[0,-.67*r],1.6,gold)
      })
      oval(0,0,.26*r,.26*r,gold,ink,2)
    })
  }
  function halo(x,y,r,t){
    const p=circle(x,y,r+Math.sin(5*t)*2)
    draw(p,null,'#633417ba',7)
    c.save();c.lineDashOffset=-t*25;dash(p,'#fff1ad',4,[14,6]);c.restore()
  }
  function arrow([x,y],[u,v],t){
    at(x,y,Math.atan2(v-y,u-x),()=>{
      const len=Math.hypot(x-u,y-v)+Math.sin(4*t)*4
      for(const [width,col] of [[9,ink],[4,cream]]){
        line([0,0],[len,0],width,col);line([len-11,-10],[len,0],width,col);line([len-11,10],[len,0],width,col)
      }
    })
  }
  function body(){
    fabric('M499 464Q606 463 574 331C569 289 649 335 626 435Q605 528 501 526Z',grad(515,326,620,501,'#ed6139','#d44d1e','#932423'))
    for(let j=0;j<3;j++)draw('M'+(576-j*5)+' '+(366+j*42)+'l47 18 -44 -2Z',blue)
    fabric('M218 287Q301 260 422 290Q564 377 506 513Q426 576 210 525Q123 448 218 287Z',silk(337,368,202,'#ffd970','#ea832b','#b73126'))
    fabric('M250 340Q340 306 430 345Q464 481 373 517Q283 538 236 458Z',silk(338,381,146,cream,'#ffdfa1','#e38539'))
    for(const s of [-1,1])at(340,0,0,()=>{
      fabric('M116 358Q180 321 184 413L175 505H92Q96 406 116 358Z',grad(92,0,180,0,'#c03e21','#feaa33','#ae3025'))
      for(let j=0;j<2;j++)draw('M178 '+(394+j*32)+'q-25 -6 -63 9q39 -2 64 11Z',blue)
      fabric(circle(132,509,67,36),silk(121,503,77,'#ffd875','#fc9c30','#a13024'))
      for(let j=-1;j<=1;j++)oval(133+j*29,514+Math.abs(j)*5,12,16,cream,ink,2)
      fabric('M33 370Q41 475 98 465L115 360Z',jade,ink,3)
      flower(77,412,21,5)
    },s,1)
    fabric(circle(340,447,54),jade,gold,6)
    dash(circle(340,447,47))
    flower(340,447,38,8)
  }
  function patch(i,x,y,dry=false){
    const ear=i>=2
    at(x,y,0,()=>{
      const form=ear?'M-24 29Q-63 -29 -10 -42Q13 -44 41 -5Q16 -1 -24 29Z':circle(0,0,48)
      if(dry){
        draw(form,'#fff3c192')
        dash(form,ink,3,[8,6]);return
      }
      if(ear){
        fabric(form,jade,ink,3);flower(-7,-15,17,5,red)
        dash('M-19 17Q-45 -23 -10 -34Q8 -32 27 -10',cream,2)
      }else{
        fabric(form,red,ink,3);dash(circle(0,0,43))
        fabric(circle(0,0,37),cream,ink,2)
        oval(4,0,28,30,blue,ink,2);oval(5,-1,18,19,'#241e1c')
        oval(0,-10,8,8,'#fff8df');oval(12,6,4,4,gold)
        draw('M-43 -31Q-34 -58 5 -58L-19 -53Q8 -50 28 -33Q-21 -45 -43 -31Z',blue)
      }
    },i%2?-1:1,1)
  }
  function face(level,placed){
    const p=fabric(head,silk(307,197,262,'#fee079','#ffba36','#e06a25','#972a21'),ink,6)
    at(340,231,0,()=>at(-340,-231,0,()=>dash(p,'#ffd799',3,[7,6])),.965)
    for(const d of [-1,1])at(340,0,0,()=>{
      draw('M-132 128Q-84 118 -65 134Q-84 156 -129 152Q-101 139 -132 128Z',blue)
      oval(-96,317,73,48,'#ec6029')
      fabric(circle(-49,309,63,50),silk(-61,292,89,cream,'#ffe8b6','#ea944c'),ink,3)
      dash(circle(-49,309,56,43),'#cf8035',2)
      for(let j=0;j<3;j++){
        oval(-65+j*16,297+(j%2)*11,4,4,ink)
        draw('M-59 '+(314+j*7)+'Q-116 '+(302+j*19)+' -146 '+(290+j*26),null,ink,2.7)
      }
      draw('M-21 357L-13 377L-4 354',cream,ink,2)
    },d,1)
    draw('M321 342Q340 354 359 342Q340 387 321 342Z',red,ink,3)
    fabric('M308 273Q339 256 372 273Q368 292 340 304Q312 289 308 273Z',silk(336,268,45,'#f78062','#b82a2b','#65262b'))
    draw('M340 304V324M304 319Q328 347 340 324Q356 347 377 319',null,ink,5)
    if(level>=2)targets.forEach(([x,y],i)=>patch(i,x,y,level===2&&!placed.has(i)))
    if(level>=4)for(const [x,y] of rings)oval(x,y,13,13,null,gold,6)
  }
  function tassel(x,y,len,t,s){
    at(x,y,Math.sin(t*2+s)*.033,()=>{
      line([0,0],[0,len-86],8,ink);line([0,0],[0,len-86],4,gold)
      oval(0,0,10,10,red,gold,4)
      oval(0,len-83,15,18,red,ink,3)
      for(let i=-7;i<=7;i++){
        draw('M'+i+' '+(len-76)+'q'+i+' 41 '+(i*1.6+2*Math.sin(t*3))+' 76',null,i%2?'#dc3823':'#f59043',4)
      }
      for(let i=0;i<4;i++)line([-11,len-72+i*3],[11,len-72+i*3],3,i%2?gold:jade)
    })
  }
  function pendant(x,y,i){
    at(x,y,0,()=>{
      const base='M-58 -26L-40 -42H40L58 -26V26L40 42H-40L-58 26Z'
      fabric(base,i===0?red:jade,ink,3)
      at(0,0,0,()=>draw(base,null,gold,3),.91)
      label(i===0?'如意':'平安',0,10,cream,29)
    })
  }
  function trayFrame(){
    const p=new Path2D();p.roundRect(23,553,634,123,35)
    fabric(p,grad(0,553,0,676,'#125454','#1b7565','#0f4e4c'),ink,5)
    at(340,615,0,()=>at(-340,-615,0,()=>dash(p,'#f0c877',2)),.97,.87)
  }
  return {at,draw,dash,oval,line,circle,label,halo,arrow,body,face,patch,tassel,pendant,flower,trayFrame,fabric}
}

function practice(level,canvas,api,feedback,measured,model){
  let last=null,drag=null,count=0,selected=0,angle=level===5?-.19:0,lower=level===5?45:0
  const total=[0,seam.length,4,strokes.length,4,3][level]
  const placed=new Set(),aligned=new Set(),lengths=[167,255]
  let tail=218
  if(level===5)try{
    const n=Number(localStorage.getItem('jinyou-lihou-tail'))
    if([176,218,277].includes(n))tail=n
  }catch{}
  if(level===4){
    const holder=canvas.closest('.ct-stage').querySelector('footer p')
    holder.innerHTML=[['短穗',176],['中穗',218],['长穗',277]].map(([name,v])=>'<button type="button" class="ct-length" data-tail="'+v+'" aria-pressed="'+(v===tail)+'">'+name+'</button>').join('')
    holder.onclick=e=>{
      const b=e.target.closest('button')
      if(!b||aligned.size||drag)return
      tail=Number(b.dataset.tail)
      for(const el of holder.children)el.setAttribute('aria-pressed',String(el===b))
      feedback('双穗要一样长。调节穗头，让穗尾对齐金线。')
    }
  }
  const saved=(()=>{try{return JSON.parse(localStorage.getItem('jinyou-lihou-palette'))}catch{return null}})()
  const pigments=strokes.map((_,i)=>brushColors.includes(saved?.[i])?saved[i]:brushColors[i>=4?1:0])
  const painted=strokes.map(()=>new Set())
  const point=(x,y)=>[340+(x-340)*Math.cos(angle)-(y-512)*Math.sin(angle),512+(x-340)*Math.sin(angle)+(y-512)*Math.cos(angle)]
  function goal(){
    if(level===3){
      const i=painted.findIndex(parts=>parts.size<3)
      return strokes[i]?.find((_,j)=>!painted[i].has(j))
    }
    if(count===0)return point(340,447)
    return count===1?[340,280+lower]:[340,447]
  }
  function measure(){
    canvas.dataset.count=count;canvas.dataset.total=total
    measured(count,total)
  }
  const ping=(index)=>api.tone([392,494,587,659,784][index%5],.15,.048)
  function getSet(){
    const defaults=['','从下巴的金圈开始，一路缝过耳尖。','把下方的彩布片拖到相同轮廓里。','选一碟颜料，在浅色虎纹上来回涂抹。','把穗绳顶端拖到两只耳边的金环。','把胸前团花往右推，扶正虎身。']
    feedback(defaults[level]);measure()
  }
  getSet()
  function add(msg){
    count++;ping(count);feedback(msg);measure()
  }
  function stitch(p){
    if(count<total&&dist(p,seam[count])<=38)add(count<9?'针脚要沿着布边，慢慢绕过耳尖。':'两边缝齐，沿脸颊回到下巴。')
  }
  function brush(p){
    if(count===total)return
    let nearest=null
    strokes.forEach((line,i)=>line.forEach((pt,j)=>{
      if(painted[i].has(j))return
      const d=dist(p,pt)
      if(d<=26&&(!nearest||nearest.d>d))nearest={i,j,d}
    }))
    if(!nearest)return
    const {i,j}=nearest
    if(!painted[i].size)pigments[i]=brushColors[selected]
    painted[i].add(j)
    if(painted[i].size===3){
      if(count===total-1)try{localStorage.setItem('jinyou-lihou-palette',JSON.stringify(pigments))}catch{}
      add('补上浅色的部分，虎纹就齐了。')
    }
  }
  function down(p){
    last=p
    if(level===1){stitch(p);return}
    if(level===2){
      const i=tray.findIndex((v,j)=>dist(v,p)<69&&!placed.has(j))
      if(i>=0)drag={i,p}
      else feedback('从针线盒里拿一块彩布。',true)
    }
    if(level===3){
      const i=swatches.findIndex(v=>dist(v,p)<63)
      if(i>=0){selected=i;ping(i);feedback('选好'+['靛蓝','朱红','松绿'][selected]+'，给下一笔上色。');return}
      drag={paint:true,p};brush(p)
    }
    if(level===4){
      const i=rings.findIndex(([x,y],j)=>!placed.has(j)?dist(p,[j?532:148,569])<59:
        Math.abs(p[0]-x)<55&&p[1]>y-22&&p[1]<y+lengths[j]+32)
      if(i<0){feedback('捏住穗子顶端或穗头，再试一次。',true);return}
      if(placed.has(i)&&placed.size<2){feedback('先把另一条也挂上。');return}
      if(aligned.has(i)){feedback('这一侧已经对准，调另一侧。');return}
      drag={i,p,adjust:placed.has(i),offset:lengths[i]-p[1]}
    }
    if(level===5){
      if(count<2&&dist(p,goal())<96){
        drag={p,base:p,angle,lower,step:count}
      }else if(count===2){
        const i=ornaments.findIndex(v=>dist(p,v)<72)
        if(i>=0)drag={i,p,step:2}
        else feedback('选“平安”或“如意”，拖到胸前团花。')
      }else feedback(count===0?'从团花往右推。':'从虎鼻往上托。',true)
    }
  }
  function move(p){
    if(last&&(level===1||drag?.paint)){
      const n=Math.ceil(dist(p,last)/9)
      for(let i=1;i<=n;i++){
        const at=[last[0]+(p[0]-last[0])*i/n,last[1]+(p[1]-last[1])*i/n]
        if(level===1)stitch(at);else brush(at)
      }
    }
    last=p
    if(!drag)return
    drag.p=p
    if(level===4&&drag.adjust)lengths[drag.i]=clamp(p[1]+drag.offset,143,299)
    if(level===5){
      if(drag.step===0)angle=clamp(drag.angle+(p[0]-drag.base[0])*.003,-.23,.2)
      if(drag.step===1)lower=clamp(drag.lower+(p[1]-drag.base[1])*.6,0,63)
    }
  }
  function up(p){
    move(p)
    if(drag){
      const {i}=drag
      if(level===2){
        if(dist(p,targets[i])<66){placed.add(i);add('圆眼要朝向虎鼻，耳花沿着耳尖贴。')}
        else feedback('对一下方向，左右两片互为镜像。',true)
      }
      if(level===4){
        if(drag.adjust){
          if(Math.abs(lengths[i]-tail)<=28){
            aligned.add(i);lengths[i]=tail
            canvas.closest('.ct-stage').querySelectorAll('.ct-length').forEach(b=>b.disabled=true)
            if(aligned.size===2)try{localStorage.setItem('jinyou-lihou-tail',String(tail))}catch{}
            add('两边穗尾都要落在金线上。')
          }else feedback(lengths[i]>tail?'穗子太长，往上拉一点。':'穗子太短，向下拉一点。',true)
        }else if(dist(p,rings[i])<68){
          placed.add(i)
          add(placed.size===2?'上下拉动两边的穗头，让穗尾与金线齐平。':'挂上另一侧的穗绳。')
        }else feedback('穗绳贴近同侧金环时再松手。',true)
      }
      if(level===5){
        if(drag.step===0){
          if(Math.abs(angle)<.072){angle=0;add('扶正了！托住虎鼻，向上抬头。')}
          else feedback(angle<0?'往右再推一点。':'向左回一点。',true)
        }else if(drag.step===1){
          if(lower<14){lower=0;add('挑一块心愿牌，拖到虎胸前。')}
          else feedback('还差一点，继续把头托高。',true)
        }else if(dist(p,[340,447])<76){
          selected=i;add('愿你'+(i?'平安':'如意')+'！')
        }else feedback('心愿牌落在团花上才挂得稳。',true)
      }
    }
    last=drag=null
  }
  function draw(pen,t){
    const {at,oval,line,draw,dash,halo,flower,body,face,patch,pendant,arrow,tassel,trayFrame}=pen
    oval(340,524,247,31,'#6c341121')
    at(340,512,angle,()=>at(-340,-512,0,()=>{
      if(model)model.draw(canvas.getContext('2d'),placed,angle,lower,count)
      else body()
      at(0,lower,0,()=>{
        if(!model)face(level,placed)
        if(level===1){
          for(let j=1;j<seam.length;j++){
            const a=seam[j-1],b=seam[j]
            if(j<count){
              line(a,b,5,red)
              dash('M'+a.join(' ')+'L'+b.join(' '),cream,2,[7,5])
            }else dash('M'+a.join(' ')+'L'+b.join(' '),'#6a4029',2,[4,6])
            oval(...b,5,5,j<count?red:cream,ink,2)
          }
          if(count<total){
            halo(...seam[count],18,t)
            if(count>0&&last)line(seam[count-1],last,3,red)
          }
        }
        if(level>=3)strokes.forEach((pts,i)=>{
          const [a,m,b]=pts
          const complete=level>3||painted[i].size===3
          if(!complete){
            draw('M'+a.join(' ')+'L'+m.join(' ')+'L'+b.join(' '),null,'#fff2bd',15)
            for(const j of painted[i])oval(...pts[j],10,10,pigments[i])
          }else{
            draw('M'+a.join(' ')+'Q'+m.join(' ')+' '+b.join(' '),null,pigments[i],i<4?12:10)
          }
        })
        if(level>=4)rings.forEach(([x,y],i)=>{
          if(level===5||placed.has(i))tassel(x,y,level===5?tail:lengths[i],t,i)
          else halo(x,y,22,t)
        })
      })
    }))
    if(level===1){
      at(347,605,-.17,()=>{
        oval(-88,2,40,38,red,ink,4)
        for(let i=-3;i<=3;i++)draw('M-123 '+(i*7)+'q27 8 66 0',null,'#f67d58',2)
        draw('M-53 4Q-13 42 12 1Q18 -10 55 -3',null,red,3)
        draw('M53 -4L149 -4L62 5Z',cream,ink,2)
      })
    }
    if(level===2){
      trayFrame()
      tray.forEach(([x,y],i)=>{if(!placed.has(i)&&drag?.i!==i)patch(i,x,y)})
      if(drag){halo(...targets[drag.i],51,t);patch(drag.i,...drag.p)}
    }
    if(level===3){
      trayFrame()
      swatches.forEach(([x,y],i)=>{
        oval(x,y,54,45,cream,ink,3)
        oval(x,y,43,35,brushColors[i],gold,2)
        if(i===selected)halo(x,y,52,t)
      })
      if(count<total&&!drag)halo(...goal(),14,t)
    }
    if(level===4){
      if(placed.size===2){
        for(const [x,y] of rings)dash('M'+(x-62)+' '+(y+tail)+'H'+(x+62),gold,6,[8,5])
        for(const [i,[x]] of rings.entries())if(!aligned.has(i))halo(x,202+lengths[i]-83,24,t)
      }else{
        trayFrame()
        for(const i of [0,1])if(!placed.has(i)){
          if(drag?.i===i)tassel(...drag.p,134,t,i)
          else at(i?532:148,569,i?.77:-.77,()=>tassel(0,0,125,t,i))
        }
      }
    }
    if(level===5){
      if(count<2){
        const [x,y]=goal()
        halo(x,y,count===0?49:32,t)
        if(count===0)arrow([x,y],[x+(angle<0?78:-78),y],t)
        else arrow([x,y],[x,y-72],t)
      }else if(count===2){
        trayFrame();halo(340,447,58,t)
        ornaments.forEach(([x,y],i)=>{if(drag?.i!==i)pendant(x,y,i)})
        if(drag)pendant(...drag.p,drag.i)
      }else{
        pendant(340,447,selected)
        for(const [x,y] of [[88,111],[581,81],[63,308],[605,279]])flower(x,y,16+3*Math.sin(t*4),5)
      }
    }
  }
  return {draw,down,move,up,cancel(){drag=last=null}}
}

export function clothTiger(root,game,api){
  const level=Number(api.level),data=tigerData.levels[level-1]
  root.innerHTML='<section class="ct-stage"><header><div class="ct-name"><b>黎城</b><h2>'+data.title+'</h2></div><div><output></output><progress></progress></div></header><canvas width="1360" height="1360" aria-label="'+data.goal+'"></canvas><footer><p>'+data.goal+'</p><div role="status"></div></footer></section>'
  const canvas=root.querySelector('canvas'),meter=root.querySelector('progress'),status=root.querySelector('[role=status]')
  const output=root.querySelector('output'),c=canvas.getContext('2d'),ctrl=new AbortController()
  c.scale(2,2);c.lineJoin=c.lineCap='round'
  const pen=drawing(c)
  let pointer=null,frame=0,finished=0
  function feedback(s,warn=false){status.classList.toggle('ct-warn',warn);status.textContent=s}
  function measured(n,total){
    output.textContent=n+' / '+total;meter.max=total;meter.value=n
    if(n===total&&!finished){
      finished=performance.now()+870
      feedback(level===5?'昂首直立，祝你万事如意。':'完成了！')
    }
  }
  const model=stuffedTiger(level,drawing)
  if(model)canvas.dataset.model='stuffed'
  const play=practice(level,canvas,api,feedback,measured,model)
  function process(e,type){
    if(finished)return
    if(type==='down'&&pointer===null){pointer=e.pointerId;canvas.setPointerCapture(pointer)}
    if(e.pointerId!==pointer)return
    const r=canvas.getBoundingClientRect()
    if(type==='up'||type==='cancel')pointer=null
    play[type]([(e.clientX-r.x)*680/r.width,(e.clientY-r.y)*680/r.height])
  }
  for(const [event,key] of [['pointerdown','down'],['pointermove','move'],['pointerup','up'],['pointercancel','cancel'],['lostpointercapture','cancel']]){
    canvas.addEventListener(event,e=>process(e,key),{signal:ctrl.signal})
  }
  let previous=0
  function draw(t){
    if(ctrl.signal.aborted)return
    if(t-previous>30||!previous){
      previous=t;c.clearRect(0,0,680,680)
      play.draw(pen,t*.001)
    }
    if(finished&&t>finished){api.win(data.quiz[3],canvas);return}
    frame=requestAnimationFrame(draw)
  }
  function dispose(){if(!ctrl.signal.aborted){ctrl.abort();cancelAnimationFrame(frame);model?.dispose()}}
  api.signal.addEventListener('abort',dispose,{once:true})
  frame=requestAnimationFrame(draw)
  return dispose
}
