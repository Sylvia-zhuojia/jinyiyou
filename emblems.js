const lacquer = '#a22a1d', dark = '#452424', ink = '#1c3839'
const ivory = '#fff3cd', gold = '#f4bd60', jade = '#08756c'
const repeat = (n, draw) => Array.from({length:n},(_,i)=>draw(i)).join('')
const group = (transform,body) => `<g transform="${transform}">${body}</g>`
const path = (d,fill,stroke='none',width=1.6) => `<path d="${d}" fill="${fill}" fill-rule="evenodd" stroke="${stroke}" stroke-width="${width}"/>`
const line = (d,color=gold,width=1.6) => path(d,'none',color,width)
const oval = (x,y,r,h,color,stroke='none',width=1.5) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${color}" stroke="${stroke}" stroke-width="${width}"/>`
const dot = (x,y,r,color,stroke,width) => oval(x,y,r,r,color,stroke,width)
const mirror = draw => draw + group('translate(100 0) scale(-1 1)',draw)
const turn = (n,draw,x=50,y=50) => repeat(n,i=>group(`rotate(${360*i/n} ${x} ${y})`,draw))
const jewel = (x,y,s=1) => group(`translate(${x} ${y}) scale(${s})`,
  turn(6,oval(0,-6,3.1,5,ivory,dark,1),0,0) + dot(0,0,5,gold,dark) + dot(0,0,2.6,lacquer))

function shadow(grad) {
  const robe=grad('#ef5d2d','#ae281b','#771728')
  const cap=grad('#13a393','#126161','#162f37')
  return path('M31 29Q25 3 6 11Q21 12 20 29L6 34Q19 40 28 36L7 57L20 55L15 80Q37 61 37 32Z',robe,dark,2)
    +line('M13 31Q30 30 28 20M18 63Q24 47 30 43')
    +path('M24 89Q22 74 38 61L60 58L84 82L73 95Q55 96 24 89Z',robe,dark,2.5)
    +path('M28 70L39 62L74 85L67 94L50 82L29 80Z',cap,dark,2)
    +path('M29 37Q43 14 71 26L78 35L74 39L85 50L77 51L80 55L75 58L78 62Q75 69 61 66L58 75L37 63Z','#ffe3a1',dark,2.7)
    +path('M28 29Q50 15 68 28Q47 30 53 48L46 44L42 53L44 64L33 58Q20 55 28 29Z',ink,dark)
    +path('M54 39Q63 29 74 36Q63 36 54 39M55 42Q64 47 73 39Q70 48 61 47Z',dark,dark,.8)
    +dot(68,43,2.5,dark)
    +path('M55 48Q53 58 66 61L57 60L62 64Q44 59 55 48M69 55L79 54L75 58Z','#d94128')
    +path('M24 34Q23 20 37 17L34 8L48 12L55 4L61 15L71 13L70 22L83 27L80 32Q60 25 40 39Z',cap,dark,2.6)
    +line('M29 31Q48 12 76 27M38 17L42 22M56 10L56 18',gold,2.3)
    +dot(54,17,5.3,robe,ivory,2)
    +jewel(36,34,1.15)
    +line('M29 42L27 60M38 44L36 56',dark,2.4)
    +dot(27,58,4,gold,dark)+dot(36,54,3.3,ivory,dark)
    +line('M32 64L65 87M52 80L48 90M71 76L76 80',ivory,2)
    +jewel(35,78,.85)
    +path('M70 82L78 70L85 74L82 88Z',cap,dark)
    +path('M79 69L82 62Q86 62 85 68L94 61Q98 65 87 73L85 76Z',ivory,dark,1.7)
}

function paper(grad) {
  const red=grad('#ef4b26','#ce2415','#9b1b1d')
  const blade='M49 40C44 35 30 32 34 22Q34 17 40 16Q39 9 45 10L50 3L55 10Q61 9 60 16Q66 17 66 22C70 32 56 35 51 40ZM50 31Q40 22 50 14Q60 22 50 31ZM42 28Q35 27 38 21Q43 21 42 28ZM58 28Q65 27 62 21Q57 21 58 28Z'
  return turn(8,path(blade,red,'#a52718',1.1)
    +line('M41 16Q44 13 46 13M54 13Q57 13 59 16',ivory,1.35))
    +turn(8,group('rotate(22.5 50 50)',path('M46 33Q45 23 50 17Q55 23 54 33L50 42Z',lacquer)
      +path('M50 33Q46 29 50 24Q54 29 50 33Z',ivory)))
    +dot(50,50,16.5,'#b11f18','#f8a243',1.5)
    +turn(8,path('M50 46Q44 40 50 36Q56 40 50 46Z',ivory))
    +dot(50,50,5.4,gold,dark,1)+dot(50,50,2.7,lacquer)
}

