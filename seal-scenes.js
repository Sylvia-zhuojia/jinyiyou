// Each plate is drawn on the same 64-unit field. Artwork is made of paths,
// never external sprites: both a print and its standalone postcard can own it.
import {newScene} from './new-seal-scenes.js'

const pigment={
  gold:['#b96923','#ffe497','#fff9c8','#d99123','#855020','#f2ae39'],
  poppy:['#f28050','#fb6437','#b52c28','#662125'],
  lake:['#277c76','#8fdcc7','#26968e','#12454d'],
  dusk:['#476c8c','#2b5168','#172737','#132035'],
  mint:['#47845d','#b8d277','#4f9a64','#14645d'],
  ice:['#43809c','#ebfff9','#a3e4ee','#68b9ce','#36708d'],
  silk:['#993860','#f6c5ae','#ec7f81','#c34370','#8f2652'],
  ink:['#595959','#252435','#394659','#0d1928','#080e16'],
  bronze:['#642817','#ec9a63','#ffe9b7','#bf582d','#703424','#d07539'],
  ash:['#293438','#cee0d8','#758e8d','#344756','#a9b1a8'],
  clay:['#783d2b','#df9162','#b85036','#733523'],
  ivory:['#f0c489','#fffde5','#f8deab','#d89e5a'],
  shell:['#7784ca','#ffdfec','#e2fff9','#7cd1b9','#50699e']
}
const [G,R,T,B,V,H,F,K,C,S,M,P,Q]=Object.keys(pigment).map(name=>'url(#@'+name+')')
const I='#262332',D='#512a25',W='#fff9de',Y='#ffcf67',U='#117678',A='#b53431'
const path=(d,f='none',s=I,w=1.3)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`
const L=(d,s=I,w=1.1)=>path(d,'none',s,w)
const fill=(d,f)=>path(d,f,'none',0)
const e=(x,y,r,h,f,s=I,w=1.2)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`
const o=(x,y,r,f,s='none',w=1)=>e(x,y,r,r,f,s,w)
const at=(body,x=32,y=32,z=1,a=0,flip=false)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${flip?-z:z} ${z}) translate(-32 -32)">${body}</g>`
const wash=(body,a)=>`<g opacity="${a}">${body}</g>`
const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const rot=(n,body)=>rep(n,i=>`<g transform="rotate(${360*i/n} 32 32)">${typeof body==='function'?body(i):body}</g>`)
const mirror=body=>body+'<g transform="translate(64) scale(-1 1)">'+body+'</g>'
const gem=(x,y,r,f=R)=>o(x,y,r,f,D,.8)+o(x-r*.29,y-r*.38,r*.28,W)
const star=(x,y,r=5)=>at(fill('M32 4Q34 30 58 32Q34 34 32 60Q29 34 5 32Q29 30 32 4',W),x,y,r/27)
const foot=(x=32,y=58,r=23)=>wash(e(x,y,r,2.7,I,'none'),.15)
const thread=(d,s=Y,w=1)=>`<g stroke-dasharray="2.4 1.6">${L(d,s,w)}</g>`
const rib=(x,y,w,h,f=G)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',f,D,.9)
const pearl=(x,y)=>gem(x,y,1.8,Q)
const glow=(x=32,y=31,r=25)=>o(x,y,r,'#ffce7255')+o(x,y,r*.83,'#ffe6ac')
const flame=path('M27 59Q4 47 19 22L24 34Q36 21 29 4C59 22 59 52 37 59Z',R,D,1.8)+path('M29 57Q18 49 34 28Q45 41 41 51L35 57Z',G,'#f87629')+fill('M31 55Q27 49 35 41Q39 51 31 55',W)
const sun=o(32,32,18,R,D,1.6)+rot(12,L('M32 9V4',A,2.1))+fill('M18 35Q17 18 32 18Q25 22 18 35',Y)
const water=L('M4 46Q10 42 16 46T28 46T40 46T52 46T61 46M9 54Q15 50 21 54T33 54T45 54T58 54M24 60H40',U,1.9)+L('M5 50H16M32 50H46M46 58H53','#88bab2',1.1)
const cloud=path('M5 37H45C61 37 61 21 49 23Q42 11 33 23Q21 20 20 30H11Q5 29 5 37Z',W,U,1.7)+L('M12 43H43Q50 43 50 49H23M31 30Q32 21 40 26Q45 29 41 32H36',U,1.7)
const rock=path('M2 47Q13 38 20 18L29 27L42 7Q52 31 62 40V56H2Z',T,'#14505a')+path('M2 44L21 20L15 44Q25 41 42 9L31 49L47 35L61 47V55H2Z',B,'#114353')+L('M13 37L20 26M28 36L39 18M27 45L36 34M54 42L49 36',W,.8)
const leaf=path('M6 57C7 14 24 19 57 5Q61 40 6 57Z',V,'#215340',1.6)+fill('M10 53Q20 35 54 10Q35 35 10 53',W)+L('M11 52L26 25M22 43L39 35M31 34L38 19M13 57L5 60',U,1.4)
const spray=at(leaf,15,41,.45,-70)+at(leaf,42,43,.53,38)+at(leaf,47,22,.54,5)+at(leaf,17,19,.46,-100)
const petal=(color,round=true)=>path(round?'M32 33Q16 18 23 9Q26 4 32 7Q39 3 43 12Q46 22 32 33Z':'M32 35Q11 17 32 3Q52 18 32 35Z',color,D,.96)+fill('M30 30Q20 15 27 11Q23 18 30 30',W)+L('M32 27Q34 21 33 16M34 29L40 17',Y,.84)
const flower=(n,color=F,round=true)=>rot(n,i=>petal(Array.isArray(color)?color[i%color.length]:color,round))+o(32,32,7,G,D,1.3)+rot(7,o(32,27,1.1,D))+gem(32,32,3.5,R)
const branch=L('M7 54Q38 53 46 7M27 45L13 33M37 31L51 21',D,2.2)+at(leaf,14,44,.32,-70)+at(leaf,45,39,.39,50)+at(flower(5,F),20,24,.56)+at(flower(5,P),48,17,.44)+gem(13,15,3)
const brush=path('M21 41L51 4Q56 1 60 8L29 46Z',M,D,2)+path('M21 38L29 45Q25 58 4 60Q10 40 21 38Z',K)+fill('M10 55Q15 42 20 41Q17 48 10 55',W)+path('M21 38L26 31L35 39L29 45Z',G)+L('M31 28L49 8M24 36L30 41',Y,1.8)
const knife=path('M4 60L12 41L43 6Q49 1 59 11L25 48Z',M,D,1.7)+path('M4 60L12 41L25 48Z',S)+path('M12 41L18 35L30 43L25 48Z',G)+L('M22 33L47 7M10 54L16 46',W,1.7)+L('M25 29L34 37M28 26L37 34M32 22L41 30',D,1.2)
const clasp=path('M17 43L48 5Q50 25 27 40L21 47Z',S)+path('M45 43L15 4Q12 24 38 40L42 47Z',S)+mirror(e(16,49,10,9,R,D,2)+e(16,49,6,5,W,D)+L('M9 48Q10 43 15 43',Y,1.6))+gem(32,32,4,G)
const swatch=path('M5 9L31 4L58 10L56 55L33 60L5 54Z',P,D,1.8)+thread('M9 12L32 8L54 13V51L31 56L9 51Z',A,1.6)+L('M31 9V55M9 32H54','#c47e5666')
const roll=path('M9 13L24 4L59 15V54L43 60L8 51Z',M,D,1.6)+path('M8 14L43 22V60L8 51Z',P)+path('M43 22L59 15V54L43 60Z',G,D)+L('M15 21L36 26M15 27L36 32M15 33L36 38M15 39L36 44',D,1.2)
const drawings={}

