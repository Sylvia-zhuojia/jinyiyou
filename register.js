import './register.css'
import {alignmentImage} from './kiln-studio.js'
import {reliefPieces} from './folk-models.js'

const sets={
  liuli:['接合','对准接缝，复原屋脊上的琉璃。',['尾卷','鱼身','脊座'],'三处合缝，脊饰接好了。',[[69,34],[36,42],[50,84]]],
  dough:['叠花','对好花心，层层叠出面花。',['底花','金瓣','花芯'],'底花托起花心，三层面瓣开了。',[[50,50],[50,50],[50,50]]],
  bayi:['对照','对齐盏沿，细看釉上的兔毫纹。',['盏沿','釉纹'],'金色细纹如兔毫，窑变的纹理各不相同。',[[50,22],[50,56]]],
  iron:['合模','对齐凹槽和边缘，合上左右铁范。',['左范','右范'],'两片铁范对齐了。轮廓是对位练习用的示意图。',[[28,50],[72,50]]],
  lantern:['裱糊','将灯面分片裱在竹篾骨架上。',['左面','右面','花样'],'灯面合拢，花样透出暖光。',[[30,50],[70,50],[50,50]]]
}
function petal(n){
  const shades=[['#d9943d','#fff5cd'],['#b94e2b','#ffb351'],['#c28c1c','#ffdf77']]
  const [dark,light]=shades[n],length=[43,31,15][n]
  return `<svg viewBox="0 0 100 100"><defs><radialGradient id="fl${n}"><stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></radialGradient></defs>${Array.from({length:8},(_,j)=>`<g transform="rotate(${j*45+n*22.5} 50 50)"><ellipse cx="50" cy="${50-length*.56}" rx="${length*.27}" ry="${length*.56}" fill="url(#fl${n})" stroke="#fff8d3" stroke-width=".8"/><path d="M50 50v-${length*.91}" stroke="#fff6cd" fill="none" opacity=".74"/></g>`).join('')}<circle cx="50" cy="50" r="5" fill="#7c3b21" stroke="#ffe5a1"/></svg>`
}
function parts(game,art){
  const split=shapes=>shapes.map(shape=>`<span class="reg-shard" style="clip-path:polygon(${shape})">${art}</span>`)
  switch(game.id){
    case 'dough':return [0,1,2].map(petal)
    case 'liuli':return split(['46% 0,100% 0,100% 76%,55% 76%,51% 49%,61% 25%','0 0,46% 0,61% 25%,51% 49%,55% 76%,0 76%','0 76%,100% 76%,100% 100%,0 100%'])
    case 'iron':return split(['0 0,50% 0,50% 100%,0 100%','50% 0,100% 0,100% 100%,50% 100%'])
    case 'lantern':return split(['0 0,50% 0,50% 29%,23% 29%,23% 69%,50% 69%,50% 100%,0 100%','50% 0,100% 0,100% 100%,50% 100%,50% 69%,77% 69%,77% 29%,50% 29%','23% 29%,77% 29%,77% 69%,23% 69%'])
    case 'bayi':return split(['0 0,100% 0,100% 30%,0 30%','0 30%,100% 30%,100% 100%,0 100%'])
  }
}


