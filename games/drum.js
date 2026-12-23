import { instrument } from './drum-model.js'
import './drum.css'

const names=['鼓面','鼓边','蹭面','鼓帮','鼓环']
const keys=['a','s','d','f','g']
const lessonsByTier=[
  [[0,1,0,1],[0,2,1,0],[3,0,4,1]],
  [[1,0,1,0,0,1],[0,2,1,2,0,1],[3,4,0,3,1,4]],
  [[0,1,1,0,1,0],[2,0,1,2,1,0],[4,3,0,1,3,4]],
  [[0,1,2,0,3,4,1,0],[3,1,0,2,4,3,0,1],[4,0,1,3,2,0,4,0]],
  [[0,1,0,4,3,2,1,0],[3,0,2,1,4,0,3,1],[0,3,1,2,0,4,1,0]]
]
// Attack positions measured in quarter notes, within two original 4/4 bars.
const offbeats=[
  [0,1,1.5,3,4,5,6.5,7],
  [0,.5,1.5,3,4,5.5,6,7],
  [0,1.5,2,2.5,4,4.5,6,7]
]
// Original timing exercises. Start with paired long/short intervals, then
// move the short interval across the phrase instead of adding only speed.
const transitions=[
  [0,1.35,2,3.35,4,5,6,7],
  [0,1,1.65,3,4,5.35,6,7],
  [0,.65,2,3.35,4,4.65,6,7]
]
const gaps=[[2],[1,4],[1,3,5]]
const rests=[[2,6],[2,5],[1,3,5]]
const titles=['面与边','一声轻蹭','帮与环']
const partials=[
  [[116,.28,.49],[182,.13,.35],[261,.085,.24],[412,.048,.21]],
  [[242,.21,.18],[471,.113,.13],[751,.096,.12],[1124,.036,.072]],
  [[131,.065,.21],[248,.047,.18]],
  [[389,.21,.114],[642,.152,.093],[1347,.072,.072]],
  [[1051,.088,.58],[1441,.058,.61],[2127,.042,.46],[2882,.025,.39]]
]
function synth(api) {
  let count=0
  const active=new Set()
  function play(id,point){
    if(api.muted()||!window.AudioContext)return
    const radius=point?Math.min(1,Math.hypot(point.x,point.z)/1.8):.42
    const ctx=api.audio(),t=ctx.currentTime,k=1+((count++%3)-1)*.018+(id===0?(radius-.42)*.12:0)
    const out=ctx.createGain()
    out.connect(ctx.destination)
    active.add(out)
    for(const [freq,amp,time] of partials[id]){
      const osc=ctx.createOscillator(),g=ctx.createGain()
      osc.frequency.setValueAtTime(freq*k*[1.48,1.21,1.04,1.09,1.001][id],t)
      osc.frequency.exponentialRampToValueAtTime(freq*k,t+.069)
      g.gain.setValueAtTime(.0001,t)
      const harmonics=id===0&&freq>130?.65+radius*.96:1
      g.gain.exponentialRampToValueAtTime(amp*harmonics,t+.004)
      g.gain.exponentialRampToValueAtTime(.0001,t+time)
      osc.connect(g).connect(out)
      osc.start(t)
      osc.stop(t+time+.02)
    }
    const scrape=id===2,duration=scrape?.34:.062
    const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*duration),ctx.sampleRate)
    const samples=buffer.getChannelData(0)
    for(let i=0;i<samples.length;i++){
      const u=i/samples.length
      const env=scrape?Math.sin(u*Math.PI)*(.71+.27*Math.sin(152*u+u*u*82)):Math.exp(-8*u)
      samples[i]=(Math.random()*2-1)*env*[.24,.32,.57,.48,.16][id]
    }
    const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
    noise.buffer=buffer
    filter.type='bandpass'
    filter.frequency.setValueAtTime([667,2411,335,1830,3640][id],t)
    if(scrape)filter.frequency.exponentialRampToValueAtTime(1622,t+duration)
    noise.connect(filter).connect(out)
    noise.start()
    noise.stop(t+.68)
    const end=setTimeout(()=>{out.disconnect();active.delete(out)},720)
    out.userData=end
  }
  return {play,stop(){for(const g of active){clearTimeout(g.userData);g.disconnect()}active.clear()}}
}

