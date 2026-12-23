import { seal } from './journal.js'
import { facts } from './facts.js'

const brush='"Ma Shan Zheng","Kaiti SC",serif'
const serif='"Noto Serif SC","Songti SC",serif'
const ink='#123c3c', sea='#1c6261', ochre='#ac7636', silk='#fffcf1'

function imageFrom(source) {
  if(!/^(data:image\/|blob:)/i.test(source))throw new Error('纪念卡需要离线图标')
  const img=new Image()
  return new Promise((resolve,reject)=>{
    img.onload=()=>resolve(img)
    img.onerror=()=>reject(new Error('纪念卡图像无法读取'))
    img.src=source
  })
}

function stampImage(game,level){
  const slot=document.createElement('template')
  slot.innerHTML=seal(game,level)
  const svg=slot.content.querySelector('svg')
  svg.setAttribute('width','360')
  svg.setAttribute('height','360')
  svg.setAttribute('color',slot.content.firstElementChild.style.getPropertyValue('--seal-ink'))
  svg.setAttribute('font-family','serif')
  return imageFrom('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg)))
}

function linesOf(s,max){
  const text=Array.from(s.trim())
  for(let n=Math.ceil(text.length/max);n<=4;n++){
    const rows=[]
    let i=0
    for(let j=0;j<n;j++){
      let end=i+Math.ceil((text.length-i)/(n-j))
      if(j<n-1){
        for(let k=Math.min(i+max,end+3);k>=end-3;k--){
          if(/[，。！？、；]/.test(text[k-1])){end=k;break}
        }
        if(/[（「《]/.test(text[end-1]))end--
        if(/[，。！？、；」》）]/.test(text[end]))end++
      }
      rows.push(text.slice(i,end).join(''))
      i=end
    }
    if(rows.every(row=>row.length<=max))return rows
  }
  return [s]
}

function border(c){
  c.fillStyle=sea
  c.fillRect(0,0,1080,1440)
  c.fillStyle=silk
  c.fillRect(20,20,1040,1400)
  c.lineWidth=2
  c.strokeStyle='#c69d5d'
  c.strokeRect(38,38,1004,1364)
  c.strokeRect(46,46,988,1348)
  for(const x of [46,1034])for(const y of [46,1394]){
    c.save()
    c.translate(x,y)
    c.scale(x<540?1:-1,y<720?1:-1)
    c.fillStyle=silk
    c.fillRect(-1,-1,49,49)
    c.stroke(new Path2D('M0 69V24H24V0H69M24 0V12H12V0H0V12M24 24H45V45H33V35H24ZM54 0V20H36V13H41M0 54H20V36H13V41'))
    c.restore()
  }
}

function landscape(c,id){
  const x0=540,y0=499,r=319
  const seed=[...id].reduce((a,s)=>a+s.codePointAt(0),0)
  c.save()
  c.beginPath()
  c.arc(x0,y0,r,0,Math.PI*2)
  c.clip()
  const sky=c.createLinearGradient(0,180,0,763)
  sky.addColorStop(0,'#d2e9e7')
  sky.addColorStop(.49,'#faf2ce')
  sky.addColorStop(1,'#bad9ca')
  c.fillStyle=sky
  c.fillRect(170,152,720,727)
  c.fillStyle='#f5c272'
  c.beginPath()
  c.arc(686,328,63,0,Math.PI*2)
  c.fill()
  for(const [i,color] of ['#d9dabe','#a4bdb1','#72a69e','#428686','#2c6170','#124b53'].entries()){
    c.fillStyle=color
    c.beginPath()
    c.moveTo(150,868)
    for(let x=150;x<=922;x++){
      const a=x+i*115+seed
      const ridge=504+56*i+Math.sin(a*.009)*46+Math.cos(a*.027)*21+Math.cos(a*.061)*7+Math.sin(a*.15)*3
      const val=ridge-Math.pow(Math.abs(x-x0)/308,1.48)*96
      c.lineTo(x,val)
    }
    c.lineTo(922,868)
    c.fill()
  }
  c.restore()
  c.strokeStyle='#c49a52'
  for(const n of [322,332]){
    c.beginPath()
    c.arc(x0,y0,n,0,Math.PI*2)
    c.lineWidth=n===322?4:1.5
    c.stroke()
  }
  for (const [x,y,flip] of [[107,369,1],[969,595,-1]]){
    c.save()
    c.translate(x,y)
    c.scale(flip*1.34,1.34)
    const cloud=new Path2D('M5 22H148Q169 22 167 6Q166 -4 154 -4Q155 -17 145 -21C132 -29 122 -22 119 -13Q97 -20 95 2H57Q46 2 46 11Q46 17 61 16H129Q139 16 139 8Q139 1 132 1Q125 1 125 6M0 31H109Q120 31 120 39Q120 47 110 47H48M33 39H91M111 -4Q107 7 96 7H67')
    c.fillStyle=silk
    c.fill(cloud)
    c.strokeStyle='#c19a51'
    c.lineWidth=2.1
    c.stroke(cloud)
    c.restore()
  }
}

// Rendering is confined to local, bundled assets. Nothing is uploaded, fetched, or persisted.
export async function postcard(game,level,record,art){
  const card=document.createElement('canvas')
  card.width=1080
  card.height=1440
  const c=card.getContext('2d',{alpha:false})
  const title=game.name||game.label
  const place=game.place||game.city
  const short=facts[game.id]
  const fact=game.why||short?.intro||game.text
  const caption=game.title||game.label
  const date=new Date(record.date)
  const when=date.getFullYear()+' 年 '+(date.getMonth()+1)+' 月 '+date.getDate()+' 日'
  const slot=document.createElement('template')
  slot.innerHTML=art(game)
  const src=slot.content.querySelector('img')?.getAttribute('src')
  const [glaze,stamp]=await Promise.all([
    imageFrom(src),
    stampImage(game,level),
    document.fonts?.load('104px '+brush,title+'晋艺游'),
    document.fonts?.load('700 38px '+serif,[place,fact,caption,when,'山西非遗纪念第关'].join(''))
  ])
  function type(str,x,y,px,color,stack=serif,align='center',width=900) {
    c.fillStyle=color
    c.textAlign=align
    c.textBaseline='middle'
    const weight=stack===brush?'400':'700'
    c.font=weight+' '+px+'px '+stack
    const size=Math.floor(Math.min(1,width/c.measureText(str).width)*px)
    c.font=weight+' '+size+'px '+stack
    c.fillText(str,x,y,width)
  }
  border(c)
  landscape(c,game.id)
  type('晋艺游',94,114,59,sea,brush,'left')
  type('山西非遗纪念',986,116,33,ochre,serif,'right')
  c.save()
  c.shadowColor='rgba(31,55,46,.3)'
  c.shadowBlur=23
  c.shadowOffsetY=14
  c.imageSmoothingEnabled=true
  c.imageSmoothingQuality='high'
  const k=Math.min(516/glaze.width,523/glaze.height)
  c.drawImage(glaze,540-glaze.width*k/2,494-glaze.height*k/2,glaze.width*k,glaze.height*k)
  c.restore()

  type(title,540,917,113,ink,brush,'center',878)
  type('山西 · '+place,540,1008,36,ochre)
  c.font='700 36px '+serif
  const half=Math.min(355,c.measureText('山西 · '+place).width/2+42)
  const divider=new Path2D()
  for(const side of [-1,1]){
    const dx=540+half*side
    divider.moveTo(dx,1008)
    divider.lineTo(dx+side*89,1008)
    c.fillStyle='#ba8c48'
    c.save()
    c.translate(dx,1008)
    c.rotate(Math.PI/4)
    c.fillRect(-5,-5,10,10)
    c.restore()
  }
  c.strokeStyle='#bb9350'
  c.stroke(divider)
  const rows=linesOf(fact,23)
  rows.forEach((line,i)=>type(line,540,1122+(i-(rows.length-1)/2)*52,36,ink))
  c.beginPath()
  c.moveTo(108,1226)
  c.lineTo(748,1226)
  c.stroke()
  type('《'+caption+'》 · 第'+level+'关',98,1281,36,sea,serif,'left',640)
  type(when,113,1342,32,'#685d47',serif,'left',608)
  c.drawImage(stamp,777,1170,202,202)
  return card.toDataURL('image/png')
}