function tower(grad) {
  const tiles=grad('#2b9a89','#086862','#163b42'), pillars=grad('#ed6c3c','#bb3822','#761e1b')
  return path('M17 79H83L89 89L81 94H19L11 89Z','#c6b59a',ink,2)
    +path('M12 88H88L84 93H16Z','#908470',ink,1.4)
    +path('M17 80H83L88 86H12Z',ivory,ink,1.4)
    +path('M29 45H71V75L61 82H39L29 75Z','#683e32')
    +path('M34 51H66V77H34Z',tiles,gold)
    +line('M50 52V77M39 56H61V72H39ZM39 64H61',gold,1.4)
    +mirror(path('M22 44H30V80H22Z',pillars,dark,2)+line('M24 47V78','#ffaf67',1.4)
      +path('M20 77H32L34 82H18Z',ivory,ink)
      +line('M21 66H36V77M28 66V77','#83361f',3)
      +line('M21 65H36',gold,2))
    +path('M17 35H83V53L63 57H37L17 53Z',pillars,dark,2)
    +repeat(5,i=>group(`translate(${20+i*15} 40)`,
      path('M-7 0H7L5 5H2V11H-2V5H-5Z',jade,ink,1.4)+line('M-5 3H5M-2 8H2',gold,1.9)))
    +path('M36 50H64V59H36Z',ink,gold,1.6)
    +group('translate(50 54.5)',path('M-7 0L0 -3L7 0L0 3Z',ivory))
    +path('M4 29Q22 37 49 10Q70 32 96 29L87 40Q50 51 13 40Z',tiles,ink,2.7)
    +mirror(line('M48 17Q31 35 11 36M48 20Q38 35 23 41M49 24L38 43','#90ceb1',1.9))
    +line('M50 14V43','#9acfb9',2)
    +path('M4 27Q20 32 45 12L50 9L55 12Q80 32 96 27L91 32Q73 34 50 17Q27 34 9 32Z',gold,ink,1.8)
    +path('M6 32Q50 48 94 32L90 39Q50 53 10 39Z','#f5ba53',ink,1.8)
    +dot(50,9,5.5,gold,dark,2)
    +mirror(line('M11 39V55',dark,1.7)+oval(11,51,4,6,lacquer,dark,1.6)+line('M8 51H14',gold))
}

function cart(grad) {
  const scarlet=grad('#ff7944','#d4371e','#941a21')
  const wheel=dot(0,0,13.5,'#61352b',ink,2.6)+dot(0,0,10,'#ecd299',gold,1.6)
    +turn(8,line('M0 0V-10',dark,2.2),0,0)+dot(0,0,4,lacquer,dark,1.5)
  return mirror(line('M19 20V68',dark,2)
    +path('M19 16L3 23L10 27L4 36L19 30Z',scarlet,dark,1.8)
    +dot(19,15,2.7,gold,dark)
    +path('M20 42L10 53L18 56L15 64L25 57Z',jade,ink))
    +path('M28 26H72V67H28Z',scarlet,dark,2)
    +path('M32 28H68V44H32Z',jade,ink,2)
    +line('M37 28V43M63 28V43M32 48L67 66M68 48L33 66',gold,3)
    +path('M18 43Q50 47 82 43L76 51H24Z',gold,dark,2)
    +path('M14 26Q33 22 50 7Q67 22 86 26L76 34H24Z',scarlet,dark,2)
    +line('M35 27L50 11L65 27M50 14V26',gold,2)
    +path('M14 26H86L81 31H19Z',gold,dark)
    +dot(50,7,4.7,gold,dark)
    +mirror(line('M24 31V53M18 52V69',dark,1.8)
      +oval(24,38,4.5,6,scarlet,gold)+path('M20 54L23 61L17 64Z',gold,ink))
    +jewel(50,39,.72)+jewel(50,58,.74)
    +path('M8 65H92L87 76H13Z',jade,ink,2)
    +line('M12 68H88',gold,2.6)
    +path('M20 75H80L73 84H27Z',lacquer,dark)
    +group('translate(28 81)',wheel)+group('translate(72 81)',wheel)
}

