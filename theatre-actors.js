import {operaModel,lionModel} from './stage-figures.js'

// Canvas-space anchors: both performers stand on (x,y), time is in seconds.
const gold='#eeb84a',light='#ffedb5',ink='#311c25',red='#bb2d26',jade='#087772',skin='#ffd5b9',brown='#874415'
const pi=Math.PI,sides=[-1,1]
function tools(c){
  function at(x,y,r,draw,sx=1,sy=1){
    c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy)
    c.lineJoin=c.lineCap='round'
    draw();c.restore()
  }
  function path(d,f,s,w=1.5){
    const p=new Path2D(d)
    if(f){c.fillStyle=f;c.fill(p)}
    if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
  }
  function dot(x,y,r,f,s,w=1.5,h=r){
    c.beginPath();c.ellipse(x,y,r,h,0,0,pi*2)
    if(f){c.fillStyle=f;c.fill()}
    if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}
  }
  function shade(x,y,w,h,...colors){
    const g=c.createLinearGradient(x,y,x+w,y+h)
    colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g
  }
  function jewel(x,y,r,f=jade){
    dot(x,y,r,f,light,r*.21)
    dot(x-r*.28,y-r*.33,r*.3,'#ffffffbf')
  }
  function bloom(x,y,r,f=red){
    at(x,y,.12,()=>{
      for(let i=0;i<7;i++){c.rotate(pi*2/7);dot(0,r*.55,r*.3,f,gold,.8,r*.53)}
      jewel(0,0,r*.4,gold)
    })
  }
  return {at,path,dot,shade,jewel,bloom}
}

