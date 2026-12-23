// Facts and lyric fragments follow the project entries in 非遗项目与文献核对表.md.
// Phrases, rehearsal formations, colours and sounds are original teaching aids.
import {instrumentViews} from './stage-instruments.js'
const act=(title,goal,help)=>({title,goal,help})
export const stageLessons={
  puju:[
    act('文场接腔','横拉板胡，按住吹笛，轻拨三弦','看谱签上的动作，在相应乐器上左右划、长按或轻点。也可以聚焦乐器，按方向键运弓、长按空格吹笛。'),
    act('武场收板','跟着拍点敲鼓板、枣梆和马锣','第一下起拍，游标经过金区时敲下一声。空拍让它自己过去。可切到慢练，失误只重来本行。')],
  sheng:[
    act('点笙听音','让三支练习管的声波对齐','先听参照音，再拖动音高尺。两道声波重合时定音。游戏用声波模拟校音，实际点笙另有专门手法。'),
    act('师徒接句','看管口、听示范，接出三句笙音','先听师父示范，记住发光的管口，再依次按管接句。可重听当前句，按错只重奏这一句。')],
  bloom:[
    act('灯下开花','把日用品和它的特点唱成两句歌','点两个词签互换，把玻璃和油灯灯的唱词各排好。玻璃透亮，灯火只有一点。'),
    act('隔山对唱','沿山间的高低音位，接唱上下句','从左向右，点或划过花苞，再循上句的高低起伏接下句。花开时会响起对应的练习音。')],
  parasol:[
    act('架鼓子亮相','调度打鼓、拉花和扇风三个角色','点两个角色让他们换位。看各位置的动作，打鼓手敲鼓，拉花耍扇，扇风逗趣。练习走位可随场次变化。'),
    act('伞头带队','依次过壹、贰、叁，走遍场地到锣前','从伞头出发，点或划到相邻场地，每格一次。依次经过三个集合点再到锣前。点前一格退回，也可撤步。路线是游戏设计。')],
  suona:[
    act('一气滑音','从起音滑到收音，吹出转折','沿亮线从左往右滑过各音位，声音会随手指高低变化。也能逐点轻触，听相邻音之间怎样连起来。'),
    act('吹打相接','在唢呐声的空隙接上鼓、锣、镲','把打击乐器放到空拍。看相邻吹奏的高低与下方图例，填好后合奏试听。配器规则只用于这次练习。')],
  cymbals:[
    act('文吹合奏','转动吹打谱，让鼓点避开吹奏','逐行左右转动，给每拍安排一个声音。点合奏听本轮配合，遇到重拍或漏拍就调整再试。'),
    act('武吹击钹','听吹奏和鼓声，在空隙合钹','看两片钹靠拢，中心进入金带时合击。下一次速度会变。演奏以吹打配合为主，武吹中还有杂技等绝活。')],
  power:[
    act('四响辨声','听声辨形，配对锣、鼓、铙、镲','翻开练习牌，记住图案和声音，凑齐四种打击乐器。点错后可以再听，再选一对。'),
    act('挎鼓收阵','左右交替敲鼓，接上锣、铙、镲','跟着行进的鼓手，按谱交替点两边鼓槌，再敲金属乐器收尾。左右次序是本次练习设计。')]
}

const arr=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const each=(n,f)=>arr(n,f).join('')
const mix=a=>{
  const b=[...a]
  for(let i=b.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[b[i],b[j]]=[b[j],b[i]]
  }
  return b
}
const key=(k,label,body=label,cls='')=>'<button type="button" class="'+cls+'" data-sm="'+k+'" aria-label="'+label+'">'+body+'</button>'
const strip=body=>'<div class="sm-strip">'+body+'</div>'
export {instrument,performer,studioArt,ensemble,svg,each,key,strip}
const svg=(body,box='0 0 120 120')=>'<svg aria-hidden="true" viewBox="'+box+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>'

export function stageMasters(root,game,api){
  const {id}=game,fifth=api.level===5,lesson=stageLessons[id][+fifth]
  const abort=new AbortController(),timers=new Set()
  let done=false
  const wait=(fn,ms)=>{
    const t=setTimeout(()=>{timers.delete(t);if(!abort.signal.aborted)fn()},ms)
    timers.add(t)
  }
  const on=(el,type,fn)=>el.addEventListener(type,e=>{if(!done)fn(e)},{signal:abort.signal})
  root.innerHTML='<section class="sm sm-'+id+'" data-act="'+api.level+'">'+studioArt()+
    '<div class="sm-frame"><header><small>'+game.city+' · 原创练习</small><h2>'+lesson.title+'</h2><output></output></header>'+
    '<p class="sm-goal">'+lesson.goal+'</p><div class="sm-play"></div><div class="sm-tip" role="status"></div></div></section>'
  const find=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)]
  const board=find('.sm-play'),tip=find('.sm-tip'),meter=find('output')
  const say=(s,warn=false)=>{tip.textContent=s;tip.classList.toggle('warn',warn)}
  const update=(n,total)=>{
    meter.textContent=n+' / '+total
    meter.style.setProperty('--done',n/total*100+'%')
    if(n===total&&!done){
      done=true
      say('收势 · '+lesson.title+'，准备答题')
      wait(()=>api.win('完成了「'+lesson.title+'」的练习。'),660)
    }
  }
  const tap=fn=>on(board,'click',e=>{
    const el=e.target.closest('[data-sm]')
    if(el&&!el.disabled)fn(el.dataset.sm,el,e)
  })
  const sound=ensemble(api,abort.signal)
  const run={puju:[gesture,percussion],sheng:[tuning,echo],bloom:[verse,contour],
    parasol:[dancers,parade],suona:[contour,arrange],cymbals:[wheel,clash],power:[pairs,march]}[id][+fifth]
  run({board,id,api,find,all,wait,on,say,update,tap,sound,signal:abort.signal})
  instrumentViews(board,abort.signal)
  const dispose=()=>{abort.abort();timers.forEach(clearTimeout);timers.clear()}
  api.signal.addEventListener('abort',dispose,{once:true})
  return dispose
}

