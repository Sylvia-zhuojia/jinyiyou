import {operaActor,towerLion} from './theatre-actors.js'
import {soloLessons} from './solo.js'
import {collect} from './harvest.js'
import {secondLife} from './second-life.js'
import {secondCraft} from './second-craft.js'
import {tracePlay} from './trace-play.js'
import {musicPractice} from './stage-music.js'
import {alignment} from './register.js'
import {applique} from './applique.js'
import './discovery-game.css'
import {firstCraft,craftTitles} from './first-craft.js'
import {firstLife,lifeTitles} from './first-life.js'
import {firstStage,stageTitles} from './first-stage.js'
const openingTitles={...craftTitles,...lifeTitles,...stageTitles}

// The stretches, cues and target ranges are original exercises, not scores or recipes.
const plans={
  jinju:['长翎舞起来','trace','双翎绕弧','pulse','亮相收势','起身 转身 收势','晋剧表演中有翎子功和帽翅功。今天试试让双翎划出弧线，再一起收稳。'],
  vinegar:['冬捞一瓢','order','醋坊看天晒醋','catch','捞冰留醋','蒸料 发酵 陈酿','清徐酿醋讲究蒸、酵、熏、淋、陈。蒸料、发酵和陈酿是其中三步，冬捞冰就在陈酿时。'],
  copper:['火锅的里子','order','打出锅形','pulse','沿锅口整形','选铜 锤打 磨光','大同铜匠选好铜料，反复加热、锤打，等铜料成形后再磨光。'],
  lacquer:['掌心的秘密','order','漆器成形','trace','掌心推光','做胎 髹漆 推光','先做好器胎，往上涂漆叫“髹漆”。最后，师傅用手掌把漆面推磨出光泽。'],
  puju:['文场谁领奏','memory','文场听音','pulse','梆子催板','板胡 笛子 三弦','文场里，板胡用弓拉，笛子用嘴吹，三弦用手弹。再听听武场的枣梆怎么敲出节拍。'],
  bayi:['出窑辨釉','order','茶盏入窑','align','对照赏釉','制坯 施釉 入窑烧','茶盏制好坯、施上釉，再入窑烧制。窑火中釉面生出细密的纹路，出窑后就能欣赏兔毫纹。'],
  tiger:['虎头鞋的绣法','order','穿针绣虎须','trace','绣虎须','穿针 绣虎须 收针','试着给虎头鞋添一根虎须。把彩线穿进针眼，沿弧线绣出虎须，最后收针。'],
  glass:['热玻璃的脾气','order','吹出杯身','pulse','气泡长大','取料 入模 边吹边转','祁县师傅用空心吹杆挑出热玻璃料，放进模具，边吹气边旋转吹杆，让玻璃均匀成形。'],
  noodles:['面叶像什么','order','揉面作长筒','pulse','面叶飞来','和面 削面 煮面','和好的面揉成长筒，削下一片，落入开水中煮熟。整锅面可以边削边煮。'],
  luchou:['一根丝的来路','order','丝线上经架','weave','织一段平纹','缫丝 整经 织造','从蚕茧引出丝，叫“缫丝”。经过络丝、整经，排好经线，再穿入纬线织造。'],
  blackglaze:['何时刻花','order','坯上刻花','trace','以刀代笔','拉坯 施釉 刻花','平定匠人把泥拉成器坯，施釉后趁坯胎未干刻花。出窑后，黑白相映，花纹格外醒目。'],
  sheng:['点笙听音','memory','听辨三音','pulse','调准笙音','低音 中音 高音','五台山佛乐用工尺谱记谱。这里用三个练习音，先听高低，再试着把笙音调准。'],
  bloom:['什么也能开花','memory','上句起兴','trace','山歌起伏','油灯 玻璃 桃花','开花调常用上下句呼应，旋律偶尔出现大跳，唱出心情的起伏。'],
  lion:['高台贺喜','trace','沿台拾级','pulse','狮子登顶','探头 起跃 定势','天塔狮舞的本领在高台上见分晓，起落之间还要做出漂亮造型。'],
  parasol:['谁在舞扇','trace','扇面开合','memory','架鼓子登场','打鼓 拉花 扇风','打鼓、拉花、扇风是三种角色，丑角扇风还会逗趣。'],
  iron:['铁范用几次','order','铸出犁镜','align','铁范对模练习','制铁范 浇铸 取犁镜','阳城人用铁范浇铸犁镜，一副铁范能反复使用。图中的模具是对位练习用的示意模型。'],
  dough:['面花用什么','order','面花上笼','align','花瓣归心','和面 捏形 蒸熟','面团可以捏出不同的花样，组合在一起就是一份面礼。'],
  fenjiu:['粮食各有用处','order','簸箕选高粱','catch','粮仓分拣','收高粱 选粮 入仓','汾阳杏花村酿酒用高粱，制曲还会用到大麦和豌豆。'],
  liuli:['屋脊的颜色','order','釉色出窑','align','合脊饰','素烧 施釉 彩烧','介休是山西烧制琉璃的地方之一。先素烧成胎，施釉后再入窑彩烧。'],
  print:['门上贴哪幅','order','刻版印画','woodprint','套色对版','刻木版 刷上色 覆纸印','平阳木版年画用木版水印法印制。门画人物造型夸张，墨线和套色共同勾出明快的衣甲。'],
  suona:['谁来领奏','memory','唢呐起调','pulse','长短音收放','低音 中音 高音','晋北鼓吹以唢呐主奏，鼓、锣、镲相互呼应。唢呐能吹出滑音，也能用循环换气保持长音。'],
  cymbals:['文吹和武吹','memory','分辨吹打','pulse','合镲收音','鼓 镲 笙','上党八音会吹打并重。鼓手能轻击、连击、击边，锣和镲也能上下翻动，奏出响亮的声音。'],
  embroidery:['布头变花','order','拼出布花','trace','细针锁边','剪布 堆贴 锁边','高平布贴绣把裁衣余下的彩布剪成花样，堆贴在底布上，最后沿着花样锁边。'],
  lantern:['竹篾撑起的灯','align','灯面合框','trace','灯面描彩','扎架 裱糊 上色','太原横渠村早年的花灯以竹篾作骨、宣纸作面。扎起灯架，再裱糊灯面、绘上花样。'],
  power:['四响还缺谁','memory','锣鼓应答','pulse','齐奏收鼓','锣 鼓 铙','锣、鼓、铙、镲各有音色，合奏时起落整齐，气势才足。']
}

