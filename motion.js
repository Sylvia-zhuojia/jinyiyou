import './motion.css'
const scale=n=>Math.sign(n)*Math.max(0,Math.min(1,(Math.abs(n)-2.5)/19))
export function motionControl({tilt,shake,label},signal,icon){
  if(signal.aborted||!navigator.maxTouchPoints)return
  const nav=document.querySelector('.jy-nav')
  const b=document.createElement('button'),message=document.createElement('output')
  nav.classList.add('jy-sensing')
  nav.firstElementChild.append(b)
  message.className='jy-motion-message'
  message.hidden=true
  nav.append(message)
  b.type='button';b.className='jy-tool jy-motion'
  b.innerHTML=icon('Smartphone',19)
  let events,timeout,hide,base,prev,last=-Infinity,serial=0
  const active=()=>!document.hidden&&!document.querySelector('dialog[open]')
  function notice(text){
    message.textContent=text;message.hidden=false
    clearTimeout(hide)
    hide=setTimeout(()=>message.hidden=true,2200)
  }
  function display(state){
    b.title=(state?'关闭体感':'开启体感')+' · '+label
    b.setAttribute('aria-label',b.title)
    b.setAttribute('aria-pressed',state)
  }
  function stop(){
    serial++
    events?.abort();events=null
    clearTimeout(timeout)
    if(base&&active())tilt?.(0,0)
    base=prev=null
    display(false)
  }
  function sample(){
    if(timeout){clearTimeout(timeout);timeout=0;notice('体感已开启 · '+label)}
  }
  function orient(e){
    if(!active()||!Number.isFinite(e.gamma)||!Number.isFinite(e.beta))return
    const angle=screen.orientation?.angle??window.orientation??0
    sample()
    if(!base||angle!==base.angle)base={x:e.gamma,y:e.beta,angle,a:0,b:0}
    const r=angle*Math.PI/180,dx=e.gamma-base.x,dy=e.beta-base.y
    const x=scale(Math.cos(r)*dx+Math.sin(r)*dy)
    const y=scale(-Math.sin(r)*dx+Math.cos(r)*dy)
    base.a=base.a*.4+x*.6;base.b=base.b*.4+y*.6
    tilt?.(Math.abs(base.a)<.025?0:base.a,Math.abs(base.b)<.025?0:base.b)
  }
  function motion(e){
    if(!active())return
    const linear=e.acceleration,raw=Number.isFinite(linear?.x)?linear:e.accelerationIncludingGravity
    if(!raw||![raw.x,raw.y,raw.z].every(Number.isFinite))return
    sample()
    const v=[raw.x,raw.y,raw.z],now=performance.now()
    if(prev&&now-last>275&&Math.hypot(...v.map((n,i)=>n-prev[i]))>7){
      last=now;shake?.()
    }
    prev=v
  }
  display(false)
  b.onclick=async()=>{
    b.blur()
    if(events){stop();return notice('体感已关闭')}
    const token=++serial
    try{
      const C=tilt?window.DeviceOrientationEvent:window.DeviceMotionEvent
      if(!C||!isSecureContext)return notice('体感不可用，可继续触控')
      if(C.requestPermission&&await C.requestPermission()!=='granted')throw Error()
      if(signal.aborted||serial!==token)return
      events=new AbortController()
      const options={signal:events.signal,passive:true}
      display(true);notice('请握稳手机')
      if(tilt)window.addEventListener('deviceorientation',orient,options)
      if(shake)window.addEventListener('devicemotion',motion,options)
      document.addEventListener('visibilitychange',()=>{prev=null;base=null},options)
      timeout=setTimeout(()=>{stop();notice('未收到感应数据，可继续触控')},3500)
    }catch{if(!signal.aborted&&serial===token){stop();notice('未获体感权限，可继续触控')}}
  }
  signal.addEventListener('abort',()=>{stop();clearTimeout(hide)},{once:true})
}
