import * as T from 'three'
import {PI,group,tube,shape,ball,lathe,bake} from './craft.js'

const vec=(...a)=>new T.Vector3(...a)
const names=['','放线定础','四柱成网','纵横合架','三梁试榫','四面归檐']
const milestones=[
  '四础定位。下一步，在四处柱础上立起角柱。',
  '四柱等高，组成这座小亭的柱网。接着把它们连起来。',
  '四边闭合。下一步，试装三根带榫头的梁。',
  '三道梁六处榫卯扣合。接着布椽，合亭顶。',
  '四面椽架齐备，攒尖亭合顶。转一转，看看四角出檐。'
]
function marker(parent,v,r=.133){
  const outer=new T.MeshBasicMaterial({color:0x603b22,depthTest:false,transparent:true})
  const inner=new T.MeshBasicMaterial({color:0xffcf5a,depthTest:false,transparent:true})
  const g=group(parent,...v.toArray())
  for(const [m,a,b] of [[outer,.69,1.1],[inner,.76,1]]){
    const ring=shape(g,new T.RingGeometry(r*a,r*b,40),m)
    ring.rotation.x=-PI/2
    ring.renderOrder=m===inner?10:9
    ring.castShadow=ring.receiveShadow=false
  }
  g.mark=c=>inner.color.setHex(c)
  return g
}
export function pavilionLesson(w,api,parts){
  const {canvas,scene,view,bar,note,button:btn}=w
  const {feet,posts,ties,rows,p,roof,fit,bottom,hover}=parts
  const level=api.level
  const data=canvas.dataset
  const marks=group(scene)
  let points=[],hits=[],ended=false,finish=null,pressed=null
  const primary=(op,label,symbol='Check')=>btn(op,label,symbol,'ci-main')
  const guide=(n,pos)=>api.guide?.(n,typeof pos==='number'?()=>w.project(points[pos]):pos)
  const sound=(good=true)=>api.tone(good?432:146,.13,.065,'triangle')
  const fail=msg=>{sound(false);note(msg,true)}
  const animate=(ms,move,end)=>{
    data.busy='1'
    w.animate(ms,move,()=>{data.busy='0';end?.();w.invalidate()})
  }
  function progress(n,total){
    data.count=n
    w.title('小样工坊 · '+n+' / '+total,names[level])
  }
  function ready(extra='',after){
    marks.visible=false
    pressed=null
    w.down=w.up=w.move=w.cancel=null
    bar.innerHTML=extra+primary('finish',level===5?'交验小亭':'验收')
    guide(2,'[data-op=finish]')
    note(milestones[level-1])
    finish=()=>{
      if(ended)return
      ended=true
      guide(3)
      w.draw()
      api.win(milestones[level-1],canvas)
    }
    w.action=op=>{
      if(op==='finish')finish()
      else after?.(op)
    }
    w.invalidate()
  }
  w.afterDraw=()=>{
    hits=points.map(v=>{const {x,y}=w.project(v);return [x,y]})
    data.points=JSON.stringify(hits)
  }
  function nearest(e){
    let hit=-1,best=level===1?22:27
    hits.forEach(([x,y],i)=>{
      const d=Math.hypot(x-e.clientX,y-e.clientY)
      if(d<best){best=d;hit=i}
    })
    return hit
  }
  const interact=(tap,drag)=>{
    w.down=(ray,d,e)=>{
      const hit=nearest(e)
      if(hit<0)return
      pressed=hit
      return 'position'
    }
    w.up=(ray,d,e)=>{
      if(d.mode!=='position')return
      const start=pressed,end=nearest(e)
      pressed=null
      if(drag&&end>=0&&start!==end)drag(start,end)
      else if(Math.hypot(d.dx,d.dy)<14||start===end)tap(start)
    }
    w.cancel=()=>{pressed=null}
  }
  feet.forEach(f=>f.visible=level>1)
  posts.forEach(f=>f.visible=level>2)
  ties.forEach(f=>f.visible=level>3)
  const sequence=[null,plot,stand,link,join,rafters]
  data.busy='0'
  sequence[level]()
  return w.dispose

  function plot(){
    const placed=[],grid=group(marks)
    const coords=[24,4,0,20]
    const pins=[]
    for(let j=-2;j<=2;j++){
      for(let k=0;k<2;k++){
        const v=n=>k?[j*.64,.38,n]:[n,.38,j*.64]
        tube(grid,j===0?p.red:p.teal,[v(-1.72),v(1.72)],j===0?.019:.009,2,6)
      }
      for(let i=-2;i<=2;i++){
        const v=vec(i*.64,.392,j*.64)
        points.push(v)
        pins.push(ball(grid,p.dark,...v.toArray(),.058,.02,.058))
      }
    }
    const start=marker(grid,points[0],.17)
    progress(0,4)
    note('草图为正方形。以红线交点为中心，横竖各数两格定柱位。')
    bar.innerHTML=primary('plot','按图放线','Crosshair')
    guide(0,'[data-op=plot]')
    const put=i=>{
      if(i<0)return
      const j=coords.indexOf(i)
      if(j<0)return fail(i%5===2||Math.floor(i/5)===2?'这里是中轴。沿两条轴线各向外数两格。':'柱距不够。离两条红线都要有两格。')
      if(placed.includes(i))return fail('这处已经安好，看看对称位置。')
      start.visible=false
      const foot=feet[j]
      placed.push(i)
      foot.visible=true
      foot.position.y=.77
      progress(placed.length,4)
      sound()
      animate(230,t=>{foot.position.y=.36+.41*(1-t)},()=>{
        if(placed.length===4){api.learn('grid');return ready()}
        note('以红线为轴，找到剩下的对称位置。')
        guide(1,coords.find(k=>!placed.includes(k)))
      })
    }
    w.action=op=>{
      if(op==='plot'){
        api.learn('base')
        bar.innerHTML=btn('undo','撤回','Undo2')+btn('plan','看草图','Eye')
        note('点金圈安第一块柱础，再按两条红线找对称位置。')
        guide(1,0)
        interact(put)
      }else if(op==='undo'){
        if(!placed.length)return note('还没有放置柱础。')
        const i=placed.pop()
        feet[coords.indexOf(i)].visible=false
        progress(placed.length,4)
        guide(1,i)
        note('已取下这块柱础。')
      }else if(op==='plan'){
        const i=coords.find(k=>!placed.includes(k))
        start.position.copy(points[i]);start.visible=true
        note('两条中轴交于台心，金圈距两条轴线各两格。')
      }
    }
  }
  function stand(){
    let i=0,angle=0,h=0
    const plumb=group(marks)
    for(let k=0;k<4;k++){
      const node=group(plumb)
      node.rotation.y=k*PI/2
      tube(node,p.teal,[[-1.28,2.339,1.28],[1.28,2.339,1.28]],.017,4,7)
      tube(node,p.gold,[[1.28,.56,1.28],[1.28,2.34,1.28]],.009,4,6)
    }
    const pointer=group(marks)
    const arrow=new T.ArrowHelper(vec(0,0,1),vec(0,0,0),.97,0xc8471a,.28,.23)
    pointer.add(arrow)
    const footmark=marker(marks,vec(0,0,0),.28)
    const direction=['右前','右后','左后','左前']
    const refresh=()=>{
      const post=posts[i]
      post.visible=true
      post.rotation.y=angle*PI/2
      post.scale.y=[1,.81,1.18][h]
      pointer.position.copy(post.position);pointer.position.y+=2.78*post.scale.y
      pointer.rotation.y=post.rotation.y+PI/4
      footmark.position.copy(post.position);footmark.position.y=.55
      const ok=angle===i
      bar.innerHTML=btn('turn','转柱','RotateCw')+btn('height','换柱 · '+['中','短','长'][h],'Ruler')+primary('drop','立柱','ArrowDown')
      progress(i,4)
      note('柱头朝'+direction[angle]+'，应指向'+direction[i]+'外角。柱身上端与青线齐平。')
      guide(ok?1:0,ok?h?'[data-op=height]':'[data-op=drop]':'[data-op=turn]')
    }
    const next=()=>{
      angle=(i+4-[1,3,2,1][i])%4;h=[0,2,1,2][i]
      refresh()
    }
    api.learn('grid')
    next()
    w.action=op=>{
      if(op==='turn'){
        const a=angle
        animate(205,t=>{posts[i].rotation.y=(a+t)*PI/2;pointer.rotation.y=posts[i].rotation.y+PI/4},()=>{angle=(angle+1)%4;refresh()})
      }else if(op==='height'){
        h=(h+1)%3;refresh()
      }else if(op==='drop'){
        if(angle!==i)return fail('转错方向了。让朱色箭头朝'+direction[i]+'外角。')
        if(h)return fail('柱身比青线'+(h===1?'低':'高')+'，换一根'+(h===1?'长':'短')+'些的。')
        sound()
        pointer.visible=false
        animate(240,t=>{posts[i].position.y=.36+.19*Math.sin(Math.PI*t)},()=>{
          i++;progress(i,4)
          if(i===4){api.learn('frame');return ready()}
          pointer.visible=true;next()
        })
      }
    }
    w.down=ray=>ray.intersectObject(posts[i]).length?'column':null
    w.up=(ray,d)=>{if(d.mode==='column')w.action(d.dy>25?'drop':'turn')}
  }
  function link(){
    let anchor=-1,axis=0
    const built=[]
    points=posts.map(m=>vec(m.position.x,3.08,m.position.z))
    const pins=points.map(v=>marker(marks,v,.21))
    const update=()=>{
      pins.forEach((m,j)=>m.mark(j===anchor?0x3adde0:0xffcf5a))
      progress(built.length,4)
      bar.innerHTML=btn('axis',axis?'纵向 · 前后':'横向 · 左右','Repeat2')+btn('undo','撤回','Undo2')
      note(anchor>=0?'再选相邻柱头。斜跨亭心的木料不能闭合四边。':axis?'沿前后方向，把相邻柱头连起来。':'沿左右方向，拖连两个相邻金圈。也可逐个点选。')
      const options=[axis,axis+2].filter(k=>!built.includes(k))
      if(!options.length){
        note('同向两边已齐。换方向，闭合另一对边。')
        if(built.length<4)guide(1,'[data-op=axis]')
      }else{
        const end=(axis?[1,0,3,2]:[3,2,1,0])[anchor]
        guide(axis,anchor<0?options[0]:end)
      }
    }
    const bridge=(a,b)=>{
      anchor=-1;update()
      const side=[0,1,2,3].find(i=>[a,b].includes(i)&&[a,b].includes((i+3)%4))
      if(side===undefined)return fail('这里是对角，试着连接相邻两柱。')
      if(built.includes(side))return fail('这一边已装好，换另一侧。')
      if(side%2!==axis)return fail('木料方向不对，切换为'+(axis?'横向':'纵向')+'。')
      const part=ties[side]
      part.visible=true;built.push(side)
      sound()
      animate(290,t=>{part.position.y=.54*(1-t)},()=>{
        progress(built.length,4)
        if(built.length===4){api.learn('span');return ready()}
        update()
        if(built.filter(k=>k%2===axis).length===2){
          note('同向两边已齐。换方向，闭合另一对边。')
          guide(1,'[data-op=axis]')
        }
      })
    }
    w.action=op=>{
      if(op==='axis')axis=1-axis
      if(op==='undo'&&built.length)ties[built.pop()].visible=false
      anchor=-1;update()
    }
    api.learn('frame')
    interact(i=>{
      if(anchor>=0&&i!==anchor)return bridge(anchor,i)
      anchor=anchor===i?-1:i;update()
    },bridge)
    update()
  }
  function setBeam(row,span,gauge,flipped,y){
    row.beam.visible=true
    row.beam.position.y=y
    row.beam.rotation.y=flipped*PI
    row.pins.forEach((pin,j)=>{pin.position.x=span*(j?1:-1);pin.scale.x=gauge})
  }
  function join(){
    let i=0,span=1.28,gauge=1.1,turn=0,measured=false
    w.tools.insertAdjacentHTML('afterbegin',btn('remix','换梁','Shuffle'))
    const remix=w.tools.querySelector('[data-op=remix]')
    const path=new T.LineSegments(new T.BufferGeometry(),new T.LineDashedMaterial({color:0x962c17,dashSize:.07,gapSize:.045,depthTest:false,transparent:true}))
    path.renderOrder=2
    marks.add(path)
    const mm=g=>Math.round(g*27)
    const update=()=>{
      const row=rows[i]
      progress(i,3)
      setBeam(row,span,gauge,turn,hover)
      path.geometry.dispose()
      path.geometry=new T.BufferGeometry().setFromPoints(row.targets.flatMap(({x})=>[vec(x,bottom+.015,row.z),vec(x,hover-.18,row.z)]))
      path.computeLineDistances()
      bar.innerHTML=btn('measure','量卯','Ruler')+btn('span','距 '+Math.round(span*200))+btn('gauge','宽 '+mm(gauge))+btn('turn','调头','RotateCw')+primary('drop','落梁','ArrowDown')
      if(!measured)return note(['后','中','前'][i]+'梁 · 先量两处卯眼，核对榫距、宽度和朝向。')
      note('卯距 '+Math.round(row.span*200)+'，宽眼 '+mm(row.gauge)+' 毫米，在'+(row.dir===1?'右':'左')+'。'+(fit(row)?'对照榫头试装。':'两端对齐，可以落梁。'))
    }
    function drop(){
      const r=rows[i],m=r.beam
      if(!measured)return fail('先量卯眼，再决定这根梁能不能装。')
      const issue=fit(r),start=m.position.y
      const end=issue?bottom+.203:bottom
      path.visible=false
      animate(315,t=>m.position.y=start+(end-start)*t,()=>{
        if(issue){
          fail(issue==='span'?'两榫未对准，先核对间距。':gauge!==r.gauge?'榫头宽度不合，再量一次。':'宽榫卡在窄眼上了，试试调头。')
          return animate(480,t=>m.position.y=end+(hover-end)*t,()=>path.visible=true)
        }
        remix.remove()
        sound();progress(++i,3)
        if(i===3){api.learn('roof');return ready()}
        measured=false;turn=0;span=i===1?1.14:1.4;gauge=i===1?.8:1.1
        path.visible=true;update()
      })
    }
    function flip(){
      const m=rows[i].beam
      animate(305,t=>{m.rotation.y=(turn+t)*PI;m.position.y=hover+.19*Math.sin(t*PI)},()=>{turn=1-turn;update()})
    }
    api.learn('joint')
    update()
    w.action=op=>{
      if(op==='remix'&&!i){
        const offset=Math.random()<.5?1:2
        const order=rows.slice()
        rows.forEach(r=>r.beam.visible=false)
        rows.forEach((_,j)=>{
          const r=order[(j+offset)%3]
          rows[j]=r
          const z=(j-1)*1.28
          r.g.position.z+=z-r.z
          r.z=z
        })
        turn=Math.random()<.5?0:1
        measured=false;update()
        return note('换了三道梁的位置。先量后梁，留意宽榫朝向。')
      }
      if(op==='drop')return drop()
      if(op==='turn')return flip()
      if(op==='span')span=span===1.14?1.28:span===1.28?1.4:1.14
      if(op==='gauge')gauge=gauge===.8?.9:gauge===.9?1.1:.8
      if(op==='measure'){measured=true;api.learn('span')}
      update()
    }
    w.down=ray=>i<3&&ray.intersectObject(rows[i].beam).length?'beam':null
    w.move=(ray,d,dx,dy)=>{if(d.mode==='beam')rows[i].beam.position.y=hover-Math.min(.53,Math.max(0,dy*.008))}
    w.cancel=d=>{if(d.mode==='beam')update()}
    w.up=(ray,d)=>{
      if(d.mode!=='beam')return
      if(Math.abs(d.dx)>42&&Math.abs(d.dx)>Math.abs(d.dy))flip()
      else if(d.dy>18)drop()
      else update()
    }
    w.key=k=>{
      if(i===3)return false
      if(k.toLowerCase()==='r')flip()
      else if(k===' '&&!document.activeElement?.matches('button'))drop()
      else return false
      return true
    }
  }
  function rafters(){
    api.learn('roof')
    rows.forEach(r=>setBeam(r,r.span,r.gauge,r.dir===-1?1:0,bottom))
    const fans=[],pins=[],placed=[]
    const axes=group(scene)
    let long=false
    const error=Array(12).fill(0)
    const short=Math.floor(Math.random()*12)
    error[short]=-2;error[(short+3+Math.floor(Math.random()*7))%12]=2
    const peak=group(axes,0,3,0)
    lathe(peak,[[.11,0],[.103,.86],[.19,1.02],[.22,1.17],[.12,1.32]],p.dark)
    lathe(peak,[[.224,1.16],[.214,1.22]],p.gold)
    // All four fans use the same surface as the tile covering.
    for(let k=0;k<4;k++){
      const side=group(axes)
      side.rotation.y=k*PI/2
      const surface=(u,v)=>[u*v*2.08,3.151+1.22*(1-v)**1.7+.37*(u*v)**4,v*2.08]
      const profile=u=>Array.from({length:16},(_,i)=>surface(u,.1+.9*i/15))
      tube(side,p.dark,profile(1),.074,18,8)
      tube(side,p.dark,Array.from({length:25},(_,j)=>surface(j/12-1,1)),.064,25,7)
      for(let j=0;j<3;j++){
        const section=group(side)
        for(let r=-4;r<=4;r++){
          const u=(r+(j===0?0:j===1?-9:9))/14
          tube(section,r===0?p.edge:p.wood,profile(u),.039,16,7)
        }
        bake(section)
        fans.push(section)
        section.visible=false
        const target=vec(...surface([0,-.66,.66][j],.908)).applyAxisAngle(vec(0,1,0),side.rotation.y)
        points.push(target)
        pins.push(marker(marks,target,.174))
      }
    }
    const opposite=()=>placed.length%2?(placed.at(-1)+6)%12:-1
    const refresh=()=>{
      const n=placed.length
      progress(n,12)
      const paired=opposite()
      pins.forEach((m,i)=>{
        m.visible=!placed.includes(i)
        m.mark(i===paired?0xff8043:i%3===0?0xffda65:0x62efdb)
      })
      const undo=btn('undo','撤回','Undo2')
      bar.innerHTML=btn('length',long?'长椽 · 两翼':'短椽 · 居中','Repeat2')+undo+btn('hint','看位置','Eye')
      note(paired>=0?'以亭心为中心，补上正对面的同组椽子。':n<4?'先用短椽铺四面正中（金圈），对面两两成对。':'靠角的斜距更长。换长椽补青圈，隔着亭心找另一组。')
    }
    const lay=i=>{
      if(placed.includes(i))return fail('这里已经有椽，找空着的圆圈。')
      if(i%3&&placed.length<4)return fail('练习先铺四面正中，形成对称参照。')
      if(long!==(i%3!==0))return fail(long?'中间距离短，换短椽。':'两翼斜距更长，短椽够不到檐边。')
      if(opposite()>=0&&opposite()!==i)return fail('这两处未对称。穿过亭心找对面橙圈。')
      const fan=fans[i]
      pins[i].visible=false
      fan.visible=true
      fan.scale.x=fan.scale.z=1+error[i]*.104
      sound()
      animate(225,t=>{fan.position.y=(1-t)*.45},()=>{placed.push(i);placed.length===12?verify():refresh()})
    }
    function verify(){
      progress(12,12)
      api.learn('check')
      Object.assign(view,{pitch:1.5,yaw:0,center:3.35,width:5.86,height:5.86,zoom:1})
      let selected=-1
      function report(){
        const left=error.filter(Boolean).length
        if(!left){
          marks.visible=false
          w.title('檐口复核 · 2 / 2','四面归檐')
          note('各组椽头已经对齐檐口。合顶后可揭开复查。')
          bar.innerHTML=primary('close','合上亭顶','ArrowDown')
          w.down=w.up=null
          w.action=op=>{if(op==='close')close()}
          return
        }
        w.title('檐口复核 · '+(2-left)+' / 2','找偏差')
        pins.forEach((m,i)=>{m.visible=true;m.scale.setScalar(i===selected?1.16:.69);m.mark(i===selected?0xffbe32:0xfff3d2)})
        bar.innerHTML=btn('shorten','收一档','Minus')+btn('extend','放一档','Plus')+btn('hint','找偏差','Eye')
        const e=error[selected]
        note(selected<0?'对照深色檐口，找到过长和过短的椽组，点圆圈复核。':!e?'这一组已经齐平，找找还有哪组长短不对。':(e>0?'椽头伸出':'椽头缩入')+Math.abs(e)+' 档，调到与深色檐口齐平。')
      }
      interact(i=>{selected=i;report()})
      w.action=op=>{
        if(op==='hint'){selected=error.findIndex(Boolean);return report()}
        if(!['shorten','extend'].includes(op))return
        if(selected<0||!error[selected])return fail('先选一组与檐口不齐的椽。')
        const change=op==='extend'?1:-1
        if(error[selected]*change>0)return fail('这样偏差会更大，换一个方向。')
        const piece=fans[selected],before=error[selected]
        error[selected]+=change
        sound()
        animate(170,t=>piece.scale.x=piece.scale.z=1+(before+change*t)*.104,()=>{
          if(!error[selected])selected=-1
          report()
        })
      }
      report()
    }
    const close=()=>{
      const from={...view}
      const to={pitch:parts.pitch,yaw:parts.yaw,width:6.44,height:6.56,center:2.07,zoom:1}
      roof.visible=true
      roof.position.y=5
      marks.visible=false
      animate(920,t=>{
        roof.position.y=5*(1-t)
        for(const key in to)view[key]=from[key]+t*(to[key]-from[key])
      },()=>{
        api.tone(660,.32)
        api.learn('sample')
        let up=false
        ready(btn('inspect','揭顶复查','Eye'),op=>{
          if(op!=='inspect')return
          up=!up
          const a=view.pitch
          roof.visible=true
          animate(620,t=>{
            roof.position.y=5*(up?t:1-t)
            view.pitch=a+((up?.92:parts.pitch)-a)*t
          },()=>{
            roof.visible=!up
            if(up){
              bar.innerHTML=primary('inspect','合回亭顶','ArrowDown')
              note('转动小亭，核对四面椽架和下方三梁。')
            }else readyAgain()
          })
          function readyAgain(){
            bar.innerHTML=btn('inspect','揭顶复查','Eye')+primary('finish','交验小亭')
            note(milestones[4])
          }
        })
      })
    }
    interact(lay)
    w.action=op=>{
      if(op==='length')long=!long
      else if(op==='undo'&&placed.length)fans[placed.pop()].visible=false
      else if(op==='hint'){
        const i=opposite()>=0?opposite():pins.findIndex((m,j)=>m.visible&&(placed.length<4?j%3===0:true))
        if(i<0)return
        pins[i].mark(0xffffff)
        note('白圈处要用'+(i%3?'长椽。':'短椽。'))
        return animate(520,t=>pins[i].scale.setScalar(1+Math.sin(t*PI)*.8))
      }
      refresh()
    }
    refresh()
  }
}
