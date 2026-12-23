import './harvest.css'

function shuffle(list){
  for(let i=list.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[list[i],list[j]]=[list[j],list[i]]
  }
  return list
}

function skim({board,clue,note,b,bad,tick,success,progress}){
  const positions=[[[24,54],[51,27],[72,64]],[[21,42],[43,72],[57,25],[79,56]]]
  let round=0,done=0,run=0
  function fill(){
    const slots=shuffle(positions[round].slice())
    clue((round?'第二缸':'第一缸')+' · 从一开始，按数字捞出浮冰。')
    board.innerHTML='<div class="ice-vat">'+slots.map(([x,y],i)=>
      '<span style="left:'+x+'%;top:'+y+'%;--lag:-'+i*.71+'s">'+
        b('ice'+i,'第'+(i+1)+'块冰','<i>'+(i+1)+'</i>','ice')+'</span>'
    ).join('')+'</div>'
  }
  progress(0,7)
  fill()
  note('先捞一号冰，留下醋液。')
  return (op,el)=>{
    if(el.disabled||!board.contains(el)||done>=7)return
    const wanted=done-(round?3:0)
    if(op!=='ice'+wanted){
      run=0
      bad('再看一眼，轮到 '+(wanted+1)+' 号冰了。')
      return
    }
    el.disabled=true
    tick(done);progress(++done);run++
    if(done===7)return success('两缸浮冰都捞净了。水分少了，醋就更浓了。')
    if(done===3){
      round=1;fill()
      note('换一缸，从 1 号冰重新开始。')
    }else note((run>1?'连捞 '+run+' 块 · ':'')+'下一块是 '+(wanted+2)+' 号冰。')
  }
}

function sortGrain({board,clue,note,b,bad,tick,success,progress,listeners,icon}){
  const lots=shuffle(['高粱','大麦','高粱','豌豆','大麦','高粱','豌豆','高粱'])
  const pictures={'高粱':'sorghum','大麦':'barley','豌豆':'peas'}
  let n=0,run=0,drag=null
  const scores=[0,0]
  progress(0,lots.length)
  clue('高粱入左仓，大麦和豌豆入右仓。')
  board.innerHTML='<div class="grain-lot" aria-live="polite"></div><div class="grain-bins">'+
    b('grainLeft','左仓 高粱',icon('ArrowLeft',19)+'<span>高粱</span><em>0</em>','grain-bin')+
    b('grainRight','右仓 大麦和豌豆','<em>0</em><span>大麦、豌豆</span>'+icon('ArrowRight',19),'grain-bin')+'</div>'
  const lot=board.firstElementChild,counts=board.querySelectorAll('.grain-bin em')
  function draw(){
    const grain=lots[n]
    lot.innerHTML='<div class="grain-bag '+pictures[grain]+'"><i></i><i></i><i></i><b>'+grain+'</b></div>'
  }
  function submit(op){
    if(n>=lots.length||!['grainLeft','grainRight'].includes(op))return
    const left=lots[n]==='高粱'
    if((op==='grainLeft')!==left){
      run=0
      bad(lots[n]+'该放进'+(left?'左':'右')+'仓，再试一次。')
      return
    }
    const index=left?0:1
    counts[index].textContent=++scores[index]
    tick(n);progress(++n);run++
    if(n===lots.length){
      lot.innerHTML='<strong>八袋粮食已入仓</strong>'
      return success('高粱进了主粮仓，大麦和豌豆进了制曲原料仓。')
    }
    draw()
    note((run>1?'连中 '+run+' 袋 · ':'')+'还剩 '+(lots.length-n)+' 袋。')
  }
  function reset(){drag=null;lot.style.removeProperty('transform')}
  listeners(lot,'pointerdown',e=>{
    if(drag||n===lots.length)return
    drag={x:e.clientX,id:e.pointerId,index:n}
    lot.setPointerCapture(e.pointerId)
  })
  listeners(lot,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=Math.max(-85,Math.min(85,e.clientX-drag.x))
    lot.style.transform='translateX('+dx+'px) rotate('+dx*.1+'deg)'
  })
  listeners(lot,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x,valid=drag.index===n
    reset()
    if(!valid)return
    if(Math.abs(dx)<24)return note('向左或向右滑动粮袋，也可以点仓位。')
    submit(dx<0?'grainLeft':'grainRight')
  })
  listeners(lot,'lostpointercapture',e=>{if(drag?.id===e.pointerId)reset()})
  draw()
  note('左右滑动粮袋，或点下方仓位。')
  return submit
}

export function collect(options){
  return options.game.id==='vinegar'?skim(options):sortGrain(options)
}
