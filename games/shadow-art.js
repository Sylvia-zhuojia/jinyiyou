// Coordinates stay in the puppet's plane. Carving a part removes actual pixels,
// so a moving sleeve can reveal both the screen and the costume underneath.
const ink = '#32171b', amber = '#ffbe56', red = '#ad2717', teal = '#075957'
const tau = Math.PI * 2
function path(c, d, fill, stroke = ink, weight = 2) {
  const p = new Path2D(d)
  if (fill) { c.fillStyle = fill; c.fill(p, 'evenodd') }
  if (stroke) { c.lineWidth = weight; c.strokeStyle = stroke; c.stroke(p) }
}
function circle(c, x, y, r, fill, stroke, weight = 1) {
  c.beginPath(); c.arc(x, y, r, 0, tau); c.fillStyle = fill; c.fill()
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = weight; c.stroke() }
}
function at(c, x, y, a, fn) {
  c.save(); c.translate(x, y); c.rotate(a); fn(); c.restore()
}
function pin(c, x, y) {
  const gold=c.createRadialGradient(x-2,y-2,.1,x,y,6)
  gold.addColorStop(0,'#fffbc5');gold.addColorStop(.6,'#eeb45f');gold.addColorStop(1,'#793514')
  circle(c, x, y+1.6, 5.8, '#3b190ead')
  circle(c, x, y, 5.4, gold, ink, 1.4)
  circle(c, x, y, 2.6, ink)
  circle(c, x-.8, y-.8, .95, '#ffe9b6')
}
function rosette(c, x, y, r, holes = true) {
  at(c, x, y, 0, () => {
    c.scale(r / 16, r / 16)
    for (let n = 0; n < 8; n++) {
      c.rotate(tau / 8)
      path(c, 'M0 -4 Q-7 -10 0 -16 Q7 -10 0 -4', amber, ink, 1.5)
      if (holes) {
        c.globalCompositeOperation = 'destination-out'
        path(c, 'M0 -6 Q-4 -10 0 -14 Q4 -10 0 -6', ink, null)
        c.globalCompositeOperation = 'source-over'
      }
    }
    circle(c, 0, 0, 4.4, red, ink, 1.4)
    circle(c, 0, 0, 1.9, amber)
  })
}
function punched(c, d) {
  c.save(); c.globalCompositeOperation = 'destination-out'
  path(c, d, ink, null); c.restore()
  path(c, d, null, ink, 1.2)
}
function layer(x, y, w, h, paint) {
  const el = document.createElement('canvas')
  el.width = w * 3; el.height = h * 3
  const c = el.getContext('2d')
  c.scale(3, 3); c.translate(-x, -y); c.lineJoin = 'round'; c.lineCap = 'round'
  paint(c)
  c.resetTransform()
  c.globalCompositeOperation='source-atop'
  let state=1952
  const grain=()=>{state=state*16807%2147483647;return state/2147483647}
  for(let i=0;i<w*h*.88;i++){
    c.fillStyle=grain()<.45?'#ffca7d35':'#3a0e1229'
    c.fillRect(grain()*el.width,grain()*el.height,.9+grain()*2,1+grain()*3)
  }
  const rim=document.createElement('canvas')
  rim.width=el.width;rim.height=el.height
  const under=rim.getContext('2d')
  under.drawImage(el,0,0)
  under.globalCompositeOperation='source-in'
  under.fillStyle='#592620'
  under.fillRect(0,0,el.width,el.height)
  return ctx => {
    ctx.drawImage(rim,x+.7,y+1.45,w,h)
    ctx.drawImage(el,x,y,w,h)
  }
}
function lacquer(c, from, to, size = 30) {
  const g = c.createLinearGradient(-size, -10, size, 12)
  g.addColorStop(0, from); g.addColorStop(.7, to); g.addColorStop(1, from)
  return g
}
function costume(blue) {
  const primary = blue ? teal : red, trim = blue ? red : teal
  const shade = c => blue ? lacquer(c, '#152e37', '#16877a') : lacquer(c, '#691324', '#e04a1b')
  const bust = layer(-85, -104, 158, 160, c => {
    path(c, 'M-18 -60 Q-37 -22 -75 -24 Q-58 -13 -64 -2 Q-31 -5 -7 -24', trim)
    path(c, 'M-17 -42 Q-43 -3 -71 7 L-60 12 L-62 22 Q-29 14 -5 -25', primary)
    path(c, 'M-54 -17 Q-26 -20 -20 -39 M-54 11 Q-26 0 -20 -14', null, amber, 1.4)
    path(c, 'M-12 -97 Q-39 -83 -31 -61 L-27 -22 Q-44 -9 -56 26 Q-20 44 7 38 Q31 44 56 22 Q42 -2 28 -18 L28 -70 L12 -94Z', shade(c), ink, 3)
    path(c, 'M-13 -96 L-26 -87 L24 -38 L28 -51Z M-20 -58 L21 -91 L12 -95 L-28 -69Z', trim)
    path(c, 'M-20 -87 L23 -45 M-21 -64 L-7 -75 M4 -82 L15 -91', null, amber, 1.8)
    rosette(c, -9, -46, 13)
    for (let y = -65; y < -30; y += 11) circle(c, 21, y, 2.6, amber, ink)
    path(c, 'M-32 -28 Q-1 -21 30 -30 L34 -16 Q1 -5 -34 -14Z', trim)
    path(c, 'M-30 -24 Q1 -16 31 -26 M-31 -17 Q0 -9 32 -20', null, amber, 1.3)
    path(c, 'M-9 -27 L6 -28 L9 -14 L-7 -12Z', amber)
    pin(c, 0, -20)
    path(c, 'M-52 17 Q-10 39 50 14 L56 23 Q10 53 -56 26Z', trim)
    path(c, 'M-52 23 Q-7 45 51 20', null, amber, 1.6)
    for (let i = -2; i <= 2; i++) {
      at(c, i * 16, 9 - Math.abs(i) * 2, -.25 * i, () => {
        punched(c, 'M0 -11 Q-13 2 0 14 Q13 2 0 -11Z')
        path(c, 'M0 -7 Q-6 5 0 8 Q6 5 0 -7Z', trim, ink, 1)
      })
    }
  })
  const head = layer(-96, -128, 168, 154, c => {
    path(c, 'M-23 -34 L-27 11 Q-13 17 14 14 L12 -15Z', '#eb822e')
    path(c, 'M-33 -50 Q-31 -83 3 -78 Q35 -79 39 -54 L35 -49 L46 -36 L39 -33 Q45 -29 38 -26 L41 -20 Q38 -8 13 -9 L9 6 L-15 -3Z', '#ffba61', ink, 3)
    path(c, 'M-4 -52 Q15 -69 34 -57 Q26 -58 9 -52Z M14 -45 Q27 -42 33 -49 Q27 -36 14 -45Z', ink, ink, 1)
    circle(c, 24, -44, 3.1, ink); circle(c, 25, -45, .9, '#fff6d9')
    path(c, 'M3 -45 Q-1 -33 17 -23 Q8 -21 0 -26 Q4 -17 15 -14 Q-9 -17 -11 -33Z', '#d0441e', null)
    path(c, 'M27 -28 Q34 -31 42 -29 L38 -25 L34 -26Z', red, ink, 1.1)
    path(c, 'M-45 -51 Q-44 -89 -11 -84 Q21 -89 44 -66 Q15 -73 -4 -58 Q-14 -45 -9 -26 L-24 -14 Q-40 -26 -45 -51Z', ink)
    path(c, 'M-28 -35 C-43 -30 -23 -10 -15 -26 Q-9 -40 -28 -35Z', amber)
    path(c, 'M-23 -25 Q-27 -34 -18 -31', null, ink, 1.6)
    path(c, 'M-37 -44 Q-46 -53 -31 -56 M-38 -38 Q-45 -45 -39 -50 M-36 -32 Q-40 -35 -39 -38',null,amber,1.4)
    if (blue) {
      path(c, 'M-45 -56 Q-74 -103 -40 -109 L5 -102 L24 -76 L-15 -58Z', shade(c))
      path(c, 'M-37 -60 Q-73 -58 -81 -30 Q-59 -39 -52 -13 L-32 -40Z', trim)
      rosette(c, -26, -91, 14)
    } else {
      circle(c, -29, -94, 23, ink, primary, 2)
      path(c, 'M-41 -70 Q-71 -83 -89 -62 L-61 -60 L-61 -50 L-25 -54Z', primary)
      path(c, 'M-31 -65 Q-62 -53 -66 -14 L-53 -20 L-51 -5 Q-34 -24 -31 -65Z', trim)
      path(c, 'M-53 -60 Q-48 -83 -11 -89 Q9 -96 29 -81 L36 -62 Q-8 -64 -41 -39Z', shade(c))
      rosette(c, -30, -95, 15)
      path(c, 'M-3 -84 L-6 -107 L4 -97 L14 -111 L22 -86Z', trim)
      circle(c, 13, -110, 5, red, ink, 1.2)
    }
    path(c, 'M-38 -62 Q-7 -82 40 -73 L44 -62 Q8 -68 -37 -49Z', trim)
    path(c, 'M-35 -56 Q-4 -76 39 -68', null, amber, 1.6)
    for (let i=0; i<6; i++) circle(c, -3 + i*7, -67 - Math.sin(i/2)*2, 2, amber, ink, .6)
    rosette(c, -23, -60, 18)
    for(let i=0;i<3;i++){
      const x=-43-i*5,y=-43+i*4
      path(c,`M-34 -54 Q${x-1} -46 ${x} ${y+27}`,null,ink,1.9)
      for(let j=0;j<4;j++) circle(c,x,y+8+j*5,1.9,j%2?amber:primary,ink,.6)
      path(c,`M${x} ${y+27} l-3 15 l6 -2 Z`,red,ink,.9)
    }
    circle(c, -21, -18, 4.6, trim, ink)
    pin(c, -6, 3)
  })
  const sleeve = layer(-38, -21, 76, 105, c => {
    path(c, 'M-18 3 A18 18 0 0 1 18 3 L23 60 Q-1 76 -28 64 Q-14 29 -18 3Z', shade(c))
    path(c, 'M-18 10 Q0 25 19 10 L21 19 Q1 35 -18 21Z', trim)
    path(c, 'M-17 16 Q3 30 19 15 M-18 58 Q-4 66 21 57', null, amber, 1.8)
    rosette(c, 1, 42, 13); pin(c, 0, 0)
    for(let i=0;i<5;i++){
      circle(c,-13+i*6.7,18-Math.abs(2-i)*1.8,1.8,'#fce8a9')
      circle(c,-17+i*8,60-Math.abs(2-i),1.45,ink)
    }
  })
  const cuff = layer(-32, -17, 70, 116, c => {
    path(c, 'M-7 50 L-7 76 Q-3 88 9 88 Q14 85 4 81 L6 72 L11 73 Q16 69 7 65 L8 50Z', '#ffb754')
    path(c, 'M-13 3 Q-14 -18 10 -10 Q19 -7 18 17 L24 56 Q2 73 -23 63Z', shade(c))
    path(c, 'M-20 47 L20 42 L24 56 Q1 69 -23 63Z', trim)
    for (let x = -15; x < 20; x+=7) circle(c, x, 55 - .13*x, 2.4, amber, ink, 1.2)
    punched(c, 'M-7 14 Q-12 29 -4 41 Q6 29 -7 14 M5 39 Q0 21 8 11 Q18 28 5 39')
    pin(c, 0, 0); pin(c, 0, 74)
  })
  const leg = layer(-26, -22, 88, 128, c => {
    path(c, 'M-18 -7 Q0 -15 20 -3 L16 54 Q0 66 -16 56Z', trim)
    path(c, 'M-18 41 L17 39 L15 52 L-17 54Z', amber)
    path(c, 'M-15 56 L14 54 L13 75 Q29 83 40 75 Q55 91 15 92 L-18 92Z', ink)
    path(c, 'M-15 87 Q32 89 41 80', null, amber, 2)
    rosette(c, 1, 24, 10)
  })
  return { bust, head, sleeve, cuff, leg }
}
export function puppetPainter() {
  const actors = [costume(false), costume(true)]
  return (c, x, y, front, back, stride = 0, turn = 0, friend = false) => {
    const actor = actors[+friend]
    c.save(); c.translate(x, y); if (friend) c.scale(-1, 1)
    const arm = (side, hand) => {
      // Two-link inverse kinematics. The elbow chooses a consistent bend.
      const sx = side * 17, sy = -164
      const dx = hand.x - sx, dy = hand.y - sy, d = Math.max(13, Math.min(135.9, Math.hypot(dx, dy)))
      const a = Math.atan2(dy, dx) + side*Math.acos((d*d + 62*62 - 74*74) / (2*d*62))
      const ex = sx + 62*Math.cos(a), ey = sy + 62*Math.sin(a)
      at(c, sx, sy, a - Math.PI/2, () => actor.sleeve(c))
      at(c, ex, ey, Math.atan2(hand.y - ey, hand.x - ex)-Math.PI/2, () => actor.cuff(c))
    }
    arm(-1, back)
    at(c,-12,-92,stride+.17,()=>actor.leg(c))
    at(c,12,-92,-stride-.14,()=>actor.leg(c))
    at(c,0,-90,0,()=>actor.bust(c))
    at(c,4,-175,turn,()=>actor.head(c))
    arm(1, front)
    c.restore()
  }
}

