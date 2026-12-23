// Original door-guardian study. The two colour groups are a teaching palette.
const ink='#201b22', cobalt='#255683', jade='#26877e', cloud='#a5d4c7'
const red='#cc3826', gold='#f7b63d', flame='#e36529', skin='#ffcd91', paper='#fff3d6'
const plates=[]
const tau=Math.PI*2
const plateOf=colour=>colour===ink?0:colour===cobalt||colour===jade||colour===cloud?1:2

// Each plate knocks out the silhouettes printed by the other two. This keeps
// all layers transparent and lets the real moving colour pass slip off-register.
function carve(ctx,plate){
  ctx.lineCap='round'
  ctx.lineJoin='round'
  const pass=(colour)=>{
    ctx.globalCompositeOperation=colour!==paper&&plateOf(colour)===plate?'source-over':'destination-out'
  }
  function brush(path,colour,weight=2.2,edge=ink){
    if(colour){
      pass(colour)
      ctx.fillStyle=colour
      ctx.fill(path)
    }
    if(weight){
      pass(edge)
      ctx.strokeStyle=edge
      ctx.lineWidth=weight
      ctx.stroke(path)
    }
  }
  const shape=(d,...args)=>brush(new Path2D(d),...args)
  const cut=(d,w=1.45,colour=ink)=>shape(d,null,w,colour)
  function dot(x,y,r,colour,w=1.5,edge=ink){
    const p=new Path2D()
    p.arc(x,y,r,0,tau)
    brush(p,colour,w,edge)
  }
  function place(x,y,angle,sx,sy,fn){
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(angle)
    ctx.scale(sx,sy)
    fn()
    ctx.restore()
  }
  const pair=(x,y,fn)=>[-1,1].forEach(s=>place(x,y,0,s,1,()=>fn(s)))
  function bloom(x,y,size,a=0){
    place(x,y,a,size,size,()=>{
      for(let j=0;j<6;j++)place(0,0,tau*j/6,1,1,()=>{
        shape('M0 -1Q-8 -7 -3 -11L0 -10L3 -11Q8 -7 0 -1Z',red,1.3)
        cut('M0 -2L0 -7',1,gold)
      })
      dot(0,0,4,gold,1)
    })
  }
  // Ribbons and streaming silk behind the body
  shape('M165 92C230 85 219 56 251 63C277 67 263 37 232 36C246 19 286 30 279 56C298 57 296 88 271 86C252 85 261 115 214 115L200 126Z',jade,2.8)
  cut('M203 109C258 101 236 72 269 78Q294 77 279 64M270 62Q276 39 245 35',2,cloud)
  shape('M128 119C70 126 100 78 58 80Q78 71 88 83Q77 63 97 51Q92 81 120 78L149 103Z',red)
  shape('M81 193Q41 221 75 245C119 280 29 291 14 242Q17 268 30 275Q14 275 18 310C34 277 66 325 118 262L144 212Z',jade)
  cut('M36 284Q87 300 93 258M54 223Q58 238 69 241',2,cloud)
  shape('M220 163C309 198 212 238 257 272Q278 294 280 264C304 297 269 311 251 302Q278 317 264 355C252 322 212 342 170 294L175 223Z',red,3)
  cut('M239 194Q256 206 242 230M236 244Q225 277 260 292M250 319Q226 301 222 282',2,gold)
  shape('M96 213Q75 258 63 320Q119 356 158 334Q197 354 253 312Q217 271 212 213Z',cobalt,3)
  cut('M86 310L105 285L96 317M158 334L151 267L135 322M196 326L175 258L211 313',3,cloud)
  // Boots
  pair(157,0,()=>{
    shape('M17 298L73 283L82 345L73 373L38 370L19 328Z',red,2.7)
    shape('M32 324L80 312L85 350Q115 347 119 366L118 378L39 378L38 365L46 353Z',ink,3)
    shape('M40 373Q93 378 118 368L121 378Q114 389 69 387L38 383Z',paper,2.6)
    shape('M36 317L77 307L82 323L42 335Z',gold)
    shape('M42 339L82 328L84 341L46 354Z',jade)
    cut('M55 351Q81 346 85 357Q104 354 112 362M43 365C70 371 74 352 91 366',2.5,gold)
    cut('M50 322L70 317M52 344L73 338',1.6)
  })
  // Lamellar apron and embroidered hem
  pair(158,0,()=>{
    shape('M7 202L53 207Q63 256 104 303L89 322L31 329L7 301Z',gold,3)
    shape('M15 224L47 217L94 302L42 319L16 304Z',cobalt)
    for(let row=0;row<6;row++){
      const y=231+row*13,x=19+row*3
      for(let j=0;j<3;j++)place(x+j*13,y-j*3,-.2,1,1,()=>{
        shape('M0 0H12Q13 11 6 14Q-1 11 0 0Z',row%2?jade:cloud,1.6)
        cut('M3 4H9M6 8V10',1.3)
      })
    }
    cut('M89 309L39 324L18 311',2.5,red)
    shape('M60 270L84 283L98 302L76 299L64 288L72 289Z',red,1.5)
    bloom(61,291,.95)
  })
  shape('M130 228L180 222Q177 282 197 313L153 352L112 317Q139 275 130 228Z',gold,3)
  shape('M139 232H171L184 309L153 339L123 312Z',red,2.2)
  shape('M150 249Q154 263 168 258Q164 275 156 281Q183 272 166 308Q161 317 153 326Q127 305 136 284L145 300Q152 280 138 276Q152 271 150 249Z',jade)
  bloom(153,302,1.48,.14)
  cut('M136 314L153 332L172 313M150 259V269',1.4,gold)
  // Padded sleeves
  pair(156,0,()=>{
    shape('M52 113Q104 104 115 160C145 175 128 235 95 225Q68 245 45 210L37 151Z',cobalt,3.5)
    shape('M73 132Q115 125 110 171L102 201Q81 172 72 187Z',jade)
    cut('M119 174Q113 196 96 205Q118 205 119 182M74 207Q96 222 118 209',2.6,cloud)
    shape('M68 147L111 137L118 155L76 163Z',gold)
    for(let j=0;j<4;j++)dot(80+j*10,153-j*1.8,2.3,red,1.2)
  })
  shape('M97 130L145 107L212 127Q236 170 216 224Q154 257 100 222Q77 181 97 130Z',red,3.5)
  shape('M96 161L156 142L214 165L210 207Q152 228 102 206Z',gold)
  shape('M105 172L156 154L205 173L201 203Q157 219 111 202Z',jade)
  pair(156,0,()=>{
    shape('M7 168Q27 192 48 174Q46 201 29 199Q17 196 25 185Q33 179 38 189L34 193L31 189Q24 198 39 194Q35 207 9 196Z',cloud,1.5)
    shape('M9 162L13 173L21 175L29 168L21 164L17 166L14 158Z',red,1.2)
    shape('M31 110Q77 92 106 111Q102 121 89 125Q113 132 120 149Q80 172 48 150Z',gold,3)
    shape('M43 116Q73 99 96 112Q85 127 66 123L91 135Q73 147 55 139Z',cobalt,2)
    shape('M55 120Q67 107 79 115Q74 120 55 120Z',cloud,1.4)
    cut('M62 128Q76 138 86 132M71 145Q94 156 110 143',2.6,red)
    bloom(94,136,1.05)
  })
  // Belt studs and boss
  shape('M91 200Q150 220 220 199L222 225Q163 247 91 225Z',ink,2.5)
  pair(156,0,()=>{
    for(let j=0;j<3;j++)place(24+j*15,220-j*3,-.16,1,1,()=>{
      shape('M-6 -8H6V8H-6Z',gold,1)
      dot(0,0,3.7,j%2?red:jade,1.6)
    })
  })
  dot(156,223,19,gold,2.7)
  dot(156,223,14,jade)
  bloom(156,223,1.04,.35)
  // Fists and vambraces
  shape('M60 170Q74 154 77 163L101 194Q83 213 49 203Z',red,3)
  shape('M53 164Q72 171 64 205L45 208L39 165Z',gold)
  cut('M74 169L81 197M85 191L81 177',2,gold)
  shape('M224 168Q263 157 279 172Q291 203 274 217L238 228L216 210Z',cobalt,3)
  shape('M224 182L249 171Q272 180 258 215L243 224L215 206Z',gold)
  bloom(245,195,1.25)
  shape('M205 192L222 179Q233 175 237 190Q254 196 241 218Q231 227 212 216Q201 209 205 192Z',skin,2.5)
  cut('M214 193Q225 198 216 211M222 192Q235 195 224 218M232 194Q243 197 231 218',1.7)
  shape('M202 192Q208 180 218 182L231 187Q235 195 228 197L215 194L206 203Z',skin,2)
  // Halberd
  place(42,0,.043,1,1,()=>{
    shape('M-4 94L5 95L6 374Q4 385 0 390Q-4 381 -5 371Z',red,3)
    cut('M-1 113V354',1.5,gold)
    shape('M-9 94C-42 53 -9 14 29 7Q14 30 24 42L33 40L24 59Q32 69 42 62Q37 77 14 81L9 99Z',cloud,3)
    shape('M-3 87Q-22 44 16 19Q2 50 15 52L23 49L14 59L22 67L11 74L7 88Z',cobalt,1.7)
    cut('M-2 72Q-5 54 2 43',2,paper)
    shape('M-7 112Q-28 127 -20 157L-7 144L-6 125M6 112Q31 138 22 157L11 143Z',red)
    shape('M-15 95H15L11 105L6 110H-6L-12 104Z',gold,2.5)
    for(const y of [96,109,117,355,362,369])shape('M-7 '+y+'h14v5h-14Z',gold,1.5)
    shape('M19 171Q8 161 -5 165Q-18 165 -17 176Q-22 182 -16 188Q-18 196 -11 198Q-5 207 16 201L23 193Z',skin,2.7)
    cut('M-17 176H2Q9 181 3 184L-16 186M-9 186H3Q10 190 3 195L-11 197M4 196L7 200',1.6)
    shape('M22 185Q16 178 10 181Q2 177 -3 172Q-8 162 2 162Q27 157 24 180Z',skin,1.8)
  })
  // Helmet wings and neck guard
  pair(155,0,()=>{
    shape('M38 52Q52 38 88 17Q78 29 87 32Q82 45 68 48Q89 45 95 35Q89 65 63 64L70 74L31 81Z',gold,2.8)
    shape('M47 60L79 30Q74 46 56 53L79 52L53 66Z',cobalt)
    shape('M34 66Q59 68 64 91L72 114Q54 140 26 130Z',gold,3)
    shape('M47 75L58 84L65 114L43 123Z',jade,1.5)
    cut('M48 84L56 107M50 114L60 110',2,cloud)
    dot(53,78,6,red)
    dot(53,78,2,gold,1)
    shape('M56 84Q59 96 79 100Q75 113 60 109L48 97Z',red)
    cut('M56 92L69 104M53 96L59 103',1.4,gold)
  })
  // Bristling whiskers and sideburns
  shape('M108 97Q116 140 88 142Q95 149 111 144C103 166 136 192 96 177Q114 198 143 184Q144 204 177 203Q161 185 172 173Q199 195 225 174Q199 178 198 149Q214 156 225 144Q202 147 196 88Z',ink,2.8)
  cut('M115 129C111 163 156 182 115 184M120 119C117 165 154 158 145 187M188 120Q179 172 208 178M184 145Q178 165 192 172M135 135C140 150 168 152 155 192M174 149Q158 188 165 196',2,cloud)
  shape('M108 69Q106 36 160 34Q207 37 201 90Q193 125 161 143L137 142Q107 126 108 69Z',skin,3.4)
  pair(153,0,()=>{
    shape('M39 81Q50 68 51 89Q50 105 38 102Z',skin,2)
    cut('M44 94Q51 82 43 84',1.6)
    shape('M37 62Q49 80 40 100Q33 117 44 129Q28 126 35 99Z',ink)
  })
  // Fierce eyes, lifted brows, painted cheeks and curled moustache
  pair(152,0,()=>{
    shape('M5 80Q13 59 38 68Q30 68 24 75Q13 85 5 80Z',ink,1.4)
    cut('M12 66L5 72M35 72L29 79',1.6)
    shape('M5 90Q16 83 31 81Q25 97 7 92Z',paper,2)
    dot(16,88,5,ink,1)
    dot(14,86,1.45,paper,0)
    cut('M32 81L36 77M16 98Q27 96 29 90',1.4)
    shape('M19 103Q23 99 33 96L31 107L22 110Z',flame,0)
    shape('M4 105Q8 108 13 103Q15 105 14 109L6 114',skin,1.7)
  })
  cut('M148 90L145 103M149 108Q153 112 157 108',1.6)
  shape('M137 122Q155 118 168 122Q154 140 137 122Z',red,2)
  cut('M142 124L162 124',1.9,paper)
  shape('M152 116C143 110 131 117 125 125Q109 139 109 118Q101 140 121 143Q138 143 152 121Q168 138 185 132Q201 126 189 112Q186 131 174 120Q162 109 152 116Z',ink,2)
  cut('M112 137Q125 143 134 129M161 118Q178 133 185 127',1.6,gold)
  shape('M126 135Q139 124 151 136Q163 129 173 133Q176 159 191 153Q185 164 170 159Q168 180 142 186Q150 168 128 157Q120 151 126 135Z',ink)
  cut('M138 143Q162 157 151 175M155 141Q165 155 156 170M168 139L175 154',1.7,cloud)
  shape('M101 61Q95 9 153 16Q207 12 204 64Q152 46 101 61Z',cobalt,3)
  pair(153,0,()=>{
    shape('M5 12Q21 8 42 32L46 49L21 40Z',red,2)
    shape('M8 21Q30 21 37 44L27 40Z',gold)
    shape('M6 29Q25 34 32 47L4 49Z',jade)
  })
  shape('M98 51Q119 36 150 42Q179 34 204 48L202 68Q180 53 164 58L151 67Q133 50 101 67Z',gold,3)
  pair(152,0,()=>{
    for(let i=0;i<4;i++)dot(17+i*8.5,49+.38*i*i,3.3,i%2?jade:red,1.3)
  })
  shape('M153 4Q178 16 171 33L153 57L134 33Q127 16 153 4Z',gold,2.4)
  bloom(153,26,1.42,.1)
  dot(152,51,10,red,2)
  dot(152,51,5,jade,1.6)
  dot(150,49,1.7,paper,0)
}

export function drawPrint(c,layer=3){
  for(let i=0;i<3;i++){
    if(layer!==3&&layer!==i)continue
    if(!plates[i]){
      const sheet=typeof OffscreenCanvas==='function'?new OffscreenCanvas(900,1200):document.createElement('canvas')
      sheet.width=900
      sheet.height=1200
      const p=sheet.getContext('2d')
      p.scale(3,3)
      carve(p,i)
      plates[i]=sheet
    }
    c.drawImage(plates[i],0,0,300,400)
  }
}
