import {operaActor,towerLion} from './theatre-actors.js'
import {prop} from './stage-instruments.js'
import './first-stage.css'

export const stageTitles={
  jinju:'翎随头转',puju:'板胡伴唱',sheng:'笙管和鸣',bloom:'油灯开花',lion:'狮口送福',
  parasol:'拉花开扇',suona:'唢呐吐音',cymbals:'铜钹开合',power:'四响会合'
}

const scenes={
  jinju:[2,'#eadcc8','按住戏帽左右摆，让长翎扫过两朵彩花。','晋剧演员能用头部动作舞动戏帽上的长翎，这门功夫叫翎子功。',plumes],
  puju:[4,'#e9d5ce','按住弓柄，跟着箭头来回运弓两趟。','蒲州梆子的文场用板胡主奏，还有笛和三弦等乐器伴奏。',bow],
  sheng:[3,'#d0e3d9','三支笙管各按住一次，等金圈转满。','笙用簧片发声，五台山佛乐中调笙叫“点笙”。三支放大的管仅作和声练习。',pipes],
  bloom:[2,'#ece9cf','把油灯和玻璃窗拖进歌里的画面。','左权人常用“开花”起兴。灯火、玻璃这些日常物件都能入歌。',song],
  lion:[2,'#f2dbbb','把彩球送到狮口，再往下拉开横杆。','襄汾天塔狮舞在高台上表演，狮子会眨眼、摆尾，还会口吐条幅。',tower],
  parasol:[1,'#f5ded0','沿着弧线转动扇骨，抖开整把折扇。','临县伞头秧歌的“架鼓子”里，男角打鼓，女角拉花耍扇。',fan],
  suona:[3,'#d9e7dd','按住唢呐吹气，奏出两短一长。','阳高的晋北鼓吹常由唢呐主奏。吹奏者用舌头控制起音，叫吐音。',breath],
  cymbals:[3,'#e4e6d3','拖右钹碰左钹，分开放响，再合拢收声。','长子县的上党八音会讲究吹打配合，鼓、锣、镲都能上场。',clash],
  power:[4,'#f3d6bd','从大鼓起拍，跟着金圈让四种乐器合奏。','晋南威风锣鼓由锣、鼓、铙、镲合奏，有挎鼓和架子鼓两种表演形式。',band]
}

const ink='#163f39',red='#ac3623',gold='#ecad39',cream='#fff4cc',teal='#317e70',brown='#813b1f'
const pi=Math.PI,tau=2*pi
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x))
const near=(p,x,y,r)=>Math.hypot(p.x-x,p.y-y)<r

// Original practice sounds. Separate inharmonic partials let a player damp a ringing cymbal.
const spectra={
  reed:[[1,1],[2,.55],[3,.2],[4,.16],[5,.12]],
  horn:[[1,.79],[2,.85],[3,.65],[4,.5],[5,.28],[6,.18],[7,.08]],
  string:[[1,.9],[2,.7],[3,.4],[4,.21],[5,.15],[7,.08]],
  chime:[[1,1],[2,.24],[4.01,.15]],
  drum:[[1,1],[1.57,.46],[2.14,.27],[3.2,.09]],
  gong:[[1,.62],[1.42,.64],[2.13,.31],[2.73,.24],[4.14,.11],[5.22,.09]],
  brass:[[1,.34],[1.56,.34],[2.19,.28],[2.68,.31],[3.1,.21],[3.8,.22],[5.51,.21],[6.42,.19],[7.89,.12],[8.11,.12]]
}
function instruments(api){
  const active=new Set()
  function note(kind,hz,length=0){
    if(api.muted()||!window.AudioContext)return ()=>{}
    const a=api.audio(),t=a.currentTime,master=a.createGain(),sources=[]
    master.connect(a.destination)
    master.gain.setValueAtTime(.0001,t)
    const peak=kind==='drum'?.21:kind==='reed'?.047:.073
    master.gain.exponentialRampToValueAtTime(peak,t+(length?.007:.03))
    if(length)master.gain.exponentialRampToValueAtTime(.0001,t+length)
    let stopped=false
    function release(){
      if(stopped)return
      stopped=true
      const time=a.currentTime
      master.gain.cancelScheduledValues(time)
      master.gain.setTargetAtTime(0,time,.022)
      for(const osc of sources)osc.stop(time+.14)
      active.delete(release)
    }
    active.add(release)
    for(const [ratio,gain] of spectra[kind]){
      const osc=a.createOscillator(),g=a.createGain()
      osc.frequency.value=hz*ratio
      if(kind==='drum'||kind==='gong'){
        osc.frequency.setValueAtTime(hz*ratio*(kind==='drum'?1.6:.94),t)
        osc.frequency.exponentialRampToValueAtTime(hz*ratio,t+.095)
      }
      g.gain.value=gain
      osc.connect(g).connect(master)
      osc.start()
      if(length)osc.stop(t+length+.02)
      sources.push(osc)
    }
    sources[0].onended=()=>{master.disconnect();active.delete(release)}
    return release
  }
  return {note,stop:()=>{for(const release of active)release()}}
}

