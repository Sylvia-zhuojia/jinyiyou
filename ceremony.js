import './ceremony.css'

let release,stopAudio
export function clearCeremony(){
  release?.()
  stopAudio?.()
  stopAudio=null
}

export function award(sheet,level,count,play,{replay=false}={}){
  clearCeremony()
  const book=sheet.querySelector('.jj-overlay:not([hidden])')
  const bed=sheet.querySelector('.stamp-bed,.jj-sheet'),stamp=bed?.querySelector('.jy-seal')
  if(!stamp)return
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||!stamp.animate
  const complete=count===5
  const impact=reduced?.01:.36
  const sound=()=>{try{stopAudio=play({impact,reduced,complete})}catch(err){console.warn('印章声音不可用',err)}}
  if(reduced){sound();return}
  const article=book?sheet:sheet.querySelector('.folio')
  const footer=article.querySelector('.level-actions')
  const box=sheet.getBoundingClientRect(),target=stamp.getBoundingClientRect()
  const w=sheet.clientWidth,h=book?sheet.clientHeight:footer.getBoundingClientRect().top-box.top-sheet.clientTop
  const cx=w/2,cy=h/2-3
  const size=Math.min(w*.56,h*.54,complete?240:209)
  const moveX=target.left-box.left-sheet.clientLeft+target.width/2-cx
  const moveY=target.top-box.top-sheet.clientTop+target.height/2-cy
  const duration=complete?1890:1580
  const layer=document.createElement('div')
  layer.className='seal-ceremony'
  layer.setAttribute('aria-hidden','true')
  layer.style.cssText=`height:${h}px;--size:${size}px;--ink:${stamp.style.getPropertyValue('--seal-ink')}`
  const rays=Array.from({length:complete?36:22},(_,i)=>{
    const angle=i*137.508
    return `<i style="--angle:${angle}deg;--reach:${(i*7)%11*2+12}px;--wait:${i%4*17}ms"></i>`
  }).join('')
  const label=complete?'五印集齐':replay?'印记重温':'新章入册'
  layer.innerHTML=`<div class="seal-paper"></div>
    <div class="seal-anthem">
      <div class="seal-call">${label}</div>
      <div class="seal-echo"></div><div class="seal-dust">${rays}</div>
      <div class="seal-name"></div>
    </div>
    <div class="seal-flight">${stamp.outerHTML.replace(/jyseal-(\d+)-/g,'jyseal-flight-$1-')}</div>`
  layer.querySelector('.seal-name').textContent=book?bed.querySelector('h3').textContent+' · 第'+level+'关':article.querySelector('.seal-title').textContent
  article.append(layer)
  bed.classList.add('awaiting-ink')
  const ctl=new AbortController()
  const end=()=>{
    if(ctl.signal.aborted)return
    ctl.abort()
    layer.remove()
    bed.classList.remove('awaiting-ink')
    release=null
  }
  release=end
  const unseal={once:true,signal:ctl.signal}
  window.addEventListener('resize',end,unseal)
  const scroller=book||article.querySelector('.proof-scroll')
  scroller.addEventListener('scroll',end,unseal)
  const flight=layer.querySelector('.seal-flight')
  const glide='cubic-bezier(.18,.8,.27,1)',drop='cubic-bezier(.55,.01,.93,.52)'
  const frame=(time,transform,opacity=1,easing=glide)=>({offset:time/duration,transform,opacity,easing})
  const flightAnimation=flight.animate([
    frame(0,'scale(.64) rotate(-15deg)',0),
    frame(224,'scale(1.29) rotate(-9deg)',1,drop),
    frame(360,'scale(.94) rotate(-3deg)'),
    frame(458,'scale(1.045) rotate(-3deg)'),
    frame(630,'scale(1) rotate(-3deg)'),
    frame(duration-475,'scale(1) rotate(-3deg)',1,'cubic-bezier(.58,.02,.24,1)'),
    frame(duration-70,`translate(${moveX}px,${moveY}px) scale(${target.width/size*.95})`),
    frame(duration,`translate(${moveX}px,${moveY}px) scale(${target.width/size})`)
  ],{duration,fill:'both'})
  for(const el of layer.querySelectorAll('.seal-paper,.seal-anthem')){
    el.animate([{opacity:0},{opacity:1,offset:.13},{opacity:1,offset:1-510/duration},{opacity:0,offset:1-125/duration},{opacity:0}],{duration,fill:'both'})
  }
  const mark=article.querySelector('.proof-marks i:nth-child('+level+')')
  if(mark)mark.animate([{opacity:.24,transform:'scaleX(.22)'},{opacity:1,transform:'scaleX(1)'}],{delay:duration-245,duration:280,easing:glide,fill:'backwards'})
  flightAnimation.onfinish=end
  flightAnimation.oncancel=end
  sound()
}
