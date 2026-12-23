import {theme,headline} from './themes.js'
import {createElement, Pointer, AudioLines} from 'lucide'
import './guide.css'

// Each phase is driven by the game state, including retries and out-of-order actions.
const lessons={
  shadow:[
    ['抬身签，越门槛','按住身签向上拖，把脚尖抬到门槛上方。'],
    ['越过门槛，落在脚印上','继续向右移动，越过门槛后向下放稳。'],
    ['右手接住灯柄','等影人站稳，牵右手去碰灯柄。'],
    ['举灯照路','拖住右手向上举，把灯提到亮圈。'],
    ['左手够到帘穗','轮到左手了。把手移到帘子垂下的穗子上。'],
    ['向左下方挑帘','把穗子拉向左下方，掀开帘子。'],
    ['台前三签合演','看看你录下的三段动作怎样合在一起。']
  ],
  tower:[
    [
      ['看草图，找中轴','两条红线穿过台心。按图放线，找出四个对称的柱位。','[data-op=plot]'],
      ['沿中轴找对称柱位','从金圈开始，横竖各离红线两格。把四块柱础安在同一正方形的四角。'],
      ['核对四角，验收台基','转动台基，看看柱础是否方正。']
    ],[
      ['转柱，角部朝外','看柱头的箭头，转柱使它指向外角。'],
      ['校高，落在柱础上','让柱身上端与青线等高，再立柱。'],
      ['验收柱网','四根角柱已就位，看看上面的接点。']
    ],[
      ['拖连同向相邻的柱头','连一对相邻的金圈，不能跨对角。也可先后点选两个端点。'],
      ['换方向，补齐另外两边','横向连左右，纵向连前后，围成四边。'],
      ['四边闭合，验收','四边合拢后，将在上面试装带榫的梁。']
    ]
  ],
  paper:[
    ['刻出两处花瓣镂空','在两处不同的花瓣虚线上轻点，或沿着自己喜欢的线条刻开。留住细枝。'],
    ['揭纸，检查连枝','揭起纸样，观察哪些部分还和花枝连在一起。'],
    ['花瓣点染','选一处花瓣，按住一会，让颜色洇开。'],
    ['换一色颜料','换一种颜色，准备染另一朵花。'],
    ['为另一朵花添色','把新颜色落在另一朵花上，别忘了给花纹留白。'],
    ['临窗透光','送到窗前，看光从刀口透过来。'],
    ['收藏窗花','收下这幅窗花，答对关末一问就能集章。']
  ],
  drum:[
    ['听一遍花敲鼓','看四拍示范，记住顺序和间隔。鼓面和鼓边的声音不同。','[data-op=demo]'],
    ['辨一辨鼓面与鼓边','先听，不用跟打。留意每一拍的落点。','.jg-staff'],
    ['轮到你，按原节拍回奏','从第一下开始计时，按刚才的间隔敲完四拍，别多敲。','.jg-pads [data-hit="0"]'],
    ['核对错音与抢拍','重新听一遍，再试着把四拍接起来。','[data-op=demo]'],
    ['接下一段','进入下一组，三段都合拍再答题。','[data-op=next]']
  ],
  bun:[
    ['往花瓣外缘捏出花尖','在花瓣上按下，往外轻拉，捏出一片尖。','[data-op=pinch]'],
    ['给花瓣压纹','选压纹，再顺着花瓣划过，压出细纹。','[data-op=stamp]'],
    ['给花瓣点色','选好点色和颜料，轻点一片花瓣。','[data-op=dye]'],
    ['移开双花，给蒸胀留空','选移花，把左花往左、右花往右挪一点，给花瓣留出膨胀的地方。','[data-op=move]'],
    ['上笼蒸制','上笼蒸熟，看花瓣有没有挤在一起。','[data-op=steam]']
  ],
  cart:[
    ['随社火队出发','随队出发，先看前车的位置。','[data-cart=start]'],
    ['向前推，跟上队伍','按住圆盘向上推，逐渐加快。左右拖动可以改变方向。','.sc-dial'],
    ['调步速，车距保持在绿带','让车距停在绿带里。离得远就往上推，太近就松一松，转弯提前收速。','.sc-speed'],
    ['找出长辕和木犋','选中部件，再点它在车上的位置。长辕在两牛和车之间，木犋在双牛之间。','[data-cart=find]']
  ],
  silk:[
    ['选一片绸瓣','下面三种绸瓣任选一片。圆瓣顶端圆，双瓣有凹口，尖瓣收成尖角。'],
    ['绸瓣嵌入同名金色空位','点花盘上同名的金色空位。下一瓣可以自己选，也可以先点空位找样子。'],
    ['第二层 · 自选瓣形','在第二层的三种绸瓣中选一片。'],
    ['金色空位 · 再叠一层','找到亮起的金色底稿，把同名花瓣叠在上一层绸面上。'],
    ['第三层 · 选花心小瓣','挑一片小瓣，给牡丹收好花心。'],
    ['金色空位 · 合拢花心','放进同名的金色位置，让花心完整。'],
    ['调丝向，看明暗','移动丝向滑杆，观察绸缎上的光泽怎么变化。'],
    ['转灯赏锦','转动灯光，让绸面亮起来。'],
    ['完工留作','选好角度，完工，收藏你的作品。']
  ]
}