// Workshop glazes, metal, fired clay and wood.
const bowl=(skin=K,inside=B)=>foot(32,56,15)+path('M21 45H43L42 54Q32 59 22 54Z',skin,I,1.8)+path('M3 20Q12 49 32 50Q52 49 61 20Z',skin,I,1.9)+e(32,20,29,11,inside,I,1.8)+e(32,20,26,8,'none',Y,.95)+L('M11 29Q17 42 23 43M23 53Q29 55 35 54',W,1.4)
const hare=rep(19,i=>L('M'+(11+i*2.35)+' '+(29+4*Math.sin(i*.174))+'l'+((9-i)*.66)+' '+(6+(i*7%5)),i%2?Y:W,.76))
const drops=rep(19,i=>gem(13+i*2.1,31+(i%3)*2.9+Math.sin(i*.18)*5,(i%3+2)*.39,i%2?G:Q))
const lens=path('M37 41L44 35L61 52Q62 58 55 60Z',M)+o(25,25,21,B,D,2)+o(25,25,19,'none',Y,2)+rep(9,i=>L('M'+(11+i*3.4)+' '+(18+i%4)+'l'+(5-i)+' 17',i%2?Y:W,1.7))+L('M13 15Q19 9 26 10M43 43L50 51',W,2)
const kiln=path('M5 56V29Q6 6 32 6Q58 7 59 30V56Z',M,I,1.9)+L('M8 24H55M5 33H59M5 43H59M6 51H59M15 24V33M45 25V33M28 6V15M19 16H47',D,1.3)+path('M16 56V35C16 17 48 17 48 35V56Z',K)+at(flame,32,40,.6)
const pot=(body=K)=>foot()+path('M24 10V19C3 31 8 46 19 55L20 59H44L45 55C57 47 60 30 40 19V10Z',body,I,2)+path('M20 8Q32 1 44 8V13Q32 17 20 13Z',body)+e(32,8,12,3,I,Y)+L('M25 18Q31 21 39 18M18 52Q31 56 46 52M21 57H43',Y,1.2)+fill('M15 39Q11 33 23 25Q18 32 15 39',W)
const swirl=L('M15 43Q27 29 38 34C51 40 40 49 34 43Q32 39 37 40M20 40Q20 27 34 26Q45 26 48 34',W,2.4)+fill('M21 42Q32 35 29 46Q22 49 21 42',W)
const hammer=path('M27 23L36 22L48 55Q46 61 39 59Z',M,D,2)+path('M5 16L40 5L53 10L58 24L14 38L8 33Z',S,I,1.6)+path('M5 16L17 19L53 10L40 5Z',G)+path('M5 16L17 19L21 35L8 33Z',C)+L('M22 23L50 15M32 35L40 54',W,1.35)
const copper=path('M15 30Q4 21 4 33Q5 40 13 41M50 30Q60 21 60 33Q59 40 51 41','none',D,3)+at(bowl(C,S),32,35,.86)+L('M15 39Q31 49 48 39M20 46Q32 51 44 46',Y)+rep(6,i=>gem(18+i*5.5,40+Math.sin(i*.63)*3,1.45,G))
const chimney=path('M19 34Q26 18 24 8H40Q38 19 45 34Q32 41 19 34Z',C,D,1.8)+e(32,8,10,3,K,D)+L('M25 28H39M26 16H38',Y,1.5)
const mold=path('M4 12L11 6H59V49L51 59H5Z',K)+path('M4 12H51V59H4Z',S,I,1.9)+path('M11 19H45Q35 29 34 39L15 51Q23 39 11 19Z',K)+L('M5 12H51L59 6M51 12V58',W,1.1)+rep(4,i=>gem(9+37*(i%2),17+37*(i>>1),1.9,G))
const plough=path('M5 12Q32 4 59 11Q47 21 42 40Q23 43 11 58Q19 31 5 12Z',S,I,2)+path('M7 12L58 11Q37 20 12 54Q16 31 7 12Z',B)+L('M10 14L49 13M15 52Q34 28 49 21M26 20L19 32',W,1.4)
const goblet=path('M12 6H52Q58 39 35 42V51Q51 53 50 57Q32 63 14 57Q13 53 29 51V42Q6 39 12 6Z',H,'#194657',1.9)+e(32,7,20,4,'#dfefee','#235366',1.3)+L('M17 14Q14 30 26 35M31 44V54L21 56',W,2.8)+L('M43 32Q48 23 47 15M18 57H45',U,1.3)+star(42,15,7)
const bubble=path('M5 10L10 4L37 31L30 37Z',S)+o(40,40,19,H,B,2)+L('M28 40Q28 31 37 28M46 51L50 47',W,3)+star(48,29,7)
const vessel=path('M12 6H52Q34 29 54 49L48 57Q32 62 16 57L10 49Q30 29 12 6Z',H,'#285264',1.9)+e(32,7,20,4,P,B)+L('M20 13Q27 28 18 47M21 52Q31 55 38 53',W,2.6)+L('M15 45Q32 50 48 45M23 29H41',U,1.5)
const bottle=path('M3 12L14 8L20 24L12 33L5 27ZM61 12L50 8L44 24L52 33L59 27Z',S)
const snow=rot(6,L('M32 32V4M24 10L32 18L40 10M27 24L32 27L37 24','#27658a',3)+L('M31 6V29',W,1))+gem(32,32,6,H)
const vat=foot()+path('M9 15Q4 40 19 55Q32 62 45 55Q60 40 55 15Z',M,D,2)+e(32,15,26,8,K,D,2)+e(32,15,22,5.5,'#652f21',Y)+L('M13 24Q32 31 51 24M16 45Q32 53 48 45',Y,1.6)+L('M14 28L16 39M16 13L27 12',W,2.3)+path('M32 26L43 36L32 47L21 36Z',R,D)+gem(32,36,4,G)
const tiles=path('M4 41Q22 38 32 10Q42 38 60 41L54 54H10Z',T,I,1.9)+rep(7,i=>L('M32 14L'+(9+i*7.6)+' 43',i%2?Y:W,1))+path('M4 40Q32 46 60 40L54 48H10Z',G)+rep(7,i=>gem(11+i*7,48,3.9,T))+gem(32,8,5,G)
const fish=path('M4 35Q16 10 44 27L58 15L55 31L61 46L44 38Q18 56 4 35Z',T,I,1.8)+path('M15 21L27 11L41 25M17 42L26 51L39 42',G)+L('M21 23Q32 31 21 43M30 25Q42 31 29 43M37 26Q46 32 37 39',Y,1.6)+gem(13,31,4,P)+o(13,31,2,I)
const plate=(f=K)=>o(32,32,29,f,I,1.7)+o(32,32,26,'none',Y,1)+rot(16,fill('M30 8L32 5L34 8L32 10Z',G))
const coin=plate(T)+at(flower(8,[V,G],false),32,32,.9)
const palm=path('M17 57Q12 52 6 33Q6 28 12 30L19 39L16 12Q16 6 22 10L26 27L25 6Q27 1 31 6L34 26L35 9Q40 5 41 12L42 28L48 16Q53 14 52 21L48 43Q47 53 40 59Z',P,D,2)+L('M23 38Q31 32 43 36M22 43Q34 43 35 54M45 34L36 40',D)
const casket=foot()+path('M5 19L25 8L59 17V43L39 56L5 46Z',K,D,1.7)+path('M5 19L25 8L59 17L38 30Z',R)+L('M5 27L38 39L59 26M38 31V54M7 44L36 53',Y,1.5)+at(flower(5,G),32,18,.32)+rib(31,34,9,8,G)
Object.assign(drawings,{
  copper:[at(copper,29,43,.75)+at(hammer,39,24,.66,-12)+star(19,28),at(copper,32,39,.91)+at(hammer,28,19,.53,12),copper+L('M10 16Q31 5 54 16',U,2)+star(15,28)+star(44,13),copper+chimney+at(flame,32,13,.35),copper+chimney+at(flower(5,G),32,43,.29)+star(13,30,9)+star(41,11)],
  iron:[at(mold,23,28,.72)+at(plough,43,41,.72),at(mold,28,37,.87)+at(flame,41,19,.64),at(mold,18,23,.59)+at(mold,45,41,.59,0,true)+at(plough,32,32,.44),at(mold,38,27,.77)+at(mold,26,39,.76,-10),rep(3,i=>at(plough,22+i*10,21+i*11,.65))],
  glass:[glow()+bubble,at(kiln,38,34,.8)+at(bubble,23,25,.74),bubble+L('M24 56Q7 52 11 35M35 11Q51 7 58 22L58 13',U,2.2),bottle+vessel+star(24,38),foot()+goblet+at(branch,32,23,.46)],
  bayi:[bowl()+drops+star(24,20)+star(41,39),at(kiln,32,23,.75)+at(bowl()+hare,32,45,.69),bowl()+hare+at(cloud,31,8,.41),foot()+at(bowl(B,K)+hare,32,36,.92)+L('M7 8H57M7 5V11M57 5V11',U,2),at(bowl()+drops,27,40,.85)+at(lens,43,23,.71)],
  blackglaze:[pot()+at(knife,40,30,.75),pot()+L('M15 31Q25 44 48 31M14 38Q28 51 49 38M18 46Q32 55 46 46',W,2.3),pot()+swirl+at(knife,47,18,.52),pot(B)+L('M18 27Q32 31 46 27M15 31Q32 35 49 31M15 45Q32 51 49 45',Y),pot()+swirl+at(flower(5,P),30,30,.37)],
  vinegar:[at(vat,25,38,.81)+at(snow,15,13,.41)+path('M30 28L53 7Q59 4 59 10L36 32Z',M,D,1.5)+e(28,28,12,6,G,D)+e(28,26,10,3,H,D),at(sun,47,16,.45)+at(vat,27,36,.86),vat+rep(3,i=>at(snow,18+i*14,14,.25)),at(vat,29,36,.8)+at(snow,41,21,.7),at(snow,50,13,.38)+at(sun,14,13,.38)+at(vat,17,35,.52)+at(vat,47,35,.52)+at(vat,32,45,.58)],
  liuli:[tiles+at(brush,42,21,.51),at(kiln,32,24,.78)+at(tiles,32,42,.7),at(tiles,32,41,.76)+at(fish,32,24,.83,-17),coin,at(tiles,32,32,.98)+at(fish,32,20,.55)+at(coin,32,48,.41)],
  lacquer:[at(plate(),26,36,.78)+at(palm,39,30,.72,20),casket+at(brush,44,17,.47),plate()+at(branch,32,32,.78)+star(45,17),at(casket,32,37,.91)+at(palm,27,24,.64,-15)+star(47,21),plate()+at(flower(8,G),32,32,.86)+at(flower(5,R),32,32,.49)],
  sx14551:[plate()+at(branch,32,32,.86)+at(brush,48,17,.47),plate()+at(flower(5,Q,false),32,32,.89),at(casket,32,36,.91)+at(flower(5,Q),24,42,.36)+at(brush,43,22,.68),plate()+at(flower(7,Q),32,31,.78)+at(water,32,41,.71),plate()+at(branch,31,32,.85)+o(42,20,8,Q,W,.6)+star(47,17,7)]
})