// Static scenic layers are painted once per resize rather than on every frame.
export function scenery(c, w, top, bottom) {
  let seed = 31
  function rand() { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  const wash = c.createRadialGradient(-36,-174,55,0,-176,Math.max(575,w*1.1))
  wash.addColorStop(0,'#fff4c9'); wash.addColorStop(.54,'#ffc879')
  wash.addColorStop(.83,'#c36539'); wash.addColorStop(1,'#6d2821')
  c.fillStyle = wash; c.fillRect(-w,top,2*w,bottom-top)
  circle(c,-129,-300,64,'#fff8cfb8')
  for (let l=0;l<3;l++) {
    c.beginPath(); c.moveTo(-w, 10)
    for (let i=-w;i<w+20;i+=6) {
      const y = -117 + l*38 + 36*Math.sin(i/81+l*2) + 12*Math.sin(i/30+l) - rand()*7
      c.lineTo(i,y)
    }
    c.lineTo(w,10); c.closePath(); c.fillStyle=['#af644428','#a04e4124','#79433938'][l]; c.fill()
  }
  for (let i=-w;i<w;i+=125) {
    at(c,i,-25-rand()*31,0,()=>{
      path(c,'M-49 65 L-49 0 L-71 -14 Q-12 -12 0 -40 Q12 -12 71 -14 L49 0 L49 65Z','#853d3639', null)
      for (let j=-35;j<46;j+=14) {c.fillStyle='#ffdb8b70'; c.fillRect(j,6,7,16)}
    })
  }
  for (let n=0;n<9;n++) {
    at(c,rand()*w*2-w,-195-rand()*210,0,()=>{
      path(c,'M-94 6 Q-47 6 -34 -3 Q-47 -18 -25 -14 Q-7 -37 6 -15 Q17 -19 20 -10 Q36 -10 35 -2 L115 -2 Q67 7 8 6 L-17 15 L-9 5Z','#ffedc24f',null)
    })
  }
  for(const side of [-1,1]) {
    c.save(); c.scale(side,1); c.translate(-w,0)
    path(c,'M0 -150 Q60 -168 85 -269 L130 -304 L89 -276 L93 -325 L82 -291 L50 -256 Q64 -289 45 -343 L44 -285 L0 -248Z','#47201ccc',null)
    for (let i=0;i<60;i++) {
      const x=rand()*153, y=-224-x*.7-rand()*90
      at(c,x,y,rand()*4,()=>path(c,'M0 0 Q5 -12 18 -10 Q12 0 0 0','#49201ba8',null))
    }
    const wine = c.createLinearGradient(0,0,85,0)
    wine.addColorStop(0,'#220d18'); wine.addColorStop(.33,'#8e1c25')
    wine.addColorStop(.75,'#45101e'); wine.addColorStop(1,'#982922')
    c.scale(Math.min(1,w/500),1)
    path(c,`M0 ${top} L120 ${top} Q85 -230 33 -180 Q59 -133 79 31 L0 31Z`,wine,ink,4)
    path(c,`M53 ${top} Q57 -259 18 -180 Q42 -125 37 21 M99 ${top} Q63 -230 26 -179 Q50 -122 68 28`,null,'#eb904a',2)
    path(c,'M-5 -192 Q13 -179 42 -190 L47 -177 Q21 -163 -5 -179Z',amber)
    c.restore()
  }
  c.fillStyle='#341222'; c.fillRect(-w,0,2*w,bottom)
  c.fillStyle='#a5472f'; c.fillRect(-w,1,2*w,6)
  c.fillStyle='#ed9950'; c.fillRect(-w,9,2*w,1.5)
  for(let x=-w;x<w;x+=62){
    at(c,x,37,0,()=>{
      path(c,'M-31 -17 L-19 -17 L0 0 L19 -17 L31 -17 L31 17 L19 17 L0 0 L-19 17 L-31 17Z',null,'#a54c31',1.5)
      rosette(c,0,0,10,false)
    })
  }
  // The raised threshold.
  path(c,'M-44 0 L-44 -28 L-48 -28 L-48 -36 L17 -36 L17 -28 L12 -28 L12 0Z','#782921',ink,2)
  for(let x=-36;x<=6;x+=14) circle(c,x,-15,4,amber,ink)
  c.fillStyle=amber;c.fillRect(-47,-33,62,2)
  const tile=document.createElement('canvas')
  tile.width=tile.height=256
  const t=tile.getContext('2d')
  for(let i=0;i<17000;i++){
    t.fillStyle=rand()>.52?'#ffedcf46':'#54281b1b'
    t.fillRect(rand()*256,rand()*256,rand()*1.5,.7)
  }
  for(let i=0;i<790;i++){
    const x=rand()*256,y=rand()*256
    t.strokeStyle='#75341418';t.lineWidth=.6;t.beginPath();t.moveTo(x,y)
    t.lineTo(x+rand()*13-6,y+rand()*13-6);t.stroke()
  }
  c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(-w,top,w*2,bottom-top)
}
export function curtain(c, w, top, p) {
  const x = 5 - p * 35, y = -220 + 52 * p
  path(c,`M${x} ${top - 5} L${x} ${y}`,null,ink,3)
  at(c,x,y,0,()=>{
    path(c,'M0 0 L-8 28 L8 28Z',red,ink,1)
    circle(c,0,0,9,amber,ink,2);circle(c,0,0,4,red)
  })
  c.save()
  c.translate(0,top-100*p)
  c.scale(w/500,1)
  for(let i=-500;i<500;i+=250) at(c,i,0,0,()=>{
    path(c,'M0 -1 L250 -1 L250 95 Q243 102 240 78 Q125 2 10 78 Q6 102 0 95Z','#641523',ink,3)
    path(c,'M0 67 Q125 -12 250 67 M0 75 Q125 -4 250 75',null,'#ef9e54',2.5)
    for(let j=0;j<7;j++) rosette(c,17+36*j,15+2.8*(j-3)**2,10,false)
  })
  c.restore()
}
export function lantern(c,x,y,a) {
  at(c,x,y,a,()=>{
    const halo = c.createRadialGradient(0,52,18,0,52,83)
    halo.addColorStop(0,'#fff18aed');halo.addColorStop(1,'#ffbb2500')
    c.fillStyle=halo; c.fillRect(-85,-33,170,170)
    path(c,'M-14 25 Q0 -25 14 25 M0 83 L0 118 M-3 91 L-4 119 M3 91 L4 119',null,ink,2)
    path(c,'M-16 24 C-50 34 -50 73 -16 84 L16 84 C50 73 50 34 16 24Z','#df3514',ink,2.5)
    path(c,'M-10 26 C-24 41 -24 69 -10 81 L10 81 C24 69 24 41 10 26Z','#ffb32f','#762118',1.6)
    path(c,'M-15 25 C-41 47 -33 75 -13 82 M15 25 C41 47 33 75 13 82',null,'#651524',1.4)
    path(c,'M-31 36 Q0 46 31 36 M-31 72 Q0 62 31 72',null,'#801c20',1)
    path(c,'M-19 20 H19 V27 H-19Z M-19 80 H19 V87 H-19Z',teal,ink,2)
    rosette(c,0,54,16,false);circle(c,0,93,5,red,ink)
  })
}

export function lampFixture(c,x,y,top,stamp){
  const pulse=1+Math.sin(stamp*.008)*.09
  at(c,x,y,0,()=>{
    const g=c.createRadialGradient(0,-8,3,0,-8,94*pulse)
    g.addColorStop(0,'#fffce7');g.addColorStop(.4,'#ffe67875');g.addColorStop(1,'#ffd05700')
    c.fillStyle=g;c.fillRect(-104,-114,208,215)
    path(c,`M0 ${top-y} L0 -61 L-37 7 M0 -61 L37 7`,null,ink,2)
    for(let i=-73;i>top-y;i-=12)circle(c,0,i,2.5,amber,ink)
    path(c,'M-39 5 L39 5 Q31 35 9 30 L15 45 L-15 45 L-9 30 Q-34 34 -39 5Z',teal,ink,3)
    path(c,'M-39 5 H39 V11 H-39Z M-14 40 H14 V45 H-14Z',amber,ink,1.2)
    for(let i=-2;i<3;i++)circle(c,i*9,21-i*i,2.5,amber,ink)
    c.scale(pulse,1/pulse)
    path(c,'M-7 4 Q-16 -10 3 -40 Q0 -27 9 -18 Q16 -4 7 4Z','#fff4aa','#de6b22',2)
    path(c,'M-4 5 Q-8 1 1 -14 Q8 2 4 5Z','#ff9627',null)
  })
}
