// One side of each die, traced from the crown to the foot. The second half
// reflects its Bézier handles so the rim is one continuous closed engraving.
// The last path is a small, paired carving unique to the subject.
const dies={
  sx23787:['#225077','#29796f','#c9ebe5',
    [[0,-67],[17,-59],[33,-62],[45,-50],[55,-47],[55,-38],[64,-27],[60,-12],[66,0],[60,12],[64,27],[55,38],[55,47],[45,50],[33,62],[17,59],[0,67]],
    'M0-17L5-8L0 0L-5-8ZM0-17V0M-5 5Q-2 2 0 5T5 5M-5 12Q-2 9 0 12T5 12'],
  sx23555:['#72422c','#098067','#f3d4c0',
    [[0,-62],[36,-62],[42,-56],[53,-56],[65,-35,60,-22],[70,0,60,22],[63,39,49,50],[33,55],[33,63],[0,63]],
    'M0 18V-5Q-9-15 0-18Q8-15 0-5M0 4Q-6 3-5-6Q0-5 0 4M0 13Q5 8 5 3Q0 3 0 13'],
  shadow:['#733048','#d07722','#fcdf9b',
    [[0,-66],[35,-66],[35,-58],[54,-58],[54,-49],[64,-49],[64,-34],[59,-30],[59,49],[52,49],[52,59],[20,59],[16,64],[0,64]],
    'M0-20V20M-4-14H4V14H-4ZM-4-7L4 7M4-7L-4 7'],
  tower:['#105c5b','#b4512e','#bddecb',
    [[0,-67],[34,-49,66,-57],[62,-42],[55,-39],[55,-29],[60,-26],[60,39],[65,42],[65,53],[47,53],[47,61],[0,61]],
    'M-5-17H5V-12H-5ZM-3-11V13H3V-11M-5 14H5V18H-5Z'],
  paper:['#a62f50','#127b82','#ffd5a9',
    [[0,-66],[17,-58],[33,-63],[40,-51],[57,-52],[55,-35],[66,-23],[59,-9],[67,0],[59,9],[66,23],[55,35],[57,52],[40,51],[33,63],[17,58],[0,66]],
    'M0-19L4-10L0-6L-4-10ZM0 19L4 10L0 6L-4 10ZM-5 0L0-5L5 0L0 5Z'],
  drum:['#8b342b','#cd8425','#f3d59a',
    [[0,-65],[41,-65,60,-53],[62,-45],[58,-40],[66,0,58,40],[62,45],[60,53],[41,65,0,65]],
    'M-4-20L4-10L-4 0L4 10L-4 20M4-20L-4-10L4 0L-4 10L4 20'],
  bun:['#8d4225','#3b8758','#f9ddab',
    [[0,-66],[14,-68,20,-55],[45,-67,51,-43],[69,-38,60,-17],[72,0,61,18],[71,45,41,50],[35,63,18,59],[9,66,0,65]],
    'M-1 18Q-1 0 2-16M0 8Q8-4 0-4Q-7-12-4 2M2-7Q-6-15 2-18Q7-14 2-7'],
  cart:['#1c5273','#cd622a','#b7dbe1',
    [[0,-66],[15,-59],[27,-62],[54,-54],[62,-56],[60,-41],[55,-37],[55,18],[64,24],[67,43,52,52],[45,61,28,53],[19,61],[0,61]],
    'M-4-17L4-13L-4-8ZM-4-19V13M4 8A4 4 0 1 1-4 8A4 4 0 1 1 4 8M0 4V12M-4 8H4'],
  silk:['#813969','#148479','#f4c8cf',
    [[0,-66],[18,-67,26,-50],[48,-64,57,-32],[67,-23,59,-9],[69,7,56,25],[62,51,31,50],[17,65,0,65]],
    'M0 18Q-1 8-4 0Q6 3 0 12M0 5Q-7-4 0-16Q7-4 0 5M-1-5Q-2-9-5-10M1-4L5-9'],
  jinju:['#285274','#bb4164','#b7dee0',
    [[0,-67],[13,-65,20,-56],[28,-67,41,-56],[56,-61,56,-46],[67,-39,58,-25],[67,-16,60,-6],[66,4,57,15],[60,42,37,53],[22,63,0,65]],
    'M0-18Q8-4 0-4Q-8-4 0-18M0-4V12M-4 5V14M4 5V14M0 14V18'],
  vinegar:['#624127','#b55934','#edd198',
    [[0,-63],[40,-63],[45,-57],[44,-51],[62,-43,64,-25],[66,16,47,46],[36,59],[31,63],[0,63]],
    'M0-17Q-5-10-3-5Q4-4 0-17M0-2Q-10 12 0 15Q10 12 0-2M-2 7V10'],
  copper:['#743a22','#25857a','#f8d09c',
    [[0,-66],[27,-66],[30,-57],[56,-46,59,-27],[65,-27],[65,-8],[60,-4],[64,10,55,34],[38,52],[27,54],[27,64],[0,64]],
    'M0-16L4-10L0-4L-4-10ZM0-2L4 4L0 10L-4 4ZM-3 14H3'],
  lacquer:['#402735','#c45333','#e4bec2',
    [[0,-62],[49,-62],[52,-54,61,-52],[61,52],[52,54,49,62],[0,62]],
    'M-4-18H4V-7H-3V-13H0M-4 18H4V7H-3V13H0M0-3L3 0L0 3L-3 0Z'],
  puju:['#913a48','#2c718a','#f3d4a5',
    [[0,-65],[17,-63,26,-56],[52,-58,53,-39],[63,-41],[60,-16],[66,0],[60,16],[63,41],[53,39],[52,58,26,56],[17,63,0,65]],
    'M-4-14Q-2-18 1-15L4-1Q3 2 0 1ZM-4 6L4 4V12L-4 14Z'],
  bayi:['#273947','#967535','#b6d0d6',
    [[0,-61],[61,-61],[66,-58,65,-53],[62,-49],[64,21,39,49],[29,53],[29,62],[0,62]],
    'M-4-18Q-5-5-2 4M0-17Q-1-4 2 12M4-16Q3 3 6 7M-3 7L1 17'],
  tiger:['#8a4566','#246f74','#f0d2c5',
    [[0,-65],[22,-63,26,-54],[46,-53,54,-41],[73,-19,61,9],[64,46,42,50],[28,65,0,65]],
    'M-4-17L4-11L-4-5L4 0L-4 5L4 11L-4 17M4-17L0-14M4 17L0 14'],
  glass:['#1c647a','#82528b','#b1e4e5',
    [[0,-66],[32,-66],[35,-53],[54,-47,63,-21],[70,23,41,48],[27,55],[37,62],[0,62]],
    'M0-16Q1-7 5-6Q1-4 0 4Q-1-4-5-6Q-1-7 0-16M1 8A3 3 0 1 1-1 14A3 3 0 1 1 1 8'],
  noodles:['#254e78','#c86227','#c7dff1',
    [[0,-62],[38,-62],[48,-50],[60,-49],[60,-21],[66,-19],[64,-9],[62,-7],[61,38,31,54],[27,63],[0,63]],
    'M-4-15C3-10-9 0-3 14M0-15C7-10-5 0 1 14M4-15C11-10-1 0 5 14'],
  luchou:['#384a84','#a14365','#d1d2ef',
    [[0,-64],[46,-64],[52,-57],[52,-55],[63,-55],[63,-43],[57,-42],[57,42],[63,43],[63,55],[52,55],[52,57],[46,64],[0,64]],
    'M-4-16L4-9L-4-1L4 7L-4 15M4-16L-4-9L4-1L-4 7L4 15M0-18V18'],
  blackglaze:['#293d39','#ae6743','#bacdbd',
    [[0,-65],[34,-65],[34,-58],[31,-54],[61,-48,63,-16],[68,25,44,50],[37,55],[33,63],[0,63]],
    'M1-17Q-8-7 1 1Q9 8-1 16M1-14Q7-11 1-3M-3 4Q-6 9-1 11'],
  sheng:['#4f5430','#b6662c','#d9dda8',
    [[0,-67],[15,-60],[27,-63],[30,-56],[44,-54],[48,-45],[60,-43],[60,17],[65,27,55,38],[49,53,22,58],[15,65],[0,65]],
    'M-4 12V-10M0 10V-18M4 12V-13M-4 8H4V15H-4Z'],
  bloom:['#984350','#427e52','#f8cfc6',
    [[0,-66],[14,-58,21,-53],[50,-61,55,-34],[70,-11,58,3],[68,25,49,39],[46,59,21,55],[11,64,0,65]],
    'M0 16V-13M0-9Q-6-10-4-16ZM0-3Q5-5 4-12ZM0 3Q-6 0-4-5ZM0 11Q6 7 4 1Z'],
  lion:['#853929','#217b78','#f8dc9f',
    [[0,-67],[18,-67,27,-52],[41,-65,58,-58],[68,-44,54,-31],[68,-26,59,-13],[70,-4,60,10],[67,23,53,30],[58,42,43,43],[42,59,24,56],[16,67,0,65]],
    'M-2 16Q6 8 0 1Q-7-6-1-12Q6-13 3-5Q0-3 0-7M-4 1L-2 6'],
  parasol:['#216266','#c74a47','#c8e7cf',
    [[0,-67],[19,-58],[49,-55,63,-27],[67,-19],[60,-18],[60,25],[55,34],[56,43],[41,48],[23,60,0,64]],
    'M-4-16L0-12L4-16M0-12V-4L4 1L0 5L-4 1L0-4M-3 7L-4 15M3 7L4 15M0 7V18'],
  iron:['#3e484e','#ae5429','#c9ccca',
    [[0,-62],[28,-62],[49,-54],[59,-34],[59,-22],[66,-18],[66,18],[59,22],[59,34],[49,54],[28,62],[0,62]],
    'M-4-6H4V6H-4ZM-4-16H4V-10H-4ZM-4 10H4V16H-4Z'],
  dough:['#a0493a','#396e87','#f6deae',
    [[0,-64],[21,-65,29,-53],[45,-60,53,-39],[68,-35,60,-9],[70,12,57,28],[56,45,32,51],[27,61],[0,61]],
    'M-1-17Q6-8-1-4Q-7-10-1-17M0-1Q-6 2 0 9Q6 2 0-1M-2 14H2'],
  fenjiu:['#18586c','#b96b33','#c2dcde',
    [[0,-66],[27,-66],[29,-58],[51,-56,61,-34],[67,-10,58,42],[55,48,39,54],[37,62],[0,62]],
    'M0 18V-5Q5-6 4-13L0-9L-4-13Q-5-6 0-5M0 7Q6 5 4-1ZM0 13Q-6 10-4 5Z'],
  liuli:['#146356','#ad6a1c','#acdebc',
    [[0,-67],[21,-54,46,-55],[57,-55,65,-62],[65,-46,54,-43],[55,-30],[62,-22],[62,23],[57,28],[57,43],[65,49],[65,56],[34,56],[30,62],[0,62]],
    'M-4-15Q0-10 4-15V-8Q0-3-4-8ZM-4-4Q0 2 4-4V3Q0 9-4 3ZM-4 8Q0 14 4 8V14Q0 20-4 14Z'],
  print:['#164b58','#bf4727','#bcded2',
    [[0,-64],[39,-64],[39,-59],[60,-59],[60,-48],[63,-48],[63,-32],[58,-32],[58,32],[63,32],[63,48],[60,48],[60,59],[39,59],[39,64],[0,64]],
    'M-4-18V-10H4V-18M0-10V10M-4 18V10H4V18M-5 0H5M-4-4H4V4H-4Z'],
  suona:['#834b26','#315a7e','#f3d39e',
    [[0,-63],[28,-60,58,-65],[62,-56],[54,-47],[58,-28],[64,-18],[60,23],[49,43],[59,53],[58,60],[0,60]],
    'M0-18V-10L3 4L5 9H-5L-3 4L0-10M-4 14H4'],
  cymbals:['#74522a','#bb4526','#f2dda0',
    [[0,-65],[28,-65,46,-48],[67,-28,62,-7],[68,15,56,33],[36,62,0,65]],
    'M-4-8A4 5 0 1 1 4-8A4 5 0 1 1-4-8M-4 8A4 5 0 1 1 4 8A4 5 0 1 1-4 8M-4-8H4M-4 8H4'],
  embroidery:['#764473','#b05d30','#ecc9e4',
    [[0,-66],[18,-66],[18,-59],[55,-52,61,-18],[68,11,53,34],[32,65,0,65]],
    'M3-16L-3 8Q-5 15 0 15Q6 14 3 9Q0 6 0 11M-4-14L0-10'],
  lantern:['#a43638','#ac7620','#fed795',
    [[0,-65],[26,-65],[26,-58],[53,-54,61,-30],[66,-8],[61,30],[51,54,26,58],[26,65],[0,65]],
    'M-4-13H4M0-18V-13M-4-8Q0-14 4-8V1Q0 8-4 1ZM0 5V16M-3 9V14M3 9V14'],
  power:['#762939','#b76a22','#edc49a',
    [[0,-67],[13,-59],[35,-59],[47,-47],[54,-47],[55,-39],[64,-33],[59,-18],[65,0],[59,18],[64,33],[55,39],[54,47],[47,47],[35,59],[13,59],[0,67]],
    'M3-18L-4-6H1L-4 6H1L-1 18L5 2H0L5-10H0Z'],
  sx15106:['#19517b','#ac4770','#b7dbea',
    [[0,-67],[21,-61,27,-51],[46,-57,57,-47],[54,-31],[66,-24,60,-11],[66,5,56,23],[64,41],[50,42],[34,62,16,58],[0,64]],
    'M0-17Q8-6 0 0Q-8-6 0-17M-5 5Q-3 2 0 5T5 5M-5 11Q-3 8 0 11T5 11'],
  sx14226:['#8d421c','#217770','#ffdc80',
    [[0,-60],[26,-58],[42,-68,56,-61],[66,-50,55,-28],[67,-11,63,11],[67,33,53,43],[38,61,16,59],[0,65]],
    'M-5-17L5-12L-3-10ZM-5-4L5 0L-5 4ZM-5 17L5 12L-3 10Z'],
  sx14559:['#6b382e','#967020','#eec0a3',
    [[0,-65],[41,-65,54,-52],[59,-39],[62,31],[58,54,45,57],[27,63,0,63]],
    'M3-17V-4L-2 4L-1 8Q-5 17-5 8L-3 2L0-5V-15Z'],
  sx14551:['#3f3764','#0c8381','#bde7de',
    [[0,-66],[16,-66,22,-56],[38,-64,48,-49],[63,-47,60,-30],[72,-15,61,-1],[68,18,54,33],[46,49,31,52],[31,63],[0,63]],
    'M0-18L5-9L0-4L-5-9ZM0 17L4 6L0 1L-4 6ZM0-18V-4M0 17V1']
}