function drawing(c,img){
  const rect=(x,y,w,h,fill,r=0)=>{
    c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  }
  function oval(x,y,rx,ry,fill,outline,width=1){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau)
    if(fill){c.fillStyle=fill;c.fill()}
    if(outline){c.strokeStyle=outline;c.lineWidth=width;c.stroke()}
  }
  function path(d,fill,stroke,width=1){
    const p=new Path2D(d)
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
  }
  const line=(x,y,X,Y,color,width=2)=>path('M'+x+' '+y+' L'+X+' '+Y,null,color,width)
  function group(x,y,angle,draw){
    c.save();c.translate(x,y);c.rotate(angle);draw();c.restore()
  }
  function label(text,x,y,size=22,color=ink){
    c.font='700 '+size+'px "Noto Serif SC","Songti SC",serif'
    c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y)
  }
  function paint(x,y,w,h,angle=0){
    if(!img?.naturalWidth)return
    const s=Math.min(w/img.naturalWidth,h/img.naturalHeight)
    group(x,y,angle,()=>{
      c.shadowColor='#45220533';c.shadowBlur=9;c.shadowOffsetY=7
      c.drawImage(img,-img.naturalWidth*s/2,-img.naturalHeight*s/2,img.naturalWidth*s,img.naturalHeight*s)
    })
  }
  function wash(x,y,X,Y,...colors){
    const g=c.createLinearGradient(x,y,X,Y)
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
    return g
  }
  const brass=(x,y,w,h)=>wash(x,y,x+w,y+h,'#754218','#d19331','#fff1af','#c88325','#ffe288','#965523')
  const wood=(x,y,w,h)=>wash(x,y,x+w,y+h,'#42231d','#a55426','#e39350','#853c1a','#51261c')
  function flower(x,y,r,color=red){
    group(x,y,.32,()=>{
      for(let i=0;i<6;i++){
        c.rotate(pi/3);oval(0,r*.57,r*.34,r*.53,color,cream,1)
      }
      oval(0,0,r*.32,r*.32,gold,cream,1)
    })
  }
  function ring(x,y,r,t,frac=0){
    const rad=r+3*Math.sin(4*t)
    oval(x,y,rad,rad,null,'#fff9da',6)
    oval(x,y,rad,rad,null,'#ae4a27',2)
    if(frac){
      c.beginPath();c.arc(x,y,rad,-pi/2,tau*frac-pi/2);c.strokeStyle=gold;c.lineWidth=8;c.stroke()
    }
  }
  function arrow(x,y,X,Y){
    group(x,y,Math.atan2(Y-y,X-x),()=>{
      const w=Math.hypot(X-x,Y-y)
      c.setLineDash([5,7]);line(0,0,w-10,0,red,3);c.setLineDash([])
      path('M'+w+' 0l-16 -9l3 9l-3 9Z',red)
    })
  }
  function floor(x,y,w,h){
    const g=c.createRadialGradient(x,y,0,x,y,w)
    g.addColorStop(0,'#64301938');g.addColorStop(1,'#8d583000')
    group(x,y,0,()=>{c.scale(1,h/w);c.translate(-x,-y);oval(x,y,w,w,g)})
  }
  return {c,rect,oval,path,line,group,label,paint,wash,brass,wood,flower,ring,arrow,floor}
}

