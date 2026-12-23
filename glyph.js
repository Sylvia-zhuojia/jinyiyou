import './glyph.css'

const files=import.meta.glob('./art/glaze/*.webp',{eager:true,import:'default'})
export const modes=['jin','shanxi']
export function artwork(){
  return game=>{
    const id=game.id||game
    const url=files[`./art/glaze/${id}.webp`]
    return url?`<img alt="" draggable="false" src="${url}">`:''
  }
}

const line=(n,start=0,end=n-1)=>Array.from({length:n},(_,i)=>start+i*(end-start)/(n-1))
// The central verticals stay straight, while the two outside strokes lean inwards.
const jin=[line(9,1,9),[1,3.7,6.3,9],[1.35,3.7,6.3,8.65],[1.7,3.7,6.3,8.3],line(11),
  line(9,1,9),[1,9],line(8,1,9),[1,9],line(9,1,9)]
const shan=[[3],[3],...Array.from({length:6},()=>[0,3,6]),line(7)]
const xi=[line(7),[2.1,3.9],[2.1,3.9],line(7),[0,1.8,4.2,6],[0,1.22,4.78,6],[0,6],line(7)]
const strokes={
  jin:'M1.5 .5H9.5M4.2 .5V4.5M6.8 .5V4.5M1.5 1.5L2.4 3.5M9.5 1.5L8.6 3.5M.5 4.5H10.5M1.5 5.55H9.5V9.55H1.5ZM1.5 7.55H9.5',
  shan:'M.5 2.5V8.5H6.5V2.5M3.5 .5V8.5',
  xi:'M.5 .5H6.5M2.6 .5V3.5Q2.45 5.6 1 5.6M4.4 .5V3.5Q4.5 5.6 5.8 5.6H6.1M.5 3.5H6.5V7.5H.5Z'
}
const stroke=cls=>`<svg aria-hidden="true" viewBox="0 0 ${cls==='jin'?'11 10.3':cls==='shan'?'7 9':'7 8'}"><path d="${strokes[cls]}"/></svg>`
const capacity=jin.flat().length
export function glyph(app,items,{mode,marks,icon,tool,volume,art,stamps,next,playable}){
  const double=mode==='shanxi'
  const link=(condition,name,target)=>`<a href="${target}" ${condition?'aria-current="true"':''}>${name}</a>`
  const pages=Math.ceil(items.length/capacity)
  let page=0,idx=0
  const block=(rows,cls)=>`<div class="piece ${cls}">${stroke(cls)}${rows.map((row,y)=>row.map(x=>{
    const g=items[(idx++)%items.length],won=Object.keys(marks[g.id]?.levels||{}).length
    const top=cls==='jin'&&y>4?y+.05:y
    const label=g.label+' · '+(g.area||g.city)+(g.future?' · 敬请期待':'')
    const tag=g.future?'button':'a'
    const target=g.future?'data-ui="future"':`href="#${g.id}${next(g)>1?'/'+next(g):''}"`
    return `<${tag} class="treasure" data-id="${g.id}" aria-label="${label}" title="${label}" ${target} style="--x:${x};--y:${top}">
      ${art(g)}${g.future&&page===0?`<i class="soon">${icon('Clock3',12)}</i>`:won?`<i aria-hidden="true">${'✦'+won}</i>`:''}</${tag}>`
  }).join('')).join('')}</div>`
  function draw(){
    idx=page*capacity
    return double?block(shan,'shan')+block(xi,'xi'):block(jin,'jin')
  }
  const switcher=`<div class="gly-switch">
    <nav aria-label="字形">${link(!double,'晋','#jin')}${link(double,'山西','#shanxi')}</nav>
  </div>`
  const turn=(n,label,symbol)=>`<button type="button" data-turn="${n}" aria-label="${label}" title="${label}">${icon(symbol,21)}</button>`
  app.innerHTML=`<section class="gly-home clay">
    <header><h1>晋艺游</h1>${switcher}
      <div class="gly-tools">${volume()}${tool('album','集章本','BookOpen',`<span>集章本</span><b>${stamps}/${playable*5}</b>`)}</div>
    </header>
    <section class="gly-stage ${double?'twin':'single'}"><div class="gly-symbol">${draw()}</div></section>
    <div class="gly-pages">${turn(-1,'上一页','ChevronLeft')}<div><small></small><div class="gly-caption" aria-live="polite"></div></div>${turn(1,'下一页','ChevronRight')}</div>
    <footer>${tool('directory','非遗目录','Menu','非遗目录')}<a class="jy-tool" href="#folio">${icon('Images')}非遗画册</a><a class="jy-tool jp-start" href="#picks">${icon('Play')}挑一局</a>${tool('random','随缘一游','Shuffle','随缘一游')}</footer>
  </section>`
  const board=app.querySelector('.gly-symbol')
  const caption=app.querySelector('.gly-caption')
  function hint(){
    app.querySelector('.gly-pages small').textContent=`${page+1} / ${pages}`
    caption.innerHTML=page===0?`可玩 ${playable} 项　${icon('Clock3',14)} 游戏预告`:'非遗拾珍 · 游戏预告'
  }
  hint()
  function describe(e){
    const id=e.target.closest('.treasure')?.dataset.id
    const g=items.find(x=>x.id===id)
    if(g)caption.textContent=(g.city||g.area)+' · '+g.label
    else hint()
  }
  board.onpointerover=board.onfocusin=describe
  board.onpointerleave=board.onfocusout=hint
  for(const b of app.querySelectorAll('[data-turn]'))b.onclick=()=>{
    page=(page+Number(b.dataset.turn)+pages)%pages
    board.innerHTML=draw()
    hint()
  }
}
