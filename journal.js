import './journal.css'

import {sealFrame} from './seal-frame.js'
import {scene} from './seal-scenes.js'
const levels=[1,2,3,4,5]
const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const tag=g=>g.label||g.title
const numeral=n=>['壹','贰','叁','肆','伍'][n-1]
const earnedAt=(g,n,marks)=>marks[g.id]?.levels?.[n]
const collected=(g,marks)=>levels.filter(n=>earnedAt(g,n,marks)).length
const pad=n=>String(n).padStart(2,'0')

function dateString(record){
  const date=new Date(record?.date)
  return Number.isFinite(date.getTime()) ? [date.getFullYear(),pad(date.getMonth()+1),pad(date.getDate())].join('.') : ''
}

export function seal(game,level=1,earned=true){
  level=levels.includes(Number(level))?Number(level):1
  const city=escapeHtml(game.city||game.place?.split(' · ')[0]||'山西')
  const {ink,svg}=sealFrame(game.id,level,earned,city,numeral(level),scene(game.id,level))
  return `<span class="jy-seal ${earned?'is-inked':'is-blank'}" style="--seal-ink:${ink}" role="img" aria-label="${escapeHtml(tag(game))}第${level}关${earned?'印章':'待收集'}">${svg}</span>`
}

let bookmark=0
const lastOpen = new WeakMap()