function pipes({c,rect,oval,brass,wood,wash,line,label,path,ring,flower,floor,note,tell,pass}){
  const sound=[false,false,false],pitches=[294,370,440],xs=[151,241,331]
  let held=-1,hold=0,release
  tell('按住任意一个笙孔，让它先响起来')
  return {
    down(p){
      held=xs.findIndex(x=>Math.abs(x-p.x)<46&&p.y>36&&p.y<257)
      if(held<0||sound[held]){
        held=-1;tell('按住还没点亮的笙孔');return
      }
      hold=0;release=note('reed',pitches[held])
      tell('继续按住，等金圈转满')
    },
    up(){
      if(held>=0){
        release?.()
        tell('再按久一点，金圈转满就能留音')
      }
      held=-1
    },
    draw(t,dt){
      if(held>=0&&(hold+=dt)>=.63){
        sound[held]=true
        pass(sound.every(Boolean)?'三管和鸣，听见笙的和声了！':'这个音留下了。换一支笙管。',xs[held],154)
        held=-1
      }
      floor(240,326,157,22)
      if(prop(c,'sheng',241,180,{sound})){
        xs.forEach((x,i)=>{
          if(sound[i])flower(x,174,13,teal)
          else ring(x,174,29,t,held===i?hold/.63:0)
          if(sound[i]||held===i){
            const y=[79,37,101][i]
            for(let k=-2;k<=2;k++){
              const h=7+Math.sin(t*11+i+k)*5;line(x+k*7,y-12-h,x+k*7,y-12,gold,3)
            }
          }
          label(['低音','中音','高音'][i],x,268,20,sound[i]?'#ffce53':cream)
        })
        return
      }
      path('M148 273Q55 300 42 233',null,'#995424',24)
      path('M148 270Q57 295 42 231',null,'#efbb66',16)
      oval(42,230,13,7,brown,cream,4)
      for(let i=0;i<11;i++){
        const x=115+i*25,y=[116,75,139,35,85,29,62,90,58,103,119][i]
        rect(x-11,y,22,305-y,wood(x-11,y,22,0))
        oval(x,y,11,4,ink,gold,2)
      }
      xs.forEach((x,i)=>{
        const y=[90,52,107][i]
        rect(x-22,y,44,291-y,wash(x-22,0,x+22,0,'#8b501e','#edb959','#ffe49b','#c3802a','#985b23'))
        oval(x,y,22,8,'#5c3117','#ffe29b',3)
        rect(x-22,y+17,44,6,brass(x-22,y,45,0))
        oval(x,174,14,16,sound[i]?teal:'#3b2514',gold,3)
        if(!sound[i])ring(x,174,29,t,held===i?hold/.63:0)
        if(sound[i]||held===i){
          if(sound[i])flower(x,174,13,teal)
          for(let k=-2;k<=2;k++){
            const h=7+Math.sin(t*11+i+k)*5;line(x+k*7,y-16-h,x+k*7,y-16,gold,3)
          }
        }
      })
      rect(97,226,288,80,brass(97,226,280,80),30)
      rect(98,238,286,56,wash(98,240,368,280,ink,teal,ink),15)
      xs.forEach((x,i)=>{
        label(['低音','中音','高音'][i],x,266,21,sound[i]?'#ffce53':cream)
      })
    }
  }
}

function song({c,oval,line,rect,paint,brass,wood,floor,label,flower,ring,path,wash,group,note,tell,pass}){
  const objects=[{x:350,y:285},{x:130,y:285}],points=[105,375]
  let held=-1,dx,dy
  tell('把小油灯放到“一点明”的花圈里')
  function lamp(x,y,lit){
    group(x,y,0,()=>{
      rect(-30,23,60,12,brass(-30,23,60,10),5)
      rect(-9,-2,18,32,brass(-9,0,18,0),4)
      path('M-43 -20C-15 -11 12 -4 39 -20Q36 7 0 7Q-32 7 -43 -20Z',brass(-40,-25,72,30),brown,2)
      rect(-6,-31,12,20,brown,3)
      if(lit){
        const g=c.createRadialGradient(0,-46,2,0,-46,47)
        g.addColorStop(0,'#ffd130bb');g.addColorStop(1,'#ffd13000')
        oval(0,-46,47,47,g)
      }
      path('M0 -25Q-20 -35 4 -61Q25 -27 0 -25Z','#ff8c20')
      oval(1,-36,5,10,'#fff6bf')
    })
  }
  function pane(x,y,lit){
    const left=x-44,top=y-47
    rect(left,top,88,88,wood(left,top,77,80),4)
    rect(left+6,top+6,76,76,wash(left,top,90+left,top+80,lit?'#f3ae32':'#76b4bc',cream,'#a4d4d8'))
    for(let i=0;i<2;i++){
      const o=left+10+32*i
      line(o,top+39,o+22,top+13,'#ffffffbb',4)
      line(o+9,top+41,o+24,top+25,'#ffffff93',3)
    }
    line(x,top,x,top+86,brown,5);line(left,y-1,left+87,y-1,brown,5)
    rect(left-6,top+84,100,10,wood(left,top+84,0,10),3)
  }
  return {
    down(p){
      held=objects.findIndex(o=>!o.placed&&near(p,o.x,o.y,71))
      if(held<0){tell('先按住下面的油灯或玻璃窗');return}
      dx=p.x-objects[held].x;dy=p.y-objects[held].y
    },
    move(p){
      if(held<0)return
      objects[held].x=clamp(p.x-dx,45,435)
      objects[held].y=clamp(p.y-dy,60,308)
    },
    up(p,cancel){
      if(held<0)return
      const o=objects[held],x=points[held]
      if(!cancel&&near(o,x,103,86)){
        o.x=x;o.y=103;o.placed=true
        note('chime',held?880:587,.72);note('reed',held?659:392,.9)
        pass(objects.every(a=>a.placed)?'油灯灯开花一点明，玻璃开花里外明。':held?'再把油灯送到“一点明”':'再把玻璃窗送到“里外明”',x,103)
      }else{
        o.x=held?130:350;o.y=285
        tell(held?'玻璃透光，里外都亮。再试试右边。':'一盏油灯一点明。试试左边。')
      }
      held=-1
    },
    draw(t){
      floor(240,224,82,14)
      paint(240,137+Math.sin(2*t)*3,118,167,Math.sin(t*2)*.04)
      points.forEach((x,i)=>{
        if(!objects[i].placed)ring(x,103,63,t)
        else for(let k=0;k<7;k++)flower(x+Math.cos(k*pi/3)*62,103+Math.sin(k*pi/3)*60,9,k%2?red:teal)
        label(i?'里外明':'一点明',x,196,26,objects[i].placed?red:ink)
        if(!objects[i].placed)floor(i?130:350,333,68,13)
      })
      for(const index of held===0?[1,0]:[0,1]){
        const o=objects[index]
        if(prop(c,index?'pane':'lamp',o.x,o.y,{time:t}))continue
        if(index)pane(o.x,o.y,o.placed)
        else lamp(o.x,o.y,o.placed)
      }
    }
  }
}