const path=points=>{
  const segment=p=>({2:'L',4:'Q',6:'C'})[p.length]+p.join(' ')
  let d='M'+points[0].join(' ')+points.slice(1).map(segment).join('')
  for(let i=points.length-1;i>0;i--){
    const p=points[i],q=[]
    for(let j=p.length-4;j>=0;j-=2)q.push(-p[j],p[j+1])
    q.push(-points[i-1].at(-2),points[i-1].at(-1))
    d+=segment(q)
  }
  return d+'Z'
}

// Each tier cuts a different profile for the rank tablet and the side clasps.
const tablets=[
  'M-13-58H13V-40H-13Z',
  'M-11-59H11L16-49L11-39H-11L-16-49Z',
  'M-16-48Q-15-59 0-61Q15-59 16-48Q15-38 0-38Q-15-38-16-48Z',
  'M-17-49L-13-53V-58L0-61L13-58V-53L17-49L13-45V-41L0-38L-13-41V-45Z',
  'M-17-52Q-18-58-10-57Q-6-62 0-63Q6-62 10-57Q18-58 17-52Q21-46 13-44Q13-37 0-38Q-13-37-13-44Q-21-46-17-52Z'
]
const mounts=[
  '',
  'M43-19L60-12V12L43 19Z',
  'M43-24Q64-17 66 0Q64 17 43 24Z',
  'M43-31L61-21L62-11L69 0L62 11L61 21L43 31Z',
  'M43-34Q67-29 65-15Q73 0 65 15Q67 29 43 34Z'
]
// Shared die, tablet and mount paths for the stamp frames.
export { dies, tablets, mounts }