export default function mount(root,api) {
  const tier=api.level||1,exercises=lessonsByTier[tier-1].map(row=>row.slice())
  const w=instrument(root,api)
  const {button,bar,note}=w
  const sounds=synth(api)
  const pads=document.createElement('div'),staff=document.createElement('div')
  pads.className='jg-pads'
  staff.className='jg-staff'
  pads.innerHTML=names.map((n,i)=>'<button type="button" data-hit="'+i+'" aria-label="'+n+'" title="'+n+' · '+keys[i].toUpperCase()+'"><i></i>'+n+'</button>').join('')
  const dock=bar.parentElement
  dock.insertBefore(staff,w.tip)
  dock.insertBefore(pads,bar)
  w.tools.innerHTML=button('help','显示落点','Eye','ci-icon ci-on')+button('slow','慢练','Timer','ci-icon')+button('home','恢复视角','Focus','ci-icon')
  let level=0,mode='idle',hint=true,slow=false,pattern=exercises[0],answer=[],extra=0,epoch=0,flash=-1
  let practice=null,lastFailed=0,hitEnd=0,custom=[],duet=[],win=false
  let lastLesson='',learnAfter=0
  const lessonKeys=['face','edge','rub','shell','ring']
  const tasks=new Set()
  const delay=()=>slow?1000:(tier===5?[720,680,625]:tier===4?[650,595,545]:[780,735,670])[level]
  let partStart=0,reveal=false,freeHit=0
  const advanced=()=>tier>=4&&!custom.length&&['idle','listen','play','ready','result'].includes(mode)
  const syncopated=()=>tier===5&&advanced()
  const uneven=()=>[3,4].includes(tier)&&!custom.length&&['idle','listen','play','ready','result'].includes(mode)
  const memory=()=>tier===2&&!practice&&!custom.length&&['ready','play'].includes(mode)
  const offset=i=>tier===5?offbeats[level][i]:tier===4?transitions[level][i]:i+(tier===3?i%2*.35:0)
  const beatAt=i=>syncopated()||uneven()?offset(partStart+i)-offset(partStart):i
  const assisted=()=>hint||api.muted()
  const hide=i=>!answer[i]&&(memory()?(!reveal&&!api.muted()&&gaps[level].includes(i)):!assisted()&&['listen','ready','play'].includes(mode))
  const beatName=i=>names[pattern[i]]
  function guide(){
    if(custom.length||['record','free','complete','jam','duet'].includes(mode))return api.guide?.(5)
    if(mode==='idle')return api.guide?.(0,'[data-op="demo"]')
    if(mode==='listen')return api.guide?.(1,'.jg-staff')
    if(mode==='ready'||mode==='play'){
      const i=pattern.findIndex((_,i)=>!answer[i])
      return api.guide?.(2,i!==-1&&!hide(i)?'[data-hit="'+pattern[i]+'"]':'.jg-pads')
    }
    if(mode==='result'){
      if(practice)return api.guide?.(3,'[data-op="full"]')
      if(extra||pattern.some((_,i)=>!answer[i]||answer[i].issue))return api.guide?.(3,'[data-op="demo"]')
      if(level<2)return api.guide?.(4,'[data-op="next"]')
      return api.guide?.(5)
    }
  }
  function after(ms,fn){
    const id=setTimeout(()=>{
      tasks.delete(id)
      if(!api.signal.aborted)fn()
    },Math.max(0,ms))
    tasks.add(id)
  }
  function cancel(){
    for(const id of tasks)clearTimeout(id)
    tasks.clear()
    clearTimeout(hitEnd)
    clearTimeout(learnAfter)
    lastLesson=''
    flash=-1
    sounds.stop()
    w.silence()
    for(const b of pads.children)b.classList.remove('is-hit')
  }
  function renderStaff(){
    const hidden=!assisted()&&['listen','ready','play'].includes(mode)
    staff.hidden=mode==='free'
    staff.classList.toggle('jg-long',pattern.length>4)
    staff.classList.toggle('jg-eight',pattern.length>6)
    staff.innerHTML=pattern.map((id,i)=>{
      const a=answer[i]
      const label=a?.issue||((mode==='result'&&!a)?'漏拍':'')
      const style=a||label?label?'jg-wrong':'jg-ok':''
      const text=mode==='record'?names[custom[i]]||'·':hide(i)?'？':beatName(i)
      const drift=mode==='result'&&a&&!label?(Math.abs(a.delta)<12?'正拍':(a.delta<0?'早':'晚')+Math.abs(Math.round(a.delta))+'ms'):'合拍'
      const interval=i<pattern.length-1?beatAt(i+1)-beatAt(i):0
      const gap=syncopated()?({0:'收',.5:'半拍',1:'一拍',1.5:'一拍半'})[interval]:
        uneven()?(!interval?'收':interval>1.1?'长':interval<.9?'短':'均'):i+1
      return '<span class="'+style+(i===flash?' jg-pulse':'')+'"><b>'+text+'</b><small>'+(label||(a?drift:gap))+'</small></span>'
    }).join('')
    if(syncopated()){
      const row=document.createElement('div')
      row.className='jg-subdivision'
      row.style.setProperty('--slots',subdivisions())
      for(let i=0;i<subdivisions();i++){
        const d=document.createElement('i'),beat=i/2+offset(partStart)
        const index=offbeats[level].indexOf(beat)-partStart
        d.className=(index>=0&&!hidden?'sound ':'')+(i===pulse?'now':'')
        d.textContent=index>=0&&!hidden?String(index+1):rests[level].includes(beat)?'休':beat%1?'·':'|'
        row.append(d)
      }
      staff.append(row)
    }
  }
  let pulse=-1
  const subdivisions=()=>practice?beatAt(1)*2+1:16
  function pulseGrid(ms,start){
    if(!syncopated())return
    for(let i=0;i<subdivisions();i++)after(start+i*ms/2,()=>{
      pulse=i
      const cells=staff.querySelectorAll('.jg-subdivision i')
      cells.forEach((cell,n)=>cell.classList.toggle('now',n===i))
    })
  }
  function panel(){
    const free=mode==='free',rec=mode==='record'
    w.title(free?'新绛 · 自由敲奏':rec?'双人 · 上句':custom.length?'双人 · 回句':'第 '+(level+1)+' / 3 段 · '+(practice?'分拍练习':'原创练习'),
      free?'花敲鼓':rec?'出四个音':custom.length?'同桌问答':tier===5?'错拍留白':tier===4?'五声连环':tier===3?'长短相间':tier===2?'记住落点':titles[level])
    const eye=w.tools.children[0],shown=memory()?reveal||api.muted():assisted()
    eye.classList.toggle('ci-on',shown)
    eye.setAttribute('aria-pressed',String(shown))
    eye.title=memory()?'揭示落点':'显示落点'
    eye.setAttribute('aria-label',eye.title)
    eye.disabled=api.muted()
    w.tools.children[1].classList.toggle('ci-on',slow)
    w.tools.children[1].setAttribute('aria-pressed',String(slow))
    const demo=button('demo','听示范','Play','ci-main')
    const freeBtn=button('free','自由敲','Music')
    const back=button('back','回练习','RotateCcw')
    if(mode==='idle'){
      note(['花敲鼓 · 四拍一回','六拍一回 · 记住示范中的落点','长短交替 · 长停久，短紧接','八响换五声 · 长、短、均是到下一响的间隔','每格半拍 · 遇休停手，拍子不停'][tier-1])
      bar.innerHTML=demo+button('shuffle','换句','Shuffle')+freeBtn
    }else if(mode==='listen'||mode==='duet'){
      note(mode==='listen'?syncopated()?'每格半拍 · 数字是第几响，休处留白':'示范 · 原创节奏，合成音色':'一人半句，合成一段')
      bar.innerHTML=button('stop','暂停','Pause')
    }else if(mode==='ready'||mode==='play'){
      note(mode==='ready'?memory()&&!shown?'轮到你了，记住问号处，点眼睛可揭示。':'轮到你了，第一拍由你起。':'第 '+(level+1)+' 段 · '+(slow?'慢练':'合拍中'))
      bar.innerHTML=button('demo','重听','Repeat2')+button('stop','暂停','Pause')
    }else if(mode==='free'){
      note('五种声音，自在成句。')
      bar.innerHTML=back+button('record','同桌问答','Music','ci-main')
    }else if(mode==='record'){
      note('上句 · 四个音')
      bar.innerHTML=freeBtn+button('record','重录','RotateCcw')
    }else if(mode==='result'){
      const good=answer.filter(a=>a&&!a.issue).length
      const ok=good===pattern.length&&!extra
      const wrong=answer[lastFailed],expected=pattern[lastFailed]
      const why=!wrong?'漏了'+names[expected]:wrong.id!==expected?'应是'+names[expected]+'，敲成了'+names[wrong.id]:
        wrong.issue?'敲'+names[expected]+(wrong.delta<0?'早了':'晚了')+Math.abs(Math.round(wrong.delta))+'毫秒':''
      note(good+' / '+pattern.length+' 拍合上'+(extra?' · 多敲 '+extra+' 下':'')+(ok?'，收得漂亮。':why?' · 第'+(lastFailed+1)+'拍'+why:''),!ok)
      if(custom.length)bar.innerHTML=button('record','换人出题','Music')+button('demo','再听一回','Repeat2','ci-main')+freeBtn
      else if(practice)bar.innerHTML=button('demo','再练两拍','Repeat2')+button('full','回到全句','Play','ci-main')
      else if(ok)bar.innerHTML=button('demo','再来','Repeat2')+(level===2?button('jam','接下半句','Music','ci-main'):button('next','下一段','ChevronRight','ci-main'))+freeBtn
      else bar.innerHTML=button('part','拆开练','Timer')+button('demo','重试','RotateCcw','ci-main')+freeBtn
    }else if(mode==='jam'){
      note('你的下半句 · '+duet.length+' / 4')
      bar.innerHTML=freeBtn+button('jam','重来','RotateCcw')
    }else if(mode==='complete'){
      note('三段合拍，四声成句。')
      bar.innerHTML=button('listenDuet','合奏回放','Play','ci-main')+button('jam','再编一句','Music')+freeBtn
    }
    renderStaff()
    guide()
  }
  function beat(id,point,show=true,prepared=false){
    sounds.play(id,point)
    if(!show)return
    if(!prepared)w.strike(id,point)
    for(let j=0;j<pads.children.length;j++)pads.children[j].classList.toggle('is-hit',id===j)
    clearTimeout(hitEnd)
    hitEnd=setTimeout(()=>pads.children[id]?.classList.remove('is-hit'),190)
  }
  function demo(){
    cancel()
    mode='listen';answer=[];extra=0;pulse=-1;reveal=false
    api.learn?.('listen')
    panel()
    const ms=delay()
    pulseGrid(ms,130)
    pattern.forEach((id,i)=>{
      const at=130+beatAt(i)*ms
      let prepared=false
      after(at-117,()=>{
        if(assisted()){
          prepared=true
          w.strike(id,null,117)
        }
      })
      after(at,()=>{
        flash=i
        beat(id,null,assisted(),prepared)
        renderStaff()
      })
    })
    after(100+(beatAt(pattern.length-1)+1)*ms,()=>{
      flash=-1;mode='ready';pulse=-1
      panel()
    })
  }
  function finish(){
    mode='result';flash=-1;pulse=-1
    api.learn?.('ensemble')
    lastFailed=Math.max(0,pattern.findIndex((_,i)=>!answer[i]||answer[i].issue))
    panel()
    const passed=pattern.every((_,i)=>answer[i]&&!answer[i].issue)&&!extra
    if(passed&&!practice&&!custom.length&&level===2&&!win){
      win=true
      api.win(tier===5?'踩稳半拍与空拍，合上三段原创切分鼓点。':tier===4?'五种击法接成八响，三段都合上了。':'跟花敲鼓合上三段鼓点，辨出五种合成音色。',w.canvas)
    }
  }
  function score(id,stamp){
    const ms=delay()
    if(mode==='ready'){
      mode='play'
      epoch=stamp
      flash=0
      panel()
      pulseGrid(ms,epoch-performance.now())
      for(let i=1;i<pattern.length;i++)after(beatAt(i)*ms-(performance.now()-epoch),()=>{
        flash=i;renderStaff()
      })
      after((beatAt(pattern.length-1)+.52)*ms-(performance.now()-epoch),finish)
    }
    const elapsed=(stamp-epoch)/ms
    const i=pattern.reduce((closest,_,n)=>Math.abs(elapsed-beatAt(n))<Math.abs(elapsed-beatAt(closest))?n:closest,0)
    const delta=stamp-epoch-ms*beatAt(i)
    if(i<0||i>=pattern.length||answer[i])extra++
    else{
      const correct=id===pattern[i]
      const fast=delta<0
      const off=Math.abs(delta)>ms*(syncopated()?.214:advanced()?.243:uneven()?.285:slow?.43:.365)
      answer[i]={id,delta,issue:correct?off?fast?'抢拍':'慢拍':'':names[id]+'×'}
    }
    if(extra)note('多敲了 '+extra+' 下，下一拍再接。',true)
    renderStaff()
    guide()
  }
  function strike(id,point,stamp=performance.now()){
    if(['listen','duet'].includes(mode))return
    beat(id,point)
    if(mode==='ready'||mode==='play')score(id,stamp)
    else if(mode==='record'){
      custom.push(id)
      renderStaff()
      if(custom.length===4){pattern=custom.slice();demo()}
    }else if(mode==='jam'){
      duet.push(id)
      answer.push({id})
      if(duet.length===4)playDuet()
      else panel()
    }else if(mode==='free'||mode==='idle'){
      if(mode==='free')freeHit=id
      note(names[id]+' · '+['咚','嗒','沙','梆','叮'][id])
      clearTimeout(learnAfter)
      if(lastLesson!==lessonKeys[id])learnAfter=setTimeout(()=>{
        if(!api.signal.aborted&&(mode==='free'||mode==='idle')){
          lastLesson=lessonKeys[id]
          api.learn?.(lastLesson)
        }
      },260)
    }
  }
  function playDuet(){
    cancel()
    mode='duet';answer=[]
    pattern=exercises[level]
    panel()
    const split=pattern.length
    ;[...pattern,...duet].forEach((id,i)=>after(610+(i<split?offset(i):i)*580,()=>{
      if(i===split)pattern=duet
      flash=i<split?i:i-split
      beat(id)
      renderStaff()
    }))
    after(610+(split+duet.length)*580,()=>{mode='complete';flash=-1;panel()})
  }
  function reset(next='idle'){
    cancel()
    mode=next
    pattern=exercises[level]
    practice=null;partStart=0;pulse=-1
    custom=[];answer=[];extra=0
    panel()
  }
  w.action=op=>{
    if(op==='shuffle'&&mode==='idle'){
      // Keep the timing grid and the set of timbres for each lesson.
      for(let j=level;j<3;j++){
        const row=exercises[j],before=row.join()
        for(let i=row.length-1;i>0;i--){
          const k=Math.floor(Math.random()*(i+1))
          ;[row[i],row[k]]=[row[k],row[i]]
        }
        if(row.join()===before)row.push(row.shift())
      }
      pattern=exercises[level]
      hint=false;reveal=false
      panel()
      note(api.muted()?'换了新句，按谱敲一遍。':'换句听辨 · 先听再敲，点眼睛看落点。')
      return
    }
    if(op==='help'){
      if(memory())reveal=!reveal
      else hint=!hint
      panel();return
    }
    if(op==='slow'){
      slow=!slow
      if(['listen','play','ready'].includes(mode))demo()
      else panel()
    }else if(op==='demo'){
      if(mode==='result'&&!practice&&!custom.length&&!extra&&pattern.every((_,i)=>answer[i]&&!answer[i].issue)){
        // Change only the order when repeating a completed phrase.
        pattern=[...pattern.slice(1),pattern[0]]
      }
      demo()
    }
    else if(op==='next'){level++;reset();demo()}
    else if(op==='part'){
      practice=pattern
      const start=Math.min(lastFailed,pattern.length-2)
      partStart+=start
      pattern=practice.slice(start,start+2)
      slow=true
      demo()
    }else if(op==='full'){pattern=practice;practice=null;partStart=0;demo()}
    else if(op==='free'||op==='record')reset(op)
    else if(op==='jam'){duet=[];reset('jam')}
    else if(op==='listenDuet')playDuet()
    else if(op==='back'||op==='stop')reset()
  }
  w.down=(ray,d)=>{
    if(mode==='listen'||mode==='duet')return
    d.on=w.pick(ray)
    d.stamp=performance.now()
    if(!d.on)return
    if(d.on.id!==0){
      strike(d.on.id,d.on.point,d.stamp)
      d.fired=true
    }
    return 'head'
  }
  w.move=(ray,d,dx,dy)=>{
    if(!d.fired&&Math.hypot(dx,dy)>14){
      strike(2,d.on.point,d.stamp)
      d.fired=true
    }
  }
  w.up=(ray,d)=>{if(d.on&&!d.fired)strike(d.on.id,d.on.point,d.stamp)}
  pads.addEventListener('pointerdown',e=>{
    const b=e.target.closest('[data-hit]')
    if(!b||e.button!==0)return
    e.preventDefault()
    strike(+b.dataset.hit)
  },{signal:api.signal})
  pads.addEventListener('click',e=>{
    const b=e.target.closest('[data-hit]')
    if(b&&e.detail===0)strike(+b.dataset.hit)
  },{signal:api.signal})
  w.key=(key,e)=>{
    const i=keys.indexOf(key.toLowerCase())
    if(i<0)return false
    if(!e.repeat)strike(i)
    return true
  }
  api.motion?.({label:'自由敲 · 轻晃击鼓',shake(){
    if(mode==='free'&&!document.hidden&&!api.signal.aborted&&!document.querySelector('dialog[open]'))strike(freeHit)
  }})
  const pause=()=>{
    if(document.hidden&&['listen','play','duet'].includes(mode))reset()
  }
  document.addEventListener('visibilitychange',pause,{signal:api.signal})
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-ui=sound]'))queueMicrotask(()=>{if(!api.signal.aborted)panel()})
  },{signal:api.signal})
  panel()
  return ()=>{cancel();w.dispose()}
}