export function discoverSteps(game){
  const p=plans[game.id]
  return [openingTitles[game.id],p[2],soloLessons[game.id]?.title||p[4]]
}

// Short original exercises. Additive partials model bowed/reed tones, struck
// materials use independently decaying, inharmonic modes and filtered noise.
function soundBank(api,signal){
  const running=new Set()
  const shapes={
    banhu:[.043,.32,.095,[1,.72,.47,.42,.31,.25,.17,.11],.24,3.7],
    flute:[.051,.32,.11,[1,.17,.054,.035],.16,5.2],
    sanxian:[.006,.42,.118,[1,.76,.29,.22,.21,.07],.018,1.48],
    sheng:[.044,.36,.094,[1,.44,.31,.09,.13,.05,.11],.12,1],
    suona:[.018,.36,.071,[.6,.85,1,.71,.61,.47,.22,.25,.12],.14,4.4],
    voice:[.042,.37,.095,[1,.62,.29,.09,.16,.13,.07],.27,4.1],
    bang:[.002,.17,.16,[1,.52,.34],.002,1],
    drum:[.004,.39,.23,[1,.51,.19,.1],.006,1],
    gong:[.003,.59,.107,[1,.73,.48,.43,.28],.01,1],
    nao:[.003,.48,.068,[1,.88,.58,.43,.35,.29],.006,1],
    cymbal:[.004,.65,.05,[1,.83,.84,.62,.53,.39,.34],.009,1],
    copper:[.002,.42,.087,[1,.51,.37,.26],.006,1],
    fan:[.06,.22,.025,[1],.05,1],
    splash:[.018,.21,.052,[1,.45],.017,1],
    air:[.044,.45,.04,[1,.19],.12,1]
  }
  const modes={
    drum:[1,1.61,2.33,3.93],bang:[1,1.67,2.49],copper:[1,1.45,2.21,3.52],gong:[1,1.29,1.74,2.32,3.71],
    nao:[1,1.21,1.43,2.33,3.17,4.67],cymbal:[1,1.18,1.48,1.71,2.15,3.1,4.4]
  }
  const noise={flute:[.043,1900],fan:[.31,1160],drum:[.105,650],cymbal:[.22,5800],nao:[.15,3480],air:[.096,840],splash:[.24,1111],suona:[.054,2080]}
  function hush(){
    for(const bus of running)bus.disconnect()
    running.clear()
  }
  signal.addEventListener('abort',hush,{once:true})
  function play(type,freq,duration,when=0,endPitch){
    if(signal.aborted||api.muted?.())return
    if(!api.audio||!window.AudioContext){api.tone(freq,.23);return}
    const ctx=api.audio()
    const [attack,sec,gain,partials,hold,vibrato]=shapes[type]
    const t=ctx.currentTime+when,d=duration||sec
    const bus=ctx.createGain()
    const contour=bus.gain
    contour.setValueAtTime(.0001,t)
    contour.exponentialRampToValueAtTime(gain,t+attack)
    contour.exponentialRampToValueAtTime(gain*.86,t+Math.max(attack+.001,Math.min(hold*d/sec,d*.83)))
    contour.exponentialRampToValueAtTime(.0001,t+d)
    bus.connect(ctx.destination)
    running.add(bus)
    const nodes=[]
    function connect(source,vol){
      const amp=ctx.createGain()
      amp.gain.value=vol
      source.connect(amp).connect(bus)
      source.start(t);source.stop(t+d+.02)
      nodes.push(source)
    }
    partials.forEach((amp,j)=>{
      const f=freq*(modes[type]?.[j]||j+1)
      const osc=ctx.createOscillator()
      const ratio={gong:.85,drum:1.54,sanxian:1.044,suona:.932,voice:.948,splash:2.49}[type]||1
      osc.frequency.setValueAtTime(f*ratio,t)
      osc.frequency.exponentialRampToValueAtTime(f,t+Math.min(.079,d*.47))
      if(endPitch)osc.frequency.exponentialRampToValueAtTime(f*endPitch/freq,t+d*.85)
      if(vibrato>1.1)for(let k=1;k<18;k++)osc.detune.linearRampToValueAtTime(Math.sin(k*1.32)*vibrato*2.15,t+d*k/18)
      connect(osc,amp)
    })
    if(noise[type]){
      const [vol,center]=noise[type]
      const src=ctx.createBufferSource()
      const buf=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*d),ctx.sampleRate)
      const data=buf.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
      src.buffer=buf
      const filter=ctx.createBiquadFilter()
      filter.type='bandpass';filter.frequency.value=center
      const g=ctx.createGain()
      g.gain.value=vol/gain
      src.connect(filter).connect(g).connect(bus)
      src.start(t);src.stop(t+d)
    }
    nodes[0].onended=()=>{bus.disconnect();running.delete(bus)}
    return (fade=.028)=>{
      if(!running.has(bus))return
      contour.cancelScheduledValues(ctx.currentTime)
      contour.setTargetAtTime(.0001,ctx.currentTime,fade/4)
      nodes.forEach(node=>node.stop(ctx.currentTime+fade))
    }
  }
  return {play,hush}
}

