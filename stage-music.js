import {stageCue,renderMiniature} from './stage-instruments.js'
import {instrument,studioArt} from './stage-masters.js'
import './stage-music.css'

const roll=n=>Math.floor(Math.random()*n)
const choose=list=>list[roll(list.length)]
const order=()=>{
  const a=[0,1,2]
  for(let i=2;i>0;i--){const k=roll(i+1);[a[k],a[i]]=[a[i],a[k]]}
  return a
}
const labels=['低','中','高']
const pads=(b,list)=>'<div class="dg-actions">'+list.map((t,i)=>b('key'+i,t)).join('')+'</div>'
const ribbon=(notes,n)=>notes.map((label,i)=>'<span class="'+(i<n?'caught':i===n?'due':'')+'">'+label+'</span>').join('')

// Plays are original exercises. Control gestures represent musical ideas,
// rather than actual fingerings, liturgical music or an opera score.
export function musicPractice(ctx,bank,voices){
  const {game,board,progress,signal,pop,bad,success}=ctx
  const portrait=board.closest('.dg').querySelector('.dg-art')
  const cue=stageCue(portrait,game.id,signal)
  board.classList.add('musical')
  board.dataset.music=game.id
  const on=(el,event,fn)=>el.addEventListener(event,fn,{signal})
  const find=s=>board.querySelector(s)
  const sound=(id,len,when=0,end)=>bank.play(...voices[id],len,when,end==null?undefined:voices[end][1])
  const play=(id,len)=>{cue?.(id);return sound(id,len)}
  let solved=false,streak=0,best=0
  const fail=msg=>{
    if(solved)return
    streak=0
    bad(msg)
    board.dataset.streak=0
  }
  const score=(n,total,done)=>{
    if(solved)return true
    best=Math.max(best,++streak)
    board.dataset.streak=streak
    progress(n,total)
    pop()
    if(n<total)return false
    solved=true
    success(done+' · 最高连中 '+best+' 次')
    return true
  }
  const action={puju:strings,sheng:harmony,bloom:duet,suona:slides,cymbals:clash,power:exchange}[game.id]
  const handle=action({...ctx,on,find,play,sound,cue,portrait,fail,score,stopped:()=>solved||signal.aborted})
  const motifs={bloom:['灯','窗','桃花'],cymbals:['鼓','镲','笙'],power:['锣','鼓','铙']}
  if(motifs[game.id]){
    board.querySelectorAll('.dg-actions button').forEach((el,i)=>{
      const canvas=document.createElement('canvas')
      canvas.width=canvas.height=144
      if(renderMiniature(canvas,motifs[game.id][i]))el.prepend(canvas)
    })
  }
  return (...args)=>{if(!solved)handle?.(...args)}
}