function tower({c,paint,line,oval,rect,group,label,flower,ring,arrow,wood,brass,floor,note,tell,pass}){
  let caught=false,x=88,y=287,held=false,bar=156,offset=0
  const mouth={x:258,y:121}
  tell('将左下角的彩球送到狮子嘴边')
  return {
    down(p){
      held=caught?near(p,258,bar,71):near(p,x,y,61)
      if(!held)tell(caught?'按住金色横杆，再往下拉':'从红色彩球开始拖')
      offset=bar-p.y
    },
    move(p){
      if(!held)return
      if(!caught){
        x=clamp(p.x,34,446);y=clamp(p.y,36,325)
        if(near(mouth,x,y,48)){
          caught=true;offset=bar-p.y
          note('drum',147,.46)
          pass('接住了！按住金色横杆向下拉。',258,121)
        }
      }else{
        bar=clamp(p.y+offset,156,327)
        if(bar>300){
          bar=327;note('gong',248,1.9)
          pass('狮口吐出贺词，天塔狮舞送来满堂彩！',258,313)
        }
      }
    },
    up(){held=false},
    draw(t){
      floor(250,330,188,22)
      for(let i=0;i<3;i++){
        const y=299-59*i,w=298-45*i,X=202-w/2
        for(const u of [X+13,X+w-28])rect(u,y,15,50,wood(u,y,15,0),2)
        rect(X,y-12,w,18,wood(X,y-12,0,18),4)
        rect(X+11,y+8,w-22,7,brown)
        for(let k=0;k<6;k++)oval(X+12+k*(w-24)/5,y-3,2,2,gold)
      }
      const actor=towerLion(c,{x:194,y:169,scale:.88,time:t,look:caught?0:clamp((x-258)/160,-1,1),open:caught?1:.45+.25*Math.sin(t*5)})
      ;[mouth.x,mouth.y]=actor.mouth
      if(!caught){
        if(!held)arrow(105,235,167,169)
        ring(mouth.x,mouth.y,22,t)
        group(x,y,t*1.4,()=>{
          oval(0,0,34,34,red,brown,2)
          for(let i=0;i<4;i++){c.rotate(pi/4);oval(0,0,31,11,null,cream,2)}
          flower(0,0,16)
        })
      }else{
        rect(222,mouth.y,72,bar-mouth.y,red)
        for(const u of [227,289])line(u,mouth.y,u,bar,gold,2)
        const words='吉祥如意'
        for(let i=0;i<4;i++)if(170+43*i<bar)label(words[i],258,155+43*i,31,cream)
        rect(208,bar-6,100,12,brass(208,bar-6,0,12),4)
        flower(258,bar+4,10)
        if(bar<301){arrow(333,bar,333,bar+43);ring(258,bar,27,t)}
      }
    }
  }
}