// The host reuses its dialog for other parts of the game. All handlers are scoped to this opening.
export function journal({modal,sheet,games,marks={},icon,art,play,photo,replay,stopReplay}){
  lastOpen.get(sheet)?.()
  const controller=new AbortController()
  const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:controller.signal})
  const compact=matchMedia('(max-width: 749px)')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const pageCount=Math.ceil(games.length/2)
  const step=()=>compact.matches?1:2
  const total=games.reduce((n,g)=>n+collected(g,marks),0)
  const sheets=Array.from({length:pageCount},(_,i)=>games.slice(2*i,2*i+2))
  const nav=(key,label,glyph)=>`<button type="button" data-j="${key}" title="${label}" aria-label="${label}">${icon(glyph,21)}</button>`
  const options=sheets.map((items,i)=>`<option value="${i}">${pad(i+1)} · ${items.map(g=>escapeHtml(tag(g))).join(' / ')}</option>`).join('')
  sheet.classList.add('is-journal')
  modal('集章手账',`<div class="jy-journal">
    <div class="jj-book">
      <div class="jj-pages"></div>
      <div class="jj-stitch" aria-hidden="true"></div>
    </div>
    <footer>
      ${nav('prev','上一页','ChevronLeft')}
      <label class="jj-index">${icon('BookOpen',18)}<span aria-live="polite"></span>${icon('ChevronRight',14)}
        <select aria-label="按项目翻页">${options}</select>
      </label>
      ${nav('next','下一页','ChevronRight')}
    </footer>
    <section class="jj-overlay" hidden></section>
  </div>`)
  const journal=sheet.querySelector('.jy-journal')
  const $=s=>journal.querySelector(s)
  const leaf=$('.jj-pages')
  const dialog=$('.jj-overlay')
  const footer=$('footer')
  const title=sheet.querySelector('.jy-title h2')
  title.insertAdjacentHTML('afterend',`<div class="jj-total">${icon('Award',18)}<b>${total}</b> / ${games.length*levels.length} 枚</div>`)
  const lifetime=new MutationObserver(()=>{if(!sheet.contains(journal))dispose()})
  lifetime.observe(sheet,{childList:true})
  function dispose(){
    controller.abort()
    lifetime.disconnect()
    sheet.classList.remove('is-journal')
    lastOpen.delete(sheet)
  }
  lastOpen.set(sheet,dispose)
  on(sheet,'close',()=>{if(!sheet.open)dispose()})
  function project(g,index){
    const count=collected(g,marks)
    return `<article class="jj-project">
      <header>
        <div class="jj-art" aria-hidden="true">${art(g)}</div>
        <div class="jj-caption">
          <h3>${escapeHtml(tag(g))}</h3>
          <span>${escapeHtml(g.place||g.city)} · ${count}/5</span>
        </div>
        ${index<7&&count&&photo?nav('photo','最近作品','Images').replace('data-j=', 'data-project="'+index+'" data-j='):''}
      </header>
      <div class="jj-set">${levels.map(level=>{
        const mark=earnedAt(g,level,marks)
        const label=mark?(dateString(mark)||'已收集'):'第'+level+'关'
        return `<button type="button" data-project="${index}" data-level="${level}" aria-label="${escapeHtml(tag(g))} 第${level}关 ${mark?label:'未收集'}">
          ${seal(g,level,!!mark)}<span class="jj-day">${label}</span></button>`
      }).join('')}</div>
    </article>`
  }
  function page(n){
    return `<section class="jj-page" aria-label="手账第${n+1}页">
      ${sheets[n]?.map((g,i)=>project(g,n*2+i)).join('')||''}
      <div class="jj-folio">${pad(n+1)}</div></section>`
  }
  let current, source, entry, level
  function turn(first,animate=true){
    first=Math.min(pageCount-1,Math.max(0,first))
    const p=first-first%step()
    const direction=p<current?-1:1
    const fresh=p!==current
    bookmark=first
    current=p
    const right=step()===2&&p+1<pageCount
    leaf.innerHTML=page(p)+(right?page(p+1):'')
    $('[data-j="prev"]').disabled=p===0
    $('[data-j="next"]').disabled=p+step()>=pageCount
    $('.jj-index span').textContent=(right?pad(p+1)+'–'+pad(p+2):pad(p+1))+' / '+pad(pageCount)
    $('.jj-index select').value=String(first)
    if(animate&&fresh&&!reduced.matches){
      const flipping=direction>0?leaf.lastElementChild:leaf.firstElementChild
      flipping.animate([
        {transform:'perspective(1400px) rotateY('+direction*83+'deg)',filter:'brightness(.78)'},
        {transform:'perspective(1400px) rotateY('+direction*12+'deg)',filter:'brightness(.98)',offset:.64},
        {transform:'perspective(1400px) rotateY(0deg)',filter:'brightness(1)'}
      ],{duration:365,easing:'cubic-bezier(.21,.74,.29,1)'})
      flipping.style.transformOrigin=direction>0?'left center':'right center'
    }
  }
  function showDetail(target) {
    source=target
    const i=Number(target.dataset.project)
    entry=games[i]
    level=Number(target.dataset.level)
    const mark=earnedAt(entry,level,marks)
    dialog.innerHTML=`<div class="jj-sheet">
      ${nav('back','返回手账','ArrowLeft')}
      <div class="jj-place">${escapeHtml(entry.place||entry.city)} · 第${level}关</div>
      <h3>${escapeHtml(stampNote(entry.id,level).name)}</h3>
      ${seal(entry,level,!!mark)}
      <div class="jj-state">${mark?escapeHtml(dateString(mark))+' 已收集':'尚未收集'}</div>
      <p>${escapeHtml(tag(entry))} · ${escapeHtml(stampNote(entry.id,level).detail)}</p>
      <div class="jj-actions">
        ${mark&&replay?'<button type="button" data-j="replay">'+icon('RotateCcw',17)+'回放落印</button>':''}
        ${i<7&&mark&&photo?'<button type="button" data-j="photo">'+icon('Images',17)+'最近作品</button>':''}
        <button type="button" data-j="play">${icon(mark?'RotateCcw':'Play',17)}${mark?'再玩一次':'挑战此关'}</button>
      </div>
    </div>`
    leaf.inert=footer.inert=true
    dialog.hidden=false
    dialog.scrollTop=0
    dialog.querySelector('button').focus({preventScroll:true})
  }
  function detailBack(){
    stopReplay?.()
    dialog.hidden=true
    leaf.inert=footer.inert=false
    if(!journal.contains(source))source=$('[data-project="'+games.indexOf(entry)+'"][data-level="'+level+'"]')
    source?.focus({preventScroll:true})
  }
  function move(direction){
    const n=current+direction*step()
    if(n>=0&&n<pageCount)turn(n)
  }
  let start=null,suppress=0
  on(leaf,'pointerdown',e=>{
    if(e.isPrimary&&e.button===0)start=[e.clientX,e.clientY,e.pointerId]
  })
  on(leaf,'pointercancel',()=>{start=null})
  on(leaf,'pointerup',e=>{
    if(!start||e.pointerId!==start[2])return
    const dx=e.clientX-start[0],dy=e.clientY-start[1]
    start=null
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4){
      suppress=performance.now()+295
      move(dx<0?1:-1)
    }
  })
  on(journal,'click',e=>{
    if(performance.now()<suppress&&leaf.contains(e.target))return
    if(e.target===dialog)return detailBack()
    const target=e.target.closest('button')
    if(!target)return
    if(target.dataset.level)return showDetail(target)
    const key=target.dataset.j
    if(key==='prev'||key==='next')move(key==='prev'?-1:1)
    else if(key==='back')detailBack()
    else if(key==='replay'&&earnedAt(entry,level,marks))replay?.(entry,level,collected(entry,marks))
    else if(key==='play'||key==='photo'){
      const game=target.dataset.project?games[Number(target.dataset.project)]:entry
      dispose()
      sheet.close()
      if(key==='play')play(game,level)
      else photo(game)
    }
  })
  on($('.jj-index select'),'change',e=>turn(Number(e.target.value)))
  on(sheet,'keydown',e=>{
    if(e.target.tagName==='SELECT'||!dialog.hidden||e.ctrlKey||e.altKey||e.metaKey)return
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      move(e.key==='ArrowLeft'?-1:1)
    }
  })
  on(sheet,'cancel',e=>{if(!dialog.hidden){e.preventDefault();detailBack()}})
  on(compact,'change',()=>turn(bookmark,false))
  turn(bookmark,false)
}

import {stampNote} from './seal-notes.js'
