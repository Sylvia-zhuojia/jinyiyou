import './applique.css'
import {reliefPieces} from './folk-models.js'

const shapes=[
  ['叶片','M49 94 Q-15 40 52 5 Q109 44 49 94Z','#268570'],
  ['花瓣','M50 94 Q13 72 10 38 Q8 1 37 10 Q50 13 50 26 Q54 7 74 10 Q118 23 50 94','#ce6755'],
  ['花心','M50 5 A45 45 0 1 1 49.9 5Z','#e7ac3a']
]
const positions=[[23,72,-56,0],[77,72,56,0],[26,40,-59,1],[74,40,59,1],[50,25,0,1],[50,54,0,2]]
function swatch(i){
  const [,outline,color]=shapes[i]
  return `<svg aria-hidden="true" viewBox="0 0 100 100"><path d="${outline}" fill="${color}" stroke="#663e25" stroke-width="1.5"/><path d="${outline}" stroke="#fff6c9" stroke-dasharray="3 4" fill="none" transform="translate(5 5) scale(.9)" stroke-width="2.1"/><g fill="#fff0c3">${Array.from({length:6},(_,j)=>`<ellipse rx="4" ry="9" cx="50" cy="36" transform="rotate(${j*60} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="5" fill="#fbfaf3"/></svg>`
}
export function applique(root,game,api){
  root.innerHTML=`<div class="applique"><h2>晋城 · 高平布贴绣</h2><p role="status">先剪布，沿虚线划过三块彩布。</p>
    <section class="ap-hoop">${positions.map(([x,y,angle,i],j)=>`<button data-slot="${j}" aria-label="${shapes[i][0]}位置 ${j+1}" style="left:${x}%;top:${y}%;rotate:${angle}deg;width:${j===5?24:37}%">${swatch(i)}</button>`).join('')}</section>
    <div class="ap-tray">${shapes.map(([name],i)=>`<button data-swatch="${i}" aria-label="剪${name}">${swatch(i)}<span>${name}</span></button>`).join('')}</div>
    <footer>裁衣剩下的彩布也能剪成花样，堆贴到一起，再用针线锁住边缘。</footer></div>`
  const scene=root.firstElementChild,hoop=scene.querySelector('section'),slots=Array.from(hoop.children)
  const tray=scene.querySelector('.ap-tray'),pieces=[...tray.children],tip=scene.querySelector('p')
  const fabric=reliefPieces(api.signal)
  if(fabric)scene.querySelectorAll('button svg').forEach(fabric)
  let shape=-1,cut=0,placed=0,drag,ghost
  function select(i){
    shape=i
    pieces.forEach((el,j)=>el.setAttribute('aria-pressed',String(j===i)))
    slots.forEach((el,j)=>el.classList.toggle('light',!el.disabled&&positions[j][3]===i))
    tip.textContent=shape===-1?'选一片彩布，堆贴到绣面上。':shapes[i][0]+' · 贴到绣面亮起的轮廓里。'
  }
  function choose(el){
    if(el.disabled)return
    const i=Number(el.dataset.swatch)
    if(!el.classList.contains('cut')){
      el.classList.add('cut');el.setAttribute('aria-label',shapes[i][0]);api.tone(530,.09)
      cut++
      tip.textContent='已剪 '+cut+' / 3 块彩布'
    }
    if(cut===3)select(i)
  }
  function place(el){
    if(!el||el.disabled)return
    const j=Number(el.dataset.slot),type=positions[j][3]
    if(cut<3){tip.textContent='先剪出三种布片，再来堆贴。';return}
    if(shape!==type){tip.textContent='这里要用'+shapes[type][0]+'。';api.tone(155,.13);return}
    if(type===2&&placed!==5){tip.textContent='先贴好叶片与花瓣，最后用花心压住边角。';return}
    el.disabled=true
    api.tone(350+placed*66,.26)
    placed++
    if(slots.every((s,k)=>s.disabled||positions[k][3]!==shape)){pieces[shape].disabled=true;select(-1)}
    if(placed===6){tip.textContent='布花已拼好，下一关来锁边。';api.win('用三种彩布拼出六片花样。花心最后叠上，盖住花瓣根部。')}
  }
  const on=(el,key,fn)=>el.addEventListener(key,fn,{signal:api.signal})
  const under=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('.applique button')
  on(tray,'pointerdown',e=>{
    const el=e.target.closest('button')
    if(!el||el.disabled)return
    drag={id:e.pointerId,cutting:cut<3,el,x:e.clientX,y:e.clientY}
    tray.setPointerCapture(e.pointerId);choose(el)
  })
  on(tray,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    if(drag.cutting){
      const el=under(e)
      if(el&&el.parentNode===tray&&!el.classList.contains('cut'))choose(el)
    }else if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4){
      if(!ghost){ghost=document.createElement('div');ghost.className='ap-ghost';ghost.innerHTML=swatch(shape);scene.append(ghost)}
      ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'
    }
  })
  function stop(){ghost?.remove();ghost=null;drag=null}
  on(tray,'pointerup',e=>{if(e.pointerId===drag?.id&&!drag.cutting){const el=under(e);if(el?.parentNode===hoop)place(el)}stop()})
  on(tray,'pointercancel',stop)
  on(tray,'click',e=>{const el=e.target.closest('button');if(el&&e.detail===0)choose(el)})
  on(hoop,'click',e=>place(e.target.closest('button')))
  return stop
}