const voices={
  puju:[['banhu',392],['flute',523.25],['sanxian',293.66]],
  sheng:[['sheng',261.63],['sheng',329.63],['sheng',392]],
  bloom:[['voice',293.66],['voice',392],['voice',587.33]],
  parasol:[['drum',141],['fan',310],['bang',665]],
  suona:[['suona',392],['suona',493.88],['suona',587.33]],
  cymbals:[['drum',117],['cymbal',1025],['sheng',329.63]],
  power:[['gong',237],['drum',104],['nao',691]]
}

function echoes(ctx){
  return musicPractice(ctx,soundBank(ctx.api,ctx.signal),voices[ctx.game.id])
}

function workshop(canvas,id,art){
  canvas.width=900
  canvas.height=300
  const c=canvas.getContext('2d')
  c.scale(2.5,2.5)
  const green='#17554c',gold='#d3a14f',red='#b53f20',wood='#764525',cream='#fff6cc'
  const oval=(x,y,w,h,color,edge)=>{
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2)
    if(color){c.fillStyle=color;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=2;c.stroke()}
  }
  const stroke=(x,y,a,b,w,color)=>{
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=w;c.strokeStyle=color;c.stroke()
  }
  const label=(text,x,y,color=green)=>{
    c.fillStyle=color;c.textAlign='center';c.font='600 14px sans-serif';c.fillText(text,x,y)
  }
  const path=(s,color,edge,w=2)=>{
    const p=new Path2D(s)
    if(color){c.fillStyle=color;c.fill(p)}
    if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke(p)}
  }
  const picture=(x,y,w)=>{
    if(art?.naturalWidth)c.drawImage(art,x-w/2,y-w/2,w,w)
  }
  const leaf=(x,y,angle)=>{
    c.save();c.translate(x,y);c.rotate(angle)
    path('M-26 0 Q-8 -17 28 0 Q-7 10 -26 0',cream,'#a05c22',1.1)
    c.restore()
  }
  const pot=(x,y)=>{
    c.save();c.translate(x,y)
    path('M-42 0 Q-37 24 0 24 Q37 24 42 0Z','#a6532a',wood)
    oval(0,0,41,10,'#ffbf6b',wood)
    oval(0,-1,38,7,'#f3dd9b')
    for(let j=0;j<7;j++)oval((j-3)*9,-1+2*Math.sin(j*3),3,1.4,cream)
    for(const dx of [-16,4,23]){
      c.save()
      c.translate(dx,0)
      path('M0 -9 Q7 -17 0 -22 Q-6 -28 0 -36',null,'#bed1c5',2)
      c.restore()
    }
    stroke(-50,0,-42,0,6,wood);stroke(42,0,50,0,6,wood)
    c.restore()
  }
  const drum=(x,y)=>{
    c.save();c.translate(x,y)
    path('M-44 0 L-39 26 Q0 41 39 26 L44 0Z',red,wood)
    oval(0,0,44,11,'#f3cd96',wood)
    for(let j=-4;j<5;j++)oval(j*9,16-j*j*.35,2,2,gold)
    c.restore()
  }
  const cymbal=(x,dir)=>{
    c.save();c.translate(x,57);c.scale(dir,1)
    stroke(-40,0,0,0,9,red)
    oval(-8,0,15,14,gold,wood)
    oval(0,0,5,37,'#efbf51',wood)
    c.restore()
  }
  return ({value:t,target:g,n,good,hit,delta=0})=>{
    c.clearRect(0,0,360,120)
    c.lineCap='round'
    const cue=good||hit?green:red
    if(id==='glass'){
      const globe=(f,color,outline)=>{
        const r=14+f*32
        c.save()
        c.translate(180,67);c.scale(r/39,r/39)
        path('M-6 -37 C-31 -30 -39 -15 -39 7 Q-38 40 0 40 Q38 40 39 7 C39 -15 31 -30 6 -37Z',color,outline,2)
        path('M-21 -19 Q-31 -11 -29 5',null,cream,4)
        c.restore()
      }
      stroke(180,6,180,67,10,'#865339')
      stroke(178,6,178,60,2,cream)
      globe(t,'#e87633a8','#b55923')
      c.setLineDash([5,4]);globe(g,null,green);c.setLineDash([])
      label('热玻璃',65,61);label('杯身轮廓',291,61)
    }else if(id==='noodles'){
      pot(70+220*g,90)
      const phase=hit?1:0
      leaf(70+220*t,27+phase*60,.26*Math.sin(t*8))
      for(let j=0;j<n;j++)leaf(25+j*37,110,-.2)
      if(hit)for(let j=-2;j<=2;j++)oval(70+220*g+17*j,70+5*Math.cos(j*2),2,4,'#72b0b4')
    }else if(id==='copper'){
      const X=70+220*t, dent=70+220*g
      path('M46 71 Q66 114 180 114 Q294 114 314 71','#d78b4a',wood)
      oval(180,71,134,15,'#a14823',wood)
      oval(180,70,123,10,'#f9bf77','#7e441b')
      for(let i=0;i<13;i++)oval(84+i*16,96-(i-6)**2*.28,5,2,'#a65027')
      if(!hit)oval(dent,80,23,6,'#74361a',cue)
      stroke(X+47,9,X,hit?72:35,9,wood)
      stroke(X-13,hit?68:35,X+13,hit?68:35,17,green)
      if(hit)stroke(X-20,80,X+20,80,5,cream)
    }else if(id==='lion'){
      const dest=55+250*g
      const ground=102-12*n
      for(let j=0;j<=n;j++){
        const x=55+250*[.33,.57,.82][j],top=102-j*12
        stroke(x-21,top,x-21,115,5,wood);stroke(x+21,top,x+21,115,5,wood)
        stroke(x-25,top,x+25,top,7,j===n?cue:wood)
      }
      const pos=hit?dest:55+250*t
      const lift=hit?0:9+7*Math.sin(t*Math.PI)
      towerLion(c,{x:pos,y:ground-3-lift,scale:.34,time:performance.now()/1000,step:hit?0:t*18,jump:hit?0:.25})
      stroke(pos,ground-9,pos,ground-5,3,cue)
    }else if(id==='jinju'){
      const h=(hit?0:t-g)*50
      const tips=[[74,37-h],[286,37+h]]
      c.setLineDash([3,5]);stroke(36,37,118,37,1,green);stroke(242,37,324,37,1,green);c.setLineDash([])
      operaActor(c,{x:180,y:118,scale:.344,time:performance.now()/1000,turn:h/26,tips,pose:n})
      for(const [x,y] of tips)oval(x,y,4,4,cue,gold)
    }else if(id==='sheng'){
      for(let j=0;j<9;j++){
        const x=50+32*j,y=93-9*j
        stroke(x,y,x,109,j===Math.round(t*8)?14:9,j===Math.round(t*8)?red:gold)
        stroke(x-2,y,x-2,99,2,cream)
        if(j===Math.round(g*8))oval(x,y-8,6,6,green)
      }
      stroke(35,109,321,109,14,green)
      label(delta===0?'两音相合':delta>0?'偏高':'偏低',68,25,cue)
    }else if(id==='cymbals'){
      const gap=hit?5:19+49*(1-t)
      cymbal(180-gap,1);cymbal(180+gap,-1)
      for(let j=0;j<3;j++){
        const spread=(1-t)*(34+7*j)
        if(spread>1)oval(180,57,spread,spread*.61,null,'#c4913e8a')
      }
      label(hit?'止音':'两片镲相合时收音',180,113,cue)
    }else if(id==='suona'){
      picture(38,58,65)
      for(let j=0;j<3;j++){
        const w=[111,239,162][j],y=28+j*31
        stroke(86,y,86+w,y,11,'#bdb8a1')
        if(j<=n)stroke(86,y,86+(j<n?w:239*t),y,10,j===n?cue:green)
        stroke(86+w,y-11,86+w,y+11,3,green)
        label(['短','长','中'][j],68,y+5)
      }
    }else if(id==='puju'){
      stroke(104,86,255,86,22,wood)
      stroke(111,81,248,81,3,gold)
      c.save();c.translate(102,72);c.rotate(-.48*(1-t))
      stroke(0,0,144,0,13,red);stroke(8,-3,133,-3,2,gold)
      c.restore()
      oval(237,78,13,4,good?cream:null,good?gold:null)
    }else{
      drum(180,76)
      for(const s of [-1,1]){
        oval(180+104*s,67,28,28,'#f0b34d',wood)
        oval(180+104*s,67,14,14,null,'#ba722b')
        const y=14+(hit?1:t)*53
        stroke(180+71*s,8,180+15*s,y,8,wood)
        oval(180+15*s,y,8,8,red)
        if(good)oval(180+104*s,67,33,33,null,green)
      }
    }
  }
}

