import {operaActor,towerLion} from './theatre-actors.js'
import './trace-play.css'

import {vessel} from './kiln-studio.js'
const games={
  jinju:['双翎绕弧','#f2ddc2','拖住翎尖，先向左绕弧，再向右绕回来。','演员转动头颈，帽上的两根长翎跟着翻飞。',plumes],
  lion:['沿台拾级','#f5dcb6','按住狮头划向上一层，松手让狮子起跳。','天塔狮舞讲究高台上的起落和造型。请勿模仿高台动作。',stairs],
  parasol:['扇面开合','#deeacc','沿弧甩扇，向右抖开，向左收回。','临县秧歌“架鼓子”里，拉花的女角耍扇，男角打鼓。',dance],
  lacquer:['掌心推光','#ecdcc9','用掌心反复推磨，把漆面上的雾擦开。','平遥匠人用手掌反复推磨漆面，磨出光泽。',polish],
  tiger:['绣虎须','#f3ddce','沿两边的弧线，一针针绣出虎须。','代县雁绣用彩线绣出虎头鞋，针脚顺着纹样改变方向。',whiskers],
  bloom:['山歌起伏','#d0e8df','拖着花朵唱山歌，顺着山势突然唱高。','左权开花调偶有旋律大跳。图中曲线和合成音是原创练习。',melody],
  blackglaze:['以刀代笔','#d3e0d6','从花心向外刻，一刀刻出一瓣。','平定黑釉刻花趁坯胎未干动刀，刻去局部釉层，深浅相衬。',carve],
  embroidery:['细针锁边','#dce8de','沿花瓣外缘绕一圈，把布片锁在底布上。','高平布贴绣把彩布剪成花样，堆贴后再用针线锁边。',sew],
  lantern:['灯面描彩','#132635','给灯面画花，再往下拉灯穗点灯。','横渠早期花灯用竹篾做骨、宣纸做面，点亮后能看清花纹。',light]
}

