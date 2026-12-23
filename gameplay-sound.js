// Small synthesized action cues. Keep the note sequences used in listening
// exercises, the cart's beat and the separate UI/quiz sounds on their own path.
const contexts=new WeakMap()

function action(id,hz,sec,type){
  switch(id){
    case 'print':
      if(sec===.07)return 'rub'
      if(sec===.06)return 'nudge'
      if(sec===.13)return 'fit'
      if(sec===.14)return hz===196?'miss':'gouge'
      if(sec===.31)return hz===466?'wood':hz===566?'ink':'paper'
      return hz===145?'press':'paper'
    case 'paper':return sec===.05&&hz!==650?'ink':sec===.28?'paper':'snip'
    case 'shadow':return sec===.28&&type==='triangle'?null:'wood'
    case 'cart':return sec===.096||sec===.226?null:'wood'
    case 'tower':return 'wood'
    case 'jinju':return 'plume'
    case 'lion':return hz<=196?'land':'wood'
    case 'silk':case 'tiger':case 'luchou':case 'sx14226':return 'cloth'
    case 'embroidery':return sec===.09?'snip':'cloth'
    case 'lantern':return sec===.49?'ink':'paper'
    case 'copper':
      // The first lesson already plays its own high partial alongside the hit.
      if(sec===.12&&type==='triangle')return null
      return sec===.31&&hz===666?'rub':'copper'
    case 'iron':return 'iron'
    case 'lacquer':return sec===.31&&hz===466?'wood':'polish'
    case 'bayi':case 'blackglaze':case 'liuli':
      return sec===.068||sec===.14&&id==='blackglaze'?'gouge':'ceramic'
    case 'glass':return sec===.22||sec===.2?'blow':'glass'
    case 'sx14551':return 'shell'
    case 'sx14559':return sec===.11?'drop':sec===.118?'rub':sec<=.103?'gouge':'stone'
    case 'sx15106':return sec===.74?'river':null
    case 'vinegar':return sec===.14?'ice':'drop'
    case 'fenjiu':return 'grain'
    case 'noodles':return sec===.055?'slice':sec===.085?'toss':sec===.19?'drop':'dough'
    case 'dough':case 'bun':return 'dough'
    default:return null
  }
}

function noise(ctx,state){
  if(!state.buffer){
    const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.5),ctx.sampleRate)
    const samples=buffer.getChannelData(0)
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
    state.buffer=buffer
  }
  return state.buffer
}

