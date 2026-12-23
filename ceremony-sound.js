// Original, synthetic feedback for the seal animation. These are not recordings
// or transcriptions of traditional instruments or repertoire.
// Name, timbre, root Hz, short motif in semitones, interval in seconds.
const scores={
  shadow:['竹签轻挑','wood',440,[0,7,4,12],.105],
  tower:['榫卯合木','wood',262,[7,0,7,12],.135],
  paper:['纸窗轻响','paper',587,[0,5,7,12],.096],
  drum:['鼓心回弹','skin',137,[0,12,7,0],.11],
  bun:['蒸笼叩竹','wood',330,[4,7,0,12],.115],
  cart:['木轮铜铃','bell',493,[0,7,12,7],.138],
  silk:['绸面拂弦','string',392,[0,4,7,12],.114],
  jinju:['梆板引弦','bow',392,[7,9,12,7],.148],
  vinegar:['醋瓮滴声','drop',320,[0,7,12,4],.156],
  copper:['铜壁清鸣','bronze',346,[0,7,12,7],.153],
  lacquer:['漆面推光','string',294,[7,4,0,7],.15],
  puju:['枣梆收板','wood',570,[7,0,5,0],.085],
  bayi:['盏口轻叩','ceramic',740,[0,7,4,12],.122],
  tiger:['绣线穿针','string',523,[0,7,4,7],.091],
  glass:['玻璃杯缘','bell',698,[0,5,12,7],.158],
  noodles:['面叶落水','drop',554,[4,0,7,12],.105],
  luchou:['经纬穿梭','string',330,[0,7,2,9],.083],
  blackglaze:['陶胎刻纹','ceramic',440,[7,0,7,4],.118],
  sheng:['簧管和音','reed',349,[0,7,12,4],.115],
  bloom:['山歌回声','flute',440,[0,9,7,12],.175],
  lion:['踏台鼓点','skin',155,[7,12,0,7],.109],
  parasol:['伞下鼓板','skin',195,[0,7,0,12],.093],
  iron:['铁范低鸣','bronze',220,[0,12,7,0],.16],
  dough:['面案轻拍','skin',229,[4,0,7,12],.122],
  fenjiu:['瓷盏碰杯','ceramic',659,[7,0,4,7],.145],
  liuli:['琉璃脊声','ceramic',494,[0,5,7,12],.138],
  print:['拓纸叩版','paper',330,[0,7,0,12],.117],
  suona:['唢呐滑音','reed',523,[0,4,7,12],.14],
  cymbals:['小镲合鸣','bronze',587,[7,0,4,7],.112],
  embroidery:['布边锁针','string',466,[7,0,7,12],.124],
  lantern:['纸灯铃语','bell',554,[0,4,7,12],.151],
  power:['锣鼓齐收','skin',109,[12,0,7,0],.106],
  sx15106:['河灯水纹','drop',432,[0,7,9,12],.17],
  sx14226:['虎穗摇铃','bell',620,[0,7,0,4],.099],
  sx14559:['研墨石韵','ceramic',370,[0,5,7,0],.163],
  sx14551:['贝片流光','bell',784,[0,7,4,12],.128],
  sx23787:['盐畦风起','drop',388,[0,5,9,12],.142],
  sx23555:['彩瓷叩响','ceramic',622,[0,4,9,7],.131]
}
export const soundProfiles=Object.freeze(Object.fromEntries(Object.entries(scores).map(([id,row])=>[id,row[0]])))