function timing({game,art,api,board,clue,note,b,bad,pop,success,progress,signal,run,later,icon}){
  const id=game.id
  const [line,label,beats,message]={
    jinju:['长翎摆到同一高度时亮相。','亮相','起身 转身 收势','两翎齐平，收势亮相。'],
    copper:['沿着锅沿找凹处，锤头正对凹处时落锤。','落锤','左沿 右沿 中间','三处凹痕已经敲平。'],
    puju:['梆子落下的一刻，跟着敲一声。','敲梆','起板 接板 收板','三声梆子都踩上了板。'],
    glass:['吹气让玻璃鼓起来，贴近虚线就收气。','收气','小杯 中杯 大杯','三个杯身都吹到了合适的大小。'],
    noodles:['面叶飞到锅口正上方时下锅。','下锅','第一片 第二片 第三片','三片柳叶面都落进了锅里。'],
    sheng:['比较两声笙音，调到和绿点对应的音高。','定音','第一管 第二管 第三管','三根笙管都和示范音对上了。'],
    lion:['狮子脚下对准高台时落脚，连上三层。','落脚','第一层 第二层 第三层','三层都落稳，狮子登顶了。'],
    suona:['先短、再长、最后适中，气息到绿线时收住。','收音','短音 长音 适中','三次收音都对准了时长。'],
    cymbals:['听镲声渐弱，两片镲合在一起时收音。','收音','短鸣 长鸣 尾声','三次余音都按时收住了。'],
    power:['槌头落在鼓面的一刻，锣鼓铙镲一齐响。','合奏','起势 齐鸣 收鼓','锣、鼓、铙、镲三次整齐合奏。']
  }[id]
  const {play}=soundBank(api,signal)
  const tuned=id==='sheng',breathe=id==='glass'||id==='suona',strike=['puju','power','cymbals'].includes(id)
  const target=({glass:[.34,.58,.87],copper:[.17,.83,.5],lion:[.33,.57,.82],suona:[111/239,1,162/239],
    sheng:[.375,.75,.5],noodles:[.61,.22,.79],jinju:[.5,.5,.5]})[id]||[1,1,1]
  let n=0,at=0,value=0,ready=false,active=false,pause=false,stopTone,playedAt=-1
  const stage=beats.split(' '),tol={glass:.09,suona:.093,noodles:.149,copper:.089,lion:.1,jinju:.118}
  clue(line)
  progress(0,3)
  const controls=tuned?b('hear','对听',icon('Volume2'))+b('flat','调低',icon('Minus'))+b('pulse',label,label,'dg-hot')+b('sharp','调高',icon('Plus')):
    b('pulse',label,label,'dg-hot')
  board.innerHTML='<canvas class="dg-craft" aria-label="'+line+'"></canvas><div class="dg-playtools">'+controls+'</div>'
  const canvas=board.firstElementChild,draw=workshop(canvas,id,art.querySelector('img'))
  const btn=board.querySelector('[data-dg=pulse]')
  const setButton=text=>{
    btn.textContent=text
    btn.title=text
    btn.setAttribute('aria-label',text)
  }
  const freq=v=>261.63*2**(v*8/12)
  const compare=()=>{
    play('sheng',freq(target[n]),.36)
    play('sheng',freq(value),.36,.48)
  }
  function paint(hit=false){
    const diff=value-target[n]
    ready=(active||tuned)&&Math.abs(diff)<=(tol[id]||.155)
    canvas.dataset.match=ready?'yes':'no'
    canvas.dataset.step=n
    canvas.dataset.change=tuned?String(Math.sign(diff)):'0'
    btn.classList.toggle('dg-ready',ready)
    draw({value,target:target[n],n,good:ready,hit,delta:diff})
  }
  function reset(){
    value=tuned?[.125,1,.25][n]:0
    active=!tuned&&!breathe&&!strike
    pause=false;playedAt=-1
    setButton(breathe?'吹气':strike?'起拍':label)
    at=performance.now()
    note(stage[n]+(tuned?' · 先听目标音，再听当前音。':breathe?' · 吹气后再'+label+'。':strike?' · 起拍后跟着演奏。':''))
    paint()
    if(active)run(move)
  }
  function arrival(){
    if(id==='puju')play('bang',690)
    if(id==='power'){
      play('drum',112)
      play('gong',239)
      play('nao',652)
      play('cymbal',971)
    }
    if(id==='cymbals')stopTone?.()
  }
  function move(now){
    if(signal.aborted||!active||pause||n===3)return
    const period=id==='cymbals'?[890,1450,1180][n]:strike?1250-n*125:breathe?2180:1900-n*120
    const delta=Math.max(0,now-at)/period
    const cycle=Math.floor(delta/2)
    if(strike&&cycle>playedAt){
      playedAt=cycle
      if(id==='cymbals')stopTone=play('cymbal',888,period*.0019)
      else if(id==='power')play('bang',486,.065)
      else play('drum',128,.185)
    }
    const foot=1-Math.abs(delta%2-1)
    value=strike||id==='jinju'?.5-.5*Math.cos(foot*Math.PI):breathe?Math.min(delta,1.12):foot
    if(breathe&&delta>1.2){
      stopTone?.()
      reset()
      bad(id==='glass'?'杯身吹得太大，这回早点收气。':'气息超过了目标，再吹一遍。')
      return
    }
    paint()
    run(move)
  }
  reset()
  return op=>{
    if(pause||n===3)return
    if(tuned&&op!=='pulse'){
      if(op==='hear')return compare()
      value=clamp(value+(op==='sharp'?.125:-.125),0,1)
      play('sheng',freq(value),.38)
      paint()
      note(ready?'音高吻合。':value<target[n]?'这一管还偏低。':'这一管还偏高。')
      return
    }
    if(!active&&!tuned){
      active=true
      at=performance.now()
      setButton(label)
      if(breathe){
        stopTone=id==='glass'?play('air',137,2.65):play('suona',[392,493.88,587.33][n],2.68)
      }
      note(stage[n])
      run(move)
      return
    }
    if(!ready){
      const low=value<target[n]
      const reason={
        copper:low?'锤头还在凹处左边。':'锤头偏右了。',
        lion:low?'还没到台面上方。':'越过高台了。',
        jinju:'两边翎子一高一低，还没齐平。',
        noodles:low?'面叶落在锅左边了。':'面叶飞过锅右边了。',
        sheng:low?'笙音偏低，再升一点。':'笙音偏高，再降一点。',
        glass:low?'杯身还没吹够。':'杯身超过轮廓了。',
        suona:low?'这口气短了。':'这口气长了。'
      }
      if(breathe){stopTone?.();reset()}
      else if(tuned)compare()
      else{
        pause=true
        later(370,()=>{pause=false;run(move)})
      }
      bad(reason[id]||'没碰上这一拍，再等一次起落。')
      return
    }
    stopTone?.()
    if(strike)arrival()
    else if(id==='copper')play('copper',450+n*47)
    else if(id==='noodles')play('splash',421)
    else if(tuned)play('sheng',freq(value),.39)
    else if(id==='jinju'||id==='lion')play('gong',278)
    pause=true
    paint(true)
    pop()
    progress(++n)
    if(n===3)return success(message)
    note(stage[n-1]+' · 好！')
    later(435,reset)
  }
}