export function operaActor(c,{x=240,y=333,scale=1,turn=0,time=0,tips,pose=0}={}){
  const {at,path,dot,shade,jewel,bloom}=tools(c)
  const origin=c.getTransform()
  const bob=Math.sin(time*3)*1.55,lean=turn*.113
  const points=tips||sides.map(s=>[x+scale*(s*151+turn*23),y+scale*(-235+turn*s*43)])
  if(operaModel(c,x,y,scale,turn,time,points,pose))return {tips:points}
  at(x,y,0,()=>{
    const gown=shade(-52,-50,109,36,'#053a52','#137879','#35a194','#095263','#082e46')
    const silk=shade(-38,-60,72,12,'#8b191f','#e64029','#aa222c')
    for(const s of sides)at(0,0,0,()=>{
      path('M9 -56L35 -49L41 -18Q55 -20 57 -8Q59 0 25 -2L16 -4Z',ink,'#391f2c',2)
      path('M16 -7Q39 -5 56 -11L57 -6Q44 0 17 -2Z',light)
      path('M18 -20Q32 -16 43 -22',null,gold,3)
      path('M31 -31Q42 -22 60 -27L43 -63Z',silk,ink)
    },s)
    at(0,-71+bob,lean*.5,()=>{
      path('M-25 -13Q-40 1 -58 32Q-30 55 0 45Q34 56 58 32Q36 0 25 -13Z',gown,ink,2)
      path('M-53 29Q0 60 53 29M-50 24Q0 54 50 24',null,gold,2)
      for(const s of sides)at(0,0,0,()=>{
        path('M20 -2Q33 8 44 27L19 33Z','#0b485a',gold)
        bloom(31,20,7)
      },s)
      path('M-17 -10L-21 39L0 53L22 39L17 -10Z',silk,gold,2)
      path('M-13 4L-15 36L0 45L15 36L13 4Z',null,light,1.5)
      bloom(0,22,11)
      at(0,0,lean,()=>{
        for(const s of sides)at(28*s,-48,s*(-.22+pose*.13)+turn*.36,()=>{
          path('M-9 -9Q13 -28 35 -7L58 -26L79 3Q54 42 17 27Z',gown,ink,2)
          path('M-3 -15Q17 -27 36 -8L30 2Q19 -6 -4 7Z',silk,gold,2)
          path('M8 19Q34 41 67 5M15 -3L29 16L43 -1',null,gold,2)
          bloom(29,9,9)
          path('M45 -20Q58 -10 69 8L84 -2Q76 -26 54 -34Z','#fcf1d5','#a16936',1.5)
          path('M58 -34Q64 -51 71 -50Q76 -49 70 -40L87 -50Q94 -51 88 -44L80 -37Q91 -42 92 -36Q87 -28 75 -24Z',skin,'#9c543c',1.2)
          path('M58 -28Q74 -14 77 0',null,gold,2)
        },s)
        path('M-43 -57L-20 -69H22L43 -57L30 -13L32 7Q1 14 -32 7L-30 -13Z',gown,ink,2)
        path('M-30 -56Q-18 -34 22 -12L30 -18Q-9 -38 -17 -65Z',silk,gold)
        path('M29 -54L9 -32M24 -54L6 -34',null,light,2)
        path('M-33 -10Q0 -3 33 -10L33 6Q0 12 -33 6Z','#6a1520',gold,2)
        for(let k=-2;k<=2;k++)jewel(k*13,-Math.abs(k),4,gold)
        bloom(0,0,9)
        const hx=turn*5,hy=-106
        at(hx,hy,turn*.13,()=>{
          // Feather endpoints stay in world space while roots follow the headdress.
          const m=c.getTransform()
          const inv=m.inverse()
          for(let i=0;i<2;i++){
            const s=sides[i],[X,Y]=points[i]
            const end=origin.transformPoint(new DOMPoint(X,Y)).matrixTransform(inv)
            const dx=end.x,dy=end.y,high=Math.min(-86,dy-24)
            const curve=u=>{
              const v=1-u
              return [v*v*32*s+2*u*v*(dx*.46+s*55)+u*u*dx,v*v*(-28)+2*u*v*(high-70)+u*u*dy]
            }
            // A single tapered vane follows the rig's actual contact arc.
            const side=(u,side)=>{
              const [px,py]=curve(u),[ax,ay]=curve(u+.002)
              const r=side*(.4+4.8*Math.pow(Math.sin(pi*u),.65))/Math.hypot(ax-px,ay-py)
              return [px-r*(ay-py),py+r*(ax-px)]
            }
            const samples=Array.from({length:43},(_,k)=>k/42)
            const vane=samples.map(u=>side(u,1)).concat(samples.reverse().map(u=>side(u,-1)))
            path('M'+vane.join('L')+'Z',shade(32*s,-28,dx-32*s,dy+28,'#961f43','#f28a99','#873543','#5d3641'),ink,1.3)
            for(const face of sides){
              let d=''
              for(let k=3;k<=36;k++)d+='M'+curve(k/40)+'L'+side((k+1.7)/40,face)
              path(d,null,'#ffc4a2',.82)
            }
            path('M'+curve(0)+'Q'+[dx*.46+s*55,high-70]+' '+[dx,dy],null,'#ffecbb',1.1)
          }
          path('M-42 -19Q-51 0 -36 51L-22 40H22L36 51Q51 0 42 -19Z',ink)
          path('M-38 -8Q-37 35 0 43Q37 35 38 -8L0 -30Z',shade(0,-8,0,51,'#f5bda5','#fff6e4','#ffc39f'),ink,2)
          for(const s of sides)at(turn*3,0,0,()=>{
            path('M3 10Q9 -1 35 -4Q30 15 9 15Z','#d4494a')
            path('M5 9Q14 -1 32 2Q26 14 13 13Z','#fffff1',ink,1.5)
            dot(16,8,5,ink);dot(17,6,1.7,'white')
            path('M4 1Q14 -12 32 -10Q17 -7 4 1M6 7Q22 0 35 -4Q28 6 6 7',ink,ink,.8)
            path('M6 14Q11 18 10 19',null,'#d89071',1)
          },s)
          path('M-9 27Q-3 23 0 25Q5 23 9 27Q0 35 -9 27',red)
          path('M-40 2Q-54 -49 0 -54Q54 -49 40 2Q29 -18 0 -13Q-29 -18 -40 2Z',gown,gold,3)
          for(const s of sides)at(0,0,0,()=>{
            path('M6 -37Q17 -65 35 -45Q55 -53 45 -20L51 2L34 -4Z',jade,gold,2)
            bloom(29,-36,16,'#4189a7');bloom(44,-17,11)
            for(let i=0;i<5;i++)jewel(43+Math.sin(i*.65+time*2)*2,-2+i*7,3.7,gold)
            path('M43 26L35 49L50 49Z',silk,gold)
            jewel(43,26,5)
            for(let k=0;k<5;k++)jewel(k*8,-15+k*k*.42,3.8,'#fff6d2')
          },s)
          bloom(0,-44,17);jewel(0,-23,8,red)
          for(const s of sides)for(let i=0;i<3;i++){
            const vx=s*(19+i*13)+Math.sin(time*4+i*.47)*1.5-turn*2
            const vy=-54+i*i*5+Math.sin(time*3.5+s+i)*1.2
            dot(vx,vy,7.9,shade(vx-4,vy-6,8,13,'#fff6e8','#f4b7ac','#a04f52'),'#803842',.8)
            dot(vx-2,vy-3,2.6,'#fff6e7ca')
          }
        })
      })
    })
  },scale,scale)
  return {tips:points}
}