function strings({board,b,on,find,progress,clue,note,fail,score,sound,stopped,portrait}){
  const parts=['板胡','笛子','三弦']
  const gestures=['横拉','长吹','轻拨']
  const phrase=[[0,...order().filter(i=>i!==0)],order(),[0,...order()]]
  let verse=0,beat=0,hold=null,timer
  board.innerHTML='<div class="mu-line"></div><div class="mu-breath"><i></i></div>'
  const line=find('.mu-line'),meter=find('.mu-breath i')
  const stamp=()=>performance.now()
  const model=portrait.querySelector('canvas')
  const names=['板胡','笛','三弦']
  let k=0
  portrait.dataset.dg='perform'
  portrait.classList.add('mu-play')
  const visual=document.createElement('span')
  visual.className='mu-gesture'
  portrait.append(visual)
  function bend(value){
    if(model&&renderMiniature(model,names[k],stamp()/1000,value))return
    if(portrait.dataset.fallback!==String(k)){
      portrait.dataset.fallback=k
      portrait.innerHTML=studioArt()+instrument(names[k])
      portrait.append(visual)
    }
    const bow=portrait.querySelector('.sm-bow')
    if(bow)bow.setAttribute('transform','translate('+(value*7)+' 0)')
  }
  progress(0,10)
  function show(){
    k=phrase[verse][beat]
    line.innerHTML=ribbon(phrase[verse].map(i=>parts[i]),beat)
    note('第 '+(verse+1)+' 句 · '+gestures[k]+parts[k])
    portrait.dataset.gesture=k
    portrait.title=gestures[k]+parts[k]
    portrait.setAttribute('aria-label',portrait.title)
    visual.textContent=['↔','●','♫'][k]
    clue(['按着红色弓柄，横向拉弓。','按住笛身，气息条变绿就松开。','轻点三弦，手指马上离开。'][k])
    bend(0)
  }
  show()
  function cancel(){
    hold=null
    clearTimeout(timer)
    meter.style.transition='none'
    meter.style.width='0'
  }
  function finish(k,ok){
    cancel()
    sound(k,k===1?.46:.3)
    if(k!==phrase[verse][beat])return fail('该接'+parts[phrase[verse][beat]]+'，从这声继续。')
    if(!ok)return fail(['把弓再拉远一点。','等气息条变绿再松手。','短促拨一下，让弦自己响。'][k])
    beat++
    if(score(verse*3+beat,10,'弓、气、指三种发声接成一句。'))return
    if(beat===phrase[verse].length){verse++;beat=0}
    show()
  }
  const pad=portrait
  {
    on(pad,'pointerdown',e=>{
      if(hold||e.button!==0||stopped())return
      pad.setPointerCapture(e.pointerId)
      hold={x:e.clientX,t:stamp(),id:e.pointerId}
      if(k===1){
        bend(.25)
        note('等气息条变绿再松手。')
        meter.style.background='var(--main)'
        meter.getBoundingClientRect()
        meter.style.transition='width .35s linear'
        meter.style.width='100%'
        timer=setTimeout(()=>{meter.style.background='var(--deep)';note('现在松手，接下一声。')},350)
      }else if(k===2)bend(-.35)
    })
    on(pad,'pointermove',e=>{
      if(e.pointerId!==hold?.id||stopped()||k!==0)return
      const dx=e.clientX-hold.x
      bend(Math.min(1,Math.max(-1,dx/62)))
      meter.style.width=Math.min(100,Math.abs(dx)*100/21)+'%'
      meter.style.background=Math.abs(dx)>20?'var(--deep)':'var(--main)'
    })
    on(pad,'pointerup',e=>{
      if(e.pointerId!==hold?.id||stopped())return
      const elapsed=stamp()-hold.t
      finish(k,k===0?Math.abs(e.clientX-hold.x)>=21:k===1?elapsed>=340:elapsed<360)
    })
    on(pad,'pointercancel',cancel)
    on(pad,'contextmenu',e=>e.preventDefault())
    on(pad,'click',e=>{if(!e.detail&&!stopped())finish(k,true)})
  }
  on(board.ownerDocument,'visibilitychange',cancel)
}

function harmony({board,b,progress,clue,note,find,score,fail,sound,cue,icon}){
  const chords=order().map(k=>[0,1,2].filter(n=>n!==k)).concat([[0,1,2]])
  let index=0,active=new Set()
  board.innerHTML='<div class="mu-chord"></div>'+pads(b,['低音','中音','高音'])+
    '<div class="dg-controls">'+b('guide','听目标',icon('Play')+'听目标')+b('blow','合吹',icon('Music')+'合吹','dg-hot')+'</div>'
  const keys=[...board.querySelectorAll('.dg-actions button')]
  function preview(notes){
    notes.forEach(i=>sound(i,.77))
    cue?.(notes[0])
  }
  function show(){
    find('.mu-chord').innerHTML=labels.map((s,i)=>'<i class="'+(chords[index].includes(i)?'needed ':'')+(active.has(i)?'selected':'')+'"><em></em>'+s+'</i>').join('')
    keys.forEach((el,i)=>el.setAttribute('aria-pressed',String(active.has(i))))
  }
  function hint(){note('合吹 '+chords[index].map(i=>labels[i]+'音').join('、')+'，再点一次可取消。')}
  clue('点亮目标笙管，合吹出和声。')
  progress(0,4);show();hint()
  return op=>{
    if(op==='guide')return preview(chords[index])
    if(op==='blow'){
      if(active.size)preview([...active])
      const wrong=[...active].find(i=>!chords[index].includes(i)),missing=chords[index].find(i=>!active.has(i))
      if(wrong!=null)return fail('多了'+labels[wrong]+'音，点掉这支笙管。')
      if(missing!=null)return fail('还缺'+labels[missing]+'音，把它叠进来。')
      if(score(++index,4,'多个簧片同时振动，听见了和声。'))return
      active.clear();show();hint();return
    }
    const k=+op.slice(3)
    if(active.has(k))active.delete(k)
    else{active.add(k);preview([...active])}
    show();hint()
  }
}