import {wovenRows} from './folk-models.js'
function loom({board,clue,note,b,bad,tick,success,progress,signal}){
  clue('这段平纹，纬线一上一下穿过经线。第二行和第一行错开。')
  const count=12
  let n=0
  board.innerHTML='<div class="dg-loom">'+Array.from({length:count},()=>'<i></i>').join('')+'</div><div class="dg-actions">'+b('over','上穿')+b('under','下穿')+'</div>'
  const cells=board.firstElementChild.children
  const weave=wovenRows(board.firstElementChild,signal)
  progress(0,count)
  cells[0].className='is-here'
  note('第一行从上方起。')
  return op=>{
    const up=(n+Math.floor(n/6))%2===0
    if((op==='over')!==up)return bad(up?'纬线该从经线上面穿过。':'这一格，纬线要从下面穿过。')
    cells[n].className=up?'dg-over':'dg-under'
    weave?.(n)
    tick(n)
    progress(++n)
    if(n===count)return success('两行丝线交错，平纹织好了。')
    note(n===6?'第二行，纬线从下方穿过。':'织好 '+n+' / '+count+' 格')
    cells[n].className='is-here'
  }
}

const shuffled=items=>{
  const out=items.slice()
  for(let i=out.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[out[i],out[j]]=[out[j],out[i]]
  }
  return out
}
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi))
const words=['一','二','三']
const hands={pulse:'火候与节拍',memory:'合奏练习',align:'对准再落下',weave:'经纬穿行',catch:'眼明手快'}