function fan({c,rect,oval,label,line,brass,group,ring,arrow,flower,floor,note,tell,pass}){
  const left=-1.26,right=1.26,r=212
  let angle=-1.02,held=false,last=0
  const tip=(a,d=r)=>[240+Math.sin(a)*d,257-Math.cos(a)*d]
  tell('从左侧红穗起手，沿虚线往右转')
  return {
    down(p){
      held=near(p,...tip(angle),66)||near(p,...tip(angle,142),61)
      if(!held)tell('按住扇骨末端的红穗')
    },
    move(p){
      if(!held||near(p,240,257,72))return
      const a=Math.atan2(p.x-240,257-p.y)
      if(Math.abs(a-angle)>.68)return
      angle=clamp(a,left+.22,right)
      const opened=Math.floor((angle-left)*4)
      if(opened!==last){note('chime',[392,494,587,784,880][opened%5],.27);last=opened}
      if(angle>1.14){
        angle=right;held=false;pass('扇面开花，拉花的女角亮相了！',240,104)
      }
    },
    up(){held=false},
    draw(t){
      floor(240,331,140,14)
      if(angle<right){
        c.beginPath();c.setLineDash([5,9]);c.arc(240,257,r,angle-pi/2,right-pi/2);c.strokeStyle='#914a31';c.lineWidth=3;c.stroke();c.setLineDash([])
        arrow(...tip(.95),...tip(right))
      }
      if(prop(c,'fan',240,257,{angle,time:t})){
        for(let i=0;i<18;i++){
          const a=left+(angle-left)*i/18,b=left+(angle-left)*(i+1)/18
          line(...tip(a,r-9),...tip(b,r-9),cream,1.8)
          if(i%3===1&&angle>-.25)flower(...tip((a+b)/2,i%2?149:124),clamp((angle-left)*9,5,20),i%2?'#ffdaa6':'#db725f')
        }
        flower(...tip(angle),15)
        if(angle<right)ring(...tip(angle),28,t)
        return
      }
      rect(235,259,10,48,brass(235,259,10,0))
      for(let i=-3;i<=3;i++)line(240,294,240+i*4+Math.sin(t*4)*5,332-Math.abs(i)*3,teal,3)
      flower(240,290,10)
      for(let i=0;i<18;i++){
        const a=left+(angle-left)*i/18,b=left+(angle-left)*(i+1)/18
        c.beginPath();c.arc(240,257,r,a-pi/2,b-pi/2);c.arc(240,257,76,b-pi/2,a-pi/2,true)
        c.closePath();c.fillStyle=i%2?'#287c71':'#3b9984';c.fill();c.strokeStyle='#d09940';c.lineWidth=1;c.stroke()
        line(240,257,...tip(a,85),gold,4)
        line(...tip(a,r-10),...tip(b,r-10),cream,2)
        if(i%3===1&&angle>-.25){
          const [x,y]=tip((a+b)/2,i%2?149:124)
          flower(x,y,clamp((angle-left)*9,5,20),i%2?'#ffdaa6':'#db725f')
        }
      }
      line(240,257,...tip(angle),brown,9)
      line(240,257,...tip(angle),gold,5)
      oval(240,257,13,13,brass(232,250,20,19),brown,2)
      flower(...tip(angle),15)
      if(angle<right)ring(...tip(angle),28,t)
    }
  }
}

function breath({c,paint,label,rect,oval,ring,line,floor,note,tell,pass}){
  const low=[.09,.09,.89],high=[.63,.63,2.4],pitches=[588,659,784]
  let start=0,n=0,release,held=false
  tell('先短按一下唢呐，指针进绿区就松开')
  return {
    down(p){
      if(!near(p,240,170,163)){tell('直接按住画面里的唢呐');return}
      start=performance.now();held=true;release=note('horn',pitches[n])
    },
    up(p,cancel){
      if(!held)return
      held=false;release()
      const gap=(performance.now()-start)/1000
      if(cancel)return
      if(gap<low[n])tell('早了一点，按到绿区再松手')
      else if(gap>high[n])tell('这次长了一点，重新吹这一拍')
      else{
        n++;pass(['','再来一声短音','最后一拍，按住约一秒后松开','短短长，三声唢呐清脆分明！'][n],120,209)
      }
    },
    draw(t){
      const duration=held?(performance.now()-start)/1000:0
      floor(240,263,148,14)
      if(!prop(c,'suona',240,128,{held,time:t,scale:.92}))paint(240,140,234,234,held?Math.sin(t*28)*.02:0)
      if(held)for(let i=0;i<3;i++){
        c.beginPath();c.arc(151,217,40+((duration*95+i*22)%70),pi*.7,pi*1.05)
        c.strokeStyle=teal;c.lineWidth=3;c.stroke()
      }
      if(n<3){
        if(!held)ring(241,127,35,t)
        const scale=328/(n<2?.87:2.74)
        rect(76,291,328,14,'#cbb798',7)
        rect(76+scale*low[n],291,scale*(high[n]-low[n]),14,teal,6)
        const x=76+clamp(duration*scale,0,328)
        line(x,281,x,313,red,5)
        if(held)tell(duration<low[n]?'继续按住…':duration<high[n]?'现在松手！':'太长了，松开重试')
      }
      for(let i=0;i<3;i++){
        const x=135+i*104
        if(i<n)oval(x,334,21,21,teal)
        label(i===2?'长':'短',x,333,22,i<n?cream:i===n?red:ink)
      }
    }
  }
}

