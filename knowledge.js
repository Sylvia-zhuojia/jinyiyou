import {theme,headline} from './themes.js'
import {artwork} from './glyph.js'
import {facts} from './facts.js'
import {questionFor} from './rounds.js'
import {evidence,sources} from './reading.js'
import {reviews} from './reviews.js'
import {registryNote} from './registry.js'
import './knowledge.css'

export function factBar(root,game,icon){
  const node=document.createElement('button')
  node.className='jy-fact'
  node.dataset.ui='story'
  node.innerHTML=`<strong>${icon('BookOpen',17)}非遗小识</strong><span aria-live="polite"></span>${icon('ChevronRight',17)}`
  node.title='非遗手记'
  root.after(node)
  const learn=key=>{
    const text=facts[game.id]?.[key]
    if(!text||node.dataset.topic===key)return
    node.dataset.topic=key
    node.querySelector('span').textContent=text
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)node.querySelector('span').animate([{opacity:.45},{opacity:1}],370)
  }
  learn('intro')
  return learn
}

export function knowledgeCheck(game,container,level,tone,answerCorrect){
  const [question,answer,other,note]=questionFor(game,level)
  const block=container.querySelector('.jy-check')
  block.innerHTML='<small>答对即可盖章</small><strong>'+question+'</strong><p role="status"></p>'
  const result=block.querySelector('p')
  for(const text of Math.random()<.5?[answer,other]:[other,answer]){
    const button=document.createElement('button')
    button.textContent=text
    button.setAttribute('aria-label',text)
    button.onclick=()=>{
      if(text===answer){
        button.dataset.choice='yes'
        for(const b of block.querySelectorAll('button'))b.disabled=true
        answerCorrect(note)
      }else{
        button.disabled=true
        button.dataset.choice='no'
        tone(195,.16)
        result.textContent='再想想。'+note
        result.scrollIntoView({block:'nearest'})
      }
    }
    result.before(button)
  }
}

export function story(game,modal,icon,sheet,level){
  const active=document.querySelector('.jy-fact')?.dataset.topic
  const all=facts[game.id]||{}
  const curiosity=questionFor(game,level)[3]
  const entry=evidence[game.id]
  const background=game.mini?entry.detail:game.text
  const reference=reviews[game.id]
  const details=game.mini?[game.why]:Object.values(all).filter(t=>t!==all[active])
  modal('非遗手记',`<article ${theme(game)}>
    ${headline(game,level,artwork(),game.label)}
    <div class="folio-body">
      <h3>看懂${game.label}</h3><p>${reference.look}</p>
      <h4>${icon('Eye',18)}这关看哪里</h4><p>${curiosity}</p>
      <aside class="folio-study"><b>游戏中的简化</b><p>${reference.limit}</p></aside>
      ${registryNote(game.id)}
      ${all[active]&&all[active]!==curiosity?'<p>'+all[active]+'</p>':''}
      <details><summary>${game.headline||'再读几笔'}</summary><p>${background}</p>${details.map(t=>'<p>'+t+'</p>').join('')}${game.note?'<p>'+game.note+'</p>':''}</details>
      <h4>${icon('BookOpen',18)}对照资料</h4>
      ${sources(game,icon)}
    </div></article>`)
}