export function alignment({api,game,board,clue,note,b,bad,tick,success,progress,icon,listeners}){
  const [label,prompt,names,finish,anchors]=sets[game.id]
  const artwork=alignmentImage(game.id)||api.art(game)
  const sections=parts(game,artwork)
  const arrow=(cmd,name,key)=>b(cmd,name,icon(key),'dg-direction')
  board.innerHTML=`<div class="register-work reg-${game.id}" data-count="${sections.length}" tabindex="0" role="group" aria-label="${prompt}">
    <div class="reg-base">${game.id==='dough'?'<i></i>':artwork}</div>
    <div class="reg-fitted"></div><div class="reg-hint"></div><div class="reg-part"></div>
    <span class="reg-caption"></span>
    <span class="reg-guide" aria-hidden="true"></span>
    <i class="reg-target" aria-hidden="true"></i>
    <i class="reg-knob" aria-hidden="true"></i>
  </div><div class="dg-controls">${arrow('left','左移','ArrowLeft')}${arrow('up','上移','ArrowUp')}${b('align',label,label,'dg-hot')}${arrow('down','下移','ArrowDown')}${arrow('right','右移','ArrowRight')}</div>`
  const field=board.firstElementChild,[base,fitted,hint,piece,caption,line,target,knob]=field.children
  const shade=game.id==='lantern'?reliefPieces(api.signal,true):null
  shade?.(base.querySelector('img'))
  const delta={left:[-3,0],right:[3,0],up:[0,-4],down:[0,4]}
  let at=0,drag,x,y
  const close=()=>Math.abs(x)<3&&Math.abs(y)<4
  function draw(){
    x=Math.max(-27,Math.min(27,x));y=Math.max(-14,Math.min(14,y))
    piece.style.left=(50+x)+'%'
    piece.style.top=(50+y)+'%'
    const aligned=close()
    field.classList.toggle('is-close',aligned)
    const [u,v]=anchors[at]
    const offX=(u-50)*hint.offsetWidth/100,offY=(v-50)*hint.offsetHeight/100
    const dx=x*field.clientWidth/100,dy=y*field.clientHeight/100
    for(const [el,a,b] of [[line,offX,offY],[target,offX,offY],[knob,offX+dx,offY+dy]]){
      el.style.left='calc(50% + '+a+'px)'
      el.style.top='calc(50% + '+b+'px)'
    }
    line.style.width=Math.hypot(dx,dy)+'px'
    line.style.transform='rotate('+Math.atan2(dy,dx)+'rad)'
    const corrections=Object.entries(delta).filter(([key,[m,n]])=>m?Math.abs(x)>=3&&m*x<0:Math.abs(y)>=4&&n*y<0)
    for(const arrow of board.querySelectorAll('.dg-direction')){
      arrow.classList.toggle('towards',corrections.some(([key])=>arrow.dataset.dg===key))
    }
    note(aligned?names[at]+'已对齐，按「'+label+'」固定':names[at]+' · '+corrections.map(([key])=>({left:'向左',right:'向右',up:'向上',down:'向下'})[key]).join('、')+'移')
  }
  function start(){
    progress(at,names.length)
    field.dataset.part=at
    caption.textContent=names[at]+'　'+(at+1)+' / '+names.length
    drag=null
    x=(Math.random()<.5?-1:1)*(15+3*at)
    y=(Math.random()<.5?-1:1)*(8+4*(at%2))
    piece.innerHTML=sections[at]
    shade?.(piece.querySelector('img'))
    hint.innerHTML=sections[at].replaceAll('id="fl','id="gh').replaceAll('url(#fl','url(#gh')
    draw()
  }
  function snap(){
    if(close()){x=0;y=0}
    draw()
  }
  listeners(field,'pointerdown',e=>{
    if(at===names.length||!e.isPrimary||e.button!==0||drag)return
    const r=field.getBoundingClientRect()
    drag={x,y,u:e.clientX,v:e.clientY,r,id:e.pointerId}
    field.setPointerCapture(e.pointerId)
    field.classList.add('is-held')
  })
  function move(e){
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.u,dy=e.clientY-drag.v
    if(!drag.moved&&Math.hypot(dx,dy)<5)return
    drag.moved=true
    x=drag.x+100*dx/drag.r.width
    y=drag.y+100*dy/drag.r.height
    draw()
  }
  listeners(field,'pointermove',move)
  listeners(field,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    move(e)
    const {r,moved}=drag
    const a=target.getBoundingClientRect()
    const u=e.clientX-a.left-a.width/2,v=e.clientY-a.top-a.height/2
    const atCenter=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<15
    // A tap aims at the visible shard, even inside its transparent image box.
    if(!moved){
      x=100*u/r.width;y=100*v/r.height
    }
    if((!moved&&atCenter)||Math.hypot(u,v)<18||Math.hypot(x*r.width/100,y*r.height/100)<16){x=0;y=0}
    drag=null
    field.classList.remove('is-held')
    snap()
    if(close())api.tone(587,.15,.05)
    else if(!moved)note('拖金点到准星，或用亮起的箭头微调。')
  })
  const cancel=e=>{
    if(drag?.id!==e.pointerId)return
    x=drag.x;y=drag.y;drag=null
    field.classList.remove('is-held');draw()
  }
  listeners(field,'pointercancel',cancel)
  listeners(field,'lostpointercapture',cancel)
  listeners(window,'resize',()=>{if(at<names.length)draw()})
  function action(cmd){
    if(at===names.length||drag)return
    if(delta[cmd]){
      const [m,n]=delta[cmd]
      x+=m;y+=n;snap();api.tone(close()?587:345,.09,.04)
      return
    }
    if(cmd!=='align')return
    if(!close()){
      bad('还没对准，拖金点到准星或按亮起的箭头。')
      return
    }
    const layer=document.createElement('div')
    layer.className='reg-layer'
    layer.append(...piece.childNodes)
    fitted.append(layer)
    hint.replaceChildren()
    tick(at)
    ++at
    if(at===names.length){
      progress(at)
      field.classList.add('reg-done')
      if(['liuli','iron','bayi'].includes(game.id)){
        // Use the uncut projection at completion to avoid antialiased edges between pieces.
        fitted.hidden=true
        base.className='reg-whole'
      }else base.hidden=true
      caption.textContent=names.length+' / '+names.length
      success(finish)
    }else start()
  }
  listeners(window,'keydown',e=>{
    if(document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey||at===names.length)return
    if(e.key.startsWith('Arrow')){
      e.preventDefault()
      action(e.key.slice(5).toLowerCase())
    }else if((e.key==='Enter'||e.key===' ')&&e.target===field){
      e.preventDefault()
      if(!e.repeat)action('align')
    }
  })
  clue('拖金点到准星，再按「'+label+'」。')
  start()
  return action
}