// Music and theatre. The actors' caps, movable shadow figure and lion
// have separate silhouettes, eye lines and jointed costume sections.
const tassel=gem(32,18,9,G)+path('M25 27H39L48 58L32 53L17 58Z',R)+L('M30 30L25 50M34 30L39 50',Y,2)
const cap=path('M9 44Q13 14 32 10Q50 14 55 44L52 53H12Z',B,I,2)+path('M8 43Q32 35 56 43L54 53Q32 47 10 53Z',G)+mirror(path('M30 37C3 36 11 9 18 15Q24 18 17 24Q14 29 27 25Z',T,Y,1)+gem(10,37,6,R)+gem(19,46,3,R)+L('M24 34Q10 31 17 20',W,1.2))+path('M32 39Q16 25 32 7Q48 25 32 39Z',R,Y)+gem(32,24,6,G)+pearl(32,45)+gem(32,8,4,T)
const plumes=mirror(path('M24 47C30 24 25 9 5 8Q20 0 25 12Q35 26 24 47Z',K,D,1)+L('M7 8Q20 6 25 17',Y,1.2)+L('M12 7L14 5M17 8L19 6M22 11L24 9M26 18L29 17M26 23L29 22',R,1.5))
const face=path('M13 9H51L50 42Q44 55 32 59Q20 55 14 42Z',P,D,2)+mirror(path('M13 12L25 26Q14 23 22 37Q27 24 30 34L27 42L21 47Q11 41 13 12',R)+fill('M15 27Q21 28 29 35Q21 37 15 27',I)+L('M18 28L24 33',W,.9)+o(23,33,1.7,I))+path('M29 43L32 34L35 43L32 45Z',D)+path('M25 48L39 48Q33 56 25 48Z',R,D,.7)
const actor=at(face,32,40,.79)+at(cap,32,24,.81)+mirror(at(tassel,9,39,.51))
const puppet=path('M6 59Q6 37 25 34L26 27H37L36 37Q49 41 51 57L34 52Z',R,D,1.9)+path('M17 59Q17 42 39 38L50 45L30 60Z',T)+L('M12 51Q14 42 22 41M20 51L37 42M19 55L39 45',Y)+path('M18 12L45 13L49 23L57 28L49 29L48 36Q42 40 36 36L32 40L21 32Z',P,D,1.8)+fill('M33 25L46 22Q44 27 33 25M34 21Q41 15 46 20Q42 18 34 21',I)+L('M45 32H49',A,1.4)+path('M17 28Q14 18 8 14L19 16L17 5L38 8L43 4L49 16Q28 15 17 28Z',B,D)+L('M12 16L21 20Q36 11 46 13M21 10L34 11',Y)+at(flower(5,G),24,16,.3)+gem(25,32,3,T)+at(tassel,19,31,.42)+at(flower(5,P),28,51,.33)
const lamp=path('M21 11H43V16Q62 20 53 40L43 47H21L11 39Q2 20 21 16Z',R,D,1.8)+mirror(L('M23 17Q12 32 23 44M28 16Q23 32 28 45',Y,1.3))+rib(20,10,24,6)+rib(20,44,24,6)+L('M22 10Q32-3 42 10M27 50V58M32 50V62M37 50V58',A,2)
const screen=path('M6 58V7H58V58Z',P,D,2)+mirror(path('M4 7H29Q19 24 10 28L15 56H4Z',R)+L('M10 8L11 25L20 9M5 28L12 27M7 32L10 54',Y))+rib(5,4,55,5)
const lionHead=path('M13 26Q0 8 20 12L32 5L44 12Q64 8 51 26Q63 35 52 46L43 56H21L12 46Q1 35 13 26Z',G,D,1.8)+mirror(path('M10 22L5 13Q16 12 22 18M13 31Q1 34 9 42L17 44',R,D)+gem(18,27,10,W)+gem(20,28,7,T)+gem(21,28,4,K)+L('M9 22Q15 11 26 20',A,3.5)+L('M9 25Q17 15 26 21',Y,1.2)+gem(15,40,4,R))+at(flower(5,R),32,13,.35)+path('M23 34Q32 29 41 34L32 41Z',T)+path('M14 42Q32 38 50 42L43 51H21Z',R)+path('M17 43H47L42 46H22Z',W)+L('M22 53L23 56M28 54L29 58M34 54L33 59M40 54L39 57',A,2.4)+gem(31,17,2,P)
const lionBody=path('M19 28Q36 16 54 28L60 19L57 35L52 40L58 53H45L41 42L24 43L16 55L7 55L15 38Z',R,D,2)+L('M26 31L35 36L42 29L48 36L54 32M25 39L38 41M9 52H16M48 49L55 49',Y,2.3)+at(lionHead,20,24,.69)
const stand=rib(5,9,54,9,M)+rib(11,18,7,39,R)+rib(46,18,7,39,R)+L('M15 22L49 50M49 22L15 50',D,4)+L('M7 12H57M15 22L49 50M49 22L15 50',Y,1)+rib(7,53,15,5,G)+rib(42,53,15,5,G)
const drums=foot()+path('M7 19Q1 36 8 48Q32 63 56 48Q63 36 57 19Z',R,D,2)+e(32,19,25,11,P,D,1.9)+e(32,19,20,7,'none','#b57d39',1.2)+L('M8 30Q32 43 56 30M8 45Q32 60 56 45',Y,1.6)+rep(9,i=>gem(10+i*5.45,29+7*Math.sin(i*Math.PI/8),1.6,G))+mirror(path('M10 34L16 45L23 39L30 49L20 47Z',T,Y,1.1)+e(7,39,4,6,'none',I,2))+at(flower(5,G),32,44,.28)
const sticks=mirror(path('M5 51L48 11L53 16L11 57Z',M,D,1.6)+gem(51,13,6,G)+L('M14 46L39 22',W,1.2)+at(tassel,54,26,.38))
const gong=o(32,32,27,G,D,1.9)+o(32,32,22,'none',D,1.2)+o(32,32,19,'none',Y,1.6)+rot(12,o(32,8,1.4,D))+gem(32,32,10,C)+L('M22 9Q32 4 43 10',R,2.4)
const gongPair=at(gong,22,24,.62,-16)+at(gong,40,40,.62,30)+L('M37 10Q41 17 47 16T56 7M27 52Q15 50 11 60',A,2.6)
const fan=path('M32 56L4 22Q31-5 60 22Z',F,D,1.7)+path('M11 31Q32 12 53 31L49 36Q32 20 15 36Z',P)+rep(7,i=>L('M32 55L'+(6+i*8.7)+' '+(22-Math.sin(i*.524)*12),D,1.2))+gem(32,54,4,G)+at(branch,33,27,.46)
const parasol=path('M4 32Q8 13 32 10Q56 13 60 32L51 29L43 34L32 30L21 34L13 29Z',R,D,2)+L('M32 5V57',D,3.4)+mirror(L('M32 11Q21 15 13 29M32 11L22 31M8 32V40M14 31V36',Y,1.8))+gem(32,7,4,G)
const music=path('M17 45V16L53 5V41L47 42V19L23 26V47Z',G,I,1.9)+e(14,49,11,8,T,D,2)+e(44,43,11,8,R,D,2)+L('M24 19L47 12M8 48L14 45M38 42L44 39',W,1.6)
const banhu=path('M22 48L42 4L48 7L28 51Z',M)+e(22,45,15,11,C,D,1.8)+e(18,43,10,9,P,D,1.6)+L('M19 45L44 7M39 9L49 14M35 14L47 19',D,1.8)+path('M5 33Q36 39 57 54L52 55Q30 41 5 36Z',G)+L('M5 36L52 56',D,1.2)+at(tassel,51,20,.4)
const horn=path('M4 9L11 4L42 27Q49 32 59 25L36 57Q37 43 28 37Z',M,D,1.9)+path('M32 20L41 27Q50 30 59 25L36 57Q37 44 27 36Z',G)+path('M36 57Q42 35 59 25Q56 48 36 57Z',K,D)+L('M8 10L32 29M45 35L52 29',Y,2)+rep(4,i=>o(14+i*5,13+i*4,1.65,I))+L('M6 14L14 5M21 31L31 20',D,3)+at(tassel,21,39,.53)
const sheng=rep(6,i=>{const h=[20,10,4,12,18,24][i];return rib(11+i*7,h,6,48-h,i%2?G:M)+L('M'+(13+i*7)+' '+(h+3)+'V39',Y,1)+o(14+i*7,h+3,1.5,I)})+path('M10 39Q34 45 56 38Q59 56 39 58Q16 62 12 49L3 54L3 47Z',K)+L('M13 44Q32 51 53 43',Y,1.7)+at(flower(5,G),34,51,.25)
const sticksBoard=path('M5 38L53 30L59 41L52 50L11 57L5 52Z',M)+path('M6 38L14 43L58 37M14 43V56',M)+L('M13 47L54 41',Y,1.6)+path('M10 7Q14 2 19 6L55 24L51 34L7 17Z',C)+L('M14 9L49 26M14 11L11 18',W,1.7)
Object.assign(drawings,{
  jinju:[plumes+at(cap,32,38,.87),at(cloud,32,12,.6)+plumes+at(cap,32,44,.6)+at(flower(5,F),32,43,.33),actor,plumes+at(cap,32,44,.64)+rep(3,i=>at(flower(5,[F,R]),11+i*21,i===1?25:14,.32)),plumes+at(actor,32,40,.74)+mirror(at(flower(5,G),8,32,.25))],
  shadow:[puppet,screen+at(puppet,33,35,.78),glow()+at(lamp,46,17,.55)+at(puppet,24,36,.8),L('M7 61L40 14M19 61L51 29',D,2)+at(lamp,49,25,.52)+at(puppet,20,35,.72),screen+at(lamp,32,20,.4)+at(puppet,18,40,.54)+at(puppet,46,40,.54,0,true)],
  lion:[lionHead,at(stand,44,44,.58)+at(lionBody,24,26,.72),at(stand,32,45,.57)+at(lionBody,32,21,.78),at(stand,16,48,.45)+at(stand,48,43,.54)+at(lionBody,34,22,.62,-12),rep(3,i=>at(stand,13+i*19,47-(i%2)*9,.36))+at(lionBody,32,20,.69)],
  drum:[drums,at(drums,32,40,.72)+at(sticks,32,23,.8),at(drums,20,35,.62)+at(drums,46,42,.51)+at(sticks,36,19,.57),drums+at(sticks,32,17,.51),at(music,45,20,.56)+at(drums,26,41,.79)],
  power:[at(gongPair,43,20,.59)+at(drums,26,38,.76),at(gong,24,22,.66)+at(drums,40,41,.68),at(sticks,32,20,.65)+at(gong,16,43,.52)+at(drums,44,42,.57),at(gongPair,32,31,.88)+at(sticksBoard,30,38,.53),mirror(L('M32 25Q23 12 14 6L7 35',D,3))+at(drums,32,38,.9)+at(sticks,32,16,.48)],
  cymbals:[gongPair,at(sheng,22,23,.71)+at(gong,42,40,.69),at(gong,30,32,.9)+at(sticks,39,33,.69),at(music,44,19,.55)+at(horn,26,36,.82),at(sticksBoard,33,24,.6)+at(gongPair,32,39,.7)],
  suona:[horn,at(music,44,16,.51)+at(horn,28,37,.84),at(horn,29,27,.97)+at(cloud,35,53,.68),at(horn,27,35,.82,-12)+at(cloud,46,15,.51),at(horn,22,21,.69)+at(drums,43,41,.66)],
  puju:[banhu,at(sheng,44,26,.62)+at(banhu,24,34,.89),sticksBoard,at(banhu,18,28,.63)+at(horn,45,22,.54)+at(music,40,46,.55),at(gong,42,21,.66)+at(sticksBoard,26,38,.84)],
  sheng:[sheng,at(rock,32,38,.95)+at(sheng,32,26,.8),at(sheng,21,36,.69)+at(sheng,45,27,.62),at(cloud,45,17,.62)+at(sheng,26,35,.83),at(music,31,14,.44)+at(sheng,18,39,.64)+at(sheng,47,42,.52,0,true)],
  parasol:[fan,at(fan,25,25,.66,-24)+at(fan,40,40,.62,31),at(face,32,27,.77)+at(fan,32,44,.72),at(drums,26,40,.78)+at(fan,41,23,.69),parasol+at(fan,16,44,.49)+at(drums,47,45,.49)],
  bloom:[glow()+at(flame,32,22,.66)+at(bowl(G,R),32,42,.74),at(sun,44,15,.48)+rock+at(flower(5,F),19,39,.57),rock+at(music,31,22,.66),at(lamp,26,29,.87)+at(flower(5,R),43,45,.61),rock+at(music,17,22,.49)+at(music,48,18,.43)]
})