function studioArt(){
  const gradient=(name,colors,radial=false)=>{
    const tag=radial?'radialGradient':'linearGradient'
    return '<'+tag+' id="sm-'+name+'" '+(radial?'cx=".35" cy=".28" r=".8"':'x2=".85" y2=".35"')+'>'+
      colors.split(' ').map((c,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+c+'"/>').join('')+'</'+tag+'>'
  }
  return '<svg class="sm-inks" width="0" height="0" aria-hidden="true"><defs>'+
    gradient('gold','8d491e ecc267 fff3ab ca7c27 f8d475 885022')+
    gradient('red','662127 b54031 ed8460 cb5038 812523')+
    gradient('jade','15555a 429c8e 9fe2c9 388474 123e47')+
    gradient('hide','fff7d7 fad396 d58c48',true)+gradient('copper','fff6bf dfa342 a25821 f1ba55',true)+
    gradient('wood','4e291d a74e2c e89853 643624')+
    '<pattern id="sm-silk" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 4L4 0L8 4L4 8Z" fill="none" stroke="#fff3a1" opacity=".48"/></pattern></defs></svg>'
}
function drum(){
  return '<path fill="url(#sm-red)" stroke="#602325" d="M16 47Q6 66 18 89Q61 119 102 89Q114 66 104 47Z"/>'+
    '<path d="M16 56Q61 85 104 56M16 86Q61 115 104 86" fill="none" stroke="url(#sm-gold)" stroke-width="4"/>'+
    each(9,i=>'<circle cx="'+(18+10.5*i)+'" cy="'+(62+15*Math.sin(i*Math.PI/8))+'" r="1.85" fill="#ffdf83"/>')+
    '<ellipse cx="60" cy="45" rx="45" ry="20" fill="url(#sm-hide)" stroke="url(#sm-gold)" stroke-width="4"/>'+
    '<ellipse cx="60" cy="45" rx="38" ry="16" fill="none" stroke="#ad5429" stroke-width=".85"/>'+
    '<path d="M46 87Q60 98 74 87L60 82Z" fill="url(#sm-gold)"/>'
}
function brass(name){
  const disc='<ellipse cx="60" cy="60" rx="47" ry="44" fill="url(#sm-copper)" stroke="url(#sm-gold)" stroke-width="5"/>'+
    each(5,i=>'<circle cx="60" cy="60" r="'+(32+i*2)+'" fill="none" stroke="#83451b" opacity=".4"/>')
  if(name==='锣'||name==='马锣')return '<path d="M34 29L60 5L86 29" stroke="#d98b49" fill="none" stroke-width="4"/>'+disc+
    '<circle cx="60" cy="60" r="19" fill="url(#sm-gold)"/><path d="M84 66L111 110" stroke="#be632a" stroke-width="6"/><circle cx="84" cy="66" r="10" fill="url(#sm-red)" stroke="#622829"/>'
  const wide=name==='铙'
  return each(2,i=>'<g transform="translate('+(i?16:-6)+' '+(i?22:-4)+') scale(.87) rotate('+(i?-15:15)+' 60 60)">'+disc+
    '<circle cx="60" cy="60" r="'+(wide?24:14)+'" fill="url(#sm-copper)" stroke="#905029"/>'+
    '<path d="M60 59q-30-15-13-28t13 28q23-21 26 6t-26-6" fill="none" stroke="url(#sm-red)" stroke-width="6"/></g>')
}
const pipes='<path d="M25 84L8 69" stroke="url(#sm-gold)" stroke-width="7"/>'+
  [45,27,14,5,10,19,36,15,8,28,43].map((y,i)=>'<g transform="translate('+(26+6.5*i)+' '+y+')"><rect width="7" height="'+(93-y)+'" rx="1" fill="url(#sm-gold)"/><ellipse cx="3.5" cy="1" rx="3.2" ry="1.2" fill="#401f1c"/><path d="M.5 11H6M.5 14H6" stroke="#7e3d24"/></g>').join('')+
  '<path d="M21 76Q63 86 101 76L95 99Q61 124 27 99Z" fill="url(#sm-wood)" stroke="#542714"/><path d="M22 78Q60 92 100 78M26 97Q60 116 96 97" fill="none" stroke="url(#sm-gold)" stroke-width="4"/><path d="M32 54H93M32 59H93" stroke="#94422a" stroke-width="2"/>'
function instrument(name){
  let body
  if(name==='板胡'||name==='三弦'){
    const bow=name==='板胡'
    body='<g transform="rotate('+(bow?12:24)+' 60 60)"><path d="M61 91V13Q61 8 51 8" stroke="url(#sm-wood)" stroke-width="9" fill="none"/>'+
      (bow?'<ellipse cx="58" cy="91" rx="21" ry="19" fill="url(#sm-wood)"/><circle cx="63" cy="91" r="17" fill="url(#sm-hide)" stroke="#74371c" stroke-width="2"/>':
      '<rect x="35" y="65" width="50" height="46" rx="15" fill="url(#sm-wood)"/><rect x="39" y="68" width="42" height="40" rx="13" fill="#8a8050"/><rect x="39" y="68" width="42" height="40" rx="13" fill="url(#sm-silk)"/>')+
      each(bow?2:3,i=>'<path d="M'+(i===1&&!bow?47:58)+' '+(13+6*i)+'h17" stroke="#e2a45e" stroke-width="4"/><path d="M'+(59+i*3)+' 13v94" stroke="#fff3c1" stroke-width="1.1"/>')+
      '<path d="M54 91H69" stroke="#633822" stroke-width="3"/></g>'+
      (bow?'<g class="sm-bow"><path d="M12 59Q57 51 109 67L104 76L12 59" fill="none" stroke="#ffcc77" stroke-width="2"/><path d="M108 72L89 69" stroke="#9f4d2b" stroke-width="6"/></g>':'')
  }else if(name==='笛'||name==='唢呐'){
    const horn=name==='唢呐'
    body='<g transform="rotate('+(horn?41:-34)+' 60 60)">'+
      (horn?'<path d="M0 57L7 58V62L0 63Z" fill="#b28c48"/><path d="M6 60H25" stroke="url(#sm-gold)" stroke-width="4"/><ellipse cx="14" cy="60" rx="2.3" ry="11" fill="url(#sm-gold)" stroke="#916927"/><path d="M21 55L82 51V69L21 65Z" fill="url(#sm-wood)" stroke="#642f21"/>'+
        each(8,i=>'<path d="M'+(23+i*7.6)+' '+(55-i*.5)+'v'+(10+i)+'" stroke="#d7a352" stroke-width="1.4"/>'):
        '<rect x="1" y="54" width="114" height="12" rx="2" fill="url(#sm-gold)"/><path d="M5 54v12M10 54v12M108 54v12" stroke="#762c1a" stroke-width="3"/>')+
      each(7,i=>'<circle cx="'+((horn?27:21)+i*(horn?7.6:11))+'" cy="59" r="2.5" fill="#241517"/>')+
      (horn?'<path d="M79 52Q100 52 111 32H116V88H111Q100 68 79 68Z" fill="url(#sm-gold)" stroke="#92612f"/><ellipse cx="114" cy="60" rx="5" ry="28" fill="#6d361d" stroke="#ffda81" stroke-width="2"/>':
        '<path d="M60 65Q54 83 45 105L57 107Z" fill="url(#sm-red)"/><circle cx="57" cy="76" r="5" fill="url(#sm-gold)"/>')+'</g>'
  }else if(name==='枣梆'){
    body='<g transform="rotate(18 60 60)"><rect x="34" y="12" width="26" height="97" fill="url(#sm-wood)" rx="8"/><path d="M34 22H60M34 96H60" stroke="#edb667" stroke-width="3"/></g><rect x="70" y="22" width="14" height="83" rx="6" fill="url(#sm-wood)" transform="rotate(-24 77 63)"/>'
  }else if(name==='鼓板'){
    body='<ellipse cx="51" cy="72" rx="40" ry="23" fill="url(#sm-wood)"/><ellipse cx="51" cy="65" rx="40" ry="23" fill="url(#sm-hide)"/><ellipse cx="51" cy="65" rx="12" ry="7" fill="#b57539"/><path d="M8 13L50 65M74 8L49 63" stroke="#f7bc68" stroke-width="4"/><g transform="rotate(14 96 60)"><rect x="85" y="26" width="20" height="74" rx="4" fill="url(#sm-wood)"/><path d="M84 37H107M84 46H107" stroke="#c63d22" stroke-width="4"/></g>'
  }else if(name==='笙')body=pipes
  else if(name==='鼓')body=drum()
  else body=brass(name)
  return svg(body).replace('<svg ','<svg data-instrument="'+name+'" ')
}
function ensemble(api,signal){
  let bus
  signal.addEventListener('abort',()=>bus?.disconnect(),{once:true})
  const voices={板胡:[394,2.01,.4],笛:[586,2,.48],三弦:[293,2.01,.3],笙:[392,3,.43],歌:[330,2,.45],唢呐:[524,3,.35],
    鼓板:[198,2.64,.15],鼓:[110,1.62,.28],枣梆:[606,2.81,.12],锣:[280,1.51,.54],马锣:[376,1.5,.4],铙:[450,2.44,.68],镲:[760,2.3,.4],钹:[630,2.1,.47]}
  return (voice,hz,to)=>{
    if(signal.aborted||api.muted?.())return
    const [freq,ratio,len]=voices[voice]
    hz=hz||freq
    const melodic=['板胡','笛','笙','歌','唢呐'].includes(voice)
    if(!api.audio||!window.AudioContext)return api.tone(hz,len,.07)
    const ctx=api.audio(),t=ctx.currentTime
    if(!bus){bus=ctx.createGain();bus.connect(ctx.destination)}
    ;[1,ratio,ratio+1.06,ratio*2.4].forEach((mult,i)=>{
      const gain=ctx.createGain(),o=ctx.createOscillator(),p=gain.gain,end=t+len*(1-.1*i)
      o.frequency.setValueAtTime(hz*mult,t)
      if(to||voice==='鼓')o.frequency.exponentialRampToValueAtTime((to||hz*.72)*mult,t+len*.5)
      const peak=(i?.03/i:.089)*(voice==='笛'&&i?.3:1)
      p.setValueAtTime(0,t)
      p.linearRampToValueAtTime(peak,t+(melodic?.025:.003))
      if(melodic)p.linearRampToValueAtTime(.64*peak,t+len*.54)
      p.exponentialRampToValueAtTime(.00001,end)
      o.connect(gain).connect(bus)
      o.start(t);o.stop(end)
    })
  }
}

const line=(list,pos)=>'<div class="sm-line">'+list.map((v,i)=>'<span class="'+(i<pos?'played':i===pos?'next':'')+'">'+v+'</span>').join('')+'</div>'
const band=(names,labels=names)=>'<div class="sm-band">'+names.map((v,i)=>key(i,v,instrument(v)+'<b>'+labels[i]+'</b>')).join('')+'</div>'
function gesture({board,on,find,all,say,update,sound}){
  const names=['板胡','笛','三弦'],verbs=['右拉','长吹','轻拨','左拉']
  const seq=[0,1,2,3,2,1,0,3]
  let i=0,hold
  board.innerHTML='<div class="sm-row"></div>'+band(names,['板胡 · 横划','笛 · 长按','三弦 · 轻点'])
  const draw=()=>{
    find('.sm-row').innerHTML=line(verbsForRow(),i%4)
    update(i,seq.length)
  }
  const verbsForRow=()=>seq.slice(i>=4?4:0,i>=4?8:4).map(v=>verbs[v])
  const tip=()=>['向右划过板胡','按住笛，等金条走满再松手','轻点三弦','向左划过板胡'][seq[i]]
  draw();say(tip())
  const begin=(el,pointer,x)=>{
    if(hold)return
    if(pointer!=null)el.setPointerCapture(pointer)
    hold={el,pointer,start:performance.now(),x}
    el.classList.add('sm-playing')
    if(el.dataset.sm==='1')sound('笛')
  }
  const release=()=>{
    hold?.el.classList.remove('sm-playing')
    hold=null
  }
  function finish(x,forced=false){
    if(!hold)return
    const {start,el}=hold,k=+el.dataset.sm,dx=x-hold.x,d=performance.now()-start
    release()
    if(k!==1)sound(names[k])
    const command=k===0?dx>18?0:dx< -18?3:-1:k===1&&d<340&&!forced?-1:k
    if(command!==seq[i])return say('这一声要'+tip()+'。',true)
    i++
    if(i<seq.length)say((i===4?'下半句 · ':'')+tip())
    draw()
  }
  all('.sm-band button').forEach(el=>{
    on(el,'contextmenu',e=>e.preventDefault())
    on(el,'pointerdown',e=>{if(!e.button)begin(el,e.pointerId,e.clientX)})
    on(el,'pointerup',e=>{if(e.pointerId===hold?.pointer)finish(e.clientX)})
    on(el,'pointercancel',release)
    on(el,'lostpointercapture',()=>{if(hold?.pointer!=null)release()})
    on(el,'blur',()=>{if(hold?.el===el)release()})
    on(el,'keydown',e=>{
      if(e.key===' '||e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault()
        if(!e.repeat)begin(el,null,0)
      }
    })
    on(el,'keyup',e=>{
      if(hold?.el===el)finish(e.key==='ArrowLeft'?-30:e.key==='ArrowRight'?30:0)
    })
    on(el,'click',e=>{
      if(!e.detail&&!hold){begin(el,null,0);finish(seq[i]===3?-30:30,true)}
    })
  })
}
function percussion({board,find,all,wait,tap,say,update,sound}){
  const names=['鼓板','枣梆','马锣'],bars=[[0,1,-1,1,2],[0,1,0,-1,2,1]]
  let bar=0,p=0,beat=780,begin=0,generation=0
  board.innerHTML='<div class="sm-row"></div><div class="sm-bar"></div>'+band(names)+strip(key('tempo','切换速度','切换慢练'))
  const row=()=>bars[bar]
  function draw(){
    find('.sm-row').innerHTML=line(row().map(k=>names[k]||'休'),p)
    const progress=bar?4:0
    update(progress+row().slice(0,p).filter(i=>i>=0).length,9)
  }
  function reset(text,wrong){
    generation++;p=0
    find('.sm-bar').innerHTML=''
    say(text,wrong);draw()
  }
  function cue(){
    const start=performance.now(),delta=begin+p*beat-start
    find('.sm-bar').innerHTML='<i style="animation-duration:'+beat+'ms;animation-delay:'+(delta-beat)+'ms"></i>'
    const mark=generation,step=p,rest=row()[p]<0
    wait(()=>{
      if(mark!==generation||p!==step)return
      if(!rest)return reset('落拍了，重新敲鼓板起拍。',true)
      p++;draw();cue()
    },Math.max(0,delta+(rest?0:.36*beat)))
    say(rest?'留出空拍，看下一拍再接。':'光点进入金区时敲'+names[row()[p]]+'。')
  }
  reset('敲鼓板起拍，遇到「休」就等一拍。')
  tap((k,el)=>{
    if(k==='tempo'){
      beat=beat===780?1180:780
      el.textContent=beat===780?'切换慢练':'恢复原速'
      return reset((beat===780?'原速':'慢练')+' · 敲鼓板开始这一行。')
    }
    const now=performance.now()
    sound(names[k])
    const diff=now-begin-p*beat
    if(+k!==row()[p])return reset((row()[p]===-1?'休要留空':'这一声是'+names[row()[p]])+'，重新起拍。',true)
    if(p&&Math.abs(diff)>beat*.35)return reset((diff<0?'抢拍':'落拍')+'了，从这行重来。',true)
    if(!p)begin=now
    p++;draw()
    if(p<row().length)return cue()
    generation++
    if(bar===0){bar++;reset('第一行合拍。敲鼓板，再接六拍。')}
  })
}

function tuning({board,find,tap,on,say,sound,update}){
  const pitches=[329.63,392,493.88],targets=[-4,7,2],offsets=[8,-6,-8]
  let i=0
  board.innerHTML='<div class="sm-tuner">'+instrument('笙')+'<div><b></b>'+svg('<path class="sm-reference"/><path class="sm-frequency"/>','0 0 240 100')+'</div></div>'+
    '<div class="sm-slider">低<input aria-label="调节笙管音高" type="range" min="-10" max="10">高</div>'+
    strip(key('hear','听参照音','听参照音')+key('set','定音','定音','sm-primary'))
  const slider=find('input')
  const wave=v=>'M'+arr(121,x=>(x*2)+','+(50-34*Math.sin(x/120*Math.PI*2*(3+v*.12))).toFixed(2)).join('L')
  const play=()=>sound('笙',pitches[i]*2**((slider.value-targets[i])/24))
  const compare=()=>{
    const diff=slider.value-targets[i]
    find('.sm-tuner b').textContent='第 '+(i+1)+' 管 · '+(diff>0?'偏高':diff<0?'偏低':'合音')
    find('.sm-frequency').setAttribute('d',wave(+slider.value))
    say(diff?'白线随音高尺变化，和金线重合时定音。':'声波重合，按「定音」收下这一声。')
  }
  const draw=()=>{
    slider.value=offsets[i]
    find('.sm-reference').setAttribute('d',wave(targets[i]))
    compare();update(i,3)
  }
  draw()
  on(slider,'input',compare)
  on(slider,'change',play)
  tap(k=>{
    if(k==='hear')return sound('笙',pitches[i])
    if(+slider.value!==targets[i])return say('还没合音，向'+(slider.value>targets[i]?'左调低':'右调高')+'一点。',true)
    play()
    if(++i<3)draw()
    else update(3,3)
  })
}
function echo({board,find,all,wait,tap,say,sound,update}){
  const seq=[[0,2,1],[1,0,1,2],[2,1,0,2,1]]
  const labels=['低','中','高']
  let n=0,i=0,busy=false,ready=false
  board.innerHTML='<div class="sm-row"></div><div class="sm-reeds">'+labels.map((v,k)=>key(k,v,instrument('笙')+'<b>'+v+'</b>')).join('')+'</div>'+strip(key('hear','听示范','听示范','sm-primary'))
  const pads=all('.sm-reeds button')
  const draw=()=>{
    find('.sm-row').innerHTML=line(seq[n].map((k,j)=>j<i?labels[k]:'·'),i)
    update([0,3,7][n]+i,12)
  }
  function soundKey(k){
    sound('笙',[330,392,494][k]);pads[k].classList.add('sm-lit')
    wait(()=>pads[k].classList.remove('sm-lit'),320)
  }
  function hear(){
    busy=true;i=0;draw()
    say('师父示范 · 记住亮起的音位。')
    seq[n].forEach((k,j)=>wait(()=>soundKey(k),j*520))
    wait(()=>{busy=false;ready=true;say('轮到你接句。忘了可以再听。')},seq[n].length*520)
  }
  draw();say('点「听示范」，看三管怎样交替发声。')
  tap(k=>{
    if(busy)return say('听完这句，再来接奏。')
    if(k==='hear'||!ready)return hear()
    soundKey(+k)
    if(+k!==seq[n][i]){
      say('第 '+(i+1)+' 声是「'+labels[seq[n][i]]+'」，本句重奏。',true)
      i=0;draw();return
    }
    i++;draw()
    if(i===seq[n].length&&n<2){
      n++;i=0;ready=false;draw()
      say('接得好。听下一句，增加一个音。')
    }
  })
}

const flower=svg(each(6,i=>'<ellipse cx="60" cy="34" rx="18" ry="25" fill="url(#sm-hide)" stroke="#fea463" stroke-width="2" transform="rotate('+i*60+' 60 60)"/>')+'<circle cx="60" cy="60" r="18" fill="url(#sm-red)"/>')
const glass=svg('<rect x="24" y="14" width="72" height="92" rx="3" fill="url(#sm-jade)" stroke="url(#sm-wood)" stroke-width="9"/><path d="M32 60L68 20M63 93L93 58" stroke="#fff" stroke-width="6" opacity=".72"/><path d="M60 17V106M27 59H95" stroke="#714531" stroke-width="6"/>')
const lamp=svg('<path d="M59 48Q35 33 61 6Q61 17 70 23Q82 43 59 48" fill="url(#sm-gold)"/><path d="M59 46Q48 38 61 24Q71 42 59 46" fill="white"/><path d="M60 43L63 57" stroke="#302215" stroke-width="4"/><path d="M18 54H102Q99 72 69 78L67 94Q87 96 96 108H25Q36 95 54 94L52 78Q24 73 18 54" fill="url(#sm-jade)" stroke="url(#sm-gold)" stroke-width="4"/>')
function verse({board,tap,say,update,sound}){
  const words=['玻璃','开花','里外明','油灯灯','开花','一点明']
  const tiles=[4,5,3,2,0,1].map(k=>words[k])
  let from=-1
  function draw(){
    board.innerHTML=each(2,r=>'<div class="sm-verse">'+[glass,lamp][r]+each(3,j=>{
      const k=r*3+j
      return key(k,tiles[k],tiles[k],k===from?'sm-selected':words[k]===tiles[k]?'sm-good':'')
    })+'</div>')
    update(words.filter((v,j)=>v===tiles[j]).length,6)
  }
  draw();say('先点一个词，再点另一个互换。绿签已经唱对。')
  tap(k=>{
    k=+k;sound('歌',[330,392,494][k%3])
    if(from<0){from=k;say('已选「'+tiles[k]+'」，再点一签交换。')}
    else{
      ;[tiles[k],tiles[from]]=[tiles[from],tiles[k]]
      from=-1
      say(tiles[0]!==words[0]?'上排画的是玻璃窗。':tiles[2]!==words[2]?'玻璃透亮，里外都看得见。':'看灯芯，火苗只有一点。')
    }
    draw()
  })
}
function contour({id,board,all,find,on,say,update,sound}){
  const singing=id==='bloom'
  const patterns=singing?[[0,2,1,2,1,0],[0,2,1,2,1,0]]:[[0,1,2,1,0],[2,1,0,1,2,1],[0,1,2,2,1,0]]
  const names=['低','中','高'],hz=singing?[293,392,587]:[440,554,659]
  let i=0,r=0,last=0,count=0
  const total=patterns.flat().length
  const goal=()=>singing?r?'下句 · 唱回上句的起伏':'上句 · 从低音跳到高音':'第 '+(r+1)+' 句 · '+['先升后降','先降再升','高音留一留'][r]
  function draw(){
    const a=patterns[r],n=a.length
    board.innerHTML='<div class="sm-voice">'+(singing?r?lamp:glass:instrument('唢呐'))+goal()+'</div>'+
      '<div class="sm-contour" style="--count:'+n+'">'+
      '<svg aria-hidden="true" viewBox="0 0 600 300" preserveAspectRatio="none"><path fill="none" vector-effect="non-scaling-stroke" stroke="#efcb77" stroke-width="3" stroke-dasharray="6 6" d="M'+a.map((y,x)=>(x+.5)*600/n+','+(250-100*y)).join('L')+'"/></svg>'+
      each(n,x=>each(3,y=>key(x+'-'+y,'第'+(x+1)+'拍'+names[y]+'音','<span>'+names[y]+'</span>',a[x]===y?'sm-way':'')))+'</div>'
    find('.sm-way').classList.add('sm-current')
    say(singing?'依次唱过线上花苞，可以滑也可以点。':'从左边亮点起音，沿线滑过各个音位。')
  }
  draw();update(0,total)
  function play(el,sliding){
    if(!el||!board.contains(el)||el.classList.contains('sm-good'))return
    const [x,y]=el.dataset.sm.split('-').map(Number),a=patterns[r]
    if(x!==i||y!==a[i]){
      if(!sliding)say('第 '+(i+1)+' 声在「'+names[a[i]]+'」音，跟住金点。',true)
      return
    }
    const value=hz[y]
    if(singing)sound('歌',value)
    else sound('唢呐',i?last:value,value)
    last=value
    el.classList.remove('sm-current');el.classList.add('sm-good')
    if(singing)el.innerHTML=flower
    i++;count++
    if(i<a.length){
      all('.sm-way')[i].classList.add('sm-current')
      say((singing?'接唱':'滑到')+' · '+names[a[i]]+'音')
    }else if(r+1<patterns.length){i=0;r++;draw()}
    update(count,total)
  }
  swipes(on,board,play)
}
function swipes(on,board,hit){
  let active=null
  on(board,'pointerdown',e=>{
    const el=e.target.closest('[data-sm]')
    if(!el||active!=null||e.button)return
    e.preventDefault()
    active=e.pointerId
    board.setPointerCapture(active)
    hit(el,false)
  })
  on(board,'pointermove',e=>{
    if(e.pointerId===active&&e.buttons)hit(document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-sm]'),true)
  })
  on(board,'lostpointercapture',()=>{active=null})
  on(board,'pointerup',()=>{active=null})
  on(board,'pointercancel',()=>{active=null})
  on(board,'click',e=>{
    const el=e.target.closest('[data-sm]')
    if(el&&!e.detail)hit(el,false)
  })
}
function arrange({board,all,find,wait,tap,say,update,sound}){
  const a=[0,2,1,0],filled=[],names=['鼓','锣','镲'],pitch=['低','中','高']
  let active=0,busy=false
  function draw(){
    board.innerHTML='<div class="sm-winds">'+a.map((v,j)=>'<span>'+instrument('唢呐')+pitch[v]+'</span>'+
      key('pick'+j,'第'+(j+1)+'处',names[filled[j]]||'＋',j===active?'sm-selected':'')).join('')+'</div>'+
      band(names,names.map((name,i)=>pitch[i]+'接'+name))+strip(key('play','合奏试听','合奏试听','sm-primary'))
    update(a.filter((v,j)=>filled[j]===v).length,5)
  }
  draw();say('金框里接打击声，低音接鼓，中音接锣，高音接镲。')
  tap(k=>{
    if(busy)return say('正在合奏，听完这一句。')
    if(k.startsWith('pick')){active=+k.slice(4);draw();say('为第 '+(active+1)+' 处选伴奏。');return}
    if(k==='play'){
      const free=a.findIndex((_,j)=>filled[j]==null)
      if(free>=0){active=free;draw();return say('还有空拍，先选一件打击乐器。',true)}
      busy=true
      const beats=[...find('.sm-winds').children]
      beats.forEach((el,j)=>wait(()=>{
        el.classList.add('sm-lit')
        if(j%2)sound(names[filled[(j-1)/2]])
        else sound('唢呐',[392,494,587][a[j/2]])
        wait(()=>el.classList.remove('sm-lit'),270)
      },j*310))
      return wait(()=>{
        busy=false
        active=a.findIndex((v,j)=>v!==filled[j])
        if(active<0)return update(5,5)
        draw();say('第 '+(active+1)+' 处是'+pitch[a[active]]+'音，试着接'+names[a[active]]+'。',true)
      },2480)
    }
    filled[active]=+k;sound(names[k])
    active=a.findIndex((_,j)=>filled[j]==null)
    say(active<0?'点「合奏试听」，听完整句。':'点任意格可以重新配器。')
    draw()
  })
}

function performer(role){
  const fan=role===1,clown=role===2,leader=role===3
  const outer=fan?'jade':clown?'gold':'red'
  const parasol='<path d="M58 68L58 2" stroke="#cf985c" stroke-width="3"/><path d="M12 21L58 2L106 21Q59 29 12 21Z" fill="url(#sm-red)" stroke="#e9b955" stroke-width="2"/>'+
    each(6,i=>'<path d="M58 4L'+(16+i*17)+' 21v5" stroke="#ffde72" stroke-width="1.5"/>')
  const hat=fan?'<circle cx="59" cy="18" r="10" fill="#192126"/><circle cx="42" cy="23" r="6" fill="#df4333"/>':'<path d="M40 28Q40 11 58 14L78 13L79 28Z" fill="url(#sm-'+(clown?'jade':'red')+')"/><path d="M39 26H80" stroke="#f3c573" stroke-width="4"/>'
  const cheeks='<path d="M47 37q3-4 7 0M64 37q3-4 8 0" stroke="#2b1b18" fill="none" stroke-width="2.8" stroke-linecap="round"/><circle cx="46" cy="42" r="2.5" fill="#e98760"/><circle cx="71" cy="42" r="2.5" fill="#e98760"/><path d="M54 46Q59 51 65 46" stroke="#953124" stroke-width="2" fill="none"/>'
  const head='<circle cx="59" cy="32" r="21" fill="#1b2027"/><ellipse cx="59" cy="37" rx="17" ry="16" fill="url(#sm-hide)"/>'+hat+
    (clown?'<path fill="#fffbec" d="M44 29Q60 34 74 29L64 44H54Z"/>':'')+cheeks
  const prop=fan?'<path d="M94 53L78 22Q95 11 112 27Z" fill="url(#sm-red)" stroke="#ffce76" stroke-width="2"/>'+each(5,i=>'<path d="M94 53L'+(79+i*8)+' 23" stroke="#e3b762"/>'):
    clown?'<path d="M21 56Q5 32 17 20Q25 26 31 41Z" fill="url(#sm-red)" stroke="#ebc565" stroke-width="2"/>':
      leader?'':'<path d="M43 54L82 84M77 54L38 84" stroke="#542b1e" stroke-width="7"/><path d="M43 54L82 84M77 54L38 84" stroke="#ffbb43" stroke-width="3"/><g transform="translate(22 48) scale(.62 .56)">'+drum()+'</g><path d="M22 47L40 74M98 48L80 74" stroke="#7b411e" stroke-width="4"/><path d="M22 47L40 74M98 48L80 74" stroke="#e8c064" stroke-width="2"/>'
  return '<g data-role="'+['打鼓','拉花','扇风','伞头'][role]+'" transform="'+(leader?'translate(7 13) scale(.88)':'')+'"><path d="M47 82L33 109M71 85L86 109" stroke="#173849" stroke-width="14"/><path d="M22 111H38M81 111H98" stroke="#1a2027" stroke-width="9" stroke-linecap="round"/>'+
    '<path d="M42 54L23 43L13 59L38 75L29 93Q58 103 89 93L83 75L106 57L96 42L76 54L59 47Z" fill="url(#sm-'+outer+')" stroke="#ffe2a4" stroke-width="2"/>'+
    '<path d="M44 55L75 89M71 51L48 74M36 81H82" stroke="#f8d46a" stroke-width="4"/><circle cx="21" cy="47" r="6" fill="#ecc282"/><circle cx="97" cy="46" r="6" fill="#ecc282"/>'+head+prop+'</g>'+(leader?parasol:'')
}
function dancers({board,say,update,tap,sound}){
  const acts=['敲鼓','耍扇','逗趣'],names=['打鼓','拉花','扇风']
  const order=[[0,1,2],[2,0,1],[1,2,0]]
  const roles=[2,0,1]
  let scene=0,selected=-1
  const draw=()=>{
    board.innerHTML='<div class="sm-cast">'+roles.map((v,j)=>key(j,names[v],'<i>'+acts[order[scene][j]]+'</i>'+svg(performer(v))+'<b>'+names[v]+'</b>',j===selected?'sm-selected':v===order[scene][j]?'sm-good':'')).join('')+'</div>'
    update(scene,3)
  }
  draw();say('看上面的动作，点两个角色交换站位。')
  tap(k=>{
    k=+k
    const role=roles[k]
    sound(['鼓','笛','枣梆'][role])
    if(selected<0){selected=k;say(names[role]+'负责'+acts[role]+'，请再点一个位置。')}
    else{
      ;[roles[k],roles[selected]]=[roles[selected],roles[k]]
      selected=-1
      if(roles.every((v,j)=>v===order[scene][j])){
        if(++scene===3)return update(3,3)
        say('这场齐了，下一场换位再亮相。')
      }else say('绿边就位，看看还有谁要换位。')
    }
    draw()
  })
}
function parade({board,on,find,all,say,update,sound}){
  const path=[0]
  const routes=[
    [0,1,2,3,7,6,5,4,8,9,10,11],[0,1,5,4,8,9,10,6,2,3,7,11],
    [0,4,8,9,5,1,2,3,7,6,10,11],[0,4,8,9,10,6,5,1,2,3,7,11]
  ]
  const route=routes[Math.floor(Math.random()*routes.length)]
  const stops=[2,5,8].map(i=>route[i+Math.floor(Math.random()*2)])
  const names=['壹','贰','叁']
  const next=()=>stops.findIndex(i=>!path.includes(i))
  const near=(a,b)=>Math.abs(a%4-b%4)+Math.abs(Math.floor(a/4)-Math.floor(b/4))===1
  board.innerHTML='<div class="sm-parade">'+each(12,i=>key(i,'场地'+(i+1)))+'</div>'+strip(key('undo','撤步','撤步')+key('start','回到起点','回到起点'))
  function draw(){
    all('.sm-parade button').forEach((el,i)=>{
      const rank=path.indexOf(i),behind=path.length-1-rank
      const forward=near(i,path.at(-1))&&rank<0&&!(i===11&&path.length<11)
      el.className=rank>=0?'sm-good':forward?'sm-current':''
      const k=stops.indexOf(i)
      el.innerHTML=rank>=0?behind<4?svg(performer([3,0,1,2][behind])):'<span>'+ (rank+1)+'</span>':i===11?instrument('锣'):k<0?'<i></i>':'<strong style="font-size:22px;color:'+(k===next()?'#ffe28d':'#f2cfb6')+'">'+names[k]+'</strong>'
    })
    find('[data-sm=undo]').disabled=path.length===1
    if(!find('.sm-current')&&path.length<12)say('这条路走不通，撤一步换个方向。',true)
    update(path.length-1,11)
  }
  draw();say('先过壹，再过贰、叁。队伍不走回头路。')
  swipes(on,board,(el,sliding)=>{
    if(!el||!board.contains(el))return
    const k=el.dataset.sm,n=+k,last=path.at(-1)
    if(k==='undo'||k==='start'){
      if(sliding)return
      path.length=k==='start'?1:Math.max(1,path.length-1)
    }else if(last===n)return
    else if(path.at(-2)===n){path.pop()}
    else if(!path.includes(n)&&stops.includes(n)&&stops.indexOf(n)!==next())return say('先到「'+names[next()]+'」集合，再往下走。',true)
    else if(!near(last,n)||path.includes(n)||n===11&&path.length<11){
      if(!sliding)say(n===11?'还有空地没走，最后再到锣前。':'走相邻的金框，点前一格撤步。',true)
      return
    }else path.push(n)
    sound(path.length%2?'鼓':'枣梆')
    say('走过 '+path.length+' 格，'+(next()<0?'走完空地去锣前。':'下一站「'+names[next()]+'」。'))
    draw()
  })
}

function wheel({board,tap,say,update,sound,wait,find,api}){
  const rows=[[1,0,1,1,0,0],[0,1,0,0,0,0],[1,1,0,0,0,0]]
  const names=['唢呐','鼓','锣']
  let busy=false
  const counts=()=>arr(6,j=>rows.reduce((n,row)=>n+row[j],0))
  function draw(){
    board.innerHTML='<div class="sm-score">'+rows.map((row,k)=>'<div>'+instrument(names[k])+
      key('l'+k,names[k]+'向左',api.icon('ChevronLeft',19))+
      row.map(v=>'<i>'+ (v?names[k]:'·')+'</i>').join('')+
      key('r'+k,names[k]+'向右',api.icon('ChevronRight',19))+'</div>').join('')+
      '<aside>'+counts().map(v=>'<span class="'+(v===1?'sm-good':'')+'">'+(v===1?'齐':v?'重':'空')+'</span>').join('')+'</aside></div>'+strip(key('play','合奏','合奏','sm-primary'))
    update(counts().filter(v=>v===1).length,7)
  }
  draw();say('用箭头移动整行。每列留一个声音，再合奏。')
  tap(k=>{
    if(busy)return say('听完这一句再调。')
    if(k==='play'){
      busy=true
      const cells=[...find('.sm-score').querySelectorAll('i')]
      counts().forEach((_,i)=>wait(()=>{
        rows.forEach((row,j)=>{
          const cell=cells[j*6+i]
          cell.classList.add('sm-lit')
          wait(()=>cell.classList.remove('sm-lit'),280)
          if(row[i])sound(names[j],j?undefined:[440,554,659,494,587,440][i])
        })
      },330*i))
      return wait(()=>{
        busy=false
        if(counts().every(v=>v===1))return update(7,7)
        say('听到空拍了吗？把重叠的声音转到空列。',true)
      },1980)
    }
    const i=+k[1],row=rows[i]
    if(k[0]==='l')row.push(row.shift())
    else row.unshift(row.pop())
    sound(names[i]);draw()
    say(counts().every(v=>v===1)?'六拍到齐，点「合奏」听听。':'重表示两声相叠，找空列接上。')
  })
}

function clash({board,tap,find,say,update,sound,wait}){
  const times=[1600,1410,1250,1090,950]
  let count=0,begin=0,round=0,slow=false
  const disc=svg('<circle cx="60" cy="60" r="56" fill="url(#sm-gold)" stroke="#874428" stroke-width="3"/>'+
    each(7,i=>'<circle cx="60" cy="60" r="'+(30+3*i)+'" stroke="#a15a29" opacity=".55" fill="none"/>')+
    '<circle cx="60" cy="60" r="24" fill="url(#sm-copper)"/><path d="M57 64Q8 46 27 24T60 64Q110 47 94 24T60 64" stroke="url(#sm-red)" stroke-width="8" fill="none"/>')
  const plate=disc.replace('<svg ','<svg data-instrument="钹" ')
  board.innerHTML='<div class="sm-clash"><div>'+plate+plate+'</div></div>'+strip(key('play','合钹','领奏','sm-primary')+key('tempo','切换速度','慢练'))
  const span=()=>times[count]*(slow?1.55:1)
  function clear(text,bad=false){
    begin=0;round++
    find('.sm-clash').classList.remove('active')
    find('[data-sm=play]').textContent='领奏'
    say(text,bad)
  }
  update(0,5);say('先点领奏，等钹心进入中央金带再合击。')
  tap((k,el)=>{
    if(k==='tempo'){
      slow=!slow;el.textContent=slow?'原速':'慢练'
      return clear('速度已调，点领奏再来。')
    }
    if(!begin){
      const cycle=++round
      const field=find('.sm-clash')
      begin=performance.now()
      field.style.setProperty('--flight',span()+'ms')
      field.classList.add('active')
      el.textContent='合钹'
      sound('唢呐',392,587)
      wait(()=>{if(cycle===round)sound('鼓')},span()*.54)
      wait(()=>{if(cycle===round)clear('错过了，点领奏再试，已合击次数保留。',true)},span()*1.26)
      return say('两片钹心进入金带就合击！')
    }
    const field=find('.sm-clash').getBoundingClientRect()
    const disc=find('.sm-clash svg').getBoundingClientRect()
    const inside=(disc.x+disc.width/2-field.x)/field.width
    if(inside<.395)return clear(performance.now()-begin<span()?'太早了，再等钹心靠近。':'太迟了，重新领奏。',true)
    sound('钹')
    clear('合上了！下一轮更快，点领奏开始。')
    update(++count,5)
  })
}
function pairs({board,tap,say,update,sound}){
  const names=['锣','鼓','铙','镲'],deck=mix([...names,...names])
  let prev=null,close=[],n=0
  board.innerHTML='<div class="sm-pairs">'+deck.map((_,j)=>key(j,'翻开第'+(1+j)+'张','<i>'+['壹','贰','叁','肆','伍','陆','柒','捌'][j]+'</i>')).join('')+'</div>'
  say('点两张牌，听声音，看形状，找出同伴。');update(0,4)
  tap((k,el)=>{
    close.forEach(e=>{e.className='';e.querySelector('span').remove()})
    close=[]
    sound(deck[k])
    if(el===prev)return say('再翻一张，找相同的乐器。')
    el.classList.add('open')
    el.insertAdjacentHTML('beforeend','<span>'+instrument(deck[k])+'<b>'+deck[k]+'</b></span>')
    if(!prev){prev=el;return say('这是'+deck[k]+'，听下一声。')}
    if(deck[prev.dataset.sm]===deck[k]){
      prev.disabled=el.disabled=true
      say('配成一对 · '+deck[k]);update(++n,4)
    }else{close=[prev,el];say('这两声不同，记住位置再翻。',true)}
    prev=null
  })
}
function march({board,find,all,tap,say,sound,update}){
  const phrases=[[0,1,0,2],[1,0,1,3,4],[0,1,0,1,4,3,2]]
  const keys=['左','右','锣','铙','镲']
  let n=0,p=0
  board.innerHTML='<div class="sm-row"></div><div class="sm-drummer">'+
    key(0,'左槌','<b>左槌</b>')+svg(performer(0))+key(1,'右槌','<b>右槌</b>')+'</div>'+
    '<div class="sm-fin">'+keys.slice(2).map((k,j)=>key(j+2,k,instrument(k)+k)).join('')+'</div>'
  const draw=()=>{
    find('.sm-row').innerHTML=line(phrases[n].map(v=>keys[v]),p)
    update([0,4,9][n]+p,16)
  }
  draw();say('点左右鼓槌，遇到锣、铙、镲转到下排。')
  tap(k=>{
    const v=phrases[n][p]
    sound(k<2?'鼓':keys[k])
    if(+k!==v){
      say('第 '+(p+1)+' 声是「'+keys[v]+'」，本阵重来。',true)
      p=0;draw();return
    }
    const hero=find('.sm-drummer>svg')
    hero.style.transform='translateX('+((p%2?1:-1)*6)+'px) rotate('+(+k===0?-6:+k===1?6:0)+'deg)'
    p++
    if(p===phrases[n].length&&n<2){n++;p=0;say('第 '+(n+1)+' 阵 · 这次换一组收尾。')}
    draw()
  })
}