function silk(grad){
  const fabric=grad('#fff5cd','#ff8e96','#a40c50')
  const rose=grad('#ffd5b1','#e43e61','#82163f')
  const leaf=grad('#90bc65','#228673','#0f4543')
  const seam='#7f253e'
  return mirror(path('M44 77Q16 53 3 61L11 70L7 77L23 79L18 91Q36 93 49 80Z',leaf,ink,1.9)
    +line('M15 69L43 78L26 85','#ffe098')
    +path('M27 56Q4 48 9 23L22 31L28 21Q32 34 27 56Z',leaf,ink,1.6))
    +path('M12 41Q8 24 29 28Q26 9 44 15Q57 0 67 22Q88 13 86 37Q102 49 82 62Q83 77 65 75Q52 96 36 76Q15 79 17 63Q2 59 12 41Z',rose,seam,2.4)
    +path('M23 44Q22 27 38 24Q56 9 73 33Q60 41 58 52L42 57Z',fabric,seam)
    +mirror(path('M48 54Q21 64 13 37Q25 24 33 33Q47 34 48 54Z',fabric,seam,1.8)
      +path('M43 49Q24 43 19 36Q32 35 43 49Z','#fff4c9')
      +path('M34 45Q25 25 48 25L54 40L49 49Z',rose,seam))
    +oval(50,47,17,12,'#8d2034','#ffb76b')
    +turn(8,oval(50,38,2.5,4,gold,ivory,1.1),50,47)
    +dot(50,47,4,gold)
    +mirror(path('M50 58Q25 39 8 51Q16 70 38 73Q50 70 50 58Z',rose,seam,2)
      +line('M13 53Q27 49 42 61','#ffcda3',2.4))
    +path('M23 64Q21 46 40 52Q56 63 73 47Q87 69 60 77Q36 85 23 64Z',fabric,seam,2.2)
    +path('M26 58Q51 70 72 51Q63 76 39 66Z','#ffecd2')
}

function bun(grad){
  const dough=grad('#fffdeb','#fff2c5','#cc873d')
  const leaves=grad('#bccc68','#72a449','#3d6a30')
  const crust='#8a471e'
  function roll(x,y,w,h,angle){
    return group(`translate(${x} ${y}) rotate(${angle})`,
      oval(0,0,w,h,dough,crust,1.8)
       +line(`M${-w*.6} 0Q0 ${-h} ${w*.6} 0`,'#d99546',1.65))
  }
  const floret=turn(5,oval(0,-8,5.7,8,'#d73822',crust,1.4),0,0)+dot(0,0,5,gold,ivory,1.6)
  return path('M5 69Q50 54 95 69Q87 93 50 94Q13 93 5 69Z',jade,ink,2.5)
    +path('M7 69Q50 87 93 69L86 79Q50 94 14 79Z',gold,ink)
    +oval(50,61,40,21,dough,crust,2)
    +mirror(roll(20,58,11,16,22)+roll(32,64,11,15,10))
    +roll(50,66,11,15,0)
    +mirror(roll(30,39,14,22,-27)+roll(43,31,10,22,-12)
      +path('M44 54Q27 47 13 36Q8 56 44 54Z',leaves,ink,1.4)
      +line('M17 44L33 51',ivory))
    +group('translate(50 19) scale(.9)',floret)
    +group('translate(50 43) scale(1.1)',floret)
    +mirror(dot(24,60,4,'#bd2816',crust)+dot(35,67,3,lacquer))
    +path('M44 65Q43 58 50 62Q57 58 56 65L50 74Z',lacquer)
}

function drum(grad){
  const body=grad('#ec632e','#c22b1f','#70111b')
  const head=grad('#fff8d8','#f9dfa9','#e8b567')
  return path('M11 40Q2 56 14 80Q50 101 86 80Q98 56 89 40Z',body,dark,2.6)
    +path('M12 71Q50 89 88 71L85 80Q50 101 15 80Z',jade,dark,2)
    +line('M14 75Q50 94 86 75',gold,2)
    +mirror(line('M19 47Q15 58 21 73M26 49Q23 62 28 76','#f29349')
      +oval(12,62,6.5,8,'none',dark,4.6)
      +oval(12,62,6.5,8,'none',gold,2.5))
    +oval(50,39,39.5,17.5,head,dark,2.5)
    +oval(50,39,34,13.5,'none','#bc7430',1.6)
    +repeat(9,i=>dot(16+8.5*i,61-(4-i)**2*.65,2.4,gold,dark,1))
    +jewel(50,70,.72)
    +mirror(path('M5 14L10 7L57 38L53 43Z','#e5a759',dark,2)
      +line('M12 12L52 38',ivory,1.6)
      +oval(57,41,6,5,lacquer,dark,1.5)
      +path('M20 17Q11 32 3 25L9 31L6 36Q23 30 24 20Z',lacquer,dark,1.2))
}

const objects={shadow,paper,tower,cart,silk,bun,drum}
let serial=0
export function emblem(id) {
  if(!Object.hasOwn(objects,id))return ''
  const prefix='jy-emblem-'+(++serial)+'-'
  const defs=[]
  function gradient(top,mid,base){
    const key=prefix+defs.length
    defs.push(`<linearGradient id="${key}" x1="25%" y1="0%" x2="70%" y2="100%"><stop stop-color="${top}"/><stop offset=".57" stop-color="${mid}"/><stop offset="1" stop-color="${base}"/></linearGradient>`)
    return `url(#${key})`
  }
  const object=objects[id](gradient)
  return `<svg xmlns="http://www.w3.org/2000/svg" class="jy-emblem" width="100%" height="100%" viewBox="0 0 100 100" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.join('')}</defs>${object}</svg>`
}