// Cloth, paper and the food workshops.
const hoop=o(32,32,28,P,D,1.8)+o(32,32,25,'none',A,2)+thread('M32 10A22 22 0 1 1 31.9 10',U)
const needle=path('M6 60L48 7Q54 1 59 7Q60 11 56 15Z',S,I,1.3)+L('M47 16L55 8',W,2.4)+L('M55 9C26 19 40 2 19 13C4 19 28 33 39 39Q52 50 33 59',A,2.2)
const fanPetal=path('M32 58Q5 36 14 18Q19 5 32 6Q48 4 52 21Q55 39 32 58Z',F,D,1.6)+fill('M32 58Q20 35 31 7Q34 44 47 35Z',R)+rep(5,i=>L('M'+(28+i*2)+' 50Q'+(8+i*9)+' 24 '+(23+i*4)+' 11',i%2?W:Y,.85))+thread('M30 54Q8 35 18 16M35 52Q57 27 43 13',W,1)
const peony=spray+at(flower(8,[R,F],false),32,32,.96)+at(flower(6,[F,P]),32,31,.59,13)
const tigerFace=mirror(path('M8 26Q-3 8 12 5Q25 4 26 20Z',R,D,1.6)+gem(14,14,6,G))+path('M7 23Q30-2 57 23Q68 53 41 57L32 60L20 56Q0 50 7 23Z',G,D,1.8)+mirror(path('M23 29Q11 24 10 35L14 41Q17 37 23 38Z',T,D)+gem(20,31,7,W)+gem(21,30,4,K)+e(23,44,9,6,W,D)+L('M11 35L4 32M14 39L4 42M15 43L7 49',I,1.6)+thread('M10 17L16 12L21 16',W))+path('M24 37Q33 33 40 37L32 44Z',R)+L('M24 48Q32 51 40 48M23 14H41M26 19H38M23 24H41M32 14V24',D,2.3)+L('M29 52H35',A,2.1)
const tigerBody=path('M9 51L11 33Q29 30 49 24Q57 22 49 9Q68 23 55 32L57 55H44L41 44L25 47L23 56H8Z',G,D,1.7)+path('M17 37Q40 29 47 28Q54 44 27 43Z',R)+L('M35 32L39 38M40 29L44 35M10 53H21M46 51H55',D,2)+at(flower(5,T),32,36,.36)+at(tigerFace,21,26,.68)
const shoe=path('M5 35Q13 20 36 36L56 27L60 50Q35 60 6 51Z',R,D,1.8)+L('M7 48Q30 56 58 46',Y,2)+thread('M12 45Q30 52 55 43',W)+at(tigerFace,23,27,.72)+at(flower(5,T),46,41,.3)
const lace=rot(8,i=>path('M32 31L23 12L32 3L41 12Z',i%2?R:A,W,.8)+fill('M32 26L28 13L32 8L36 13Z',W))+o(32,32,7,R,D)+rot(6,fill('M32 31L30 28L32 26L34 28Z',W))
const shuttle=path('M3 32Q32 7 61 32Q32 57 3 32Z',M,D,1.7)+path('M10 32Q32 15 54 32Q32 49 10 32Z',K)+rib(19,26,26,12,G)+rep(6,i=>L('M'+(21+i*4)+' 27l-2 10',U,2))+L('M20 36Q5 49 21 54Q43 61 52 49',A,1.9)
const loom=rib(8,6,48,51,K)+rep(10,i=>L('M'+(13+i*4.2)+' 10v42',i%2?Y:W,1.7))+rib(5,6,54,6,M)+rib(5,50,54,7,C)
const cocoon=e(29,30,19,26,P,D,1.6)+rep(6,i=>L('M'+(10+i*1.5)+' '+(24+i*5)+'Q33 '+(25+i*7)+' '+(47-i*.5)+' '+(15+i*5),'#cc9846',1.35))+L('M32 54Q52 44 56 24Q60 14 51 10',D,1.8)+at(leaf,41,45,.55,19)
const plateBase=foot()+e(32,43,29,13,T,D,2)+e(32,41,26,10,W,D)+L('M10 48Q32 60 54 48',Y)
const bun=plateBase+e(32,37,23,13,P,D)+at(leaf,20,35,.53,-78)+at(leaf,46,36,.44,27)+at(flower(6,[P,F]),32,25,.82)+gem(32,25,6,R)
const steam=rep(3,i=>L('M'+(17+i*15)+' 18q-5-3 0-8l1-5',U,2.2))
const basket=foot()+path('M5 24H59V49Q32 63 5 49Z',G,D,1.8)+L('M5 42Q32 56 59 42M7 49Q32 61 57 49',D,1.4)+e(32,24,27,11,M,D)+rep(7,i=>L('M'+(9+i*7.6)+' '+(32+Math.sin(i*.52)*6)+'v11',D,1.2))
const rabbit=path('M19 30Q-2 5 16 4Q24 5 31 25Q45-4 53 7Q59 14 44 30Q60 48 43 55Q4 65 11 38Z',P,D,1.8)+mirror(path('M25 26Q11 12 14 9Q19 8 25 26Z',F,A)+gem(22,39,3.4,K)+e(17,44,5,2,'#f0786b','none'))+gem(32,44,3,R)+L('M27 49Q31 51 32 46Q33 51 37 49',D)+at(flower(5,R),45,27,.33)
const grain=at(leaf,19,45,.58,-83)+L('M26 57Q38 40 32 9',U,3)+rep(6,i=>at(path('M9 52Q5 21 54 9Q59 51 9 52Z',R,D,2.5)+L('M18 41L40 20',Y,2.5),30+8*(i%2?1:-1),10+i*5.25,.38,i%2?12:-94))
const load=path('M8 36L17 24Q10 6 18 6Q32 11 47 6L44 22Q66 45 50 55Q28 64 8 53Z',P,D,1.7)+L('M16 23Q29 15 45 22M18 26Q33 20 47 24',D,2.5)+at(grain,29,40,.55)
const noodle=path('M5 54Q9 19 57 7Q47 48 5 54Z',P,D,1.8)+fill('M5 54Q28 22 53 10Q36 37 5 54','#d18b48')+L('M11 46Q24 31 38 23',W,2)
const soup=at(bowl(H,M),32,40,.87)+rep(3,i=>at(noodle,20+i*11,30,.36,25))+at(flower(5,B),32,45,.27)
const dough=path('M7 33L40 9Q59 9 58 31L27 56Q5 55 7 33Z',P,D,1.8)+e(18,43,12,13,P,D,1.5)+L('M12 34L42 13M22 27Q35 30 35 45M28 22Q42 26 42 40','#c5874e',1.4)+e(16,40,6,6,W,'none')
Object.assign(drawings,{
  silk:[at(swatch,32,34,.88)+at(fanPetal,32,31,.93,16),at(fanPetal,22,34,.71,-34)+at(fanPetal,40,34,.71,34)+at(fanPetal,32,26,.79),at(fanPetal,31,31,.92,39)+star(25,26,11)+at(needle,47,19,.53),at(hoop,32,32,.96)+at(fanPetal,32,32,.74,-32),peony],
  paper:[at(lace,40,24,.74)+at(clasp,23,36,.79),swatch+at(lace,32,32,.89)+at(brush,48,16,.51),swatch+at(lace,21,22,.52)+at(lace,43,41,.54),at(lace,32,32,.96)+at(leaf,31,32,.64)+at(knife,44,23,.58),lace+at(flower(8,[T,G],false),32,32,.67)],
  embroidery:[swatch+at(clasp,21,34,.59)+at(flower(6,F),43,35,.49),hoop+at(flower(6,[F,T],false),32,32,.78),at(swatch,29,36,.9)+at(needle,34,29,.87),at(swatch,32,32,.98)+at(branch,32,32,.86),hoop+at(peony,32,32,.68)+at(needle,46,19,.48)],
  tiger:[shoe,at(shoe,26,37,.88)+at(needle,46,20,.57),at(tigerFace,32,32,.86)+mirror(L('M17 39L4 35M17 43L4 44M18 46L9 53',U,2.4)),tigerFace+at(needle,48,16,.42),at(shoe,23,21,.69)+at(shoe,42,43,.67,0,true)],
  sx14226:[at(swatch,31,32,.93)+at(tigerBody,30,35,.78)+at(needle,46,16,.49),tigerFace+mirror(at(flower(5,T),14,12,.28)),at(tigerFace,28,34,.87)+at(brush,44,20,.59),at(tigerFace,32,24,.73)+mirror(at(tassel,13,46,.54)),tigerBody+at(tassel,30,46,.48)],
  luchou:[cocoon,loom+at(cocoon,41,36,.53),loom+at(shuttle,32,31,.9,-15),loom+rep(6,i=>L('M10 '+(15+i*6)+'h44',i%2?A:U,3))+at(shuttle,32,32,.71),at(swatch,32,32,.98)+rot(4,path('M32 32L21 19L32 7L43 19Z',T,Y,1.6))+at(shuttle,32,46,.69)],
  dough:[at(flower(6,[P,G]),32,32,1.06)+gem(32,32,8,R),basket+at(flower(5,P),32,21,.68)+gem(32,21,4,R),at(flower(8,[G,P],false),32,32,1.05)+at(flower(5,R),32,32,.46),spray+at(flower(8,[R,P]),32,32,.94),rabbit],
  bun:[bun,basket+at(flower(6,P),21,23,.51)+at(flower(6,F),43,22,.5),basket+steam+at(flower(6,[T,P]),21,26,.45)+at(flower(6,[F,P]),42,26,.45),bun+at(flower(6,R),32,23,.43),at(bun,23,23,.72)+at(bun,43,43,.7)],
  fenjiu:[load,at(basket,32,41,.81)+at(grain,32,23,.69),at(load,32,20,.65)+at(load,18,43,.58)+at(load,46,43,.58),hoop+at(grain,32,32,.83),at(grain,32,23,.72)+rep(3,i=>at(load,14+i*18,43+i%2*4,.48))],
  noodles:[soup+at(noodle,33,15,.51,7),dough+at(knife,40,36,.57),noodle+at(knife,41,39,.7),at(bowl(T,M),32,46,.7)+rep(3,i=>at(noodle,15+i*17,18+i%2*6,.42,-15)),soup+rep(3,i=>at(noodle,15+i*17,15+i%2*4,.39,21))]
})