function plate(ui,x,y,r,side,tilt=0){
  const {c,oval,brass,group,path}=ui
  group(x,y,tilt,()=>{
    c.scale(side*r/100,r/100)
    oval(0,0,48,100,brass(-33,-58,67,140),brown,2)
    for(let i=1;i<7;i++)oval(0,0,48-i*4,100-i*8,null,'#75411b6b',1)
    oval(10,0,30,49,brass(-10,-37,28,75),'#924a1f',2)
    path('M24 -10Q71 3 67 52T97 92L77 88L85 111Q47 83 52 47T24 11Z',teal,ink,1)
    path('M24 0Q67 10 60 54Q60 74 79 92',null,'#7ac5a0',4)
    oval(29,0,11,15,teal,ink,2)
  })
}
function clash(ui){
  const {c,oval,ring,line,arrow,label,floor,note,tell,pass}=ui
  let x=365,offset,held=false,n=0,decay=0,damp
  tell('先把右钹向左推，碰响左钹')
  return {
    down(p){
      held=near(p,x,163,107)
      if(!held)tell('按住右钹或它的绿色绸带来拖')
      offset=x-p.x
    },
    move(p){
      if(!held)return
      x=clamp(p.x+offset,213,365)
      if(!n&&x<=226){
        n++;decay=1;damp=note('brass',525,3.5)
        pass('碰响了，往右拉开放出余音！',164,163)
      }else if(n===1&&x>325){
        n++
        if(decay<.25){damp();damp=note('brass',525,3.5);decay=.8}
        pass('再把右钹合上，收住余音。',x,163)
      }else if(n===2&&x<=226){
        n++;x=213;damp();decay=0;pass('铜钹贴合，余音收住了。',164,164)
      }
    },
    up(){held=false},
    draw(t,dt){
      decay=clamp(decay-dt*.26)
      floor(121,285,97,13);floor(x,285,92,13)
      if(decay){
        c.globalAlpha=decay
        for(let j=0;j<3;j++)oval(168,163,88+((t*130+j*35)%101),110+((t*130+j*35)%101),null,'#bb8d37',2)
        c.globalAlpha=1
      }
      if(!prop(c,'pair',240,180,{distance:x,rock:Math.sin(t*74)*decay*.045})){
        plate(ui,117,163,100,-1,Math.sin(t*74)*decay*.045)
        plate(ui,x,163,100,1,-Math.sin(t*74)*decay*.045)
      }
      if(n<3){
        ring(x+31,163,29,t)
        if(n===1)arrow(242,34,364,34)
        else arrow(336,34,201,34)
      }
      ;['碰响','放开','收音'].forEach((s,i)=>label(s,126+114*i,322,22,i<n?teal:i===n?red:'#846c4c'))
    }
  }
}

function band(ui){
  const {oval,line,rect,wood,brass,ring,arrow,label,floor,note,tell,pass}=ui
  const parts=[[116,82,'鼓','drum',124],[364,82,'锣','gong',236],[116,252,'铙','brass',318],[364,252,'镲','brass',668]]
  const prompts=['点一下左上方的鼓面','从锣边向下划到锣心','按住左下方的铙，等金圈转满','在右下方的镲上快速点两次','锣、鼓、铙、镲齐了，威风锣鼓响起来！']
  const beats=[0,0,0,0]
  let n=0,held=false,hold=0,y=0,first=-Infinity
  function strike(i){
    const [,,,kind,hz]=parts[i]
    note(kind,hz,i===0?.5:i===1?1.3:.68)
    beats[i]=1
  }
  function join(){
    held=false;strike(n)
    const [x,y]=parts[n++]
    if(n===4)for(let i=0;i<3;i++)strike(i)
    pass(prompts[n],x,y)
  }
  tell(prompts[0])
  return {
    down(p){
      const i=parts.findIndex(([x,y])=>near(p,x,y,83))
      if(i!==n){
        if(i!==-1)strike(i)
        tell(prompts[n]);return
      }
      if(i===0)join()
      else if(i===1||i===2){held=true;y=p.y;hold=0}
      else{
        const now=performance.now()
        if(now-first<720)join()
        else{strike(i);first=now;tell('再点一次！')}
      }
    },
    move(p){if(n===1&&held&&p.y-y>39)join()},
    up(){held=false;hold=0},
    draw(t,dt){
      if(n===2&&held&&(hold+=dt)>.57)join()
      if(n===3&&t*1000-first>720)tell(prompts[n])
      if(prop(ui.c,'band',240,180,{t,beats})){
        parts.forEach(([x,y,title],i)=>{
          beats[i]=clamp(beats[i]-dt*2.8)
          floor(x,y+75,92,10)
          if(i===1&&i===n)arrow(x,y-43,x,y+15)
          if(i===n)ring(x,y,72,t,i===2&&held?hold/.57:0)
          label(title,x+(x<200?96:-96),y,26,n>i?teal:red)
        })
        return
      }
      for(let i=0;i<4;i++){
        const [x,Y,title]=parts[i]
        beats[i]=clamp(beats[i]-dt*2.8)
        const y=Y+Math.sin(t*56)*beats[i]*6
        floor(x,y+65,92,14)
        if(i===0){
          rect(x-64,y-28,128,76,'#ad3420',21)
          oval(x,y+36,64,22,'#b23e2d','#833027',2)
          for(let k=-2;k<=2;k++)line(x+27*k,y-9,x+27*k,y+48-Math.abs(k)*5,'#f0b74a',4)
          oval(x,y-24,64,31,'#ffeebc','#a85623',6)
          oval(x,y-24,58,26,null,'#e8ae4e',2)
          for(let k=0;k<15;k++)oval(x+62*Math.cos(k*.21),y-18+33*Math.sin(k*.21),3,3,gold)
        }else if(i===1){
          rect(x-82,y-63,164,8,wood(x,y-64,0,9),3)
          for(const s of [-1,1]){
            rect(x+74*s-5,y-63,10,126,wood(x+74*s-5,y-63,11,0),3)
            line(x+s*50,y-57,x+s*24,y-28,brown,2)
          }
          oval(x,y+7,54,54,brass(x-45,y-38,74,80),brown,2)
          oval(x,y+7,43,43,null,brown)
          oval(x,y+7,19,19,brass(x-17,y-5,34,34))
          if(i===n)arrow(x,y-43,x,y+15)
        }else{
          for(const s of [-1,1])plate(ui,x+s*(i===2?36:29),y,i===2?60:49,s,s*(i===2?.3:-.31))
        }
        if(i===n)ring(x,Y,72,t,i===2&&held?hold/.57:0)
        label(title,x+(x<200?95:-95),Y,26,n>i?teal:red)
      }
    }
  }
}

