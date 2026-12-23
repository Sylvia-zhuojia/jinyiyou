export const size=768
const TAU=Math.PI*2
const ink='#993824'
export function sheet(n=size) {
  const a=document.createElement('canvas')
  a.width=a.height=n
  return a
}
function stroke(c,d,fill,line,width=2) {
  const path=new Path2D(d)
  if(fill){c.fillStyle=fill;c.fill(path,'evenodd')}
  if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(path)}
}
function dot(c,x,y,r,fill,line,width=1){
  c.beginPath();c.arc(x,y,r,0,TAU)
  if(fill){c.fillStyle=fill;c.fill()}
  if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
}
function at(c,x,y,r,fn) {
  c.save();c.translate(x,y);c.rotate(r);fn();c.restore()
}
function hole(c,d){
  c.save();c.globalCompositeOperation='destination-out'
  stroke(c,d,'black');c.restore()
}
export function flowerPaper(variant) {
  const paper=sheet(),c=paper.getContext('2d'),marks=[]
  c.lineJoin='round';c.lineCap='round'
  c.clearRect(0,0,size,size)
  const ring=variant?'#185451':'#b52f22'
  dot(c,384,384,349,null,ring,31)
  for (let i=0;i<80;i++) at(c,384,384,TAU*i/80,()=>{
    dot(c,0,-361,11,ring)
    dot(c,0,-361,4,'#ffe295')
    hole(c,'M-9 -347 Q0 -358 9 -347 Q0 -337 -9 -347')
    dot(c,-13,-350,2.7,'#ffe5a5')
  })
  dot(c,384,384,337,null,'#f0a343',3)
  const branch=(d,s=32)=>{
    stroke(c,d,null,ink,s);stroke(c,d,null,'#eed497',s-7);stroke(c,d,null,'#31786a',s-12)
  }
  branch('M371 731 C449 586 153 511 260 285')
  branch('M369 647 C298 570 572 540 530 347')
  branch('M359 602 L359 526',18)
  branch('M412 585 Q567 612 613 477',20)
  branch('M301 527 Q155 522 148 436',22)
  function leaf(x,y,r,s=1) {
    at(c,x,y,r,()=>{
      c.scale(s,s)
      stroke(c,'M0 10 C-72 -42 -46 -125 0 -170 C76 -87 41 -25 0 10Z','#b5cf93',ink,3)
      for(let j=0;j<3;j++) {
        for(const k of [-1,1]){
          c.save();c.scale(k,1)
          const h=-20-j*29
          hole(c,`M5 ${h} Q34 ${h-19} 31 ${h-49} Q18 ${h-32} 5 ${h-19}Z`)
          c.restore()
        }
      }
      stroke(c,'M0 -4 Q-5 -94 1 -140',null,'#205947',4.5)
    })
  }
  leaf(367,671,-1.06,.93);leaf(389,635,1.35,.82)
  leaf(301,521,-1.1,1.03);leaf(416,581,1.35,.82)
  leaf(526,518,.9,.81);leaf(176,479,-.96,.74)
  leaf(359,550,.06,.88)
  leaf(441,275,-.28,.77)
  function flower(x,y,scale,n,angle) {
    at(c,x,y,angle,()=>{
      c.scale(scale,scale)
      for(let i=0;i<n;i++) {
        const a=i*TAU/n
        at(c,0,0,a,()=>{
          const g=c.createLinearGradient(0,-22,0,-151)
          g.addColorStop(0,'#ed964c');g.addColorStop(.48,'#fff2c4');g.addColorStop(.78,'#fff8d6');g.addColorStop(1,'#ffb98c')
          stroke(c,'M-3 -16 C-34 -37 -60 -84 -50 -122 Q-48 -153 -27 -144 Q-16 -165 0 -152 Q48 -164 53 -125 Q71 -82 3 -16Z',g,ink,3)
          stroke(c,'M-24 -65 Q-62 -126 -24 -130 M23 -64 Q60 -126 23 -130 M-13 -133 Q0 -156 16 -133',null,'#ce532c',3)
          for(let j=-1;j<2;j++)dot(c,j*15,-132+Math.abs(j)*8,3,ink)
          // Etched slit in each petal. The larger dotted shape remains a choice.
          hole(c,'M-27 -103 Q-44 -114 -28 -122 Q-34 -115 -27 -103 M27 -103 Q42 -118 28 -122 Q33 -112 27 -103')
          const ax=x+Math.sin(a+angle)*96*scale,ay=y-Math.cos(a+angle)*96*scale
          marks.push({x:ax,y:ay,r:a+angle,s:scale})
        })
      }
      for(let i=0;i<n;i++) at(c,0,0,(i+.5)*TAU/n,()=>{
        stroke(c,'M0 -14 Q-41 -39 -14 -66 Q0 -86 14 -66 Q41 -39 0 -14Z','#dc4227',ink,3)
        hole(c,'M0 -37 Q-14 -56 0 -66 Q14 -56 0 -37Z')
        dot(c,0,-29,3,'#ffd474')
      })
      dot(c,0,0,37,'#ffb437',ink,4)
      dot(c,0,0,17,ink);dot(c,0,0,9,'#ffe7a8')
      for(let i=0;i<10;i++)at(c,0,0,i*TAU/10,()=>dot(c,0,-26,4,ink))
    })
  }
  flower(246,270,.94,8,-.25)
  flower(524,329,.89,variant?7:8,.18)
  const fiber=grain()
  c.globalCompositeOperation='source-atop'
  c.fillStyle=c.createPattern(fiber,'repeat');c.fillRect(0,0,size,size)
  c.globalCompositeOperation='source-over'
  return {paper,marks}
}
export const petal='M0 28 Q-27 2 0 -29 Q27 2 0 28Z'
export function mark(c,p,carve) {
  at(c,p.x,p.y,p.r,()=>{
    c.scale(p.s,p.s)
    if(carve)hole(c,petal)
    else{
      c.setLineDash([5,4])
      stroke(c,petal,'#f7b75228','#be512b',2.2)
    }
  })
}
function grain(){
  const tile=sheet(230),t=tile.getContext('2d')
  let seed=592
  const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647}
  for(let i=0;i<9500;i++){
    t.fillStyle=rand()>.5?'#fffce91e':'#41321925'
    t.fillRect(rand()*230,rand()*230,.7+rand()*2,.9)
  }
  for(let i=0;i<640;i++){
    const x=rand()*230,y=rand()*230
    t.beginPath();t.moveTo(x,y);t.lineTo(x+rand()*17-8,y+rand()*13-6)
    t.lineWidth=.7;t.strokeStyle='#69422419';t.stroke()
  }
  return tile
}
export function desk(w,h,s,windowView=false) {
  const el=document.createElement('canvas');el.width=w;el.height=h
  const c=el.getContext('2d')
  const bg=c.createLinearGradient(0,0,w*.4,h)
  if(windowView){
    bg.addColorStop(0,'#ffdc91');bg.addColorStop(.43,'#fff8d6');bg.addColorStop(1,'#e5ac63')
  } else {
    bg.addColorStop(0,'#164740');bg.addColorStop(.5,'#1b5951');bg.addColorStop(1,'#103e3d')
  }
  c.fillStyle=bg;c.fillRect(0,0,w,h);c.translate(w/2,h/2);c.scale(s,s)
  if(windowView){
    c.strokeStyle='#7a4426';c.lineWidth=22
    for(let i=0;i<4;i++){
      c.rotate(Math.PI/2)
      for(let j=0;j<11;j++){
        const x=432+144*j
        c.fillStyle='#7a4426';c.fillRect(x,-2880,15,5760)
        c.fillStyle='#5e2f21';c.fillRect(x+2,-2880,3,5760)
        for(let k=-14;k<14;k++) {
          const y=k*185
          c.fillRect(x,y,144,8)
          c.strokeStyle='#965c32';c.lineWidth=6
          c.strokeRect(x+17,y+20,122,151)
        }
      }
    }
    for(let i=0;i<5;i++) {
      c.beginPath();c.moveTo(-380,380)
      for(let x=-380;x<=380;x+=6)c.lineTo(x,195+i*37+Math.sin(x*.02+i)*45+Math.sin(x*.03-i)*7)
      c.lineTo(380,380);c.closePath();c.fillStyle='#47706517';c.fill()
    }
  } else {
    c.lineWidth=1.3;c.strokeStyle='#b2b18031'
    for(let i=-2750;i<2750;i+=48) {
      c.beginPath();c.moveTo(i,-2300);c.lineTo(i,2300);c.stroke()
      c.beginPath();c.moveTo(-2250,i);c.lineTo(2250,i);c.stroke()
    }
    for (let i=0;i<4;i++) {
      c.rotate(Math.PI/2)
      stroke(c,'M-388 -316 V-388 H-316 M-375 -341 V-375 H-341 M-404 -383 H-366 V-404',null,'#d9b57291',3)
    }
    // A small porcelain dish, a carved handle and two brushes.
    for(const [j,color] of ['#a92618','#e1991b','#254274'].entries()){
      at(c,-559+(j===1?-45:0),-166+j*166,0,()=>{
        dot(c,1,12,78,'#1325247d');dot(c,0,0,75,'#e9e1c3','#fdf3de',5)
        dot(c,0,0,65,'#f9edcd','#51799e',3)
        dot(c,0,0,54,color,'#c6bda7',4)
        stroke(c,'M-28 -38 Q-41 -28 -43 -12 M26 34 Q37 26 37 18',null,'#fff7dba6',5)
      })
      at(c,507+j*58,-80+j*85,.15+j*.09,()=>{
        stroke(c,'M-12 -208 H12 V181 H-12Z',j===0?'#a4442b':'#a9662a','#60391e',2)
        stroke(c,'M-6 -204 V168',null,'#f2ce7b',3)
        stroke(c,'M-14 105 H14 V168 H-14Z','#3e231d')
        stroke(c,'M-14 169 Q-21 206 6 249 Q17 215 14 169Z',j===0?'#bf4232':'#eed9b3','#3c2014',2)
        stroke(c,'M-14 116 H14 M-14 154 H14',null,'#efb653',5)
      })
    }
  }
  c.resetTransform()
  c.fillStyle=c.createPattern(grain(),'repeat');c.fillRect(0,0,w,h)
  return el
}