function duet({board,b,progress,clue,note,find,score,fail,play,later}){
  const pictures=['油灯','玻璃','桃花'],verses=[[0,2,1],[0,2,0,1],choose([[0,1,0,2,1],[0,2,1,2,0]])]
  let n=0,j=0,locked=false
  board.innerHTML='<div class="mu-line"></div>'+pads(b,pictures)+'<div class="dg-controls">'+b('start','起唱','起唱','dg-hot')+'</div>'
  const line=find('.mu-line'),start=find('[data-dg=start]')
  const keys=[...board.querySelectorAll('.dg-actions button')]
  function show(){
    const notes=verses[n]
    line.innerHTML=notes.map((k,i)=>'<span class="'+(i<j?'caught':'')+'">'+(i<j?pictures[k]:labels[k])+'</span>').join('')
  }
  function lock(v){
    locked=v
    start.disabled=v
    keys.forEach(el=>el.disabled=v)
  }
  clue('听上句，接下句。油灯低，玻璃中，桃花高。')
  progress(0,12);show();note('点起唱，看哪一声跳得最高。')
  let heard=false
  return op=>{
    if(locked)return
    if(op==='start'){
      lock(true);heard=true;j=0;show()
      note('油灯灯开花一点明 · 看高低起伏。')
      verses[n].forEach((k,i)=>later(470*i,()=>{
        play(k,.46)
        line.querySelector('.due')?.classList.remove('due')
        line.children[i].classList.add('due')
      }))
      later(470*verses[n].length,()=>{
        lock(false);show();start.textContent='再听上句'
        note('用图里的物件接下句，照着高低唱。')
      })
      return
    }
    const k=+op.slice(3)
    play(k,.42)
    if(!heard)return note('先点起唱，等唱完上句再接。')
    if(verses[n][j]!==k)return fail('这一声要'+labels[verses[n][j]]+'音，试试'+pictures[verses[n][j]]+'。')
    j++;show()
    if(score([0,3,7][n]+j,12,'从日常物件起兴，接成三句。'))return
    if(j===verses[n].length){
      n++;j=0;heard=false;show();start.textContent='起唱'
      note('接上了，点起唱换下一句。')
    }else note('还差 '+(verses[n].length-j)+' 声。')
  }
}

function slides({board,b,progress,clue,note,find,score,fail,on,sound,play,cue,stopped}){
  const runs=[[0,1,2],[2,0,1,2],choose([[2,1,0,2,1],[0,2,1,0,2]])]
  board.innerHTML='<div class="mu-curve"></div>'
  const track=find('.mu-curve')
  let points,n=0,j=0,drag=null
  function show(){
    points=runs[n].map((k,i)=>[9+i*82/(runs[n].length-1),80-k*30])
    track.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="'+points.join(' ')+'"/></svg>'+
      points.map((p,i)=>b('at'+i,labels[runs[n][i]],labels[runs[n][i]])).join('')
    update()
  }
  function update(){
    ;[...track.querySelectorAll('button')].forEach((el,i)=>{
      el.style.left=points[i][0]+'%'
      el.style.top=points[i][1]+'%'
      el.className=i<j?'caught':i===j?'due':''
    })
  }
  function hit(i){
    if(stopped())return
    if(i!==j)return fail('沿线走，下一声是'+labels[runs[n][j]]+'音。')
    const k=runs[n][i]
    if(j){
      sound(runs[n][j-1],.31,0,k);cue?.(k)
    }else play(k,.27)
    j++;update()
    if(score([0,3,7][n]+j,12,'三句滑音收住了。'))return
    if(j===points.length){
      n++;j=0;drag=null;show()
      note('换一条音线，从左侧圆点再起。')
    }else note((runs[n][j]>k?'上滑':'下滑')+'到'+labels[runs[n][j]]+'音。')
  }
  function check(e,begin){
    const btn=track.querySelector('.due')
    if(!btn||stopped())return
    const r=btn.getBoundingClientRect()
    if(Math.hypot(r.left+r.width/2-e.clientX,r.top+r.height/2-e.clientY)<r.width*.88){
      if(begin){drag=e.pointerId;track.setPointerCapture(drag)}
      hit(j)
    }else if(begin)fail('从深色圆点起手，顺着线往右滑。')
  }
  on(track,'pointerdown',e=>{if(!e.button&&drag===null)check(e,true)})
  on(track,'pointermove',e=>{if(drag===e.pointerId)check(e,false)})
  for(const type of ['pointerup','pointercancel','lostpointercapture'])on(track,type,e=>{
    if(e.pointerId===drag)drag=null
  })
  clue('从左向右沿音线滑动，也可逐个点音。')
  progress(0,12);show();note('沿线听唢呐从低音滑向高音。')
  return (op,el)=>{if(el.matches(':focus-visible'))hit(+op.slice(2))}
}