const paired=body=>body+'<g transform="scale(-1 1)">'+body+'</g>'
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>{
  const byte=c=>parseInt(c.slice(i,i+2),16)
  return Math.round((1-t)*byte(a)+t*byte(b)).toString(16).padStart(2,'0')
}).join('')
const stops=colors=>colors.map((c,i)=>`<stop offset="${(i/(colors.length-1)).toFixed(3)}" stop-color="${c}"/>`).join('')
let serial=0

// These small textures are confined to the recess beneath the artwork. Avoid
// raster noise filters so the postcard can be decoded entirely offline.
const grounds={
  wood:['shadow','tower','cart','puju','print','sheng','suona'],
  thread:['silk','luchou','embroidery','tiger','sx14226','parasol','jinju'],
  hammered:['copper','iron','cymbals','drum','power','lion'],
  lustre:['lacquer','bayi','liuli','glass','blackglaze','sx14551','sx23555'],
  water:['fenjiu','vinegar','sx15106','lantern','sx23787'],
  paper:['paper','dough','bun','bloom','noodles','sx14559']
}
const etch={
  wood:'M-3 1Q1 4 5 3T13 3M-3 5Q2 9 7 6T15 5M1 9H8',
  thread:'M-2 2L2-2M-2 7L7-2M-2 12L12-2M3 12L12 3M8 12L12 8M0 0L10 10M0 5L5 10M5 0L10 5',
  hammered:'M1 2Q3 5 5 2M6 7Q8 10 10 7',
  lustre:'M-1 6L6-1M2 11L11 2M5 11L11 5',
  water:'M-3 4Q0 0 3 4T9 4T15 4M-3 8Q0 4 3 8T9 8T15 8',
  paper:'M3 2L7 3M0 7L1 5M8 9L10 8'
}
function engraving(id,key,ink){
  const kind=Object.keys(grounds).find(name=>grounds[name].includes(id))||'paper'
  const step=kind==='water'?12:10
  return `<pattern id="${key}grain" patternUnits="userSpaceOnUse" width="${step}" height="10">
    <path d="${etch[kind]}" fill="none" stroke="${ink}" stroke-width="${kind==='thread'?.52:.84}"/>
    </pattern>`
}

