// Fixed grain coordinates keep wood and fibres still while the block moves.
const cache=new Map()
function tile(kind){
  if(cache.has(kind))return cache.get(kind)
  const canvas=document.createElement('canvas')
  canvas.width=760;canvas.height=904
  const c=canvas.getContext('2d')
  let seed=68437
  const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647}
  if(kind==='wood'){
    const g=c.createLinearGradient(0,0,760,190)
    ;['#713b23','#b5774b','#9d562c','#c28555','#814325'].forEach((v,i)=>g.addColorStop(i/4,v))
    c.fillStyle=g;c.fillRect(0,0,760,904)
    for(let i=0;i<430;i++){
      const x=rnd()*810-25,a=rnd()*8+2
      c.beginPath()
      for(let y=-5;y<916;y+=7){
        const knot=Math.exp(-((x-90)**2/5400+(y-334)**2/14300))
        c.lineTo(x+Math.sin(y*.011+x*.023)*a+Math.sin(y*.004)*4+Math.sign(x-90)*29*knot,y)
      }
      c.lineWidth=.5+2.6*rnd()
      c.strokeStyle=i%3?'#48201038':'#ffd59f58';c.stroke()
    }
    for(let i=0;i<7;i++){
      c.beginPath();c.ellipse(90,334,3+3*i,6+8*i,.02,0,Math.PI*2)
      c.strokeStyle='#51251570';c.stroke()
    }
  }else{
    c.fillStyle='#fff5dc';c.fillRect(0,0,760,904)
    for(let i=0;i<21500;i++){
      const x=rnd()*760,y=rnd()*904
      c.beginPath();c.moveTo(x,y);c.lineTo(x+rnd()*11,y+(rnd()-.5)*6)
      c.strokeStyle=i%3?'#83503118':'#fffef7da';c.lineWidth=.2+rnd()*1.3;c.stroke()
    }
    for(let x=8;x<760;x+=38){c.fillStyle='#a9773b09';c.fillRect(x,0,1.8,904)}
  }
  cache.set(kind,canvas)
  return canvas
}
function box(c,x,y,w,h,r,color){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()
}
export function block(c,x,y,w,h){
  c.save()
  c.shadowColor='#1e110db3';c.shadowBlur=14;c.shadowOffsetY=8
  box(c,x,y+7,w,h,7,'#3d2015')
  c.shadowColor='transparent'
  box(c,x,y+3,w,h,7,'#7d4222')
  box(c,x,y,w,h,7,'#cc8850')
  c.beginPath();c.roundRect(x+2,y+2,w-4,h-4,6);c.clip()
  c.drawImage(tile('wood'),x,y,w,h)
  c.strokeStyle='#32211499';c.lineWidth=2;c.strokeRect(x+5,y+5,w-10,h-10)
  c.strokeStyle='#ffe0b672';c.lineWidth=1;c.strokeRect(x+6,y+6,w-10,h-10)
  c.restore()
}
export function page(c,x,y,w,h,edge=true){
  c.save()
  if(edge){
    c.shadowColor='#341f186e';c.shadowBlur=10;c.shadowOffsetY=4
    c.fillStyle='#d4ae76';c.fillRect(x+.5,y+2,w,h)
    c.shadowColor='transparent'
  }
  c.drawImage(tile('paper'),x,y,w,h)
  c.restore()
}
export function burnish(c,x,y,angle=0){
  c.save();c.translate(x,y);c.rotate(angle)
  c.shadowColor='#30160980';c.shadowOffsetY=5;c.shadowOffsetX=2;c.shadowBlur=8
  box(c,-43,-11,86,32,8,'#332718')
  c.shadowColor='transparent'
  for(let i=0;i<38;i++){c.fillStyle=i%2?'#ae8756':'#e2c18f';c.fillRect(-38+2*i,11,1.5,8)}
  box(c,-43,-15,86,28,7,'#673119')
  c.save();c.beginPath();c.roundRect(-42,-16,84,24,7);c.clip()
  c.drawImage(tile('wood'),-42,-16,84,24);c.restore()
  const g=c.createLinearGradient(0,-27,0,3)
  ;['#733819','#e9ae68','#b26e3a','#5f331c'].forEach((v,i)=>g.addColorStop(i/3,v))
  box(c,-31,-25,62,27,11,g)
  box(c,-21,-21,38,2,1,'#fadb9ca6')
  c.restore()
}
export function graver(c,x,y){
  c.save();c.translate(x,y);c.rotate(-.61)
  c.shadowColor='#26180c8c';c.shadowBlur=8;c.shadowOffsetY=5
  const steel=c.createLinearGradient(0,-5,0,6)
  steel.addColorStop(0,'#626d73');steel.addColorStop(.38,'#fcfbf5');steel.addColorStop(.45,'#acbcc2');steel.addColorStop(1,'#43515a')
  c.beginPath();c.moveTo(0,2);c.lineTo(9,-5);c.lineTo(47,-5);c.lineTo(47,6);c.lineTo(5,6);c.closePath()
  c.fillStyle=steel;c.fill()
  const wood=c.createLinearGradient(0,-12,0,12)
  ;['#442418','#ca8850','#9d4723','#432218'].forEach((v,i)=>wood.addColorStop(i/3,v))
  box(c,38,-12,91,24,10,wood)
  c.shadowColor='transparent'
  box(c,35,-9,13,18,3,'#dfb66d');box(c,39,-9,2,18,1,'#fff7bf')
  c.restore()
}
export function inkBrush(c,x,y){
  c.save();c.translate(x,y)
  c.shadowColor='#26180c9c';c.shadowBlur=10;c.shadowOffsetY=6
  box(c,-116,-14,232,36,5,'#1c1d1a')
  c.shadowColor='transparent'
  for(let i=0;i<98;i++){
    c.fillStyle=i%4?'#41413c':'#665e4d'
    c.fillRect(-113+2.31*i,6,1,12+2*Math.sin(8*i))
  }
  box(c,-115,-17,230,28,4,'#572916')
  c.save();c.beginPath();c.roundRect(-114,-18,228,24,4);c.clip()
  c.translate(0,-6);c.rotate(Math.PI/2)
  c.drawImage(tile('wood'),-12,-114,24,228)
  c.restore()
  const grip=c.createLinearGradient(0,-24,0,2)
  ;['#60391c','#efbc79','#ba7942','#733815'].forEach((v,i)=>grip.addColorStop(i/3,v))
  box(c,-76,-24,152,26,10,grip)
  for(const edge of [-66,60]){
    box(c,edge,-24,6,26,1,'#c3944a')
    box(c,edge+2,-23,2,22,1,'#ffe5a8')
  }
  c.restore()
}