export function discoveryGame(root,game,api){
  const p=plans[game.id],level=Number(api.level)||1
  if(level===1){
    const start=craftTitles[game.id]?firstCraft:lifeTitles[game.id]?firstLife:firstStage
    root.replaceChildren()
    return start(root,game,api)
  }
  const kind=p[level*2-3],title=p[level*2-2]
  if(kind==='order'||kind==='trace'){
    root.replaceChildren()
    const open=kind==='trace'?tracePlay:game.id==='embroidery'?applique:craftTitles[game.id]?secondCraft:secondLife
    return open(root,game,api)
  }
  const tokens=p[5].split(' ')
  const controller=new AbortController()
  const signal=controller.signal
  const listeners=(el,event,fn)=>el.addEventListener(event,fn,{signal})
  const timers=new Set()
  const later=(ms,fn)=>{
    const t=setTimeout(()=>{timers.delete(t);if(!signal.aborted&&!done)fn()},ms)
    timers.add(t)
  }
  let frame=0,done=false,total=1
  const dispose=()=>{
    controller.abort()
    for(const t of timers)clearTimeout(t)
    timers.clear()
    cancelAnimationFrame(frame)
  }
  api.signal.addEventListener('abort',dispose,{once:true})
  const icon=(name,size=19)=>api.icon(name,size)
  const b=(cmd,label,html=label,cls='')=>'<button type="button" data-dg="'+cmd+'" class="'+cls+'" aria-label="'+label+'" title="'+label+'">'+html+'</button>'
  const scene=document.createElement('div')
  scene.className='dg dg-'+kind
  const index=Object.keys(plans).indexOf(game.id)
  scene.dataset.hue=index%4
  scene.innerHTML=`<div class="dg-inner">
    <header><span>${game.city}</span>第${words[level-1]}关<i></i>${hands[kind]}</header>
    <figure>${b('art','看一看'+game.label,api.art(game),'dg-art')}<figcaption>${game.label}</figcaption></figure>
    <section class="dg-play">
      <h2>${title}</h2>
      <div class="dg-progress" aria-hidden="true"></div>
      <p class="dg-clue"></p>
      <div class="dg-board"></div>
      <div class="dg-note" role="status" aria-live="polite"></div>
    </section>
    <footer>${icon('BookOpen',19)}<span></span></footer></div>`
  root.replaceChildren(scene)
  const find=s=>scene.querySelector(s)
  const art=find('.dg-art'),board=find('.dg-board'),tip=find('.dg-note'),info=find('footer span')
  if(game.id==='jinju'||game.id==='lion'){
    const portrait=document.createElement('canvas')
    portrait.width=portrait.height=800
    portrait.style.cssText='display:block;width:100%;height:auto;pointer-events:none'
    const brush=portrait.getContext('2d')
    if(game.id==='jinju')operaActor(brush,{x:400,y:745,turn:-.42,scale:2.16})
    else towerLion(brush,{x:400,y:609,scale:2.66,look:-.42,open:.6})
    art.replaceChildren(portrait)
  }
  const clue=s=>{find('.dg-clue').textContent=s}
  const progress=(current,count=total)=>{
    total=count
    find('.dg-progress').innerHTML=Array.from({length:count},(_,i)=>'<i class="'+(i<current?'is-set':'')+'"></i>').join('')
  }
  const note=(msg,bad=false)=>{tip.classList.toggle('is-warn',bad);tip.textContent=msg}
  const pop=(bad=false)=>{
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)art.animate(bad?
      [{transform:'translateX(0)'},{transform:'translateX(-7px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}]:
      [{transform:'scale(1)'},{transform:'scale(1.085) rotate(-4deg)'},{transform:'scale(1)'}],{duration:320})
  }
  const tick=(i=0)=>{api.tone([392,494,587,659,784][i%5],.15);pop()}
  if(kind==='memory'||(kind==='pulse'&&voices[game.id])){
    scene.querySelector('header').append(' · 合成音色，原创练习')
  }
  const bad=msg=>{note(msg,true);api.tone(175,.13);pop(true)}
  const success=msg=>{
    if(done)return
    done=true
    progress(total)
    note(msg)
    scene.classList.add('dg-complete')
    cancelAnimationFrame(frame)
    tick(4)
    const timer=setTimeout(()=>{timers.delete(timer);if(!signal.aborted)api.win(msg)},540)
    timers.add(timer)
  }
  let action=()=>{}
  listeners(scene,'click',e=>{
    const el=e.target.closest('[data-dg]')
    if(!el||done)return
    const op=el.dataset.dg
    if(op==='art'){
      pop();api.tone(523,.16)
      info.textContent=info.textContent===game.why?p[6]:game.why
    }else action(op,el)
  })
  info.textContent=p[6]
  progress(0)
  if(kind==='memory')action=echoes({game,level,tokens,board,b,note,clue,progress,success,bad,pop,later,icon,api,signal})
  if(kind==='pulse')action=timing({game,art,api,board,clue,note,b,bad,pop,success,progress,signal,later,icon,run:f=>{frame=requestAnimationFrame(f)}})
  if(kind==='align') action=alignment({api,game,board,clue,note,b,bad,tick,success,progress,icon,listeners})
  if(kind==='weave') action=loom({board,clue,note,b,bad,tick,success,progress,signal})
  if(kind==='catch') action=collect({game,board,clue,note,b,bad,tick,success,progress,listeners,icon})
  return dispose
}