function clash({board,b,progress,clue,note,find,score,fail,play,stopped,on,signal}){
  const notes=order().concat(order())
  let index=0,start=0,frame,slow=false
  const names=['鼓','镲','笙']
  board.innerHTML='<div class="mu-approach"><i></i><b></b><em></em></div>'+pads(b,names)+
    '<div class="dg-controls">'+b('lead','领奏','领奏','dg-hot')+b('slow','慢练')+'</div>'
  const track=find('.mu-approach'),lead=find('[data-dg=lead]')
  const duration=()=>slow?2700:1950-index*125
  const phase=t=>Math.max(0,(t-start)/duration())
  function stop(){
    cancelAnimationFrame(frame)
    start=0
    track.style.setProperty('--x','0%')
    lead.disabled=false
  }
  function run(t){
    const u=phase(t)
    if(u>1){
      stop();fail('错过这一拍，点领奏重试。');return
    }
    track.style.setProperty('--x',u*100+'%')
    frame=requestAnimationFrame(run)
  }
  on(document,'visibilitychange',stop)
  signal.addEventListener('abort',stop,{once:true})
  clue('点领奏，游标进绿带时接上指定乐器。')
  progress(0,6);note('先由鼓起拍，听吹打交替。')
  function begin(){
    start=performance.now()
    lead.disabled=true
    track.querySelector('b').textContent=names[notes[index]]
    play(0,.38)
    note('这一声接「'+names[notes[index]]+'」，等游标进绿带。')
    frame=requestAnimationFrame(run)
  }
  return (op,el)=>{
    if(op==='slow'){
      slow=!slow;el.textContent=slow?'原速':'慢练'
      stop();note('拍速已换，点领奏再起。');return
    }
    if(op==='lead')return begin()
    const k=+op.slice(3)
    play(k)
    if(!start)return note('点领奏，再跟着游标接拍。')
    const u=phase(performance.now())
    stop()
    if(k!==notes[index])return fail('这声该是'+names[notes[index]]+'，点领奏再试。')
    if(u<.48||u>.8)return fail((u<.48?'早了':'晚了')+'，点领奏再试。')
    if(!score(++index,6,'鼓、镲、笙交替入场。')&&!stopped())begin()
  }
}

function exchange({board,b,progress,clue,note,find,score,fail,play,sound,later}){
  const parts=['锣','鼓','铙']
  const lines=[order(),order().concat(roll(3)),order().concat(order().slice(0,2))]
  let verse=0,slots=[],selected=0,locked=false
  board.innerHTML='<div class="mu-response"></div>'+pads(b,parts)+
    '<div class="dg-controls">'+b('hear','听上句')+b('answer','对奏','对奏','dg-hot')+'</div>'
  const row=find('.mu-response')
  function draw(){
    const notes=lines[verse]
    row.style.setProperty('--n',notes.length)
    row.innerHTML=notes.map(i=>'<span>'+parts[i]+'</span>').join('')+
      notes.map((_,i)=>b('slot'+i,'第'+(1+i)+'拍',parts[slots[i]]||'·',selected===i?'due':'')).join('')
  }
  function finish(){
    const wrong=lines[verse].findIndex((v,k)=>v!==slots[k])
    locked=false
    for(const btn of board.querySelectorAll('button'))btn.disabled=false
    if(wrong!==-1){
      selected=wrong;draw();fail('第'+(wrong+1)+'拍音色不同，改这一处再对奏。')
    }else if(!score(++verse,3,'锣、鼓、铙一呼一应。')){
      selected=0;slots=[];draw();note('接上了，下一阵多一拍。')
    }
  }
  function sequence(pair){
    locked=true
    for(const btn of board.querySelectorAll('button'))btn.disabled=true
    const notes=lines[verse]
    const events=pair?notes.flatMap((v,i)=>[[v,i],[slots[i],i+notes.length]]):notes.map((v,i)=>[v,i])
    events.forEach(([k,index],i)=>later(i*325,()=>{
      row.querySelector('.ringing')?.classList.remove('ringing')
      row.children[index].classList.add('ringing')
      play(k,.42)
    }))
    later(325*events.length,()=>{
      row.querySelector('.ringing')?.classList.remove('ringing')
      if(pair)finish()
      else{
        locked=false
        for(const btn of board.querySelectorAll('button'))btn.disabled=false
        note('填好下排回应上排。')
      }
    })
  }
  clue('锣鼓一呼一应。补齐下排，轮流对奏。')
  progress(0,3);draw();note('点下排选空位，再点锣、鼓、铙。')
  return op=>{
    if(locked)return
    if(op==='hear')return sequence(false)
    if(op==='answer'){
      if(lines[verse].some((_,i)=>slots[i]==null))return fail('还有空位，先补齐再对奏。')
      return sequence(true)
    }
    if(op.startsWith('slot'))selected=+op.slice(4)
    else{
      slots[selected]=+op.slice(3)
      play(slots[selected])
      const i=lines[verse].findIndex((_,i)=>slots[i]==null)
      if(i>=0)selected=i
      else note('点对奏，听两个声部轮流接拍。')
    }
    draw()
  }
}