export function gameplaySound(ctx,id,freq=440,duration=.2,volume=.08,type='sine'){
  const kind=action(id,freq,duration,type)
  if(!kind||!ctx?.createBiquadFilter||!ctx.createBufferSource||!ctx.createBuffer||
    !ctx.createGain||!ctx.createOscillator||ctx.state==='closed')return false
  if(![freq,duration,volume].every(Number.isFinite)||freq<=0||duration<=0||volume<=0)return true
  if(!contexts.has(ctx))contexts.set(ctx,{last:new Map()})
  const state=contexts.get(ctx),now=ctx.currentTime,key=id+':'+kind
  // A long pointer move can cross many cells within the same audio block.
  const interval=kind==='rub'||kind==='polish'?.045:.022
  if(now-state.last.get(key)<interval)return true
  state.last.set(key,now)
  const level=Math.min(volume,.13),span=Math.min(duration,.8)
  const limit=hz=>Math.min(ctx.sampleRate*.46,Math.max(30,hz))
  function play(source,filter,delay,attack,length,gain){
    const g=ctx.createGain(),start=now+delay,end=start+length
    g.gain.setValueAtTime(0,start)
    g.gain.linearRampToValueAtTime(level*gain,start+Math.min(attack,length*.4))
    g.gain.exponentialRampToValueAtTime(.00001,end)
    g.gain.linearRampToValueAtTime(0,end+.004)
    if(filter)source.connect(filter)
    ;(filter||source).connect(g)
    g.connect(ctx.destination)
    source.onended=()=>{source.disconnect();filter?.disconnect();g.disconnect()}
    source.start(start)
    source.stop(end+.005)
  }
  function note(hz,length,gain,to=hz,delay=0,attack=.003){
    const o=ctx.createOscillator()
    o.frequency.setValueAtTime(limit(hz),now+delay)
    if(to!==hz)o.frequency.exponentialRampToValueAtTime(limit(to),now+delay+length*.4)
    play(o,null,delay,attack,length,gain)
  }
  function hiss(from,to,length,gain,delay=0,attack=.009){
    const source=ctx.createBufferSource(),f=ctx.createBiquadFilter()
    source.buffer=noise(ctx,state)
    f.type='bandpass'
    f.Q.value=.85
    f.frequency.setValueAtTime(limit(from),now+delay)
    f.frequency.exponentialRampToValueAtTime(limit(to),now+delay+length*.72)
    play(source,f,delay,attack,length,gain)
  }
  function ring(ratio,decay,partial){
    note(freq,decay,.64)
    note(freq*ratio,decay*.56,partial)
    note(freq*ratio*1.58,decay*.32,.12)
    hiss(4700,1700,.035,.48,0,.001)
  }
  switch(kind){
    case 'rub':
      hiss(1150+freq,3400,.143,1.56,0,.018)
      hiss(2760,810,.116,.8,.022)
      break
    case 'nudge':
      note(freq,.058,.55,freq*.75)
      hiss(1750,660,.055,1,0,.001)
      break
    case 'fit':
      note(freq,.22,.62)
      note(freq*1.5,.16,.44,freq*1.5,.038)
      break
    case 'press':case 'land':
      note(freq*1.45,span+.08,.88,freq*.72)
      note(freq*2,.12,.38,freq*1.3)
      hiss(980,190,.15,1.38,0,.002)
      break
    case 'miss':
      note(freq*1.1,.19,.57,freq*.78)
      note(freq*2,.105,.2,freq*1.4)
      break
    case 'wood':case 'stone':
      note(freq,span+.022,.66,freq*.98)
      note(freq*(kind==='stone'?2.78:1.62),.093,.27)
      hiss(kind==='stone'?4100:1910,780,.054,.72,0,.002)
      break
    case 'gouge':case 'slice':
      hiss(3400,670,.098,1.42,0,.003)
      note(freq*1.12,.097,.54,freq*.84,.021)
      if(kind==='slice')hiss(660,1950,.064,1.1,.027)
      break
    case 'ink':case 'polish':case 'plume':case 'toss':
      hiss(kind==='ink'?740:1020,kind==='plume'?3200:2210,.26,1.52,0,.031)
      note(freq,span,.38,freq,0,.012)
      break
    case 'paper':case 'snip':
      hiss(3900,1480,.093,1.05,0,.002)
      hiss(1520,4700,kind==='snip'?.061:.24,1.25,kind==='snip'?.029:.056)
      note(freq,span,.43,freq,0,.012)
      break
    case 'cloth':case 'grain':
      hiss(1780,580,.13,1.02)
      if(kind==='grain')hiss(3210,1340,.12,.77,.043)
      note(freq,span+.025,.62,freq,0,.009)
      note(freq*2,span*.52,.14)
      break
    case 'dough':
      note(freq*1.23,span+.023,.66,freq*.81)
      hiss(730,290,.095,1.57,0,.004)
      break
    case 'drop':case 'river':
      hiss(1010,2510,.188,.93)
      if(kind==='river')note(freq,span,.93,freq,0,.01)
      else note(freq*.74,.165,.63,freq*1.34)
      note(freq*1.38,.11,.23,freq*2,.057)
      break
    case 'blow':
      hiss(640,1370,.339,1.55,0,.04)
      note(freq*.96,.28,.52,freq,.045,.028)
      break
    case 'copper':ring(2.41,span+.245,.34);break
    case 'iron':ring(2.76,span+.16,.39);break
    case 'ceramic':ring(2.22,span+.072,.23);break
    case 'glass':case 'ice':ring(2.65,span+.165,.21);break
    case 'shell':ring(1.91,span+.032,.23);break
    default:return false
  }
  return true
}
