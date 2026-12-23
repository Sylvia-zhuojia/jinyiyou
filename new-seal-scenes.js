// Miniature salt fields and overglaze ceramics for the 64-unit inset.
const p=(d,c='none',s='#63472c',w=1.45)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`
const oval=(x,y,rx,ry,c,s='#754620',w=1.35)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`
const put=(x,y,k,b,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${b}</g>`
const series=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const colors={
 white:['#93b9b0','#e5ebdc','#fffdf6','#fff2bb','#c1976f'],
 red:['#962318','#ee6738','#b12215','#731f1a'],
 green:['#126441','#79b450','#198054','#1f4830'],
 gold:['#a8671d','#ffcc54','#fff4ac','#ce712a'],
 field:['#54909c','#224f6a','#518a98'],
 water:['#76c6bd','#d7efe5','#8ec4cd','#267586'],
 clay:['#994934','#e69457','#c57139','#773927']
}
const paint=id=>'url(#@'+id+')'
const [W,R,G,Y,D,A,C]=Object.keys(colors).map(paint)
const glint=p('M0 -6Q1 0 5 0Q0 1 0 6Q-1 0 -5 0Q0 -1 0 -6Z','#fffceb','#eac174',.5)
const flower=series(6,i=>put(0,0,1,p('M0 2C-2 -1 -10 -8 -5 -13Q-3 -15 0 -13Q3 -16 5 -13C9 -9 6 -3 0 2',R,'#a33426',.8)+p('M-2 -3L-3 -9M0 -2L2 -10','none','#ffc570',.89),i*60))+oval(0,0,4.2,4.2,Y,'#b66e19',.9)+series(6,i=>put(0,0,1,oval(0,-3,.65,.65,'#942616','none'),60*i))
const leaf=p('M0 0Q-8 -12 1 -23Q9 -7 0 0',G,'#1e6042',1)+p('M0 -1V-17M0 -8L3 -12','none','#e1d27d',.9)
const brush=p('M-2 0L-1 -34H3L2 0Z',C,'#793820')+p('M-2 -3H2V3H-2Z',Y)+p('M-2 3Q-5 8 1 14Q0 11 2 8Q4 5 2 3Z',R)
function plate(red=false){
 return oval(0,1,26,26,C)+oval(0,0,26,26,W)+oval(0,0,23.5,23.5,'none',red?'#a92d23':'#bc9662',1)+oval(0,0,18,18,'none','#97855e',.7)+p('M-20 4Q-22 -11 -12 -15M8 -19L14 -16','none','#fff',2.1)+(red?series(12,i=>put(0,0,1,p('M-4 -20Q0 -24 4 -20Q0 -18 -4 -20',i%2?R:G,'none'),i*30)):'')
}
const blossom=put(0,-3,.79,flower)+put(-1,15,.76,leaf,-51)+put(0,15,.8,leaf,55)
const character=p('M-9 -9H9M0 -15V-2M-12 -2H12M-8 4H8V13H-8Z','none','#aa2c20',2.8)
const fire=p('M0 0Q-17 -1 -10 -20L-5 -13Q1 -19 -1 -30Q14 -20 6 -10L11 -14Q14 -1 0 0Z',R,'#902619',1.2)+p('M0 -1Q-7 -4 0 -15Q7 -4 0 -1Z',Y,'none')
const glaze=[
 put(29,36,.93,oval(0,0,27,24,C)+p('M-26 -5A26 24 0 0 1 25 -5L17 -8L10 -3L3 -6L-6 1L-13 -1Z',W,'#e5dbc0')+p('M-20 6Q0 26 20 6','none','#893c25',1.25))+put(42,20,1.02,p('M-5 -13H5V6H-5Z',C)+p('M-9 2H9V9H-9Z',Y)+p('M-9 9H9L11 22H-11Z',W)+p('M-6 11L-6 20M-2 11V21M3 11V21M7 11V20','none','#bca574',1),40),
 put(32,35,1,p('M-29 -5Q-29 19 -9 22H9Q29 19 29 -5Z',W)+oval(0,-5,29,12,W)+oval(0,-5,24,8,'#f7efd9','#77918c',1)+p('M-22 6Q0 22 22 6','none','#8ca4a2',1.3))+put(32,22,1,p('M0 -18C1 -12 13 -6 6 2Q0 8 -6 2C-13 -6 -1 -13 0 -18Z',A,'#367b7c')+oval(-3,-3,1.4,3,'#fff','none'))+put(49,15,1,glint),
 put(28,34,.94,plate()+blossom)+put(46,27,.82,brush,31)+put(12,11,.83,glint),
 put(32,32,1.02,plate(true)+p('M0 -17Q5 -17 8 -13Q17 -13 16 -5Q20 0 16 5Q17 13 8 13Q5 17 0 17Q-5 17 -8 13Q-17 13 -16 5Q-20 0 -16 -5Q-17 -13 -8 -13Q-5 -17 0 -17Z','#fff8dc','#867347')+character),
 put(32,27,.93,plate(true)+blossom)+put(32,61,.77,fire)+put(18,56,.61,fire,-32)+put(46,56,.61,fire,32)+put(13,12,.86,glint)
]
const crystal=p('M-10 -6L1 -12L11 -6V6L0 12L-10 6Z',W,'#48737b',1.1)+p('M-10 -6L0 0L11 -6V6L0 12V0Z',A,'#5198a8',1)+p('M-8 -6L0 -10L8 -6L0 -2Z','#fff','none')
const saltBed=p('M-27 -3L3 -15L27 -3V4L-2 17L-27 5Z',C)+p('M-27 -3L2 -15L27 -3L-2 11Z',Y)+p('M-21 -3L2 -12L21 -3L-2 7Z',A,'#345966',1.3)+p('M-12 -2L4 -9M-3 2L12 -5','none','#fff',1.1)
const ripple=p('M4 38Q11 32 19 38T35 38T51 38L60 35M5 46Q12 40 20 46T36 46T52 46L59 43M14 55Q22 49 30 55T46 55','none',D,2.7)
const sun=oval(0,0,9,9,Y,'#be6b21')+series(12,i=>put(0,0,1,p('M0 -12L0 -15','none','#d98b28',1.9),i*30))
const salt=[
 put(33,18,.95,sun)+put(32,42,1.04,saltBed+ p('M-14 -8L11 4M-16 3L14 -9','none','#966034',1.8)),
 put(21,14,.69,saltBed)+put(43,31,.7,saltBed)+put(20,48,.69,saltBed)+p('M23 20Q32 18 40 28M48 35Q42 45 29 45','none','#275966',5)+p('M23 20Q32 18 40 28M48 35Q42 45 29 45','none','#9be7df',2),
 p('M5 28L19 9L31 23L43 7L59 29Z',G,'#26654d')+p('M6 28H58V43Q33 61 6 43Z',A,'#32636b')+put(6,3,.81,ripple)+put(25,31,.87,p('M-9 -12H9V13H-9ZM-14 -13H14V-9H-14Z',C)+p('M-5 -8V11M0 -8V11M5 -8V11','none','#ffdb9a',1.4)),
 ripple+put(21,29,1.19,crystal,-14)+put(43,25,1.3,crystal,15)+put(33,41,1.48,crystal)+put(32,10,1,glint)+put(13,46,.6,glint),
 put(31,44,1.04,saltBed)+p('M10 42Q17 32 23 31L31 20L48 38L54 42L29 52Z',W,'#52777e')+series(11,i=>put(16+i*3,42-Math.sin(i*.35)*11,.48,crystal,32*i))+put(43,25,1,p('M-2 -21H2V12H-2Z',C)+p('M-8 7L8 7L10 21Q0 30 -10 21Z',D,'#683c28')+p('M-5 11L-6 20M0 11V22','none','#deeed1',1.4),40)+put(17,24,1,glint)
]
let serial=0
export function newScene(id,level){
 const b=({sx23787:salt,sx23555:glaze})[id]?.[level-1]
 if(!b)return ''
 const prefix='jyseal-'+(++serial)+'-vessel-'
 const gradients=Object.entries(colors).filter(([k])=>b.includes('#@'+k+')')).map(([k,colors])=>`<linearGradient id="${prefix}${k}" x2=".7" y2=".5">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`).join('')
 return '<defs>'+gradients+'</defs><g stroke-linejoin="round" stroke-linecap="round">'+b.replaceAll('#@','#'+prefix)+'</g>'
}