export function sealFrame(id,level,earned,city,rank,drawing){
  const [base,accent,tint,profile,carving]=dies[id]||dies.print
  const ink=earned?mix(base,level<3?'#ffffff':'#132833',[.07,.035,0,.035,.082][level-1]):'#567469'
  const second=earned?accent:ink
  const dark=mix(ink,'#201710',.47)
  const leaf=level>3,master=level===5
  const key='jyseal-'+(++serial)+'-'
  const edge=`url(#${key}edge)`,face=`url(#${key}face)`,rim=`url(#${key}rim)`
  const die=attrs=>`<use href="#${key}die" ${attrs}/>`
  const hue=mix(ink,tint,.46)
  const metal=master?['#ce8625','#ffdc88','#fff8cf','#ca8121','#ffeca0','#c18b35','#ffeb98']:
    leaf?['#6c7d7c','#fffbe4','#99b8ba','#fffbe2','#779393']:[tint,'#fffce9',hue,tint]
  const defs=`<defs><path id="${key}die" d="${path(profile)}"/>
    ${earned?`<linearGradient id="${key}edge" x1="0" x2=".58" y1="0" y2="1">${stops(metal)}</linearGradient>
      <linearGradient id="${key}rim" x1="0" x2=".37" y1="0" y2="1">${stops([hue,ink,dark,ink,dark])}</linearGradient>
      <radialGradient id="${key}face" cx=".44" cy=".34" r=".68">${stops(['#fffef7','#fffdf5',mix(tint,'#fffdf5',.78),mix(tint,'#fffdf5',.5),tint])}</radialGradient>
      ${engraving(id,key,ink)}`:''}
    </defs>`
  const mount=level===1?'':paired(`<path d="${mounts[level-1]}" fill="${earned?(leaf?edge:ink):'none'}" stroke="${earned?dark:ink}" stroke-width="1.55"/>`)
  const body=earned?
    die(`transform="translate(0 1.6)" fill="${dark}" stroke="${dark}" stroke-width="3.5"`)+
    die(`fill="${rim}" stroke="${edge}" stroke-width="${leaf?3.6:1.6}"`)+
    die(`transform="scale(.958)" fill="none" stroke="${leaf?dark:edge}" stroke-width="1.2"`)+
    (level>1?die(`transform="scale(.927)" fill="none" stroke="${edge}" stroke-width="${master?2.4:1.5}" stroke-dasharray="${['','3 3','1.2 3.8','6 2 1 2','1 3.7'][level-1]}"`):'')+
    die(`transform="scale(${level===1?.912:.875})" fill="${face}" stroke="${dark}" stroke-width="2.1"`)+
    die(`transform="scale(${level===1?.896:.861})" fill="url(#${key}grain)" fill-opacity=".073" stroke="${edge}" stroke-width="1.5"`):
    die(`fill="#eff3e9" stroke="${ink}" stroke-width="2.6"`)+
    die(`transform="scale(.92)" fill="none" stroke="${ink}" stroke-dasharray="4 3" stroke-width="1.5"`)
  const inlay=paired(`<g transform="translate(46 0) scale(.92 .89)">
    ${level>=3?`<path d="M0-27Q6-24 6-14V14Q6 24 0 27Q-6 24-6 14V-14Q-6-24 0-27Z" fill="${earned?rim:'none'}" stroke="${earned?edge:ink}" stroke-width="1.5"/>`:''}
    <path d="${carving}" transform="scale(.91 .855)" stroke="${earned&&level>=3?'#fff5cf':second}" stroke-width="2.12" fill="none"/>
    ${leaf?`<path d="M0-23L2-21L0-19L-2-21ZM0 23L2 21L0 19L-2 21Z" fill="${earned?edge:ink}"/>`:''}
    </g>`)
  const rule=paired(`<path d="M13-48H22L27-43H30M17 46H24L28 42H31" fill="none" stroke="${second}" stroke-width="1.5"/>
    ${level>2?`<path fill="${second}" d="M18-43L20-45L22-43L20-41ZM18 42L20 40L22 42L20 44Z"/>`:''}`)
  const plate=`<path d="${tablets[level-1]}" fill="${earned?rim:'none'}" stroke="${earned?edge:ink}" stroke-width="1.65"/>`
  const labels=`<g text-anchor="middle" font-family="Songti SC,SimSun,serif" font-weight="700" stroke="none">
    <text y="-43.8" font-size="14.5" fill="${earned?'#fff7d0':ink}">${rank}</text>
    <path d="M-17 42Q0 37 17 42V51Q0 56-17 51Z" fill="${earned?mix(tint,'#fffcf4',.75):'#eff3e9'}"/>
    <text y="50.8" font-size="12.5" fill="${ink}">${city}</text>
    </g>`
  const scale=[.87,.908,.944,.975,.989][level-1]
  const svg=`<svg viewBox="0 0 144 144" xmlns="http://www.w3.org/2000/svg" color="${ink}" style="--accent:${second}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" focusable="false">
    ${defs}
    <g transform="translate(72 71) scale(${scale})">
      ${mount}${body}${inlay}${rule}${plate}${labels}
      <g transform="translate(-38 -38) scale(1.1875)" fill="none" stroke="currentColor" stroke-width="2.6" opacity="${earned?1:.57}">${drawing}</g>
    </g>
  </svg>`
  return {ink,svg}
}