function sym(g){return createElement(g,{width:21,height:21,'aria-hidden':true}).outerHTML}
export function instructor(g,{root,level,signal,icon,read,write,modal,muted,art,goal}){
  const key='guide2-'+g.id+(level>1?'-'+level:'')
  const steps=g.id==='tower'?lessons.tower[level-1]:g.id==='drum'&&level>1?[
    ['看六拍示范','先看鼓槌落在哪里，再辨认五种音色。节奏是原创练习。','[data-op=demo]'],
    level===2?['记住六个落点','三段会依次藏起一、二、三个落点。示范时先看完整顺序。','.jg-staff']:['看下一响的间隔','看到长就多等一会儿，看到短就紧接下一响。','.jg-staff'],
    level===2?['补回问号处的落点','首拍由你起，点眼睛可查看答案。静音时完整显示落点。','.jg-pads']:['照着长短拍接奏','第一响开始计时，按示范的间隔敲完六响。','.jg-pads'],
    ['核对错音与抢拍','接不上可以拆开练，慢练两响，再回到全句。','[data-op=demo]'],
    lessons.drum[4]
  ]:g.id==='cart'&&level>1?[
    [level===2?'进入弯道':'准备上坡','留心前队的旗子，按跟队出发。','[data-cart=start]'],
    lessons.cart[1],
    level===2?['随弯转动木犋','遇到弯道，左右拖动牛队对准金色区，过弯后再向前推。','.sc-dial']:['坡上坡后，各稳跟三秒','把车距留在绿带里，上坡多催一步，坡后适当收步。','.sc-speed'],
    level===2?['完成两次转向','转动木犋带队入弯，再反向收回。','[data-cart=answer]']:['认齐四景','进入找四景，把四处构件和车上的位置逐一配对。','[data-cart=find]']
  ]:lessons[g.id]
  const bar=document.createElement('div')
  bar.className='jy-guide'
  bar.hidden=true
  bar.innerHTML=`<div class="guide-progress"></div><b aria-live="polite"></b><button type="button" class="guide-voice" title="听讲解" aria-label="听讲解">${sym(AudioLines)}</button><button class="guide-skip" type="button">跳过</button>`
  root.before(bar)
  const pointer=document.createElement('div')
  pointer.className='jy-finger'
  pointer.setAttribute('aria-hidden','true')
  pointer.innerHTML=`<i></i><em></em><span>${sym(Pointer)}</span>`
  root.after(pointer)
  const voice=bar.querySelector('.guide-voice')
  let narration,step=-1,anchor,visible=read(key)===false||level===1&&!read(key),frame,showing=false,nextTick=0
  voice.hidden=!(window.speechSynthesis&&window.SpeechSynthesisUtterance)
  const stop=()=>{
    if(narration&&speechSynthesis.speaking)speechSynthesis.cancel()
    narration=null
  }
  voice.onclick=()=>{
    if(!steps[step])return
    stop()
    if(muted())document.querySelector('[data-ui="sound"]')?.click()
    narration=new SpeechSynthesisUtterance(steps[step][1])
    narration.lang='zh-CN';narration.rate=.95
    speechSynthesis.speak(narration)
  }
  const cancel=()=>{
    stop();cancelAnimationFrame(frame)
    pointer.hidden=true;bar.hidden=true;showing=false
  }
  function locate(){
    const t=typeof anchor==='function'?anchor():typeof anchor==='string'?root.querySelector(anchor):anchor
    if(!t)return
    if(!t.getBoundingClientRect)return t
    const {width:w,height:h,x,y}=t.getBoundingClientRect()
    if(!w||!h||!t.isConnected)return
    if(g.id==='cart'&&step===1)return {x:x+w*.5,y:y+h*.6,toX:x+w*.5,toY:y+h*.23}
    return {x:x+w*.5,y:y+h*.5}
  }
  const tracking=ms=>{
    if(!showing)return
    frame=requestAnimationFrame(tracking)
    if(ms<nextTick)return
    nextTick=ms+65
    const pos=locate()
    pointer.hidden=!pos||!Number.isFinite(pos.x)||!Number.isFinite(pos.y)
    if(pointer.hidden)return
    const {x,y,toX=x,toY=y}=pos,dx=toX-x,dy=toY-y
    const st=pointer.style
    st.transform=`translate(${x}px,${y}px)`
    st.setProperty('--route',Math.hypot(dx,dy)+'px')
    st.setProperty('--dir',Math.atan2(dy,dx)+'rad')
    st.setProperty('--dx',dx+'px');st.setProperty('--dy',dy+'px')
    st.setProperty('--flip',x>innerWidth-42?'-1':'1')
    pointer.classList.toggle('swipe',Math.hypot(dx,dy)>10)
  }
  const update=()=>{
    cancel()
    if(!visible||!steps[step])return
    if(g.id==='cart'&&step===3&&root.querySelector('.sxcar[data-phase="race"]'))return
    bar.hidden=false;showing=true
    bar.dataset.step=step
    bar.querySelector('b').textContent=steps[step][0]
    bar.querySelector('.guide-progress').textContent=progress(step)
    pointer.hidden=true
    frame=requestAnimationFrame(tracking)
  }
  function progress(i){
    if(g.id==='drum')return ['准备','听辨','回奏','再练','合拍'][i]
    return (i+1)+' / '+steps.length
  }
  const guide=(i,target)=>{
    if(signal.aborted)return
    anchor=target||steps[i]?.[2]
    if(i===step&&(g.id!=='cart'||i!==3))return
    step=i
    update()
  }
  const skip=()=>{visible=false;write(key,true);cancel()}
  bar.querySelector('.guide-skip').onclick=skip
  const down=new Set()
  root.addEventListener('pointerdown',e=>{down.add(e.pointerId);pointer.classList.add('quiet')},{signal,capture:true})
  for(const event of ['pointerup','pointercancel'])window.addEventListener(event,e=>{
    down.delete(e.pointerId);if(!down.size)pointer.classList.remove('quiet')
  },{signal,capture:true})
  signal.addEventListener('abort',cancel)
  const help=()=>{
    modal(g.title+' · 玩法',`<article ${theme(g)}><div class="help-scroll">${headline(g,level,art,g.label)}<h3 class="guide-goal">${goal}</h3><ol class="guide-plan">${steps.map(([title],i)=>`<li class="${i===step?'now':''}"><span>${i<step&&g.id!=='drum'?icon('Check',17):i+1}</span>${title}</li>`).join('')}</ol></div>
    <div class="jy-actions">${step<steps.length?`<button data-ui="teach" class="jy-tool">${icon('Play')}跟练</button>`:''}<button data-ui="restart-lesson" class="jy-tool">${icon('RotateCcw')}从头练习</button></div></article>`)
  }
  guide(0)
  return {guide,skip,stop,help,show(){visible=true;write(key,false);update()}}
}