const red='#ad3b24',green='#196955',ink='#1c3b38',gold='#ffd27c',ivory='#fff1ca',brown='#733722'
const pi=Math.PI,tau=2*pi
const clamp=(u,l=0,h=1)=>Math.max(l,Math.min(u,h))
const near=([x,y],[a,b],r)=>Math.hypot(x-a,y-b)<r
const samples=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const mix=([x,y],[a,b],u)=>[x+(a-x)*u,y+(b-y)*u]
function pen(c,img){
  function group(x,y,r,draw){
    c.save();c.translate(x,y);c.rotate(r);draw();c.restore()
  }
  function wash(x,y,w,h,...colors){
    const g=c.createLinearGradient(x,y,x+w,y+h)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function oval(x,y,w,h,fill,stroke,width=1){
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau)
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function box(x,y,w,h,color,r=0){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()
  }
  function inked(path,color,stroke,width=2){
    const p=new Path2D(path)
    if(color){c.fillStyle=color;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
  }
  function line(points,color,width=2,dashes=[],fill){
    if(!points.length)return
    c.beginPath()
    c.moveTo(...points[0])
    for(let i=1;i<points.length;i++)c.lineTo(...points[i])
    if(fill){c.fillStyle=fill;c.fill()}
    c.setLineDash(dashes);c.strokeStyle=color;c.lineWidth=width;c.stroke();c.setLineDash([])
  }
  function pic(x,y,w,r=0){
    if(!img.naturalWidth)return
    const h=w*img.naturalHeight/img.naturalWidth
    group(x,y,r,()=>c.drawImage(img,-w/2,-h/2,w,h))
  }
  function flower(x,y,size,color=red){
    group(x,y,.3,()=>{
      for(let i=0;i<6;i++){c.rotate(pi/3);oval(0,size*.56,size*.33,size*.54,color,ivory)}
      oval(0,0,size*.3,size*.3,gold)
    })
  }
  function cue([x,y],time,r=20){
    const s=r+2*Math.sin(5*time)
    oval(x,y,s,s,'#fff7ba44',ivory,6);oval(x,y,s,s,null,red,2)
  }
  function arrow([x,y],[a,b],color=red){
    group(a,b,Math.atan2(b-y,a-x),()=>inked('M0 0L-15 -8L-12 0L-15 8Z',color,ivory,1))
  }
  function shadow(x,y,w){oval(x,y,w,9,'#53280924')}
  return {c,group,wash,oval,box,inked,line,pic,flower,cue,arrow,shadow}
}

function plumes({c,pic,group,line,cue,flower,shadow,arrow,tone,tell,win,meter}){
  const arcs=[-1,1].map(s=>samples(48,u=>[240+s*(67+124*u),126-82*Math.sin(pi*u)+31*u]))
  let side=0,held=false,trail
  function ready(){
    trail=trace(arcs[side],34,(_,p)=>{
      meter((side+p)/2)
      if(p===1){
        tone(side?784:523,.44);held=false
        if(side++){win('转头带翎，左右两道弧都绕好了。')}
        else{tell('接住右边翎尖，向右转头');ready()}
      }
    })
  }
  ready();tell('从左边的翎尖出发，绕过弧顶')
  return {
    down(p){held=near(p,trail.cursor,52);if(!held)tell('从闪动的翎尖继续绕弧')},
    move(p){if(held)trail.move(p)},
    up(){held=false},
    draw(t){
      shadow(240,335,116)
      const tips=[]
      const twist=side===2?0:(side?1:-1)*Math.sin(trail.index/48*pi)
      for(const [j,points] of arcs.entries()){
        const s=j?1:-1
        const i=j<side?48:j===side?trail.index:0
        if(j===side){
          line(points,'#a65a36',3,[4,7])
          arrow(points[44],points[48])
        }
        line(points.slice(0,i+1),'#e3a23d',4)
        const [x,y]=points[i]
        tips.push(j>side?[240+s*99,126]:[x,y])
        if(j<side)flower(x,y,15,green)
        if(j===side)cue([x,y],t,22)
      }
      operaActor(c,{x:240,y:335,turn:twist,time:t,tips})
    }
  }
}

function stairs({c,oval,line,box,pic,wash,shadow,cue,arrow,flower,tone,tell,win,meter}){
  const steps=[[70,245],[182,184],[294,123],[406,62]]
  let n=0,held=false,charge=0,jump=0
  tell('从狮头向右上方的彩花划，松手起跳')
  return {
    down(p){held=!jump&&near(p,steps[n],68)},
    move(p){
      if(!held)return
      charge=clamp((p[0]-steps[n][0]+steps[n][1]-p[1])/146)
      tell(charge>.69?'松手！':'继续向右上方划')
    },
    up(_,cancel){
      if(held&&charge>.69&&!cancel){
        jump=performance.now();tone(166,.29,.14,'triangle')
      }else if(!jump)tell('手指从狮头划到右上方的彩花')
      held=false;charge=0
    },
    draw(t){
      const u=jump?clamp((t*1000-jump)/480):0
      shadow(240,332,216)
      for(const [i,[x,y]] of steps.entries()){
        for(const s of [-39,39])box(x+s-6,y+40,13,291-y,wash(x+s-6,y,13,0,brown,'#d58b48',brown))
        for(let Y=y+46;Y<331;Y+=58){
          box(x-51,Y,102,13,wash(x,Y,0,13,brown,'#cb814f',brown),3)
          line([[x-34,Y+15],[x+34,Math.min(Y+52,332)]],brown,6)
          line([[x+34,Y+15],[x-34,Math.min(Y+52,332)]],brown,6)
        }
        box(x-53,y+35,106,14,i<n?green:red,3)
        for(let k=0;k<5;k++)oval(x-39+19*k,y+42,2,2,gold)
        if(i===n+1&&!jump){
          flower(x,y,18);cue([x,y],t,24)
          const arc=samples(22,u=>[x-90+86*u,y+21-42*Math.sin(pi*u)-17*u])
          line(arc,brown,2,[4,6]);arrow(arc[18],arc[20])
        }
      }
      const [x,y]=mix(steps[n],steps[n+1]||steps[n],u)
      const lift=(n===2?22:68)*Math.sin(pi*u)
      towerLion(c,{x,y:y+36-lift,scale:.455,time:t,jump:Math.sin(pi*u),step:u*pi*2,crouch:charge})
      if(held)cue([x,y],t,39-8*charge)
      if(u===1){
        n++;jump=0;meter(n/3);tone(392+n*92,.43)
        if(n===3)win('连跃三层，登上高台定住了造型！')
        else tell('落稳了！朝下一朵花起跳')
      }
    }
  }
}

function dance({c,group,line,oval,flower,inked,cue,arrow,shadow,tell,meter,tone,win}){
  const arc=samples(60,u=>[58+364*u,190-116*Math.sin(pi*u)])
  let back=false,held=false,stroke,done=false
  function setup(){
    stroke=trace(back?[...arc].reverse():arc,45,(_,p)=>{
      meter((back?1+p:p)/2)
      if(p>=1){
        tone(back?392:659,.45)
        if(back){done=true;win('开扇、回身、收扇，拉花走完一趟。')}
        else{back=true;tell('扇面开了，沿弧往左收回来');setup()}
      }
    })
  }
  setup();tell('从左侧小扇起手，向右舞过彩花')
  return {
    down(p){held=near(p,stroke.cursor,80)},
    move(p){if(held)stroke.move(p)},
    up(){held=false},
    draw(t){
      const [x,y]=stroke.cursor,p=(x-58)/364
      shadow(240,317,183)
      if(!done){
        line(arc,'#a64d34',3,[5,8])
        for(const i of [10,20,30,40,50])flower(...arc[i],10,i/60<=p?red:green)
        arrow(...(back?[arc[4],arc[1]]:[arc[56],arc[59]]))
        cue([x,y],t,25)
      }
      const pivot=[x*.7+72,y+92]
      const sleeve=samples(25,u=>{
        const [a,b]=mix([245,315],pivot,u)
        return [a+46*Math.sin(pi*u),b+24*Math.sin(tau*u)]
      })
      line(sleeve,'#96361f',35)
      line(sleeve,'#ca523f',31)
      line(sleeve,'#f2915e',4)
      for(let i=1;i<22;i+=5)flower(...sleeve[i],9,green)
      oval(...pivot,18,18,green,gold,4)
      group(...pivot,(p-.5)*.86,()=>{
        const open=.68+1.52*p
        for(let i=0;i<15;i++){
          group(0,0,(i/14-.5)*open,()=>{
            if(i<14){
              c.beginPath();c.arc(0,0,111,-pi/2,-pi/2+open/14+.01);c.arc(0,0,38,-pi/2+open/14+.01,-pi/2,true)
              c.fillStyle=i%2?'#208674':'#3f9d72';c.fill()
              if(i%3===1)flower(3,-76,5+p*7,i%2?'#df7873':'#df9a3e')
            }
            line([[0,0],[0,-111]],gold,1.1)
          })
        }
        oval(0,0,9,9,gold,brown,2)
        inked('M0 9q-12 26 10 32l-8 10q-21 -24 -2 -42',green)
      })
    }
  }
}

function polish({c,pic,oval,cue,group,line,inked,box,shadow,tone,tell,meter,win}){
  // Erase the matte coat on a separate layer. Sample the arched lid, not pointer distance.
  const film=document.createElement('canvas')
  film.width=480;film.height=360
  const f=film.getContext('2d'),spots=[]
  for(let j=-3;j<=3;j++)for(let i=-4;i<=4;i++){
    if(i*i/25+j*j/16>1)continue
    spots.push([240+32*i,160+31*j-i*4])
  }
  let pos=null,done=false,hits=0,back=false
  const petals=6+Math.floor(Math.random()*4)
  tell('从左向右推，抬手回左边补下一行')
  function rub(p){
    const dx=pos?p[0]-pos[0]:0
    pos=p
    if(done)return
    if(dx<-.5){
      back=true;tell('换个方向，从左往右推磨。')
      return
    }
    if(dx<.35)return
    if(back){back=false;tell('方向对了，接着推磨白雾。')}
    for(const s of spots)if(!s[2]&&near(p,s,55)){
      s[2]=true;hits++
      if(hits%15===1)tone(340+hits*6,.23,.034)
    }
    const progress=hits/(spots.length*.85)
    meter(progress)
    if(progress>=1){
      done=true;pos=null;tone(880,.52)
      win('雾面渐渐磨亮，金色花纹清楚地映出来了！')
    }
  }
  return {
    down:rub,move:rub,up(){pos=null;if(hits&&!back)tell('从左到右，补推蒙着雾的地方')},
    draw(t){
      shadow(240,330,181)
      if(vessel(c,'teabox',240,179,385,281,1)){
        c.save();c.translate(240,154)
        for(let i=0;i<petals;i++){
          c.rotate(tau/petals)
          inked('M0 -8Q-48 -44 0 -85Q48 -44 0 -8M0 -28V-62',null,'#edd07f',3)
        }
        c.restore()
      }else pic(240,179,360)
      const img=c.canvas
      if(!done){
        f.clearRect(0,0,480,360)
        f.drawImage(img,0,0,480,360)
        const veil=f.createLinearGradient(50,111,354,259)
        veil.addColorStop(0,'#ecccbf47');veil.addColorStop(.5,'#fbebe1aa');veil.addColorStop(1,'#ffe9d76e')
        f.globalCompositeOperation='source-in';f.fillStyle=veil;f.fillRect(0,0,480,360)
        f.globalCompositeOperation='destination-out'
        for(const [x,y,clean] of spots)if(clean){
          const g=f.createRadialGradient(x,y,13,x,y,44)
          g.addColorStop(0,'#000');g.addColorStop(1,'#0000')
          f.fillStyle=g;f.fillRect(x-44,y-44,88,88)
        }
        f.globalCompositeOperation='source-over';c.drawImage(film,0,0)
        if(!pos){
          cue(spots.find(s=>!s[2]),t,29)
          if(!hits){
            const [x,y]=spots[0]
            line([[x,y],[x+221,y]],ivory,4,[6,8])
            line([[x+212,y-10],[x+224,y],[x+212,y+10]],ivory,4)
          }
        }else group(...pos,.32,()=>{
          for(let i=0;i<4;i++)box(i*14-28,-56-(i%2)*8,14,64,'#f6bc86',6)
          inked('M-28 -10L-43 -23Q-50 -23 -49 -11L-29 24Q-24 35 23 32Q29 26 28 -9Z','#f4ba86',brown,1)
        })
      }
      for(const [x,y,clean] of spots)if(clean&&x%128===112&&y%3===1){
        const r=5+3*Math.sin(t*4+x)
        line([[x-r,y],[x+r,y]],ivory,2);line([[x,y-r],[x,y+r]],ivory,2)
      }
      if(done)line([[107,113],[192,70],[258,58]],'#fff5be99',10)
    }
  }
}

function whiskers({c,oval,inked,line,wash,cue,shadow,group,flower,tone,meter,tell,win}){
  const arcs=[-1,1].map(s=>samples(4,u=>[240+s*(44+102*u),208-27*Math.sin(pi*u)+33*u]))
  let count=0
  tell('轻点左边的针眼，绣完再换另一边')
  return {
    down(p){
      const arc=arcs[Math.floor(count/5)]
      if(!near(p,arc[count%5],28)){tell('针尖对准闪动的针眼再点');return}
      tone(440+count%5*67,.2,.044,'triangle')
      count++;meter(count/10)
      if(count===5)tell('左边绣好了，换右边落针')
      if(count===10)win('一针接一针，虎头鞋两旁的虎须都弯起来了！')
    },
    draw(t){
      shadow(240,318,154)
      oval(240,239,151,78,green,gold,5)
      oval(240,170,156,136,wash(150,50,122,176,'#ffda71','#ed9822','#d76726'),brown,4)
      for(const s of [-1,1]){
        const x=240+108*s
        oval(x,70,48,48,gold,brown,3);oval(x,70,32,32,red,ivory,4)
        oval(x,82,22,19,'#f8bd4f')
        oval(240+56*s,134,47,51,ivory,brown,5)
        oval(240+56*s,134,33,39,green,ink,3)
        oval(240+53*s,132,24,29,ink)
        oval(240+45*s,117,9,10,'white')
        oval(240+66*s,213,87,51,'#fff3d6',gold,5)
        line([[240+42*s,228],[240+87*s,226],[240+126*s,259]],green,5)
        flower(240+61*s,278,14)
      }
      c.font='700 35px "Noto Serif SC",serif';c.textAlign='center';c.fillStyle=ink;c.fillText('王',240,85)
      inked('M203 178Q240 158 277 178Q240 241 203 178',ink,green,4)
      flower(240,270,27,green)
      arcs.forEach((arc,j)=>{
        const n=clamp(count-j*5,0,5)
        line(arc,'#946441',1.4,[3,6]);line(arc.slice(0,n),ink,7)
        arc.forEach(([x,y],i)=>oval(x,y,4,4,i<n?green:'#a58560',ivory))
        if(count===n+j*5&&n<5){
          const [x,y]=arc[n]
          group(x,y,-.45,()=>{
            line([[0,0],[0,-74]],'#674e39',4);line([[0,-3],[0,-74]],'#edf6f6',2)
            inked('M0 -68Q33 -102 42 -59',null,green,3)
          })
          cue([x,y],t,13)
        }
      })
    }
  }
}

function melody({c,pic,oval,line,inked,flower,cue,wash,arrow,tone,tell,win,meter}){
  const notes=[[58,236,294],[116,202,330],[177,225,294],[227,222,294],[271,73,587],[325,116,494],[373,147,440],[428,105,523]]
  const route=notes.slice(1).flatMap((p,i)=>samples(10,u=>mix(notes[i],p,u)).slice(0,10))
  route.push(notes.at(-1).slice(0,2))
  let held=false,sung=0
  const track=trace(route,38,(n,u)=>{
    meter(u)
    if(n>=10*sung+6&&sung<7){
      sung++
      const pitch=notes[sung][2]
      tone(pitch,.68,.093,'triangle');tone(pitch*2,.34,.03)
      if(sung===3)tell('顺着山坡陡然向上，让音高跳起来')
      if(sung===4)tell('跳上去了！再随着山势唱下来')
    }
    if(u===1)win('旋律一下子跳高，唱完了这段山歌练习。')
  })
  tell('按住山脚的花朵，向右跟唱')
  return {
    down(p){held=near(p,track.cursor,63);if(held)tone(notes[sung][2],.59,.1,'triangle')},
    move(p){if(held)track.move(p)},
    up(){held=false},
    draw(t){
      oval(375,65,41,41,'#f3b775')
      inked('M18 216Q68 76 130 103T222 171Q279 113 330 170T463 138L463 297H18Z','#9fc3b5')
      inked('M15 258Q50 179 136 214Q224 267 261 121Q286 71 366 168L465 109V305Q300 352 15 304Z',wash(0,121,0,189,'#377860','#669668','#bec178'))
      inked('M15 283Q98 233 208 275Q309 308 461 207L465 316Q285 355 15 307Z','#417966')
      pic(121,121+Math.sin(t*3)*2,80)
      line(route,ivory,3,[6,7]);line(route.slice(0,track.index+1),red,6)
      for(let i=0;i<notes.length;i++){
        const [x,y]=notes[i]
        flower(x,y,11,i<=sung?red:green)
      }
      if(sung<4)arrow(route[34],route[37],gold)
      if(track.index<route.length-1)cue(track.cursor,t,23)
      flower(...track.cursor,15)
    }
  }
}

function carve({c,oval,line,inked,cue,arrow,shadow,wash,tone,tell,meter,win}){
  let route,held=false,count=0,form=-1
  const patterns=[[-1,0,1],[-1,-.45,0,.45,1]].map(set=>set.map(s=>samples(30,u=>[
    240+s*(109*u)+Math.sin(u*pi)*(s?12:18),
    236-(125-53*Math.abs(s))*u-25*Math.sin(pi*u)
  ])))
  let cuts=patterns[0]
  function next(){
    route=trace(cuts[count],30,(_,u)=>{
      meter((count+u)/cuts.length)
      if(u===1){
        tone(536+count*88,.41,.054)
        count++;held=false
        if(count===cuts.length)win('黑釉刻开，浅色的'+(form?'五瓣':'三瓣')+'花显出来了。')
        else{tell('回到花心，沿虚线刻第 '+(count+1)+' 瓣。');next()}
      }
    })
  }
  tell('先选花样。左边三瓣舒展，右边五瓣紧密。')
  return {
    down(p){
      if(form===-1){
        form=p[0]<240?0:1;cuts=patterns[form]
        c.canvas.dataset.form=String(form)
        next();tone(425,.13);tell('从花心沿虚线向左推刀')
        return
      }
      held=near(p,route.cursor,53);if(!held)tell('从刻刀尖端接着往外刻')
    },
    move(p){if(held)route.move(p)},
    up(){held=false},
    draw(t){
      shadow(240,330,139)
      if(!vessel(c,'bottle',240,175,351,309)){
      inked('M173 42Q180 84 116 113C39 147 65 266 167 300L170 320H310L313 300C415 266 441 147 364 113Q300 84 307 42Z',wash(70,40,337,55,'#1a1b1a','#51483d','#2c2a27','#141614','#342e29'),ink,3)
      oval(240,42,71,18,'#161213','#61534c',8)
      oval(240,42,67,14,null,gold)
      inked('M130 134Q94 150 96 191',null,'#f6ead147',9)
      }
      inked('M137 268Q240 313 343 268 M173 309H307',null,'#e6ba72',3)
      if(form===-1){
        for(let k=0;k<2;k++){
          const x=171+k*138
          oval(x,201,61,61,'#102826da','#dcb769',2)
          c.save();c.translate(x,218);c.scale(.41,.41);c.translate(-240,-236)
          for(const cut of patterns[k])line(cut,ivory,10)
          c.restore()
          c.fillStyle=ivory;c.font='bold 19px serif';c.textAlign='center'
          c.fillText(k?'五瓣':'三瓣',x,246)
        }
        return
      }
      inked('M240 236Q236 262 188 268Q235 279 240 236Q282 249 304 239Q284 225 240 236',null,ivory,3)
      cuts.forEach((path,j)=>{
        if(j===count){
          line(path,ivory,2,[4,8]);arrow(path[26],path[30],gold)
        }
        const n=j<count?30:j===count?route.index:0
        for(let i=1;i<=n;i++){
          const w=3+Math.sin(pi*i/30)*(form?12:18)
          line([path[i-1],path[i]],ivory,w)
          line([path[i-1],path[i]],'#c89955',1.5)
        }
      })
      if(count<cuts.length){
        const [x,y]=route.cursor
        cue([x,y],t)
        line([[x,y],[x+35,y+34]],'#d8d1c2',7)
        line([[x+25,y+24],[x+68,y+67]],brown,16)
        line([[x+23,y+22],[x+33,y+32]],gold,17)
      }
    }
  }
}

function sew({c,oval,group,line,flower,inked,cue,arrow,shadow,wash,tone,tell,meter,win}){
  const edge=samples(100,u=>{
    const a=tau*u-pi/2,r=101+22*Math.cos(5*tau*u)
    return [240+r*Math.cos(a),175+r*Math.sin(a)]
  })
  let held=false,done=false,lastBeat=0
  const thread=trace(edge,27,(i,u)=>{
    meter(u)
    if(i>=lastBeat+10){lastBeat=i;tone(330+i*3,.16,.035,'triangle')}
    if(u===1){done=true;win('绒布花的边缘锁住了，花瓣平整地贴在底布上。')}
  })
  tell('从上方花瓣沿边走，顺时针绕回起点')
  return {
    down(p){held=near(p,thread.cursor,53);if(!held)tell('把手指放在针尖，沿花瓣继续绕')},
    move(p){if(held)thread.move(p)},
    up(){held=false},
    draw(t){
      shadow(240,339,134)
      oval(240,175,164,164,wash(119,28,161,262,'#75361e','#ffcc73','#986532','#ffd983','#853513'),brown,2)
      oval(240,175,149,149,'#f1d693',brown,3)
      c.save();c.clip()
      for(let k=0;k<300;k+=6){
        line([[90+k,25],[90+k,325]],'#9863322b',1)
        line([[90,25+k],[390,25+k]],'#98633227',1)
      }
      line(edge,'#8a2319',3,[],wash(230,66,80,216,'#d85c42','#ac2925','#e88f65'))
      for(let k=0;k<5;k++)group(240,175,k*tau/5,()=>{
        inked('M0 -25Q-42 -65 0 -98Q43 -69 0 -25Z','#e89c5b',ivory,2)
        inked('M0 -29Q-18 -58 0 -82Q15 -66 0 -29Z',green)
      })
      flower(240,175,34,'#eab342');c.restore()
      for(let i=2;i<=thread.index;i+=2){
        const a=edge[i-2],b=edge[i],p=mix(b,[240,175],.15)
        line([a,b,p],ivory,3)
      }
      if(!done){
        const i=thread.index,[x,y]=thread.cursor
        const remaining=edge.slice(i,i+15)
        line(remaining,ivory,3,[2,5])
        if(remaining.length>4)arrow(remaining.at(-4),remaining.at(-1))
        line([[x,y],[x+43,y-33]],ink,5);line([[x,y],[x+43,y-33]],ivory,2)
        cue([x,y],t,17)
      }
    }
  }
}

function light({c,group,oval,box,line,inked,cue,flower,wash,arrow,meter,tell,tone,win}){
  const points=samples(36,u=>[240-99*Math.sin(pi*u/2),184-72*u-26*Math.sin(pi*u)])
  let held=false,painted=false,lit=false,drop=0,base
  const brush=trace(points,34,(_,u)=>{
    meter(u*.8)
    if(u===1){
      painted=true;held=false;tone(592,.49)
      tell('花画好了！按住蓝色灯穗往下拉')
    }
  })
  tell('从灯面中央往左画，两边一起开花')
  return {
    down(p){
      held=painted?near(p,[240,288],58):near(p,brush.cursor,55)
      base=p[1]
    },
    move(p){
      if(!held)return
      if(!painted)brush.move(p)
      else{
        drop=clamp(p[1]-base,0,43)
        meter(.8+.2*drop/43)
        if(drop>36){lit=true;drop=0;tone(880,.8);win('灯火透过宣纸，刚画的花枝亮起来了！')}
      }
    },
    up(){held=false;drop=0},
    draw(t){
      if(lit){
        const g=c.createRadialGradient(240,148,22,240,147,226)
        g.addColorStop(0,'#ffee68f2');g.addColorStop(1,'#ffbb2300');oval(240,147,226,180,g)
      }
      line([[240,0],[240,50]],gold,4)
      oval(240,146,166,115,lit?wash(98,154,290,0,'#f39225','#fff589','#fff2ba','#f69a32'):wash(99,154,290,0,'#aa8554','#eee0b3','#b58145'),gold,3)
      c.save();c.clip()
      for(let k=-5;k<=5;k++){
        const ribs=samples(30,u=>[240+k*(24+9*Math.sin(u*pi)),30+229*u])
        line(ribs,'#8447195a',2)
      }
      for(let k=50;k<254;k+=12)line([[69,k],[410,k]],'#ac60182e',1)
      for(const s of [1,-1]){
        const mirror=points.map(([x,y])=>[240+s*(x-240),y])
        if(s===1&&!painted)line(mirror,brown,3,[4,7])
        line(mirror.slice(0,brush.index+1),green,5)
        for(const i of [11,22,33])if(i<=brush.index)flower(...mirror[i],i===22?22:16,i===22?red:'#dd7535')
      }
      if(painted)flower(240,181,33,red)
      c.restore()
      box(172,27,136,22,red,3);box(172,244,136,22,red,3)
      for(const y of [33,44,249,261])line([[176,y],[304,y]],gold,2)
      line([[240,266],[240,284+drop]],gold,5)
      for(let i=-6;i<=6;i++)line([[240,278+drop],[240+i*4,314+drop-Math.abs(i)]],i%2?'#3e9ea0':'#75cfcd',4)
      if(!painted){
        const [x,y]=brush.cursor
        line([[x+9,y-8],[x+84,y-83]],brown,10)
        line([[x,y],[x+17,y-17]],ink,9)
        cue([x,y],t,19)
      }else if(!lit){
        cue([240,290+drop],t,24)
        line([[292,282],[292,321]],ivory,2,[4,6]);arrow([292,315],[292,333],gold)
      }
    }
  }
}

import {earlyTextiles} from './folk-models.js'
export function tracePlay(root,game,api){
  const [title,wash,hint,fact,start]=games[game.id]
  root.innerHTML='<section class="fs-game tp-game" data-id="'+game.id+'" style="--fs-wash:'+wash+'"><header>'+api.art(game)+
    '<div><small>'+game.city+' · 第'+api.level+'关</small><h2>'+title+'</h2></div>'+
    '<div class="fs-meter"><b></b><progress aria-label="完成度" max="100"></progress></div></header>'+
    '<div class="fs-scene"><canvas width="960" height="720" aria-label="'+hint+'"></canvas></div>'+
    '<div class="fs-help"><strong>'+hint+'</strong><output aria-live="polite"></output></div>'+
    '<footer><b>非遗小记</b><span>'+fact+'</span></footer></section>'
  const canvas=root.querySelector('canvas'),c=canvas.getContext('2d')
  const output=root.querySelector('output'),bar=root.querySelector('progress'),caption=root.querySelector('.fs-meter b')
  const {tone,signal}=api
  let progress=-1,ptr=null,done=0,last,request
  function tell(s){if(!done&&s!==output.textContent)output.textContent=s}
  function meter(f){
    const n=Math.round(clamp(f)*100)
    if(n===progress)return
    bar.value=progress=n;caption.textContent=n+'%'
  }
  function win(s){
    if(done)return
    tell(s);meter(1);done=performance.now()+1040
  }
  function point(e){
    const r=canvas.getBoundingClientRect()
    return [(e.clientX-r.left)*480/r.width,(e.clientY-r.top)*360/r.height]
  }
  meter(0)
  c.scale(2,2);c.lineCap=c.lineJoin='round'
  const textile=api.level===3?earlyTextiles(canvas,game.id,3,signal):null
  const scene=start({...pen(textile?.c||c,root.querySelector('img')),tell,meter,tone,win})
  canvas.addEventListener('pointerdown',e=>{
    if(done||ptr!==null||e.button!==0)return
    ptr=e.pointerId;canvas.setPointerCapture(ptr);last=point(e);scene.down(last)
  },{signal})
  canvas.addEventListener('pointermove',e=>{
    if(done||ptr!==e.pointerId||!scene.move)return
    const p=point(e)
    const n=clamp(Math.ceil(Math.hypot(p[0]-last[0],p[1]-last[1])/6),1,70)
    for(let i=1;i<=n&&!done;i++)scene.move(mix(last,p,i/n))
    last=p
  },{signal})
  function up(e){
    if(ptr!==e.pointerId)return
    ptr=null
    if(!done)scene.up?.(point(e),e.type!=='pointerup')
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,up,{signal})
  function draw(t){
    if(signal.aborted)return
    c.clearRect(0,0,480,360)
    textile?.clear()
    scene.draw(t/1000)
    textile?.blit(c,t/1000)
    if(done&&t>=done){api.win(output.textContent,canvas);return}
    request=requestAnimationFrame(draw)
  }
  request=requestAnimationFrame(draw)
  return ()=>cancelAnimationFrame(request)
}

// Advance to the closest position in a short forward window. Players may pause and resume anywhere.
function trace(points,width,change){
  let i=0
  return {
    get index(){return i},get cursor(){return points[i]},
    move(p){
      let next=i,best=width
      for(let j=i+1;j<=Math.min(i+8,points.length-1);j++){
        const d=Math.hypot(p[0]-points[j][0],p[1]-points[j][1])
        if(d<best){best=d;next=j}
      }
      if(next===i)return
      if(next>points.length-4&&near(p,points.at(-1),width*.7))next=points.length-1
      i=next;change(i,i/(points.length-1))
    }
  }
}