export function towerLion(c,{x=240,y=300,scale=1,time=0,step=0,jump=0,crouch=0,open=0,look=0}={}){
  const {at,path,dot,shade,jewel,bloom}=tools(c)
  const bob=2*Math.sin(time*3)+crouch*18-jump*5
  const head=[68+look*7,-90+bob+3*Math.sin(time*4)+look*3],tilt=look*.15+jump*.14
  const jaw=28+open*9
  if(lionModel(c,x,y,scale,{time,step,jump,bob,look,open,face:head,tilt})){
    const center=[x+head[0]*scale,y+head[1]*scale]
    const dx=5+60*Math.sin(look*.085+.035)
    return {head:center,mouth:[center[0]+(dx*Math.cos(tilt)-jaw*Math.sin(tilt))*scale,center[1]+(dx*Math.sin(tilt)+jaw*Math.cos(tilt))*scale]}
  }
  at(x,y,0,()=>{
    const fur=shade(0,-124,0,110,'#ffda69','#f8a52b','#e87614','#a33b0b')
    // A single beat drives the paired steps of the front and rear performers.
    for(const s of sides)for(const end of sides){
      const phase=step+(s<0?pi:0)+(end<0?.35:0)
      const motion=Math.max(Math.min(1,Math.abs(step)),jump)
      const dx=Math.sin(phase)*10*motion,dy=Math.max(0,Math.cos(phase))*motion*12
      at(end*53+s*14+dx,-dy+(s<0?-5:0)-jump*(end<0?12:21),0,()=>{
        const color=s<0?'#c95f18':'#f89b26'
        path('M-11 -5L-18 -64L15 -66L12 -8Z',color,brown,2)
        for(let k=0;k<3;k++)at(0,-47+k*13,.03,()=>{
          path('M-15 -5Q-8 -1 14 -6L16 5L12 4L8 9L1 6L-6 11L-15 6Z',s<0?'#dc7820':'#ffbc45','#b45113',1)
        })
        path('M-12 -14Q-5 -23 10 -16L23 -13Q30 0 13 0H-8Q-16 -1 -12 -14Z',color,brown,2)
        path('M-11 -5Q8 1 25 -6L22 -1H-9Z',red)
        for(let k=0;k<3;k++)dot(7+k*6,-8,3,light,brown,1,4)
      })
    }
    at(-77,-83+bob,.31*Math.sin(4*time)-jump*.42,()=>{
      path('M0 16Q-71 -2 -46 -54Q-32 -41 -9 -51Q-26 -16 4 -12Z',fur,brown,2)
      path('M-37 -44Q-47 -20 -19 -6Q-32 -24 -26 -34',null,gold,5)
      bloom(-37,-48,12,red)
    })
    at(0,bob,0,()=>{
      path('M-92 -45Q-112 -120 -45 -121Q-1 -117 49 -122Q90 -86 65 -42Q32 -25 -15 -40Q-63 -28 -92 -45Z',fur,brown,2)
      for(let row=0;row<4;row++){
        c.beginPath()
        for(let j=0;j<29;j++){
          const x=-86+j*4.7+(row%2)*2.6,y=-109+row*17+6*Math.cos(j*.2)+1.6*Math.sin(time*3+j*.44)
          const swing=-6+Math.sin(time*4+j*.31-row)*3-9*jump
          const h=24+4*Math.sin(j*.87+row)
          c.moveTo(x-3,y);c.quadraticCurveTo(x-5,y+17,x+swing,y+h)
          c.quadraticCurveTo(x+5,y+h-9,x+4,y+2)
        }
        c.fillStyle=row%2?'#ec6e17':'#ff8d1a';c.fill()
        c.strokeStyle='#ae42137f';c.lineWidth=1;c.stroke()
        c.beginPath()
        for(let j=0;j<24;j++){
          const x=-85+j*5.4,y=-107+row*17+5*Math.cos(j*.23)
          c.moveTo(x,y);c.quadraticCurveTo(x-1,y+10,x-4-6*jump,y+18+3*Math.sin(time*4+j))
        }
        c.strokeStyle=row%2?'#ffb331':'#ffda68';c.lineWidth=1.35;c.stroke()
      }
      path('M14 -125Q-1 -84 15 -37L35 -36Q18 -87 32 -126Z',red,gold,2)
      jewel(18,-64,9)
    })
    at(...head,tilt,()=>{
      for(const s of sides)at(0,0,0,()=>{
        dot(39,-40,24,fur,brown,2);dot(39,-40,15,red,gold,3)
        dot(42,-40,7,jade)
      },s)
      dot(0,-1,59,fur,brown,2,55)
      for(let i=0;i<22;i++)at(0,0,i*pi/11,()=>{
        path('M-13 -47Q-10 -68 3 -65Q2 -59 14 -52L14 -41',i%2?'#ffc942':'#ed9020',brown,1)
        path('M-8 -50Q-5 -58 0 -58',null,'#ffeb8b',3)
      })
      dot(5,jaw,41,ink,brown,3,15+open*7)
      dot(8+open*3*Math.sin(time*5),jaw+6,21,'#e14732',null,0,6+open*3)
      at(5,jaw+8,0,()=>{
        path('M-42 -5Q0 18 42 -5L37 8Q0 34 -37 7Z',fur,brown,2)
        path('M-28 3Q0 15 28 3L25 10Q0 21 -25 10Z',light)
      })
      for(const s of sides)at(0,0,0,()=>{
        dot(27,-12,23,light,brown,2)
        const blink=Math.sin(time*2.8)>.978?.22:1
        at(26,-12,0,()=>{
          dot(0,0,19,'#fffdf0',ink,2)
          dot(s*(4+look*4),0,14,jade,ink,1)
          dot(s*(4+look*4),0,10,ink);dot(s*(1+look*4),-4,4,'white')
        },1,blink)
        path('M5 -28Q27 -54 52 -28L46 -21Q29 -37 10 -18Z',gold,brown,2)
        path('M7 10Q42 -8 54 24L44 20L44 29Q22 14 3 28Z','#ffc53e',brown,2)
        path('M11 16Q26 5 40 15',null,light,4)
        path('M8 24L21 23L15 31Z',light,brown,1)
        jewel(40,6,5,jade)
      },s)
      path('M-16 6Q-13 -5 0 0Q12 -4 19 5Q16 19 1 18Q-13 16 -16 6Z',red,brown,2)
      dot(-6,6,5,ink);dot(10,6,5,ink)
      jewel(0,-33,11,jade);bloom(0,-54,15)
    })
  },scale,scale)
  return {head:[x+head[0]*scale,y+head[1]*scale],mouth:[x+(head[0]+5-jaw*Math.sin(tilt))*scale,y+(head[1]+jaw*Math.cos(tilt))*scale]}
}