// Architecture, procession, prints and river lanterns.
const post=(x,y,h)=>rib(x,y,6,h,R)+rib(x-2,y,10,4,G)+rib(x-2,y+h-3,10,5,S)+L('M'+(x+1)+' '+(y+4)+'v'+(h-8),Y,1)
const pavilion=foot()+rep(3,i=>post(13+i*16,21,32))+rib(7,52,50,6,S)+rib(9,24,46,9,T)+L('M13 29H51',Y,2)+at(tiles,32,23,.69)
const tenon=path('M8 13H23V6H39L44 10V17H56V29H8Z',M,D,1.9)+path('M8 13L23 18H39L44 14M23 6V18M8 13V26H52',G,D)+path('M8 38H23V46H39V38H56V56H8Z',M,D,2)+L('M10 42L19 42V50H44V42H53',Y,2.3)+L('M10 31L54 31',U)
const axle=o(32,32,26,M,D,2)+o(32,32,20,P,D,2)+rot(10,L('M32 12V28',D,3)+L('M32 13V27',Y,1))+gem(32,32,7,T)
const cart=at(pavilion,32,26,.76)+L('M15 27L48 42M48 27L15 42',D,2)+rib(7,42,50,5,G)+mirror(at(axle,17,52,.35)+at(tassel,9,27,.31))
const ruler=path('M5 45L54 9L60 18L12 56Z',G,D,1.8)+rep(10,i=>L('M'+(9+i*4.7)+' '+(43-i*3.5)+'l3 4',D,1.5))
const print=path('M9 5H55V60H9Z',P,D,1.8)+rib(12,8,40,49,R)+at(actor,32,33,.76)+L('M14 55V13M50 55V14',Y,1.5)
const inkstone=path('M12 10Q30 1 52 10L57 54Q32 63 7 54Z',M,D,1.9)+path('M17 14Q32 7 47 14L49 23Q32 18 15 23ZM15 32Q32 24 49 32V49Q32 55 15 49Z',K,D,1.3)+L('M21 16L36 14M18 47Q30 50 42 48',Y,1.3)
const moon=o(32,32,25,K,D,1.8)+o(35,20,11,P,'none')+at(rock,32,36,.78)+star(19,22)
const riverLamp=mirror(path('M32 48Q11 48 4 23Q27 24 32 48Z',F,D,1.6)+L('M9 28L29 45',W,1.4))+at(flame,32,23,.69)+path('M32 50Q16 42 32 28Q48 42 32 50Z',R,Y)+rib(14,48,36,5,G)
Object.assign(drawings,{
  tower:[rib(7,7,50,50,S)+rep(5,i=>L('M'+(12+10*i)+' 12v40M12 '+(12+10*i)+'h40',D,1))+L('M32 7V57M7 32H57',R,2)+rep(4,i=>rib(i%2?46:9,i>1?46:9,9,9,G)),post(12,11,41)+post(46,11,41)+rib(7,47,51,7,S)+ruler,rep(3,i=>post(11+i*17,16,39))+rib(6,11,52,10,M)+L('M8 14H56',Y,1.5),tenon,pavilion],
  cart:[axle+at(tassel,50,22,.58),at(cart,24,35,.77)+at(rock,48,18,.45),cart+at(tassel,54,14,.33),stand+at(axle,33,36,.58),at(cloud,18,14,.62)+cart],
  print:[print,at(roll,28,33,.89)+at(knife,39,29,.74),at(print,23,27,.82,-8)+at(print,41,36,.78,7,true),at(swatch,34,32,1)+at(brush,31,32,.89)+at(lace,18,41,.32),at(print,17,33,.62)+at(print,47,33,.62,0,true)+at(lamp,32,14,.48)],
  sx14559:[at(hoop,32,30,.87)+rep(22,i=>gem(16+(i*13%29),17+i*1.1,1.8,M))+at(bowl(M,P),32,43,.65),at(inkstone,32,32,.97)+at(ruler,33,32,.84),inkstone+at(water,32,27,.52)+at(knife,41,25,.7),kiln+at(inkstone,45,42,.56),inkstone+at(brush,42,24,.7)+star(25,37,5)],
  lantern:[lamp,at(swatch,32,32,.98)+at(lamp,32,32,.9),at(lamp,25,32,.84)+at(brush,43,30,.72),lamp+at(flower(5,G),32,30,.49),at(pavilion,32,28,.87)+at(lamp,12,38,.42)+at(lamp,52,38,.42)+at(lamp,32,39,.72)],
  sx15106:[glow()+at(riverLamp,32,26,.86)+water,at(riverLamp,15,31,.44)+at(riverLamp,49,31,.44)+at(riverLamp,32,17,.51)+water,at(rock,32,22,.75)+at(riverLamp,24,32,.55)+water,at(riverLamp,19,21,.63)+at(riverLamp,45,34,.52)+water,moon+at(riverLamp,32,39,.64)+water]
})

// Only the colours actually used by a plate are serialized. Each instance gets
// its own paint server IDs (also namespaced by the replay clone).
let serial=0
export function scene(id,level){
  if(!Object.hasOwn(drawings,id))return newScene(id,level)
  const body=drawings[id][level-1]
  if(!body)return ''
  const key='jyseal-'+(++serial)+'-paint-'
  const defs=Object.entries(pigment).filter(([name])=>body.includes('#@'+name+')')).map(([name,colors])=>{
    const stops=colors.map((color,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join('')
    return `<linearGradient id="${key}${name}" x2=".83" y2=".37">${stops}</linearGradient>`
  }).join('')
  return `<defs>${defs}</defs><g stroke-linejoin="round" stroke-linecap="round">${body.replaceAll('#@','#'+key)}</g>`
}
