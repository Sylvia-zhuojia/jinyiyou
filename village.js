// Original teaching puzzles. The layouts, weather rounds and bag counts are game rules.
export const villageLessons={
 vinegar:{
  4:{title:'冰开见醋',goal:'沿冰纹敲开，再将碎冰拖进竹篓',help:'沿白色裂纹依次划过三个冰点，也能逐点轻触。两道裂纹都打开后，把碎冰拖到右边竹篓。只捞冰，留下醋液。'},
  5:{title:'守缸看天',goal:'三缸看天，试试用最少的动作交班',help:'夏晒揭盖，阵雨合盖，结冰捞冰。单缸只改一口，联动会连同右边一口一起切换，最右连最左。每轮有步数目标，可回退。联动和天气组合为谜题规则。'}
 },
 fenjiu:{
  4:{title:'筛上辨粮',goal:'从混在一起的粮样里分出三种粮食',help:'看颗粒的颜色、轮廓和中间的沟。将粮样拖进下方对应的小筛，也可以先选颗粒再点筛子。第二盘的粒色更接近。'},
  5:{title:'三仓移粮',goal:'借用空台，分开主粮与两种制曲用粮',help:'先选仓顶的粮袋，再选放入的位置。每仓最多三袋，右边的周转台也能临时放粮。调到仓牌对应的位置，卡住时可以撤回。'}
 }
}
const ink='#353c34'
const list=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const group=(x,y,s,body,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${body}</g>`
const el=(x,y,rx,ry,c,stroke='none',w=2)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`
const path=(d,c='none',s='none',w=2)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const label=(x,y,text,size=20,c=ink)=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="bold" text-anchor="middle" fill="${c}">${text}</text>`
const url=s=>'url(#vi-'+s+')'
const wash=(name,colors,radial=false)=>{
 const tag=radial?'radialGradient':'linearGradient'
 return '<'+tag+' id="vi-'+name+'">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</'+tag+'>'
}
const defs='<defs>'+wash('clay',['#382e29','#875139','#b0754f','#70402e','#352728'])+wash('rim',['#dcb381','#9c5c3d','#633a26','#f5c989'])+wash('ice',['#d7fafa','#8ec9d6','#effffe'])+wash('liq',['#b74723','#91311c','#371b13'],true)+wash('reed',['#e5af5d','#fde1a3','#b47531'])+wash('bag',['#b07d53','#ffe9b3','#e0be7d','#8a572f'])+'<pattern id="vi-mat" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="16" height="16" fill="#eac98c"/>'+path('M0 3H16M3 0V16','#f6d99f','#c3975f',2)+path('M9 0V16M0 10H16','none','#fff0b2',2)+'</pattern></defs>'
import {kitchenImage} from './kitchen.js'
const names=['高粱','大麦','豌豆']
const grain=(i,x,y,s=1,r=0,pale=false)=>group(x,y,s,kitchenImage(['grain','barley','pea'][i]+(pale?'-pale':''),0,0,i===1?50:36)||[
 el(0,0,14,15,pale?'#c47149':'#a73d27','#722718')+path('M-9 -6Q-4 -12 3 -10M-2 10L6 7','none','#efac77',3),
 path('M0 -24Q23 -1 0 24Q-23 2 0 -24','#e3ac52','#905525')+path('M0 -15Q-4 1 0 16','none','#8c5123',3),
 el(0,0,17,17,pale?'#a8a059':'#819344','#415637')+path('M-10 -6Q-7 -13 2 -11','none','#e9ea92',3)+el(7,4,4,6,'#e2cf84')
][i],r)
function sieve(x,y,s=1){
 const m=kitchenImage('sieve',x,y,150*s,140*s)
 if(m)return el(x,y+14,75*s,39*s,'#4b2d2044')+m
 return group(x,y,s,el(1,7,80,44,'#4b2d2059')+el(0,0,77,44,url('reed'),'#7d5027',3)+el(0,-3,68,36,url('mat'),'#a26c37',4)+path('M-67 -20Q-7 -65 62 -24','none','#fff1ae',3))
}
function vat(x,y,s){
 const m=kitchenImage('summer',x,y,148*s,181*s)
 if(m)return el(x,y+49*s,55*s,14*s,'#4b2d2033')+m
 return group(x,y,s,el(2,68,69,17,'#31241939')+path('M-66 -22Q-77 10 -48 64Q0 94 48 64Q77 10 66 -22Z',url('clay'),'#4c3025',3)+path('M-64 5Q0 40 64 5M-58 42Q0 76 58 42','none','#e1a16c',3)+el(0,-20,73,29,url('rim'),'#533228',3)+el(0,-20,62,21,url('liq'),'#391c13',3)+path('M-46 -21Q-43 -30 -15 -32','none','#ffbe70',3))
}
export function village(root,game,api){
 const {id}=game,n=api.level,lesson=villageLessons[id][n]
 const winter=id==='vinegar'
 root.innerHTML=`<section class="village ${winter?'vi-winter':'vi-field'}"><div class="vi-board"><svg viewBox="0 0 540 370" aria-label="${lesson.title}"></svg></div><article><small>${game.city} · ${game.label}</small><h2>${lesson.title}</h2><div class="vi-meter"></div><b>${lesson.goal}</b><p role="status"></p><div class="vi-acts"></div><aside>${winter?'清徐老陈醋在陈酿时夏天伏晒、冬天捞冰，都能减少水分。':'杏花村汾酒用高粱作主粮，大麦和豌豆可用于制曲。'}<br>本关的${winter?'冰纹与天气':'粒形与仓位'}为练习示意。</aside></article></section>`
 const $=s=>root.querySelector(s),svg=$('svg'),msg=$('p')
 let done=false,timer=0,at=null,down,move,up,cancel
 const draw=body=>svg.innerHTML=defs+body
 const say=(text,bad=false)=>{msg.textContent=text;msg.classList.toggle('bad',bad)}
 const meter=(i,n)=>{$('.vi-meter').innerHTML=list(n,j=>'<i class="'+(j<i?'filled':'')+'"></i>')+'<span>'+i+' / '+n+'</span>'}
 const tone=(f=526)=>api.tone(f,.15,.057)
 const finish=message=>{
   if(done)return
   done=true;say(message);tone(760)
   timer=setTimeout(()=>{if(!api.signal.aborted)api.win(message)},800)
 }
 const action=(name,ico,text,fn)=>{
  const b=document.createElement('button')
  b.dataset.vi=name;b.innerHTML=api.icon(ico,19)+text;b.onclick=()=>{if(!done)fn()};$('.vi-acts').append(b)
  return b
 }
 const point=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
 const near=(p,x,y,r)=>Math.hypot(p.x-x,p.y-y)<r
 svg.onpointerdown=e=>{
  if(done||at||!e.isPrimary||e.button!==0)return
  svg.setPointerCapture(e.pointerId);at=e.pointerId;down?.(point(e))
 }
 svg.onpointermove=e=>{if(!done&&at===e.pointerId)move?.(point(e))}
 svg.onpointerup=e=>{if(at===e.pointerId){at=null;if(!done)up?.(point(e))}}
 svg.onlostpointercapture=e=>{if(at===e.pointerId){at=null;if(!done)cancel?.()}}
 if(winter&&n===4){
   const cracks=[[79,95],[186,176],[300,264],[99,278],[186,176],[292,84]]
   const chunks=[[95,124,-12],[186,88,25],[281,133,-15],[97,229,30],[194,270,-13],[280,224,26]]
   const base=el(189,192,174,170,'#402f2159')+(kitchenImage('overhead',187,177,342)||el(187,181,173,169,url('clay'),'#382720',4)+el(187,177,160,157,url('rim'),'#e2bb7e',4)+el(187,177,149,146,url('liq'),'#3a2115',4))+sieve(452,228,1)+label(452,306,'捞冰篓',22)
   const piece=path('M-35 -24L0 -37L36 -16L42 11L14 33L-24 26L-43 0Z','#8ecad8','#407582',2)+path('M-35 -24L0 -37L36 -16L42 5L14 24L-24 18L-43 0Z',url('ice'),'#f8ffff',3)+path('M-25 -13L-2 -22M13 1L27 -6','none','#fff',4)
   let ticks=0,count=0,chosen=-1,dragged=false
   function render(p){
    let body=base
    if(ticks<6){
      body+=el(187,177,146,143,url('ice'))
      for(let i=0;i<2;i++){
        const pts=cracks.slice(i*3,i*3+3)
        body+=path('M'+pts.join('L'),'none','#faffff',8)
        for(let j=1;j<3;j++)if(ticks>i*3+j)body+=path('M'+pts[j-1]+'L'+pts[j],'none','#27505d',5)
      }
      const [x,y]=cracks[ticks]
      body+=el(x,y,23,23,'#edba50','#74422b',4)+label(x,y+8,String(ticks+1),22)+label(453,99,'破冰',25)+label(453,137,ticks+' / 6',24)
    }else{
      chunks.forEach(([x,y,r,gone],i)=>{
        if(gone)body+=group(419+i%3*32,202+Math.floor(i/3)*22,.49,piece,r)
        else if(i!==chosen)body+=group(x,y,1,piece,r)
      })
      if(chosen>=0)body+=group(p.x,p.y,1.08,piece,12)
      body+=label(453,99,'收冰',25)+label(453,137,count+' / 6',24)
    }
    draw(body);meter(ticks+count,12)
   }
   function crack(p){
    if(ticks<6&&near(p,...cracks[ticks],41)){
      tone(260+ticks*47);ticks++
      say(ticks===6?'冰已开，把冰块拖到竹篓中。':ticks===3?'换一条冰纹，先找第 4 个点。':'沿白纹找到下一处金点。')
      render()
    }
   }
   const strike=()=>{
    if(done||at||ticks>=6)return
    const [x,y]=cracks[ticks];crack({x,y})
   }
   api.motion?.({label:'轻晃敲冰',shake:strike})
   window.addEventListener('keydown',e=>{
    if(done||at||e.repeat||e.metaKey||e.altKey||e.ctrlKey||document.querySelector('dialog[open]')||![' ','ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return
    if(e.key===' '&&e.target.closest?.('button'))return
    e.preventDefault()
    if(ticks<6)return strike()
    if(chosen<0||e.key.startsWith('Arrow')){
      const d=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1
      do{chosen=(chosen+d+chunks.length)%chunks.length}while(chunks[chosen][3])
      const [x,y]=chunks[chosen];render({x,y:y-28})
    }else up({x:452,y:221})
   },{signal:api.signal})
   down=p=>{
    if(ticks<6)return crack(p)
    chosen=chunks.findIndex(([x,y,r,gone])=>!gone&&near(p,x,y,54));dragged=false
    if(chosen<0)return say('深色是醋液，只取浅蓝的冰块。',true)
    render(p);say('拖向右侧的竹篓。')
   }
   move=p=>{if(ticks<6)crack(p);else if(chosen>=0){dragged=true;render(p)}}
   up=p=>{
    if(chosen<0)return
    if(near(p,452,221,84)){
      chunks[chosen][3]=true;count++;tone(425+count*38);say('醋留在缸中，还剩 '+(6-count)+' 块冰。')
    }else say(dragged?'再靠近竹篓一点，松手收冰。':'按住冰块移到右侧竹篓。',true)
    chosen=-1;render()
    if(count===6)finish('冬捞冰，减少醋液中的水分。')
   }
   cancel=()=>{chosen=-1;render()}
   say('从金点出发，顺着白纹划开冰面。');render()
 }else if(winter){
  const weather=['夏晒','阵雨','结冰'],choices=['揭盖','合盖','捞冰']
  const rounds=[[0,1,2]]
  for(let i=1;i<=3;i++){
    const prev=rounds.at(-1)
    const next=prev.map((x,j)=>(x+1+(j===i%3?1:Math.floor(Math.random()*2)))%3)
    rounds.push(next)
  }
  const set=[1,0,1]
  let r=0,pair=false,stars=0,goal=0
  const history=[]
  function solve(){
    const queue=[[set.slice(),[]]],seen=new Set()
    for(const [arr,path] of queue){
      if(seen.has(arr.join()))continue
      seen.add(arr.join())
      if(arr.every((v,i)=>v===rounds[r][i]))return path
      for(let n=0;n<6;n++){
        const copy=arr.slice()
        for(const j of n<3?[n]:[n%3,(n+1)%3])copy[j]=(copy[j]+1)%3
        queue.push([copy,[...path,n]])
      }
    }
  }
  goal=solve().length
  const symbol=[el(0,0,21,21,'#ffb341','#a45623',3)+list(8,i=>group(0,0,1,path('M0 -28V-36','none','#b7682a',4),i*45)),path('M-29 4Q-38 -10 -23 -13Q-13 -40 10 -20Q39 -22 31 4Z','#66858b')+path('M-20 12L-26 24M0 12L-6 24M20 12L14 24','none','#2b747f',5),list(6,i=>group(0,0,1,path('M0 0V-34M-9 -27L0 -18L9 -27','none','#337192',4),i*60))]
  function show(){
   meter(r,4)
   svg.dataset.goals=rounds[Math.min(3,r)].join(',')
   svg.dataset.moves=history.length
   const next=rounds[r+1]
   $('b').textContent='本轮 '+history.length+' 步 · 最省 '+goal+' 步'+(next?'　下轮 '+next.map(k=>weather[k]).join(' / '):'　末轮')
   undo.disabled=!history.length
   mode.innerHTML=api.icon(pair?'Repeat2':'Circle',17)+(pair?'联动':'单缸')
   mode.setAttribute('aria-pressed',pair)
   draw(list(3,i=>{
    const x=95+i*175,k=rounds[Math.min(3,r)][i]
    let top=set[i]===1?kitchenImage('lid',x,186,147,111)||group(x,185,.96,el(0,0,76,27,url('mat'),'#724627',4)+path('M-67 -11Q0 -36 67 -11','none','#b06c34',6)):set[i]===2?group(x+20,180,.57,sieve(0,0)+path('M35 -20L120 -85','none','#855432',13)):el(x,182,62,21,k===2?url('ice'):url('liq'))
    return group(x,49,1,symbol[k])+label(x,121,weather[k],24)+vat(x,201,1)+top+label(x,327,choices[set[i]],25,k===set[i]?'#166351':'#7e4527')+path('M'+(x-34)+' 340h68','none',k===set[i]?'#438867':'#94562d',3)
   }))
  }
  down=p=>{
    const i=Math.min(2,Math.max(0,Math.floor(p.x/180)))
    history.push(set.slice())
    set[i]=(set[i]+1)%3
    if(pair)set[(i+1)%3]=(set[(i+1)%3]+1)%3
    tone(250+set[i]*80);show()
    say(['揭开缸盖让水分蒸发。','遇雨合盖，防止雨水入缸。','表面结了冰，就捞走冰块。'][set[i]])
  }
  const mode=action('pair','Circle','单缸',()=>{
    pair=!pair;show();say(pair?'同调两缸，所点缸和右邻一起换，最右连最左。':'每次只换所点的一缸。')
  })
  const undo=action('back','Undo2','',()=>{set.splice(0,3,...history.pop());show();say('已退回一步。')})
  undo.setAttribute('aria-label','撤回一步')
  const help=action('hint','Lightbulb','',()=>{
    const [step]=solve()
    say(step==null?'三缸已对，可以交班。':'试试用'+(step>=3?'联动':'单缸')+'点第 '+(step%3+1)+' 缸。')
  })
  help.setAttribute('aria-label','提示一步')
  action('shift','Check','交班',()=>{
    const wrong=set.findIndex((v,i)=>v!==rounds[r][i])
    if(wrong!==-1)return say('第 '+(wrong+1)+' 口缸遇到'+weather[rounds[r][wrong]]+'，再想想。',true)
    const perfect=history.length===goal
    if(perfect)stars++
    history.length=0;r++;if(r<4)goal=solve().length
    show();tone(644)
    if(r===4)finish('四轮中有 '+stars+' 轮用最少步交班。夏伏晒，冬捞冰。')
    else say((perfect?'这轮步数最少！':'交班成功。')+'试试联动两缸省步。')
  })
  say('夏晒揭盖、雨天合盖、结冰捞冰。联动会同调右邻。');show()

 }else if(n===4){
  let turn=0,count=0,selected=-1,items=[]
  function refill(){
    items=Array.from({length:9},(_,i)=>[80+(i%5)*94+(i>4?47:0),71+(i>4?95:0),(2*i+turn+Math.floor(i/3))%3,false])
    for(let i=8;i;i--){const j=Math.floor(Math.random()*(i+1));[items[i][2],items[j][2]]=[items[j][2],items[i][2]]}
  }
  function render(p){
    let body=path('M34 16H506L524 218H16Z',url('mat'),'#a77042',9)
    body+=list(3,i=>{
      const x=96+i*174
      return sieve(x,285)+label(x,355,names[i],24)+grain(i,x,277,1.48)
    })
    for(const [i,[x,y,k,gone]] of items.entries()){
      if(gone)continue
      if(i===selected&&p)continue
      if(i===selected)body+=el(x,y,38,38,'#fff8e8','#21564c',4)
      body+='<g data-sample="'+k+'" aria-label="'+names[k]+'">'+grain(k,x,y,turn?1.3:1.52,i*65,!!turn)+'</g>'
    }
    if(p&&selected>=0)body+=grain(items[selected][2],p.x,p.y,1.72)
    draw(body);meter(count,18)
  }
  function sort(p){
    if(selected<0)return
    const target=Math.min(2,Math.max(0,Math.floor(p.x/180))),item=items[selected]
    if(target!==item[2]){
      say(['红褐色圆粒是高粱。','中间有沟、两头尖的是大麦。','近圆，侧面有浅色种脐的是豌豆。'][item[2]],true)
      tone(173);selected=-1;render();return
    }
    item[3]=true;count++;selected=-1;tone(410+22*(count%9))
    say(names[target]+(target?'可以制曲。':'是主要用粮。'))
    if(count===9){turn++;refill();say('第二筛，粒色变浅。留意形状与沟纹。')}
    render()
    if(count===18)finish('主粮用高粱，大麦和豌豆可制曲。')
  }
  down=p=>{
    if(p.y>222)return
    selected=items.findIndex(([x,y,k,gone])=>!gone&&near(p,x,y,46))
    say(selected>=0?'送到下面同种粮食的筛子里。':'轻点一粒粮样，再选下方的小筛。')
    render()
  }
  move=p=>{if(selected>=0)render(p)}
  up=p=>{if(p.y>220)sort(p);else render()}
  cancel=()=>{selected=-1;render()}
  refill();say('第一筛，辨颜色和形状，拖到小筛里。');render()
 }else{
  const initial=[[0,1,2],[1,2,0],[2,0,1],[]]
  function route(){
    const queue=[[stacks,[]]],seen=new Set()
    for(const [v,path] of queue){
      if(v.every((a,i)=>a.every(k=>i===k)))return path
      for(const [i,a] of v.entries())for(const [j,b] of v.entries()){
        if(i===j||!a.length||b.length===3||a.length===3&&a.every(k=>k===i))continue
        const next=v.map(x=>x.slice())
        next[j].push(next[i].pop())
        const code=next.map(x=>x.join('')).join('/')
        if(seen.has(code))continue
        seen.add(code);queue.push([next,[...path,[i,j]]])
      }
    }
  }
  const stacks=initial.map(a=>a.slice()),history=[]
  let selected=-1,from=-1
  const box=p=>Math.max(0,Math.min(3,Math.floor(p.x/135)))
  const solved=i=>stacks[i].length===3&&stacks[i].every(k=>k===i)
  let target=route().length
  const hint=action('move-tip','Lightbulb','一步',()=>{
    const [from,to]=route()[0]
    selected=from;render()
    say('把第 '+(from+1)+' 列的'+names[stacks[from].at(-1)]+'放到第 '+(to+1)+' 列。')
  })
  action('remix','RefreshCw','换局',()=>{
    const old=JSON.stringify(stacks)
    const pool=[0,1,2,0,1,2,0,1,2]
    do{
      for(let i=8;i;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
      stacks.splice(0,4,pool.slice(0,3),pool.slice(3,6),pool.slice(6),[])
    }while(JSON.stringify(stacks)===old||solved(0)||solved(1)||solved(2))
    history.length=0;selected=-1;target=route().length;render()
    say('新局最少 '+target+' 步，留心周转台。')
  })
  const undo=action('undo','Undo2','撤回',()=>{
   if(!history.length)return
   const [a,b]=history.pop()
   stacks[a].push(stacks[b].pop());selected=-1;say('已退回上一步。');render()
  })
  function render(){
    undo.disabled=!history.length
    $('b').textContent='三仓各归其位 · 已走 '+history.length+' 步，最少 '+target+' 步'
    svg.dataset.stacks=JSON.stringify(stacks)
    const complete=[0,1,2].filter(solved).length
    meter(complete,3)
    draw(list(4,i=>{
      const x=68+i*135
      return group(x,0,1,
        path('M-59 82V335H59V82','none',selected===i?'#c14b24':solved(i)?'#256353':'#9f8259',6)+
        label(0,34,names[i]||'周转台',25)+label(0,61,['主粮','制曲','制曲','暂放'][i],19,'#875637')+
        list(3,j=>{
          const y=292-83*j
          const k=stacks[i][j]
          if(k==null)return path('M-40 '+(y+28)+'h80','none','#c0ad88',2)
          const raise=selected===i&&j===stacks[i].length-1
          const sack=path('M-45 -27Q-66 -3 -46 31Q0 37 46 31Q66 -3 45 -27Q0 -34 -45 -27Z',url('bag'),raise?'#ad4120':'#6e512c',raise?5:2)+
            path('M-39 -22Q-51 2 -39 25M39 -22Q51 2 39 25','none','#aa8258',2)+grain(k,0,1,1.17,k*42)
          const bag=kitchenImage('grain'+k,0,0,103,77)
          return group(0,raise?y-10:y,1,bag?bag+grain(k,0,9,.76,k*42):sack)
        }))
    }))
    if(complete===3)finish((target===history.length?'最少步数！':'')+'用 '+history.length+' 步完成归仓。两种制曲用粮都找对了。')
  }
  function shift(i){
   if(selected===i){selected=-1;say('已放下，再挑一袋。')}
   else if(selected<0){
     if(!stacks[i].length)return say('空台可以周转，先从有袋的仓拿起。',true)
     selected=i;say('拿起'+names[stacks[i].at(-1)]+'，送到有空位的仓。')
   }else if(stacks[i].length===3)return say('这里满了，可以先借用周转台。',true)
   else{
     stacks[i].push(stacks[selected].pop())
     history.push([selected,i]);tone(340+i*56);selected=-1
     say('第 '+history.length+' 步 · '+(solved(i)?names[i]+'仓已整理好。':'留意哪袋粮挡住了下一袋。'))
   }
   render()
  }
  down=p=>{from=box(p);if(selected<0&&stacks[from].length){shift(from);from+=4}}
  up=p=>{if(from>=4&&from===box(p)+4)return;shift(box(p))}
  cancel=()=>{selected=-1;render()}
  say('先取仓顶的袋子，借用右手边的空台。');render()
 }
 return ()=>clearTimeout(timer)
}