// Rise, decay and [frequency ratio, strength] for the resonant modes.
const voices={
  wood:[.002,.152,[[1,1],[2.72,.42],[4.23,.18]]],
  paper:[.003,.19,[[1,.8],[1.91,.44],[3.37,.21]]],
  skin:[.003,.245,[[1,1.55],[1.59,.72],[2.18,.29],[2.93,.21]]],
  bronze:[.004,.55,[[1,.84],[1.52,.45],[2.17,.29],[3.56,.18],[5.1,.1]]],
  ceramic:[.002,.42,[[1,.95],[2.66,.23],[4.15,.12]]],
  string:[.006,.46,[[1,1],[2.005,.48],[3.02,.19],[4.012,.1]]],
  bell:[.004,.61,[[1,.85],[1.007,.19],[2.34,.24],[3.51,.11]]],
  bow:[.03,.27,[[1,.65],[2,.4],[3,.21],[4,.13],[5,.1]]],
  reed:[.023,.28,[[1,.72],[2,.4],[3,.33],[4,.14],[5,.08]]],
  flute:[.03,.35,[[1,.97],[2,.23],[3,.09]]],
  drop:[.003,.2,[[1,.95],[1.99,.21],[2.83,.1]]]
}
const noop=()=>{}

export function playSeal(ctx,id,level,{impact=.36,reduced=false,complete=false}={}){
  if(!ctx||ctx.state==='closed')return noop
  const [,voice,root,motif,gap]=Object.hasOwn(scores,id)?scores[id]:scores.tower
  const [rise,decay,partials]=voices[voice]
  const start=ctx.currentTime
  const hit=start+Math.max(0,Math.min(1.24,impact))
  const end=start+1.56
  const bus=ctx.createGain()
  bus.gain.value=reduced?.62:.88
  bus.connect(ctx.destination)
  const nodes=new Set()
  function route(source,output,time,attack,duration,volume){
    const stop=Math.min(time+duration,end)
    if(stop<=time+attack+.003)return
    const env=ctx.createGain()
    env.gain.setValueAtTime(0,time)
    env.gain.linearRampToValueAtTime(volume,time+attack)
    env.gain.exponentialRampToValueAtTime(.00001,stop-.002)
    env.gain.linearRampToValueAtTime(0,stop)
    output.connect(env).connect(bus)
    nodes.add(source)
    source.onended=()=>{
      nodes.delete(source)
      if(!nodes.size)bus.disconnect()
    }
    source.start(time)
    source.stop(stop)
  }
  function mode(time,hz,amount,attack,length,bend=1){
    if(hz>ctx.sampleRate*.43)return
    const osc=ctx.createOscillator()
    osc.frequency.setValueAtTime(hz*bend,time)
    if(bend!==1)osc.frequency.exponentialRampToValueAtTime(hz,time+Math.min(.059,length*.33))
    route(osc,osc,time,attack,length,amount)
  }
  function brush(time,hz,length,level,attack=.002){
    const noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*length),ctx.sampleRate)
    const data=noise.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1
    const source=ctx.createBufferSource()
    source.buffer=noise
    const filter=ctx.createBiquadFilter()
    filter.type='bandpass'
    filter.frequency.value=hz
    filter.Q.value=.84
    source.connect(filter)
    route(source,filter,time,attack,length,level)
  }

  if(!reduced&&hit-start>.15)brush(hit-.145,1550,.135,.035,.07)
  // One contact transient, then the desk and the stamp resonate separately.
  brush(hit,1240,.078,.19)
  mode(hit,104,.157,.002,.242,1.43)
  mode(hit,241,.084,.001,.133,1.09)
  mode(hit+.005,530,.048,.001,.065)
  if(!reduced){
    const count=complete?4:level>=4?3:2
    const bend=voice==='drop'?.63:voice==='skin'?1.18:id==='suona'?.9:1
    for(let i=0;i<count;i++){
      const time=hit+.068+i*gap
      const hz=root*2**(motif[i]/12)
      const levelGain=.076*(1-.08*i)
      partials.forEach(([ratio,strength],k)=>{
        mode(time,hz*ratio,strength*levelGain,rise,decay/(1+.22*k),bend)
      })
      if(voice==='paper'||voice==='flute')brush(time,2650,.17,.038,.018)
      if(voice==='bronze'||voice==='skin')brush(time,voice==='bronze'?4100:750,.087,.052)
    }
    if(complete){
      mode(hit+.55,root*2,.033,.017,.56)
      mode(hit+.55,root*3,.018,.015,.41)
    }
  }
  return ()=>{
    bus.disconnect()
    for(const source of nodes)source.stop()
    nodes.clear()
  }
}