export function firstStage(root,game,api){
  const [total,wash,instruction,fact,create]=scenes[game.id]
  root.innerHTML='<section class="fs-game" data-id="'+game.id+'" style="--fs-wash:'+wash+'"><header>'+api.art(game)+
    '<div><small>'+game.city+' · 合成练习音</small><h2>'+stageTitles[game.id]+'</h2></div>'+
    '<div class="fs-meter"><b></b>'+'<i></i>'.repeat(total)+'</div></header>'+
    '<div class="fs-scene"><canvas width="960" height="720" aria-label="'+instruction+'"></canvas></div>'+
    '<div class="fs-help"><strong>'+instruction+'</strong><output aria-live="polite"></output></div>'+
    '<footer><b>台前幕后</b><span>'+fact+'</span></footer></section>'
  const canvas=root.querySelector('canvas'),c=canvas.getContext('2d'),meter=root.querySelector('.fs-meter')
  const output=root.querySelector('output'),sound=instruments(api),draw=drawing(c,root.querySelector('img'))
  const {signal}=api
  let count=0,end=0,request,pointer=null,now=performance.now(),last=now
  const particles=[]
  function tell(message){
    if(message!==output.textContent)output.textContent=message
  }
  function update(){
    meter.firstChild.textContent=count+' / '+total
    meter.querySelectorAll('i').forEach((el,i)=>el.classList.toggle('on',i<count))
  }
  function pass(message,x,y){
    if(end)return
    count++
    update();tell(message)
    for(let i=0;i<18;i++){
      const v=55+24*(i%4)
      particles.push({x,y,vx:Math.cos(i*2.39)*v,vy:Math.sin(i*2.39)*v-40,t:0,index:i})
    }
    if(count===total)end=performance.now()+930
  }
  update()
  c.scale(2,2);c.lineCap='round';c.lineJoin='round'
  const scene=create({...draw,note:sound.note,tell,pass})
  function pos(e){
    const box=canvas.getBoundingClientRect()
    return {x:(e.clientX-box.left)*480/box.width,y:(e.clientY-box.top)*360/box.height}
  }
  canvas.addEventListener('pointerdown',e=>{
    if(pointer!==null||end||e.button!==0)return
    pointer=e.pointerId;canvas.setPointerCapture(pointer);scene.down(pos(e))
  },{signal})
  canvas.addEventListener('pointermove',e=>{
    if(pointer===e.pointerId&&!end)scene.move?.(pos(e))
  },{signal})
  function release(e){
    if(pointer!==e.pointerId)return
    pointer=null
    if(!end)scene.up?.(pos(e),e.type!=='pointerup')
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,release,{signal})
  function frame(time){
    if(signal.aborted)return
    now=time
    if(api.muted())sound.stop()
    const dt=clamp((now-last)/1000,0,.05)
    last=now
    c.clearRect(0,0,480,360)
    scene.draw(now/1000,dt)
    for(let i=particles.length-1;i>=0;i--){
      const p=particles[i]
      p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=180*dt
      c.globalAlpha=clamp(1-p.t*1.3)
      draw.group(p.x,p.y,p.t*8,()=>draw.rect(-2,-5,4,10,[gold,teal,red][p.index%3]))
      if(p.t>.8)particles.splice(i,1)
    }
    c.globalAlpha=1
    if(end&&now>=end){
      sound.stop();api.win(output.textContent,canvas);return
    }
    request=requestAnimationFrame(frame)
  }
  request=requestAnimationFrame(frame)
  return ()=>{cancelAnimationFrame(request);sound.stop()}
}

function plumes({c,paint,oval,line,group,flower,ring,arrow,floor,note,tell,pass}){
  let aim=0,swing=0,speed=0,start=0,initial=0,held=false
  const hit=[false,false]
  tell('从戏帽中间起手，向左或向右拖')
  return {
    down(p){
      held=near(p,240+aim*40,216,134)
      start=p.x;initial=aim
      if(!held)tell('按住中间的戏帽再拖')
    },
    move(p){if(held)aim=clamp(initial+(p.x-start)/110,-1,1)},
    up(){held=false;aim=0},
    draw(t,dt){
      // Damped response gives the feather tips a brief follow-through.
      speed+=(aim-swing)*125*dt;speed*=Math.exp(-13*dt);swing+=speed*dt
      floor(240,334,116,16)
      const tips=[]
      for(const side of [-1,1]){
        const i=side<0?0:1,x=240+side*188
        line(x,21,x,122,'#ae6e36',2)
        for(let k=0;k<5;k++)line(x+4*k-8,132,x+4*k-8,172-Math.abs(2-k)*4,hit[i]?teal:red,3)
        if(!hit[i])ring(x,122,29,t)
        flower(x,122,23,hit[i]?teal:red)
        const tip=240+side*117+swing*71,ty=147-swing*side*25
        tips.push([tip,ty])
        if(!hit[i]&&Math.hypot(tip-x,ty-122)<26){
          hit[i]=true
          note('chime',i?880:659,.76)
          pass(hit.every(Boolean)?'两朵花都扫到了，晋剧翎子功亮相！':'扫到一朵！换个方向再摆一次。',x,122)
        }
      }
      operaActor(c,{x:240,y:335,turn:aim,time:t,tips})
      if(!held&&!hit.every(Boolean)){
        if(!hit[0])arrow(125,250,58,250)
        if(!hit[1])arrow(355,250,422,250)
      }
    }
  }
}

function bow({c,paint,rect,line,oval,brass,wood,arrow,ring,floor,note,tell,pass}){
  let x=130,start=0,rest=x,held=false,n=0,stop,last=0
  tell('拖住红色弓柄向右拉')
  const quiet=()=>{stop?.();stop=null}
  return {
    down(p){
      held=near(p,x,218,59)||Math.abs(p.y-218)<43
      if(!held)tell('红色弓柄在琴筒上方，沿横线拉动')
      start=p.x;rest=x
    },
    move(p){
      if(!held)return
      const next=clamp(rest+p.x-start,130,355)
      if(Math.abs(next-x)<.2)return
      x=next;last=performance.now()
      if(!stop)stop=note('string',[587,659,784,587][n])
      if(n%2?x<=150:x>=335){
        quiet();n++
        pass(['','往回推弓','第一趟拉好了，再往右拉','向左推完这一弓','两趟运弓收住，板胡给蒲剧伴了唱。'][n],240,211)
        note('chime',[0,587,659,784,587][n],.42)
      }
    },
    up(){held=false;quiet()},
    draw(t){
      if(performance.now()-last>135)quiet()
      floor(215,324,140,20);floor(380,184,76,12)
      paint(380,103+(stop?Math.sin(15*t)*4:0),130,165)
      if(prop(c,'fiddle',240,180,{handle:x})){
        if(n<4){
          ring(x,214,35,t)
          if(n%2)arrow(199,162,94,162)
          else arrow(233,162,307,162)
        }
        return
      }
      rect(209,20,18,240,wood(209,0,18,0),8)
      for(const y of [39,76]){
        rect(168,y,73,9,wood(0,y,0,9),4)
        oval(174,y+5,15,9,wood(0,y,0,12))
        rect(193,y-2,7,12,gold,2)
      }
      rect(207,106,22,7,brass(207,106,23,0),2)
      oval(230,271,62,54,wood(187,236,94,30),brown,2)
      oval(217,271,54,53,'#f8cd81','#532414',4)
      oval(217,271,48,47,'#ffd892','#b47033',2)
      for(let k=0;k<10;k++){
        const dx=k*8-36,h=Math.sqrt(45**2-dx**2)
        line(217+dx,271-h,217+dx,271+h,'#bd7c363b',1)
      }
      rect(202,266,31,7,brown,2)
      line(211,107,211,321,ink,1.5);line(222,107,222,321,ink,1.5)
      const shift=(x-242)*.62
      c.save();c.translate(shift,0)
      line(80,216,382,216,'#734d28',5);line(80,216,382,216,'#ffeda5',3)
      c.beginPath();c.moveTo(80,216);c.quadraticCurveTo(167,186,382,214)
      c.strokeStyle=brown;c.lineWidth=6;c.stroke()
      c.restore()
      rect(x-31,203,62,22,wood(x,203,0,22),7);rect(x-20,202,40,24,red,5)
      for(let j=-14;j<=14;j+=7)line(x+j,205,x+j+4,224,'#e98342')
      if(n<4){
        ring(x,214,35,t)
        if(n%2)arrow(199,162,94,162)
        else arrow(233,162,307,162)
      }
    }
  }
}
